"""
Genera la pista musical v2 (120 BPM, 100% libre de derechos basada en fondo_adictivo_v1.wav)
con automatización por secciones según audio_tiempos.json de buffett_como_respirar_v2:
- L1 (beat_01): silencio musical + sub-drop grave (45 Hz, 0.8 s) en t=0 para dar peso a la noticia
- L2 (beat_02): entra el groove 120 BPM en limpio
- L3 (beat_03): filtro paso-bajo + tensión de bucle abierto + corte seco 0.1 s antes de L4
- L4-L6 (beat_04..06): groove completo con subida progresiva de energía por regla (+0 dB, +1 dB, +1.5 dB)
- L7 (beat_07): construcción + silencio táctico total de 0.35 s al final antes del white-out
- L8 (beat_08): resolución cálida filtrada (sin percusión agresiva) con fade-out limpio
"""
import json
import os
import wave
import numpy as np

RAIZ = r"C:\Users\Jean\Desktop\VIDEOCODE"
BASE_WAV = os.path.join(RAIZ, "libreria", "audio", "musica", "fondo_adictivo_v1.wav")
TIEMPOS_JSON = os.path.join(RAIZ, "salida", "buffett_como_respirar_v2", "audio_tiempos.json")
OUT_WAV = os.path.join(RAIZ, "libreria", "audio", "musica", "buffett_pulso_v2.wav")


def leer_wav_est(ruta):
    with wave.open(ruta, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        sw = w.getsampwidth()
        n = w.getnframes()
        raw = w.readframes(n)
    if sw == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    else:
        raise RuntimeError(f"Ancho de muestra no soportado: {sw}")
    if ch == 2:
        data = data.reshape(-1, 2)
    else:
        data = np.column_stack([data, data])
    return sr, data


def escribir_wav_est(ruta, sr, data):
    clipped = np.clip(data, -0.99, 0.99)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(ruta, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def paso_bajo_simple(arr, alpha):
    out = np.empty_like(arr)
    y0, y1 = 0.0, 0.0
    for i in range(len(arr)):
        y0 = y0 + alpha * (arr[i, 0] - y0)
        y1 = y1 + alpha * (arr[i, 1] - y1)
        out[i, 0] = y0
        out[i, 1] = y1
    return out


def main():
    sr, base = leer_wav_est(BASE_WAV)
    with open(TIEMPOS_JSON, "r", encoding="utf-8") as f:
        tiempos = json.load(f)

    dur_total = float(tiempos["duracionTotalSeg"])
    n_total = int(np.ceil((dur_total + 1.0) * sr))

    # Repetir en loop limpio la pista original 120 BPM
    reps = int(np.ceil(n_total / len(base))) + 1
    out = np.tile(base, (reps, 1))[:n_total].copy()

    # Mapa de rangos de cada beat
    rangos = {}
    t_cur = 0.0
    for b in tiempos["beats"]:
        d = float(b["duracionSeg"])
        rangos[b["id"]] = (t_cur, t_cur + d)
        t_cur += d

    def idx(seg):
        return max(0, min(n_total, int(round(seg * sr))))

    # 1. L1 (beat_01): silencio musical + sub-drop grave 45 Hz (0.85 s) en t=0
    if "beat_01" in rangos:
        a, b = rangos["beat_01"]
        ia, ib = idx(a), idx(b)
        out[ia:ib] = 0.0
        n_sub = min(ib - ia, int(0.85 * sr))
        t = np.arange(n_sub, dtype=np.float32) / sr
        freq = 56.0 - 16.0 * (t / 0.85)
        fase = 2.0 * np.pi * np.cumsum(freq) / sr
        env = (1.0 - np.exp(-t / 0.01)) * np.exp(-t / 0.28)
        sub = 0.55 * np.sin(fase) * env
        out[ia : ia + n_sub, 0] += sub
        out[ia : ia + n_sub, 1] += sub

    # 2. L2 (beat_02): fade-in rápido 40ms al entrar el groove
    if "beat_02" in rangos:
        a, _ = rangos["beat_02"]
        ia = idx(a)
        n_f = min(n_total - ia, int(0.04 * sr))
        out[ia : ia + n_f] *= np.linspace(0.0, 1.0, n_f, dtype=np.float32)[:, None]

    # 3. L3 (beat_03): paso-bajo (tensión bucle abierto) + corte seco de 0.12 s al final
    if "beat_03" in rangos:
        a, b = rangos["beat_03"]
        ia, ib = idx(a), idx(b)
        out[ia:ib] = paso_bajo_simple(out[ia:ib], 0.08) * 0.85
        ic = idx(max(a, b - 0.12))
        out[ic:ib] = 0.0

    # 4. L4-L6: progresión sutil de energía por regla
    if "beat_05" in rangos:
        a, b = rangos["beat_05"]
        out[idx(a) : idx(b)] *= 1.08
    if "beat_06" in rangos:
        a, b = rangos["beat_06"]
        out[idx(a) : idx(b)] *= 1.14

    # 5. L7 (beat_07): construcción + silencio táctico total de 0.35 s antes de L8
    if "beat_07" in rangos:
        a, b = rangos["beat_07"]
        ia, ib = idx(a), idx(b)
        out[ia:ib] *= 1.18
        is_ini = idx(max(a, b - 0.35))
        out[is_ini:ib] = 0.0

    # 6. L8 (beat_08): resolución cálida filtrada sin percusión dura + fade-out limpio
    if "beat_08" in rangos:
        a, b = rangos["beat_08"]
        ia, ib = idx(a), idx(b)
        out[ia:ib] = paso_bajo_simple(out[ia:ib], 0.05) * 0.65
        n_fade = min(ib - ia, int(1.2 * sr))
        if n_fade > 0:
            out[ib - n_fade : ib] *= np.linspace(1.0, 0.0, n_fade, dtype=np.float32)[:, None]

    escribir_wav_est(OUT_WAV, sr, out)
    print(f"[musica_v2] Escrito {OUT_WAV} ({n_total / sr:.2f} s @ {sr} Hz)")


if __name__ == "__main__":
    main()
