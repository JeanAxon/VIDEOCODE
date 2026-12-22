"""Worker por lote de Qwen3-TTS para VIDEOCODE.

Lee un archivo JSON con únicamente los beats que requieren síntesis incremental,
carga el modelo una sola vez en cuda:0 y emite exclusivamente líneas JSON de
progreso por stdout. Todos los logs de torch, qwen_tts y del worker se redirigen
a stderr para no ensuciar el canal de control.
"""

from __future__ import annotations

import argparse
import hashlib
import inspect
import json
import logging
import os
import sys
import time
import warnings

# Guardar el stdout verdadero antes de redirigirlo. Solo se usa para JSON.
_STDOUT_REAL = sys.stdout
sys.stdout = sys.stderr

if hasattr(sys.stdin, "reconfigure"):
    sys.stdin.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")
if hasattr(_STDOUT_REAL, "reconfigure"):
    _STDOUT_REAL.reconfigure(encoding="utf-8")

warnings.filterwarnings("ignore")
logging.basicConfig(
    stream=sys.stderr,
    level=logging.INFO,
    format="[tts_qwen3] %(asctime)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("tts_qwen3")

MODELO_POR_DEFECTO = os.environ.get("VIDEOCODE_TTS_MODEL", "Qwen/Qwen3-TTS-12Hz-0.6B-Base")
IDIOMAS = {
    "es": "Spanish",
    "esp": "Spanish",
    "español": "Spanish",
    "spanish": "Spanish",
    "en": "English",
    "english": "English",
    "fr": "French",
    "french": "French",
    "de": "German",
    "german": "German",
    "pt": "Portuguese",
    "portuguese": "Portuguese",
    "it": "Italian",
    "italian": "Italian",
    "ja": "Japanese",
    "japanese": "Japanese",
    "zh": "Chinese",
    "chinese": "Chinese",
}


def responder(datos: dict) -> None:
    """Escribe una línea JSON en el stdout original, nunca en el redirigido."""
    _STDOUT_REAL.write(json.dumps(datos, ensure_ascii=False) + "\n")
    _STDOUT_REAL.flush()


def traducir_idioma(valor: str | None) -> str:
    """Convierte el código corto del guion al nombre que espera Qwen3-TTS."""
    limpio = (valor or "Spanish").strip()
    return IDIOMAS.get(limpio.lower(), limpio)


def cargar_modelo(torch, identificador: str):
    """Carga el modelo una única vez; CUDA si hay, con respaldo a CPU.

    `VIDEOCODE_TTS_DEVICE=cpu|cuda|cuda:0` fuerza dispositivo.
    `VIDEOCODE_TTS_MODEL` sobrescribe el identificador del modelo.
    `local_files_only=True` primero (offline); si falla, reintenta permitiendo descarga.
    No falla si no hay CUDA: degrada a CPU (más lento) en vez de entrar en bucle de reintentos.
    """
    from qwen_tts import Qwen3TTSModel

    os.environ.setdefault("CUDA_DEVICE_ORDER", "PCI_BUS_ID")

    pref = (os.environ.get("VIDEOCODE_TTS_DEVICE") or "").strip().lower()
    cuda_ok = bool(torch.cuda.is_available())
    if pref in ("cpu",):
        usar_cuda = False
    elif pref in ("cuda", "cuda:0"):
        usar_cuda = cuda_ok
    else:
        usar_cuda = cuda_ok

    dispositivo = "cuda:0" if usar_cuda else "cpu"
    dtype = torch.bfloat16 if usar_cuda else torch.float32
    if not usar_cuda:
        logger.warning(
            "CUDA no disponible o no forzada; cargando Qwen3-TTS en CPU (dtype=float32, más lento)."
        )

    kwargs = dict(device_map=dispositivo, dtype=dtype, attn_implementation="sdpa")
    inicio = time.perf_counter()
    logger.info(
        "Cargando %s en %s (dtype=%s, sdpa, local_files_only=True)",
        identificador,
        dispositivo,
        "bfloat16" if usar_cuda else "float32",
    )
    try:
        modelo = Qwen3TTSModel.from_pretrained(identificador, local_files_only=True, **kwargs)
    except Exception as error:
        logger.warning(
            "Fallo la carga local_files_only=True (%s). Reintentando permitiendo descarga. "
            "Si no hay red, pre-descarga el modelo o define VIDEOCODE_TTS_MODEL a una ruta local.",
            error,
        )
        modelo = Qwen3TTSModel.from_pretrained(identificador, **kwargs)

    logger.info(
        "Modelo Qwen3-TTS listo en %s en %.2f s",
        dispositivo,
        time.perf_counter() - inicio,
    )
    return modelo


def crear_prompt(modelo, ruta_referencia: str, texto_referencia: str):
    """Construye una única vez el prompt de clonación de voz."""
    import numpy as np
    import soundfile as sf

    ruta = os.path.abspath(ruta_referencia)
    if not os.path.isfile(ruta):
        raise FileNotFoundError(f"Audio de referencia no encontrado: {ruta}")

    datos, frecuencia = sf.read(ruta, dtype="float32", always_2d=True)
    audio = datos.mean(axis=1).astype(np.float32)
    texto = (texto_referencia or "").strip()
    solo_vector = not texto

    logger.info(
        "Creando prompt de clonación (x_vector_only=%s) desde %s",
        solo_vector,
        ruta,
    )
    return modelo.create_voice_clone_prompt(
        ref_audio=(audio, int(frecuencia)),
        ref_text=texto if not solo_vector else None,
        x_vector_only_mode=solo_vector,
    )


def recortar_silencio_extremos(
    audio,
    sr: int,
    umbral_db: float = -55.0,
    margen_inicio_ms: float = 60.0,
    margen_fin_ms: float = 110.0,
):
    """Recorta únicamente aire muerto largo al inicio/final protegiendo sibilantes suaves.

    Usa ventanas RMS cortas (10 ms, paso 5 ms) sin tocar pausas internas y aplica
    un micro-fade lineal suave de 6 ms en los bordes recortados.
    Devuelve `(audio_recortado, recorte_inicio_ms, recorte_fin_ms)`.
    """
    import numpy as np

    arr = np.asarray(audio, dtype=np.float32).reshape(-1)
    if arr.size == 0 or sr <= 0:
        return arr, 0.0, 0.0

    umbral = float(10.0 ** (float(umbral_db) / 20.0))
    win = max(1, int(round(sr * 0.010)))
    hop = max(1, int(round(sr * 0.005)))

    if arr.size < win:
        activos = np.flatnonzero(np.abs(arr) >= umbral)
        if activos.size == 0:
            return arr, 0.0, 0.0
        primer_muestra = int(activos[0])
        ultima_muestra = int(activos[-1]) + 1
    else:
        cs = np.concatenate(([0.0], np.cumsum(arr.astype(np.float64) ** 2)))
        inicios_win = np.arange(0, arr.size - win + 1, hop, dtype=np.int64)
        rms = np.sqrt(np.maximum(0.0, (cs[inicios_win + win] - cs[inicios_win]) / float(win)))
        activos = np.flatnonzero(rms >= umbral)
        if activos.size == 0:
            return arr, 0.0, 0.0
        primer_muestra = int(inicios_win[activos[0]])
        ultima_muestra = min(arr.size, int(inicios_win[activos[-1]]) + win)

    margen_ini = max(0, int(round(sr * float(margen_inicio_ms) / 1000.0)))
    margen_fin = max(0, int(round(sr * float(margen_fin_ms) / 1000.0)))
    inicio = max(0, primer_muestra - margen_ini)
    fin = min(arr.size, ultima_muestra + margen_fin)
    if inicio >= fin:
        return arr, 0.0, 0.0

    recortado = arr[inicio:fin].copy()
    n_fade = min(int(round(sr * 0.006)), recortado.size // 4)
    if n_fade > 1:
        if inicio > 0:
            recortado[:n_fade] *= np.linspace(0.0, 1.0, n_fade, dtype=np.float32)
        if fin < arr.size:
            recortado[-n_fade:] *= np.linspace(1.0, 0.0, n_fade, dtype=np.float32)

    rec_inicio_ms = (inicio / float(sr)) * 1000.0
    rec_fin_ms = ((arr.size - fin) / float(sr)) * 1000.0
    return recortado, rec_inicio_ms, rec_fin_ms


def resolver_config_recorte(lote: dict, tarea: dict) -> dict | None:
    """Devuelve parámetros de recorte si `recortarSilencio` está activo; si no, `None`."""
    valor = tarea.get("recortarSilencio")
    if valor is None:
        valor = lote.get("recortarSilencio")
    if not valor:
        return None
    if isinstance(valor, dict):
        return {
            "umbral_db": float(valor.get("umbralDb", -55.0)),
            "margen_inicio_ms": float(valor.get("margenInicioMs", 60.0)),
            "margen_fin_ms": float(valor.get("margenFinMs", 110.0)),
        }
    return {"umbral_db": -55.0, "margen_inicio_ms": 60.0, "margen_fin_ms": 110.0}


def resolver_semilla(lote: dict, tarea: dict) -> int | None:
    """Resuelve semilla determinista opcional (`int` o `'auto'` derivado del hash/id)."""
    valor = tarea.get("semilla")
    if valor is None:
        valor = lote.get("semilla")
    if valor is None or valor is False or valor == "":
        return None
    if isinstance(valor, str) and valor.strip().lower() == "auto":
        base = str(tarea.get("hash") or tarea.get("id") or tarea.get("texto") or "videocode")
        return int(hashlib.sha256(base.encode("utf-8")).hexdigest()[:8], 16) & 0x7FFFFFFF
    try:
        return int(valor) & 0x7FFFFFFF
    except (TypeError, ValueError):
        logger.warning("Semilla inválida ignorada (%r).", valor)
        return None


def filtrar_kwargs_generacion(modelo, lote: dict, tarea: dict) -> dict:
    """Inspecciona `modelo.generate_voice_clone` y filtra kwargs opcionales soportados."""
    mapa = (
        ("temperatura", "temperature", float),
        ("topP", "top_p", float),
        ("penalizacionRepeticion", "repetition_penalty", float),
        ("maxTokens", "max_new_tokens", int),
    )
    solicitados = {}
    for clave_es, clave_en, convertir in mapa:
        val = tarea.get(clave_es)
        if val is None:
            val = lote.get(clave_es)
        if val is not None:
            try:
                solicitados[clave_en] = convertir(val)
            except (TypeError, ValueError):
                logger.warning("Parámetro %s inválido (%r); se omite.", clave_es, val)

    if not solicitados:
        return {}

    try:
        firma = inspect.signature(modelo.generate_voice_clone)
        params = firma.parameters
        acepta_var_kw = any(p.kind == inspect.Parameter.VAR_KEYWORD for p in params.values())
    except (TypeError, ValueError):
        params = {}
        acepta_var_kw = False

    aceptados = {}
    for k, v in solicitados.items():
        if acepta_var_kw or k in params:
            aceptados[k] = v
        else:
            logger.warning(
                "generate_voice_clone no acepta el parámetro '%s' en esta versión de qwen_tts; se omite.",
                k,
            )
    return aceptados


def generar_tarea(modelo, prompt, tarea: dict, idioma_defecto: str, lote: dict, torch) -> None:
    """Sintetiza una tarea individual y guarda el WAV en PCM_16."""
    import numpy as np
    import soundfile as sf

    identificador = tarea.get("id", "")
    texto = (tarea.get("texto") or "").strip()
    salida = os.path.abspath(tarea.get("salidaWav", ""))
    idioma = traducir_idioma(tarea.get("idioma") or idioma_defecto)
    hash_beat = tarea.get("hash")

    if not texto:
        logger.info("Beat %s sin texto; no se sintetiza voz.", identificador)
        return

    if not salida:
        raise ValueError(f"Beat {identificador}: falta salidaWav.")

    carpeta = os.path.dirname(salida)
    if carpeta:
        os.makedirs(carpeta, exist_ok=True)

    semilla = resolver_semilla(lote, tarea)
    if semilla is not None:
        torch.manual_seed(semilla)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(semilla)

    kwargs_extra = filtrar_kwargs_generacion(modelo, lote, tarea)

    inicio = time.perf_counter()
    wavs, frecuencia = modelo.generate_voice_clone(
        text=texto,
        language=idioma,
        voice_clone_prompt=prompt,
        **kwargs_extra,
    )
    wav = np.asarray(wavs[0], dtype=np.float32).reshape(-1)
    if wav.size == 0:
        raise RuntimeError(f"Beat {identificador}: Qwen3-TTS devolvió audio vacío.")

    cfg_recorte = resolver_config_recorte(lote, tarea)
    if cfg_recorte is not None:
        wav, rec_ini_ms, rec_fin_ms = recortar_silencio_extremos(wav, int(frecuencia), **cfg_recorte)
        logger.info(
            "[recorte_tts] id=%s inicio_ms=%.1f fin_ms=%.1f",
            identificador,
            rec_ini_ms,
            rec_fin_ms,
        )

    # Escritura atómica: no dejar un WAV parcial que la caché pueda reusar.
    tmp_salida = salida + ".parcial"
    sf.write(tmp_salida, wav, int(frecuencia), subtype="PCM_16", format="WAV")
    os.replace(tmp_salida, salida)

    duracion = wav.size / float(frecuencia)
    logger.info(
        "Beat %s generado: %.3f s en %.2f s (%s)",
        identificador,
        duracion,
        time.perf_counter() - inicio,
        os.path.basename(salida),
    )
    responder(
        {
            "tipo": "beat_ok",
            "id": identificador,
            "archivo": os.path.basename(salida),
            "duracionSeg": round(duracion, 6),
            "hash": hash_beat,
        }
    )


def main() -> int:
    analizador = argparse.ArgumentParser(
        description="Genera voces incrementales por lote con Qwen3-TTS."
    )
    analizador.add_argument("--entrada", required=True, help="Ruta al JSON del lote.")
    argumentos = analizador.parse_args()

    # utf-8-sig acepta tanto archivos normales como los escritos con BOM por PowerShell.
    with open(argumentos.entrada, "r", encoding="utf-8-sig") as archivo:
        lote = json.load(archivo)

    tareas = lote.get("tareas") or []
    if not tareas:
        logger.info("Lote sin tareas pendientes: se omite la carga del modelo.")
        responder({"tipo": "inicio", "total": 0, "modelo": lote.get("modelo") or MODELO_POR_DEFECTO})
        return 0

    import torch

    errores = 0
    identificador_modelo = (
        lote.get("modelo")
        or os.environ.get("VIDEOCODE_TTS_MODEL")
        or MODELO_POR_DEFECTO
    )
    try:
        modelo = cargar_modelo(torch, identificador_modelo)
        prompts_por_referencia: dict[tuple[str, str], object] = {}

        def obtener_prompt_cacheado(ruta_ref: str, texto_ref: str):
            clave = (os.path.abspath(ruta_ref), (texto_ref or "").strip())
            if clave not in prompts_por_referencia:
                prompts_por_referencia[clave] = crear_prompt(modelo, clave[0], clave[1])
            return prompts_por_referencia[clave]

        ref_global_wav = (lote.get("referenciaWav") or "").strip()
        ref_global_txt = (lote.get("textoReferencia") or "").strip()
        idioma = traducir_idioma(lote.get("idioma"))
        logger.info("Generando %d tareas incrementales con idioma=%s", len(tareas), idioma)
        responder({"tipo": "inicio", "total": len(tareas), "modelo": identificador_modelo})

        for tarea in tareas:
            identificador = tarea.get("id", "")
            ref_wav = (tarea.get("referenciaWav") or "").strip() or ref_global_wav
            ref_txt = (
                tarea.get("textoReferencia")
                if tarea.get("textoReferencia") is not None
                else ref_global_txt
            )
            generado = False
            for intento in (1, 2):
                try:
                    prompt_tarea = obtener_prompt_cacheado(ref_wav, ref_txt)
                    generar_tarea(modelo, prompt_tarea, tarea, idioma, lote, torch)
                    generado = True
                    break
                except Exception as error:
                    if intento == 1:
                        # Reintento único por beat tras liberar VRAM (evita fallos transitorios CUDA/OOM).
                        logger.warning(
                            "Fallo transitorio en beat %s (intento 1/2): %s. Reintentando.",
                            identificador,
                            error,
                        )
                        if torch.cuda.is_available():
                            torch.cuda.empty_cache()
                        continue
                    errores += 1
                    logger.exception("Fallo al generar el beat %s", identificador)
                    responder(
                        {
                            "tipo": "beat_error",
                            "id": identificador,
                            "mensaje": str(error),
                        }
                    )
            # Liberar VRAM entre beats reduce fragmentación en GPUs con poca memoria (p. ej. 4 GB).
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
            if not generado and identificador:
                logger.warning("Beat %s no quedó generado tras reintentos.", identificador)
    finally:
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            logger.info("Caché de CUDA liberada.")

    logger.info("Worker por lote finalizado (errores=%d).", errores)
    return 1 if errores > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
