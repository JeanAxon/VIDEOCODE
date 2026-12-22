"""Worker por lote de Kokoro ONNX para VIDEOCODE (`scripts/tts_kokoro.py`).

Implementa el mismo protocolo JSONL que `scripts/tts_qwen3.py`:
- CLI: `--entrada <ruta_lote.json>`
- Redirección de logs a stderr (`sys.stdout = sys.stderr`)
- Eventos JSONL en `_STDOUT_REAL`: `inicio`, `beat_ok`, `beat_error`
- Escritura atómica de WAV `PCM_16` mono a 24 kHz.
"""

from __future__ import annotations

import argparse
import json
import logging
import os
import sys
import time
import warnings

# Guardar stdout original exclusivamente para el protocolo JSONL.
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
    format="[tts_kokoro] %(asctime)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("tts_kokoro")

RAIZ_REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CARPETA_MODELO_DEFECTO = os.path.join(RAIZ_REPO, "libreria", "audio", "modelos", "kokoro")

IDIOMAS_KOKORO = {
    "es": "es",
    "esp": "es",
    "español": "es",
    "spanish": "es",
    "en": "en-us",
    "en-us": "en-us",
    "english": "en-us",
    "fr": "fr-fr",
    "french": "fr-fr",
    "it": "it",
    "italian": "it",
    "pt": "pt-br",
    "portuguese": "pt-br",
}

VOCES_DEFECTO_IDIOMA = {
    "es": "em_alex",
    "en-us": "af_heart",
    "fr-fr": "ff_siwis",
    "it": "if_sara",
    "pt-br": "pf_dora",
}


def responder(datos: dict) -> None:
    """Escribe una línea JSONL en el stdout original."""
    _STDOUT_REAL.write(json.dumps(datos, ensure_ascii=False) + "\n")
    _STDOUT_REAL.flush()


def mapear_idioma_kokoro(valor: str | None) -> str:
    limpio = (valor or "es").strip().lower()
    return IDIOMAS_KOKORO.get(limpio, "es")


def recortar_silencio_extremos(
    audio,
    sr: int,
    umbral_db: float = -55.0,
    margen_inicio_ms: float = 60.0,
    margen_fin_ms: float = 110.0,
):
    """Recorta aire muerto largo en los extremos protegiendo sibilantes suaves.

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


def resolver_archivos_kokoro(lote: dict) -> tuple[str, str]:
    """Resuelve `(ruta_onnx, ruta_voices)` desde lote → VIDEOCODE_KOKORO_DIR → libreria/audio/modelos/kokoro/."""
    ruta_lote = (lote.get("rutaModeloKokoro") or "").strip()
    ruta_env = (os.environ.get("VIDEOCODE_KOKORO_DIR") or "").strip()
    base = ruta_lote or ruta_env or CARPETA_MODELO_DEFECTO
    if not os.path.isabs(base):
        base = os.path.abspath(os.path.join(RAIZ_REPO, base))

    if os.path.isfile(base) and base.lower().endswith(".onnx"):
        ruta_onnx = base
        ruta_voces = os.path.join(os.path.dirname(base), "voices-v1.0.bin")
    else:
        ruta_onnx = os.path.join(base, "kokoro-v1.0.onnx")
        ruta_voces = os.path.join(base, "voices-v1.0.bin")

    return ruta_onnx, ruta_voces


def reportar_error_lote(tareas: list[dict], mensaje: str) -> None:
    logger.error("%s", mensaje)
    for tarea in tareas:
        responder(
            {
                "tipo": "beat_error",
                "id": tarea.get("id", ""),
                "mensaje": mensaje,
            }
        )


def main() -> int:
    analizador = argparse.ArgumentParser(
        description="Genera voces incrementales por lote con Kokoro ONNX."
    )
    analizador.add_argument("--entrada", required=True, help="Ruta al JSON del lote.")
    argumentos = analizador.parse_args()

    with open(argumentos.entrada, "r", encoding="utf-8-sig") as archivo:
        lote = json.load(archivo)

    tareas = lote.get("tareas") or []
    if not tareas:
        logger.info("Lote sin tareas pendientes: se omite la carga de Kokoro ONNX.")
        responder({"tipo": "inicio", "total": 0, "modelo": "kokoro-v1.0.onnx"})
        return 0

    try:
        from kokoro_onnx import Kokoro
    except ImportError:
        mensaje = (
            "Falta el paquete `kokoro-onnx` en el entorno Python activo. "
            "Instálalo en `.venv_qwen3` (pip install kokoro-onnx) o usa `motor: 'qwen3tts'`."
        )
        reportar_error_lote(tareas, mensaje)
        return 1

    ruta_onnx, ruta_voces = resolver_archivos_kokoro(lote)
    faltantes = [r for r in (ruta_onnx, ruta_voces) if not os.path.isfile(r)]
    if faltantes:
        mensaje = (
            "Faltan archivos del modelo Kokoro ONNX: "
            + ", ".join(faltantes)
            + ". Descarga `kokoro-v1.0.onnx` y `voices-v1.0.bin` en `libreria/audio/modelos/kokoro/` "
            + "o define `VIDEOCODE_KOKORO_DIR` / `voz.rutaModeloKokoro`."
        )
        reportar_error_lote(tareas, mensaje)
        return 1

    import numpy as np
    import soundfile as sf

    inicio_carga = time.perf_counter()
    logger.info("Cargando Kokoro ONNX desde %s", ruta_onnx)
    kokoro = Kokoro(ruta_onnx, ruta_voces)
    logger.info("Kokoro ONNX listo en %.2f s", time.perf_counter() - inicio_carga)

    idioma_lote = mapear_idioma_kokoro(lote.get("idioma"))
    voz_defecto = (lote.get("vozKokoro") or "").strip() or VOCES_DEFECTO_IDIOMA.get(idioma_lote, "em_alex")
    velocidad_lote = float(lote.get("velocidadBase") if lote.get("velocidadBase") is not None else 1.0)

    responder({"tipo": "inicio", "total": len(tareas), "modelo": os.path.basename(ruta_onnx)})

    errores = 0
    for tarea in tareas:
        identificador = tarea.get("id", "")
        texto = (tarea.get("texto") or "").strip()
        salida = os.path.abspath(tarea.get("salidaWav", ""))
        hash_beat = tarea.get("hash")

        if not texto:
            logger.info("Beat %s sin texto; no se sintetiza voz.", identificador)
            continue

        try:
            if not salida:
                raise ValueError(f"Beat {identificador}: falta salidaWav.")
            carpeta = os.path.dirname(salida)
            if carpeta:
                os.makedirs(carpeta, exist_ok=True)

            idioma = mapear_idioma_kokoro(tarea.get("idioma") or idioma_lote)
            voz_actual = (tarea.get("vozKokoro") or "").strip() or voz_defecto
            velocidad = float(tarea.get("velocidadBase") if tarea.get("velocidadBase") is not None else velocidad_lote)

            t0 = time.perf_counter()
            muestras, frecuencia = kokoro.create(texto, voice=voz_actual, speed=velocidad, lang=idioma)
            wav = np.asarray(muestras, dtype=np.float32).reshape(-1)
            if wav.size == 0:
                raise RuntimeError(f"Beat {identificador}: Kokoro ONNX devolvió audio vacío.")

            cfg_recorte = resolver_config_recorte(lote, tarea)
            if cfg_recorte is not None:
                wav, rec_ini_ms, rec_fin_ms = recortar_silencio_extremos(wav, int(frecuencia), **cfg_recorte)
                logger.info(
                    "[recorte_tts] id=%s inicio_ms=%.1f fin_ms=%.1f",
                    identificador,
                    rec_ini_ms,
                    rec_fin_ms,
                )

            tmp_salida = salida + ".parcial"
            sf.write(tmp_salida, wav, int(frecuencia), subtype="PCM_16", format="WAV")
            os.replace(tmp_salida, salida)

            duracion = wav.size / float(frecuencia)
            logger.info(
                "Beat %s generado con Kokoro (%s, %.2fx): %.3f s en %.2f s",
                identificador,
                voz_actual,
                velocidad,
                duracion,
                time.perf_counter() - t0,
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
        except Exception as error:
            errores += 1
            logger.exception("Fallo al generar el beat %s con Kokoro ONNX", identificador)
            responder(
                {
                    "tipo": "beat_error",
                    "id": identificador,
                    "mensaje": str(error),
                }
            )

    logger.info("Worker Kokoro ONNX finalizado (errores=%d).", errores)
    return 1 if errores > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
