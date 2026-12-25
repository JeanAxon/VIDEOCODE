"""Worker remoto de Qwen3-TTS usando el CLI oficial `google-colab-cli`.

Cero navegador, cero ngrok, cero URLs manuales y cero uso de GPU local:
  - Reutiliza (o crea automáticamente) la sesión `videocode` con GPU T4 en Google Colab.
  - Mantiene el modelo Qwen3-TTS y los prompts de clonación cargados en la VRAM del kernel
    entre llamadas consecutivas de `npm run audio`.
  - Crea los beats en grupos de hasta 6 (VIDEOCODE_TTS_GRUPO=1 vuelve al beat a beat).
  - Sube referencias y lote con `colab upload`, sintetiza con `colab exec`, y descarga
    los WAV atómicamente con `colab download`.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import os
import shutil
import subprocess
import sys
import tempfile
import time
import wave

# Guardar el stdout verdadero antes de redirigirlo. Solo se usa para JSONL.
_STDOUT_REAL = sys.stdout
sys.stdout = sys.stderr

if hasattr(sys.stdin, "reconfigure"):
    sys.stdin.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")
if hasattr(_STDOUT_REAL, "reconfigure"):
    _STDOUT_REAL.reconfigure(encoding="utf-8")

logging.basicConfig(
    stream=sys.stderr,
    level=logging.INFO,
    format="[tts_qwen3_colab] %(asctime)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("tts_qwen3_colab")

RAIZ_REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELO_POR_DEFECTO = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
SESION_DEFECTO = "videocode"
GPU_DEFECTO = "T4"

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
    _STDOUT_REAL.write(json.dumps(datos, ensure_ascii=False) + "\n")
    _STDOUT_REAL.flush()


def cargar_env_local() -> None:
    ruta = os.path.join(RAIZ_REPO, ".env.local")
    if not os.path.isfile(ruta):
        return
    try:
        with open(ruta, "r", encoding="utf-8-sig") as f:
            for linea_cruda in f:
                linea = linea_cruda.strip()
                if not linea or linea.startswith("#") or "=" not in linea:
                    continue
                clave, valor = linea.split("=", 1)
                clave = clave.strip()
                valor = valor.strip()
                if len(valor) >= 2 and valor[0] == valor[-1] and valor[0] in ("'", '"'):
                    valor = valor[1:-1]
                if clave and clave not in os.environ:
                    os.environ[clave] = valor
    except Exception as error:
        logger.warning("No se pudo leer .env.local: %s", error)


def resolver_colab_bin() -> str:
    candidatos = [
        os.environ.get("VIDEOCODE_COLAB_BIN"),
        shutil.which("colab"),
        os.path.expanduser("~/.local/bin/colab"),
    ]
    for c in candidatos:
        if c and os.path.isfile(c):
            return c
    raise FileNotFoundError(
        "No se encontró el ejecutable `colab`. Instálalo con: uv tool install google-colab-cli"
    )


def ejecutar_colab(
    colab_bin: str,
    args: list[str],
    timeout: int | None = None,
    check: bool = True,
    stdin_texto: str | None = None,
) -> subprocess.CompletedProcess:
    cmd = [colab_bin, *args]
    res = subprocess.run(cmd, input=stdin_texto, capture_output=True, text=True, timeout=timeout)
    if check and res.returncode != 0:
        detalle = (res.stderr or res.stdout or "").strip()
        raise RuntimeError(f"Error en `{' '.join(cmd)}`: {detalle}")
    return res


def notificar_vigilante(sesion: str) -> None:
    """Reinicia el temporizador de auto-apagado por inactividad (scripts/colab_vigilante.mjs)."""
    node_bin = shutil.which("node")
    script_vig = os.path.join(RAIZ_REPO, "scripts", "colab_vigilante.mjs")
    if not node_bin or not os.path.isfile(script_vig):
        return
    try:
        subprocess.run(
            [node_bin, script_vig, "tocar", f"--sesion={sesion}"],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
    except Exception:
        pass


def asegurar_sesion(colab_bin: str, sesion: str, gpu: str) -> None:
    """Reutiliza la sesión si está activa; si no existe, la crea automáticamente con GPU."""
    est = ejecutar_colab(colab_bin, ["status", "-s", sesion], timeout=30, check=False)
    if est.returncode == 0 and "not found" not in (est.stdout + est.stderr).lower():
        logger.info("Reutilizando sesión Colab existente: %s", sesion)
        return
    logger.info("Creando sesión Colab `%s` con GPU %s...", sesion, gpu)
    ejecutar_colab(colab_bin, ["new", "-s", sesion, "--gpu", gpu], timeout=180, check=True)
    logger.info("Sesión Colab `%s` lista con GPU %s.", sesion, gpu)


def traducir_idioma(valor: str | None) -> str:
    limpio = (valor or "Spanish").strip()
    return IDIOMAS.get(limpio.lower(), limpio)


def medir_duracion_wav(ruta: str) -> float:
    with wave.open(ruta, "rb") as w:
        sr = w.getframerate()
        return (w.getnframes() / float(sr)) if sr > 0 else 0.0


SCRIPT_REMOTO_TTS = r'''
import hashlib, inspect, json, os, subprocess, sys, time

os.makedirs("/content/vc_tts/refs", exist_ok=True)
os.makedirs("/content/vc_tts/out", exist_ok=True)

# 1. Instalar dependencias una sola vez por VM
try:
    import qwen_tts, soundfile, numpy  # noqa: F401
except ImportError:
    print("[colab-tts] Instalando qwen-tts, soundfile y numpy (una sola vez por sesión)...", flush=True)
    subprocess.check_call([sys.executable, "-m", "pip", "-q", "install", "-U", "qwen-tts", "soundfile", "numpy"])

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

with open("/content/vc_tts/lote_remoto.json", "r", encoding="utf-8") as f:
    lote = json.load(f)

modelo_id = lote["modelo"]

# 2. Mantener modelo y prompts en memoria del kernel entre ejecuciones
disp = "cuda:0" if torch.cuda.is_available() else "cpu"
# La T4 solo emula bfloat16: con float16 la voz sale casi el doble de rápido.
if disp == "cpu":
    dtype = torch.float32
else:
    dtype = torch.bfloat16 if torch.cuda.is_bf16_supported(including_emulation=False) else torch.float16
clave_modelo = f"{modelo_id}|{dtype}"
if globals().get("_VC_MODELO_ID") != clave_modelo or globals().get("_VC_MODELO") is None:
    t0 = time.perf_counter()
    _VC_MODELO = None
    _VC_PROMPTS = {}
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
    gpu_nom = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "cpu"
    print(f"[colab-tts] Cargando {modelo_id} en {disp} ({gpu_nom})...", flush=True)
    _VC_MODELO = Qwen3TTSModel.from_pretrained(
        modelo_id, device_map=disp, dtype=dtype, attn_implementation="sdpa"
    )
    _VC_MODELO_ID = clave_modelo
    _VC_PROMPTS = {}
    print(f"[colab-tts] Modelo listo en {time.perf_counter() - t0:.2f} s", flush=True)

def _recortar_silencio(audio, sr, umbral_db=-55.0, margen_inicio_ms=60.0, margen_fin_ms=110.0):
    arr = np.asarray(audio, dtype=np.float32).reshape(-1)
    if arr.size == 0 or sr <= 0:
        return arr
    umbral = float(10.0 ** (float(umbral_db) / 20.0))
    win = max(1, int(round(sr * 0.010)))
    hop = max(1, int(round(sr * 0.005)))
    if arr.size < win:
        activos = np.flatnonzero(np.abs(arr) >= umbral)
        if activos.size == 0:
            return arr
        p0, p1 = int(activos[0]), int(activos[-1]) + 1
    else:
        cs = np.concatenate(([0.0], np.cumsum(arr.astype(np.float64) ** 2)))
        inis = np.arange(0, arr.size - win + 1, hop, dtype=np.int64)
        rms = np.sqrt(np.maximum(0.0, (cs[inis + win] - cs[inis]) / float(win)))
        activos = np.flatnonzero(rms >= umbral)
        if activos.size == 0:
            return arr
        p0 = int(inis[activos[0]])
        p1 = min(arr.size, int(inis[activos[-1]]) + win)
    mi = max(0, int(round(sr * float(margen_inicio_ms) / 1000.0)))
    mf = max(0, int(round(sr * float(margen_fin_ms) / 1000.0)))
    i0, i1 = max(0, p0 - mi), min(arr.size, p1 + mf)
    if i0 >= i1:
        return arr
    rec = arr[i0:i1].copy()
    nf = min(int(round(sr * 0.006)), rec.size // 4)
    if nf > 1:
        if i0 > 0:
            rec[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        if i1 < arr.size:
            rec[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
    return rec

def _semilla(tarea):
    v = tarea.get("semilla")
    if v is None:
        v = lote.get("semilla")
    if v is None or v is False or v == "":
        return None
    if isinstance(v, str) and v.strip().lower() == "auto":
        base = str(tarea.get("hash") or tarea.get("id") or tarea.get("texto") or "videocode")
        return int(hashlib.sha256(base.encode("utf-8")).hexdigest()[:8], 16) & 0x7FFFFFFF
    try:
        return int(v) & 0x7FFFFFFF
    except Exception:
        return None

def _kwargs_extra(tarea):
    mapa = (
        ("temperatura", "temperature", float),
        ("topP", "top_p", float),
        ("penalizacionRepeticion", "repetition_penalty", float),
        ("maxTokens", "max_new_tokens", int),
    )
    sol = {}
    for ke, kn, conv in mapa:
        v = tarea.get(ke)
        if v is None:
            v = lote.get(ke)
        if v is not None:
            try:
                sol[kn] = conv(v)
            except Exception:
                pass
    if not sol:
        return {}
    params = inspect.signature(_VC_MODELO.generate_voice_clone).parameters
    var_kw = any(p.kind == inspect.Parameter.VAR_KEYWORD for p in params.values())
    return {k: v for k, v in sol.items() if var_kw or k in params}

def _obtener_prompt(ref_id, ref_ruta, ref_txt):
    if ref_id not in _VC_PROMPTS:
        datos, sr = sf.read(ref_ruta, dtype="float32", always_2d=True)
        audio = datos.mean(axis=1).astype(np.float32)
        txt = (ref_txt or "").strip()
        solo_vec = not txt
        _VC_PROMPTS[ref_id] = _VC_MODELO.create_voice_clone_prompt(
            ref_audio=(audio, int(sr)),
            ref_text=txt if not solo_vec else None,
            x_vector_only_mode=solo_vec,
        )
    return _VC_PROMPTS[ref_id]

def _guardar(tarea, wav, sr):
    wav = np.asarray(wav, dtype=np.float32).reshape(-1)
    if wav.size == 0:
        raise RuntimeError("Audio vacío devuelto por Qwen3-TTS")
    rec = tarea.get("recortarSilencio")
    if rec is None:
        rec = lote.get("recortarSilencio")
    if rec:
        if isinstance(rec, dict):
            wav = _recortar_silencio(
                wav, int(sr),
                umbral_db=float(rec.get("umbralDb", -55.0)),
                margen_inicio_ms=float(rec.get("margenInicioMs", 60.0)),
                margen_fin_ms=float(rec.get("margenFinMs", 110.0)),
            )
        else:
            wav = _recortar_silencio(wav, int(sr))
    sf.write(tarea["outRemoto"], wav, int(sr), subtype="PCM_16", format="WAV")
    return round(wav.size / float(sr), 6)

def _sintetizar(grupo):
    """Crea a la vez los beats del grupo. Si algo falla lanza el error y no se da por hecho ninguno."""
    t0 = time.perf_counter()
    prompts, extra, semillas = [], {}, []
    for t in grupo:
        prompts.extend(_obtener_prompt(t["refId"], t["refRemoto"], t.get("textoReferencia", "")))
        for k, v in _kwargs_extra(t).items():
            extra[k] = max(v, extra[k]) if k == "max_new_tokens" and k in extra else v
        semillas.append(_semilla(t))
    if semillas[0] is not None:
        # Un beat solo conserva su semilla de siempre; un grupo usa una derivada de todas las suyas.
        sem = semillas[0] if len(grupo) == 1 else int(hashlib.sha256(repr(semillas).encode()).hexdigest()[:8], 16) & 0x7FFFFFFF
        torch.manual_seed(sem)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(sem)
    wavs, sr = _VC_MODELO.generate_voice_clone(
        text=[t["texto"].strip() for t in grupo],
        language=[t["idioma"] for t in grupo],
        voice_clone_prompt=prompts,
        **extra,
    )
    if len(wavs) != len(grupo):
        raise RuntimeError(f"Se pidieron {len(grupo)} voces y llegaron {len(wavs)}")
    hechos = [{"id": t["id"], "ok": True, "outRemoto": t["outRemoto"], "duracionSeg": _guardar(t, w, sr)} for t, w in zip(grupo, wavs)]
    seg = time.perf_counter() - t0
    print(f"[colab-tts] OK {', '.join(h['id'] for h in hechos)}: {sum(h['duracionSeg'] for h in hechos):.2f} s de voz en {seg:.2f} s", flush=True)
    return hechos

def _vaciar_gpu():
    if torch.cuda.is_available():
        torch.cuda.empty_cache()

def _agrupar(tareas, maximo):
    """Junta beats con los mismos ajustes y largo parecido. Los que fijan su semilla van solos: así se repiten igual."""
    clases = {}
    for t in tareas:
        sem = t.get("semilla") if t.get("semilla") is not None else lote.get("semilla")
        fija = sem not in (None, False, "") and str(sem).strip().lower() != "auto"
        ajustes = {k: v for k, v in _kwargs_extra(t).items() if k != "max_new_tokens"}
        clave = ("solo", t["id"]) if fija else ("grupo", t["refId"], json.dumps(ajustes, sort_keys=True))
        clases.setdefault(clave, []).append(t)
    grupos = []
    for lista in clases.values():
        lista.sort(key=lambda t: len(t["texto"]))
        grupos += [lista[i:i + maximo] for i in range(0, len(lista), maximo)]
    return grupos

# Seis a la vez caben con holgura en la T4; con once se roza el límite de memoria.
MAX_POR_GRUPO = max(1, int(lote.get("maxPorGrupo") or 6))
tareas = [t for t in lote["tareas"] if (t.get("texto") or "").strip()]
hechos = {}
for grupo in _agrupar(tareas, MAX_POR_GRUPO):
    if len(grupo) > 1:
        fallo = ""
        try:
            for h in _sintetizar(grupo):
                hechos[h["id"]] = h
        except Exception as err:
            fallo = str(err)[:200]
        _vaciar_gpu()
        if not fallo:
            continue
        print(f"[colab-tts] El grupo falló ({fallo}); sigo beat a beat.", flush=True)
    for tarea in grupo:
        for intento in (1, 2):
            fallo = ""
            try:
                hechos[tarea["id"]] = _sintetizar([tarea])[0]
            except Exception as err:
                fallo = str(err)
                hechos[tarea["id"]] = {"id": tarea["id"], "ok": False, "mensaje": fallo}
            _vaciar_gpu()
            if not fallo:
                break
resultados = [hechos[t["id"]] for t in tareas]

with open("/content/vc_tts/resultados.json", "w", encoding="utf-8") as f:
    json.dump({"modelo": modelo_id, "resultados": resultados}, f, ensure_ascii=False)
print("[colab-tts] Lote completado.", flush=True)
'''


def main() -> int:
    cargar_env_local()

    analizador = argparse.ArgumentParser(
        description="Worker de Qwen3-TTS en GPU de Google Colab vía google-colab-cli."
    )
    analizador.add_argument("--entrada", required=True, help="Ruta al JSON del lote.")
    argumentos = analizador.parse_args()

    with open(argumentos.entrada, "r", encoding="utf-8-sig") as archivo:
        lote = json.load(archivo)

    tareas = lote.get("tareas") or []
    modelo = (
        os.environ.get("VIDEOCODE_TTS_MODEL")
        or lote.get("modelo")
        or MODELO_POR_DEFECTO
    )

    if not tareas:
        logger.info("Lote sin tareas pendientes: no se requiere GPU de Colab.")
        responder({"tipo": "inicio", "total": 0, "modelo": modelo})
        return 0

    sesion = (os.environ.get("VIDEOCODE_COLAB_SESSION") or SESION_DEFECTO).strip()
    gpu = (os.environ.get("VIDEOCODE_COLAB_GPU") or GPU_DEFECTO).strip()
    colab_bin = resolver_colab_bin()
    asegurar_sesion(colab_bin, sesion, gpu)

    ref_global_wav = (lote.get("referenciaWav") or "").strip()
    ref_global_txt = (lote.get("textoReferencia") or "").strip()
    idioma_defecto = traducir_idioma(lote.get("idioma"))

    # Preparar referencias únicas y subirlas a la VM
    ejecutar_colab(
        colab_bin,
        ["exec", "-s", sesion],
        timeout=60,
        stdin_texto="import os\nos.makedirs('/content/vc_tts/refs', exist_ok=True)\nos.makedirs('/content/vc_tts/out', exist_ok=True)\n",
    )

    refs_subidas: dict[tuple[str, str], tuple[str, str]] = {}
    tareas_remotas = []
    mapa_salidas: dict[str, tuple[str, str | None]] = {}

    for idx, tarea in enumerate(tareas):
        tid = tarea.get("id", f"t_{idx}")
        texto = (tarea.get("texto") or "").strip()
        salida = os.path.abspath(tarea.get("salidaWav", ""))
        if not texto:
            continue
        if not salida:
            raise ValueError(f"Beat {tid}: falta salidaWav.")

        ref_wav = os.path.abspath((tarea.get("referenciaWav") or "").strip() or ref_global_wav)
        ref_txt = (
            tarea.get("textoReferencia")
            if tarea.get("textoReferencia") is not None
            else ref_global_txt
        ) or ""
        clave = (ref_wav, ref_txt.strip())
        if clave not in refs_subidas:
            if not os.path.isfile(ref_wav):
                raise FileNotFoundError(f"Audio de referencia no encontrado: {ref_wav}")
            with open(ref_wav, "rb") as f:
                raw_ref = f.read()
            ref_id = hashlib.sha256(raw_ref + b"\0" + ref_txt.strip().encode("utf-8")).hexdigest()[:20]
            ref_remoto = f"/content/vc_tts/refs/{ref_id}.wav"
            logger.info("Subiendo referencia de voz a Colab (%s)...", os.path.basename(ref_wav))
            ejecutar_colab(colab_bin, ["upload", "-s", sesion, ref_wav, ref_remoto], timeout=120)
            refs_subidas[clave] = (ref_id, ref_remoto)

        ref_id, ref_remoto = refs_subidas[clave]
        out_remoto = f"/content/vc_tts/out/{idx}_{hashlib.md5(tid.encode()).hexdigest()[:8]}.wav"
        mapa_salidas[tid] = (salida, tarea.get("hash"))

        t_rem = {
            "id": tid,
            "texto": texto,
            "idioma": traducir_idioma(tarea.get("idioma") or idioma_defecto),
            "hash": tarea.get("hash"),
            "refId": ref_id,
            "refRemoto": ref_remoto,
            "textoReferencia": ref_txt,
            "outRemoto": out_remoto,
        }
        for k in ("semilla", "temperatura", "topP", "penalizacionRepeticion", "maxTokens", "recortarSilencio"):
            if tarea.get(k) is not None:
                t_rem[k] = tarea[k]
        tareas_remotas.append(t_rem)

    responder({"tipo": "inicio", "total": len(tareas_remotas), "modelo": modelo})

    lote_remoto = {"modelo": modelo, "tareas": tareas_remotas}
    if os.environ.get("VIDEOCODE_TTS_GRUPO"):
        lote_remoto["maxPorGrupo"] = int(os.environ["VIDEOCODE_TTS_GRUPO"])
    for k in ("semilla", "temperatura", "topP", "penalizacionRepeticion", "maxTokens", "recortarSilencio"):
        if lote.get(k) is not None:
            lote_remoto[k] = lote[k]

    with tempfile.TemporaryDirectory(prefix="vc_colab_tts_") as tmp:
        ruta_lote_tmp = os.path.join(tmp, "lote_remoto.json")
        ruta_script_tmp = os.path.join(tmp, "worker_remoto.py")
        ruta_res_tmp = os.path.join(tmp, "resultados.json")
        with open(ruta_lote_tmp, "w", encoding="utf-8") as f:
            json.dump(lote_remoto, f, ensure_ascii=False)
        with open(ruta_script_tmp, "w", encoding="utf-8") as f:
            f.write(SCRIPT_REMOTO_TTS)

        ejecutar_colab(colab_bin, ["upload", "-s", sesion, ruta_lote_tmp, "/content/vc_tts/lote_remoto.json"], timeout=60)
        logger.info("Sintetizando %d beats en GPU de Colab (%s)...", len(tareas_remotas), modelo)
        res_exec = ejecutar_colab(
            colab_bin,
            ["exec", "-s", sesion, "--timeout", "0", "-f", ruta_script_tmp],
            timeout=None,
            check=True,
        )
        for linea in (res_exec.stdout or "").splitlines():
            if linea.strip():
                logger.info("%s", linea.strip())

        ejecutar_colab(colab_bin, ["download", "-s", sesion, "/content/vc_tts/resultados.json", ruta_res_tmp], timeout=60)
        with open(ruta_res_tmp, "r", encoding="utf-8") as f:
            datos_res = json.load(f)

        errores = 0
        for item in datos_res.get("resultados") or []:
            tid = item["id"]
            salida_local, hash_beat = mapa_salidas[tid]
            if not item.get("ok"):
                errores += 1
                responder({"tipo": "beat_error", "id": tid, "mensaje": item.get("mensaje", "Error en Colab")})
                continue
            carpeta = os.path.dirname(salida_local)
            if carpeta:
                os.makedirs(carpeta, exist_ok=True)
            tmp_local = salida_local + ".parcial"
            ejecutar_colab(colab_bin, ["download", "-s", sesion, item["outRemoto"], tmp_local], timeout=120)
            os.replace(tmp_local, salida_local)
            dur = item.get("duracionSeg") or medir_duracion_wav(salida_local)
            responder(
                {
                    "tipo": "beat_ok",
                    "id": tid,
                    "archivo": os.path.basename(salida_local),
                    "duracionSeg": round(float(dur), 6),
                    "hash": hash_beat,
                }
            )

    if os.environ.get("VIDEOCODE_COLAB_AUTO_STOP") == "1":
        logger.info("VIDEOCODE_COLAB_AUTO_STOP=1 -> apagando sesión `%s`...", sesion)
        ejecutar_colab(colab_bin, ["stop", "-s", sesion], timeout=60, check=False)
    else:
        notificar_vigilante(sesion)
        idle_min = os.environ.get("VIDEOCODE_COLAB_IDLE_MIN", "15")
        logger.info("Auto-apagado activo: sesión `%s` se apagará sola tras %s min sin uso.", sesion, idle_min)

    logger.info("Worker Colab CLI finalizado (errores=%d).", errores)
    return 1 if errores > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
