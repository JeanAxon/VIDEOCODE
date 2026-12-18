"""Worker por lote de Qwen3-TTS para VIDEOCODE.

Lee un archivo JSON con únicamente los beats que requieren síntesis incremental,
carga el modelo una sola vez en cuda:0 y emite exclusivamente líneas JSON de
progreso por stdout. Todos los logs de torch, qwen_tts y del worker se redirigen
a stderr para no ensuciar el canal de control.
"""

from __future__ import annotations

import argparse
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


def generar_tarea(modelo, prompt, tarea: dict, idioma_defecto: str) -> None:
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
    inicio = time.perf_counter()
    wavs, frecuencia = modelo.generate_voice_clone(
        text=texto,
        language=idioma,
        voice_clone_prompt=prompt,
    )
    wav = np.asarray(wavs[0], dtype=np.float32).reshape(-1)
    if wav.size == 0:
        raise RuntimeError(f"Beat {identificador}: Qwen3-TTS devolvió audio vacío.")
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
        prompt = crear_prompt(
            modelo,
            lote.get("referenciaWav", ""),
            lote.get("textoReferencia", ""),
        )
        idioma = traducir_idioma(lote.get("idioma"))
        logger.info("Generando %d tareas incrementales con idioma=%s", len(tareas), idioma)
        responder({"tipo": "inicio", "total": len(tareas), "modelo": identificador_modelo})

        for tarea in tareas:
            identificador = tarea.get("id", "")
            generado = False
            for intento in (1, 2):
                try:
                    generar_tarea(modelo, prompt, tarea, idioma)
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
