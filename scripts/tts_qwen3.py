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
UMBRAL_VRAM_BAJA_BYTES = 6 * (1024 ** 3)
INTERVALO_LIMPIEZA_VRAM = 20


def _leer_max_lote_tts() -> int:
    """Lee el tamaño máximo de micro-lote desde `VIDEOCODE_TTS_BATCH` (por defecto 4)."""
    valor = (os.environ.get("VIDEOCODE_TTS_BATCH", "4") or "4").strip()
    try:
        return max(1, int(valor))
    except ValueError:
        return 4


MAX_LOTE_TTS = _leer_max_lote_tts()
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


def guardar_wav_tarea(
    audio_crudo,
    frecuencia: int,
    identificador: str,
    salida: str,
    hash_beat,
    cfg_recorte: dict | None,
    duracion_inferencia_seg: float,
) -> None:
    """Aplica recorte opcional de silencio, escribe WAV PCM_16 atómicamente y emite `beat_ok`."""
    import numpy as np
    import soundfile as sf

    wav = np.asarray(audio_crudo, dtype=np.float32).reshape(-1)
    if wav.size == 0:
        raise RuntimeError(f"Beat {identificador}: Qwen3-TTS devolvió audio vacío.")

    carpeta = os.path.dirname(salida)
    if carpeta:
        os.makedirs(carpeta, exist_ok=True)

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
        duracion_inferencia_seg,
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


def generar_tarea(modelo, prompt, tarea: dict, idioma_defecto: str, lote: dict, torch) -> bool:
    """Sintetiza una tarea individual y guarda el WAV en PCM_16. Devuelve True si generó voz."""
    identificador = tarea.get("id", "")
    texto = (tarea.get("texto") or "").strip()
    salida_cruda = (tarea.get("salidaWav") or "").strip()
    salida = os.path.abspath(salida_cruda) if salida_cruda else ""
    idioma = traducir_idioma(tarea.get("idioma") or idioma_defecto)
    hash_beat = tarea.get("hash")

    if not texto:
        logger.info("Beat %s sin texto; no se sintetiza voz.", identificador)
        return False

    if not salida:
        raise ValueError(f"Beat {identificador}: falta salidaWav.")

    semilla = resolver_semilla(lote, tarea)
    if semilla is not None:
        torch.manual_seed(semilla)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(semilla)

    kwargs_extra = filtrar_kwargs_generacion(modelo, lote, tarea)
    cfg_recorte = resolver_config_recorte(lote, tarea)

    inicio = time.perf_counter()
    wavs, frecuencia = modelo.generate_voice_clone(
        text=texto,
        language=idioma,
        voice_clone_prompt=prompt,
        **kwargs_extra,
    )
    guardar_wav_tarea(
        audio_crudo=wavs[0],
        frecuencia=int(frecuencia),
        identificador=identificador,
        salida=salida,
        hash_beat=hash_beat,
        cfg_recorte=cfg_recorte,
        duracion_inferencia_seg=time.perf_counter() - inicio,
    )
    return True


def preparar_descriptor_tarea(
    modelo,
    tarea: dict,
    idioma_defecto: str,
    ref_global_wav: str,
    ref_global_txt: str,
    lote: dict,
) -> dict:
    """Normaliza parámetros de una tarea para decidir si puede agruparse en micro-lote."""
    texto = (tarea.get("texto") or "").strip()
    salida_cruda = (tarea.get("salidaWav") or "").strip()
    salida = os.path.abspath(salida_cruda) if salida_cruda else ""
    ref_wav_bruto = (tarea.get("referenciaWav") or "").strip() or ref_global_wav
    ref_wav = os.path.abspath(ref_wav_bruto) if ref_wav_bruto else ""
    ref_txt_bruto = (
        tarea.get("textoReferencia")
        if tarea.get("textoReferencia") is not None
        else ref_global_txt
    )
    ref_txt = (ref_txt_bruto or "").strip()
    idioma = traducir_idioma(tarea.get("idioma") or idioma_defecto)
    kwargs_extra = filtrar_kwargs_generacion(modelo, lote, tarea)
    cfg_recorte = resolver_config_recorte(lote, tarea)
    semilla = resolver_semilla(lote, tarea)

    agrupable = bool(texto and salida and ref_wav and semilla is None)
    clave_lote = (
        ref_wav,
        ref_txt,
        idioma,
        tuple(sorted(kwargs_extra.items())),
        tuple(sorted(cfg_recorte.items())) if cfg_recorte is not None else None,
    )
    return {
        "tarea": tarea,
        "id": tarea.get("id", ""),
        "texto": texto,
        "salida": salida,
        "hash": tarea.get("hash"),
        "ref_wav": ref_wav,
        "ref_txt": ref_txt,
        "idioma": idioma,
        "kwargs_extra": kwargs_extra,
        "cfg_recorte": cfg_recorte,
        "semilla": semilla,
        "agrupable": agrupable,
        "clave_lote": clave_lote,
    }


def _preferir_idioma_escalar_en_lote(modelo) -> bool:
    """Inspecciona la firma de `generate_voice_clone` para saber si `language` solo declara `str`."""
    try:
        firma = inspect.signature(modelo.generate_voice_clone)
        parametro = firma.parameters.get("language")
        if parametro is None or parametro.annotation is inspect.Parameter.empty:
            return False
        anotacion = str(parametro.annotation).lower()
        if (
            "str" in anotacion
            and "list" not in anotacion
            and "sequence" not in anotacion
            and "iterable" not in anotacion
        ):
            return True
    except (TypeError, ValueError):
        pass
    return False


def intentar_micro_lote(modelo, obtener_prompt_cacheado, grupo: list[dict]) -> tuple[int, bool]:
    """Intenta sintetizar un micro-lote (`len(grupo) > 1`).

    Devuelve `(tareas_guardadas, exito_completo)`. Si `generate_voice_clone` no soporta
    listas o lanza cualquier excepción, permite caer sin pérdida al bucle individual 1x1.
    """
    import numpy as np

    cantidad = len(grupo)
    primero = grupo[0]
    textos = [elemento["texto"] for elemento in grupo]
    idioma = primero["idioma"]
    kwargs_extra = primero["kwargs_extra"]
    cfg_recorte = primero["cfg_recorte"]

    idioma_escalar = _preferir_idioma_escalar_en_lote(modelo)
    idioma_primario = idioma if idioma_escalar else [idioma] * cantidad
    idioma_alterno = [idioma] * cantidad if idioma_escalar else idioma

    inicio = time.perf_counter()
    try:
        prompt = obtener_prompt_cacheado(primero["ref_wav"], primero["ref_txt"])
        try:
            wavs, frecuencia = modelo.generate_voice_clone(
                text=textos,
                language=idioma_primario,
                voice_clone_prompt=prompt,
                **kwargs_extra,
            )
        except (TypeError, ValueError):
            prompt_alt = prompt * cantidad if isinstance(prompt, list) and len(prompt) == 1 else prompt
            wavs, frecuencia = modelo.generate_voice_clone(
                text=textos,
                language=idioma_alterno,
                voice_clone_prompt=prompt_alt,
                **kwargs_extra,
            )

        if wavs is None:
            raise RuntimeError("generate_voice_clone devolvió None en modo micro-lote.")
        if isinstance(wavs, np.ndarray) and wavs.ndim == 1 and wavs.dtype != object:
            raise RuntimeError("generate_voice_clone devolvió un único vector 1D en lugar de una lista.")
        if len(wavs) != cantidad:
            raise RuntimeError(
                f"Longitud de salida del micro-lote ({len(wavs)}) distinta al grupo ({cantidad})."
            )

        audios_validados = []
        for elemento, wav_bruto in zip(grupo, wavs):
            muestras = np.asarray(wav_bruto, dtype=np.float32).reshape(-1)
            if muestras.size == 0:
                raise RuntimeError(f"Beat {elemento['id']}: audio vacío en micro-lote.")
            audios_validados.append(muestras)
    except Exception as error:
        identificadores_grupo = ", ".join(str(elemento["id"]) for elemento in grupo)
        logger.warning(
            "Micro-lote TTS no soportado o falló para [%s] (%s); cayendo a síntesis individual 1x1.",
            identificadores_grupo,
            error,
        )
        return 0, False

    tiempo_por_item = (time.perf_counter() - inicio) / float(cantidad)
    guardados = 0
    try:
        for elemento, muestras in zip(grupo, audios_validados):
            guardar_wav_tarea(
                audio_crudo=muestras,
                frecuencia=int(frecuencia),
                identificador=elemento["id"],
                salida=elemento["salida"],
                hash_beat=elemento["hash"],
                cfg_recorte=cfg_recorte,
                duracion_inferencia_seg=tiempo_por_item,
            )
            guardados += 1
    except Exception as error_escritura:
        logger.warning(
            "Fallo al escribir elemento %d/%d del micro-lote (%s); reintentando restantes en 1x1.",
            guardados + 1,
            cantidad,
            error_escritura,
        )
        return guardados, False

    logger.info(
        "Micro-lote de %d tareas sintetizado en %.2f s.",
        cantidad,
        time.perf_counter() - inicio,
    )
    return guardados, True


def detectar_vram_baja(torch) -> bool:
    """Devuelve True si la GPU activa tiene menos de 6 GiB de VRAM total."""
    if not torch.cuda.is_available():
        return False
    try:
        return bool(torch.cuda.get_device_properties(0).total_memory < UMBRAL_VRAM_BAJA_BYTES)
    except Exception:
        return False


def registrar_avance_vram(
    torch,
    tareas_previas: int,
    nuevas_generadas: int,
    vram_baja: bool,
) -> int:
    """Limpia caché CUDA en flujo normal solo si la GPU tiene < 6 GiB de VRAM o cada 20 tareas."""
    if nuevas_generadas <= 0:
        return tareas_previas
    total_actual = tareas_previas + nuevas_generadas
    cruzo_intervalo = (tareas_previas // INTERVALO_LIMPIEZA_VRAM) < (
        total_actual // INTERVALO_LIMPIEZA_VRAM
    )
    if torch.cuda.is_available() and (vram_baja or cruzo_intervalo):
        torch.cuda.empty_cache()
    return total_actual


def ejecutar_tarea_con_reintento(
    modelo,
    obtener_prompt_cacheado,
    descriptor: dict,
    idioma_defecto: str,
    lote: dict,
    torch,
) -> tuple[bool, bool]:
    """Ejecuta una tarea individual con 1 reintento tras limpiar caché CUDA.

    Devuelve `(sin_error, sintetizo_audio)`.
    """
    tarea = descriptor["tarea"]
    identificador = descriptor["id"]
    ref_wav = tarea.get("referenciaWav") or ""
    ref_wav = ref_wav.strip() or descriptor["ref_wav"]
    ref_txt = descriptor["ref_txt"]

    for intento in (1, 2):
        try:
            prompt_tarea = obtener_prompt_cacheado(ref_wav, ref_txt)
            sintetizo = generar_tarea(modelo, prompt_tarea, tarea, idioma_defecto, lote, torch)
            return True, sintetizo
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
            logger.exception("Fallo al generar el beat %s", identificador)
            responder(
                {
                    "tipo": "beat_error",
                    "id": identificador,
                    "mensaje": str(error),
                }
            )
            if identificador:
                logger.warning("Beat %s no quedó generado tras reintentos.", identificador)
            return False, False
    return False, False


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
        vram_baja = detectar_vram_baja(torch)
        soporta_lote = MAX_LOTE_TTS > 1
        tareas_generadas = 0
        logger.info(
            "Generando %d tareas incrementales con idioma=%s (max_lote=%d, vram_baja=%s)",
            len(tareas),
            idioma,
            MAX_LOTE_TTS,
            vram_baja,
        )
        responder({"tipo": "inicio", "total": len(tareas), "modelo": identificador_modelo})

        descriptores = [
            preparar_descriptor_tarea(modelo, tarea, idioma, ref_global_wav, ref_global_txt, lote)
            for tarea in tareas
        ]
        indice = 0
        total_tareas = len(descriptores)
        while indice < total_tareas:
            actual = descriptores[indice]
            if soporta_lote and MAX_LOTE_TTS > 1 and actual["agrupable"]:
                grupo = [actual]
                siguiente = indice + 1
                while siguiente < total_tareas and len(grupo) < MAX_LOTE_TTS:
                    candidato = descriptores[siguiente]
                    if candidato["agrupable"] and candidato["clave_lote"] == actual["clave_lote"]:
                        grupo.append(candidato)
                        siguiente += 1
                    else:
                        break

                if len(grupo) > 1:
                    indice = siguiente
                    guardadas_lote, ok_lote = intentar_micro_lote(
                        modelo=modelo,
                        obtener_prompt_cacheado=obtener_prompt_cacheado,
                        grupo=grupo,
                    )
                    if guardadas_lote > 0:
                        tareas_generadas = registrar_avance_vram(
                            torch, tareas_generadas, guardadas_lote, vram_baja
                        )
                    if ok_lote:
                        continue

                    soporta_lote = False
                    if torch.cuda.is_available():
                        torch.cuda.empty_cache()
                    for pendiente in grupo[guardadas_lote:]:
                        sin_error, sintetizo = ejecutar_tarea_con_reintento(
                            modelo, obtener_prompt_cacheado, pendiente, idioma, lote, torch
                        )
                        if not sin_error:
                            errores += 1
                        elif sintetizo:
                            tareas_generadas = registrar_avance_vram(
                                torch, tareas_generadas, 1, vram_baja
                            )
                    continue

            indice += 1
            sin_error, sintetizo = ejecutar_tarea_con_reintento(
                modelo, obtener_prompt_cacheado, actual, idioma, lote, torch
            )
            if not sin_error:
                errores += 1
            elif sintetizo:
                tareas_generadas = registrar_avance_vram(torch, tareas_generadas, 1, vram_baja)
    finally:
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            logger.info("Caché de CUDA liberada.")

    logger.info("Worker por lote finalizado (errores=%d).", errores)
    return 1 if errores > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
