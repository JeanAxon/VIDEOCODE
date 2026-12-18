"""
Composición 100% ORIGINAL de fondo para `trampa_tarjeta_debito_v2`: `fondo_tension_v1`.
48 kHz estéreo · 62.0 s totales · arco dramático de 3 actos:
  - Acto 1 (0.0–27.0 s, B01–B05): Re menor (Dm), pulso grave de 100 BPM sin melodía,
    crescendo +1.8 dB hacia B04 (16–22 s).
  - Corte a silencio limpio de 0.30 s antes de la revelación de B03 (9.1–9.4 s)
    y antes de la revelación de B07 (31.8–32.1 s).
  - Acto 2–3 (27.0–56.0 s, B06–B10): Cambio a Fa mayor (Fmaj7 -> C -> Dm7 -> Bbmaj7)
    a 112 BPM con plucks cálidos y groove limpio.
  - Cierre (56.0–62.0 s, B11): desvanece suavemente dejando un pulso seco final para loop.
  - Bolsillo vocal Mid/Side (-3.5 dB en 1.0–3.2 kHz en Mid) para máxima inteligibilidad.

Salida:
  - libreria/audio/musica/fondo_tension_v1.wav
"""

from __future__ import annotations

import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
DUR_S = 62.0
N_TOT = int(round(DUR_S * SR))


def midi_a_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def sumar(buf: np.ndarray, t_ini: float, onda: np.ndarray, gl: float, gr: float) -> None:
    i0 = int(round(t_ini * SR))
    if i0 >= N_TOT:
        return
    m = len(onda)
    i1 = min(N_TOT, i0 + m)
    if i1 <= 0:
        return
    rec = onda[: i1 - i0]
    buf[0, i0:i1] += rec * gl
    buf[1, i0:i1] += rec * gr


def sintetizar_sub_pulso(freq: float, dur_s: float, vel: float = 1.0) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_env = freq * (1.0 + 0.12 * np.exp(-t * 35.0))
    fase = 2.0 * np.pi * np.cumsum(f_env) / SR
    onda = 0.80 * np.sin(fase) + 0.20 * np.sin(2.0 * fase) * np.exp(-t * 8.0)
    env = (1.0 - np.exp(-t * 160.0)) * np.exp(-t * (4.2 / max(0.15, dur_s)))
    return np.tanh(onda * env * vel * 1.15) / 1.15


def sintetizar_bombo_tenso(vel: float = 1.0) -> np.ndarray:
    dur_s = 0.24
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = 42.0 + 95.0 * np.exp(-t * 48.0)
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 15.0)
    clic = np.sin(2.0 * np.pi * 1350.0 * t) * np.exp(-t * 240.0) * 0.12
    return (cuerpo + clic) * vel


def sintetizar_tic_seco(vel: float = 1.0, freq: float = 2800.0) -> np.ndarray:
    dur_s = 0.045
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(1337)
    ruido = rng.standard_normal(n)
    sos = butter(3, [freq * 0.7, min(SR * 0.45, freq * 1.5)], btype="bandpass", fs=SR, output="sos")
    filt = sosfilt(sos, ruido)
    env = np.exp(-t * 110.0) * (1.0 - np.exp(-t * 900.0))
    return filt * env * vel


def sintetizar_pad_oscuro(notas_midi: list[int], dur_s: float, corte_hz: float, vel: float) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    st = np.zeros((2, n), dtype=np.float64)
    detunes = [-8.0, 0.0, 8.0]
    paneos = [0.25, 0.50, 0.75]
    for m_nota in notas_midi:
        f0 = midi_a_hz(m_nota)
        for i_d, cents in enumerate(detunes):
            f = f0 * (2.0 ** (cents / 1200.0))
            fase = 2.0 * np.pi * f * t + i_d * 0.9
            onda = 0.7 * np.sin(fase) + 0.3 * np.sin(2.0 * fase)
            p = paneos[i_d]
            st[0] += onda * (1.0 - p)
            st[1] += onda * p
    na = max(1, int(0.18 * SR))
    nr = max(1, int(0.40 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na) ** 1.4
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.4
    st *= env[None, :] * (vel / (len(notas_midi) * 2.2))
    sos = butter(3, corte_hz, btype="low", fs=SR, output="sos")
    st[0] = sosfiltfilt(sos, st[0])
    st[1] = sosfiltfilt(sos, st[1])
    return st


def sintetizar_pluck_calido(freq: float, dur_s: float = 0.28, vel: float = 1.0) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    mod = 0.55 * np.exp(-t * 16.0) * np.sin(2.0 * np.pi * freq * 2.0 * t)
    onda = (
        0.72 * np.sin(2.0 * np.pi * freq * t + mod)
        + 0.22 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 11.0)
        + 0.06 * np.sin(2.0 * np.pi * freq * 3.0 * t) * np.exp(-t * 18.0)
    )
    env = (1.0 - np.exp(-t * 360.0)) * np.exp(-t * 9.5)
    return onda * env * vel


def aplicar_silencio(buf: np.ndarray, t_ini: float, t_fin: float, rampa_s: float = 0.025) -> None:
    i0 = max(0, int(round(t_ini * SR)))
    i1 = min(N_TOT, int(round(t_fin * SR)))
    nr = max(1, int(round(rampa_s * SR)))
    if i1 <= i0:
        return
    env = np.zeros(i1 - i0, dtype=np.float64)
    buf[:, i0:i1] *= env[None, :]
    # Rampa entrada al silencio
    a0 = max(0, i0 - nr)
    if i0 > a0:
        r = np.linspace(1.0, 0.0, i0 - a0)
        buf[:, a0:i0] *= r[None, :]
    # Rampa salida del silencio
    b1 = min(N_TOT, i1 + nr)
    if b1 > i1:
        r = np.linspace(0.0, 1.0, b1 - i1)
        buf[:, i1:b1] *= r[None, :]


def aplicar_bolsillo_vocal(buf: np.ndarray) -> np.ndarray:
    # Mid/Side: atenuar 1.0-3.2 kHz en el canal Mid para dejar espacio limpio a la voz
    mid = 0.5 * (buf[0] + buf[1])
    side = 0.5 * (buf[0] - buf[1])
    sos_bp = butter(2, [1000.0, 3200.0], btype="bandpass", fs=SR, output="sos")
    mid_banda = sosfiltfilt(sos_bp, mid)
    mid_limpio = mid - 0.35 * mid_banda
    out = np.zeros_like(buf)
    out[0] = mid_limpio + side
    out[1] = mid_limpio - side
    return out


def main() -> None:
    buf = np.zeros((2, N_TOT), dtype=np.float64)

    # =========================================================================
    # ACTO 1 (0.0 - 27.0 s): Re menor (Dm), 100 BPM, tensión contenida sin melodía
    # =========================================================================
    beat_a1 = 60.0 / 100.0  # 0.60 s
    bajos_a1 = [38, 38, 36, 34]  # D2, D2, C2, Bb1
    acordes_a1 = [
        [50, 53, 57],  # Dm
        [50, 53, 57],  # Dm
        [48, 53, 57],  # F/C
        [46, 50, 57],  # Bbmaj7
    ]

    t = 0.0
    paso = 0
    while t < 27.0:
        compas = paso // 4
        en_compas = paso % 4
        # Crescendo gradual hacia B04 (16-22 s): +1.8 dB (~1.23x)
        cresc = 1.0 + 0.23 * np.clip((t - 12.0) / 10.0, 0.0, 1.0)
        nota_bajo = bajos_a1[compas % len(bajos_a1)]

        # Pulso grave cada tiempo
        if en_compas in (0, 2):
            sub = sintetizar_sub_pulso(midi_a_hz(nota_bajo), beat_a1 * 0.92, vel=0.58 * cresc)
            sumar(buf, t, sub, 0.85, 0.85)
        if en_compas == 0:
            bombo = sintetizar_bombo_tenso(vel=0.68 * cresc)
            sumar(buf, t, bombo, 0.90, 0.90)
        elif en_compas == 2 and t >= 4.2:
            bombo = sintetizar_bombo_tenso(vel=0.45 * cresc)
            sumar(buf, t, bombo, 0.85, 0.85)

        # Tic sutil en contratiempos a partir de 4.2 s
        if t >= 4.2:
            tic = sintetizar_tic_seco(vel=0.14 * cresc, freq=2600.0 if en_compas % 2 == 0 else 3400.0)
            pan = 0.35 if en_compas % 2 == 0 else 0.65
            sumar(buf, t + beat_a1 * 0.5, tic, 1.0 - pan, pan)

        # Pad oscuro cada compás
        if en_compas == 0:
            dur_pad = min(beat_a1 * 4.0, 27.0 - t)
            if dur_pad > 0.6:
                acorde = acordes_a1[compas % len(acordes_a1)]
                pad = sintetizar_pad_oscuro(acorde, dur_pad, corte_hz=520.0 + 180.0 * (cresc - 1.0), vel=0.32 * cresc)
                i0 = int(round(t * SR))
                i1 = min(N_TOT, i0 + pad.shape[1])
                buf[:, i0:i1] += pad[:, : i1 - i0]

        t += beat_a1
        paso += 1

    # =========================================================================
    # ACTO 2 y 3 (27.0 - 56.5 s): Fa mayor, 112 BPM, plucks cálidos + groove claro
    # =========================================================================
    beat_a2 = 60.0 / 112.0  # ~0.5357 s
    bajos_a2 = [41, 36, 38, 34]  # F2, C2, D2, Bb1
    acordes_a2 = [
        [53, 57, 60, 64],  # Fmaj7
        [48, 55, 60, 64],  # C
        [50, 57, 60, 65],  # Dm7
        [46, 53, 57, 62],  # Bbmaj7
    ]
    arpegios_a2 = [
        [65, 69, 72, 69, 64, 69, 72, 76],  # Fmaj7
        [64, 67, 72, 67, 62, 67, 72, 76],  # C
        [65, 69, 72, 69, 65, 69, 74, 72],  # Dm7
        [62, 65, 69, 65, 62, 65, 70, 69],  # Bbmaj7
    ]

    t = 27.0
    paso = 0
    while t < 56.5:
        compas = paso // 4
        en_compas = paso % 4
        idx_prog = compas % 4

        # Bombo cálido en 1 y 3
        if en_compas in (0, 2):
            bombo = sintetizar_bombo_tenso(vel=0.56)
            sumar(buf, t, bombo, 0.85, 0.85)
        # Rim/tic limpio en 2 y 4
        if en_compas in (1, 3):
            rim = sintetizar_tic_seco(vel=0.22, freq=2200.0)
            sumar(buf, t, rim, 0.55, 0.45)

        # Bajo cálido en 1 y 3
        if en_compas in (0, 2):
            sub = sintetizar_sub_pulso(midi_a_hz(bajos_a2[idx_prog]), beat_a2 * 1.1, vel=0.48)
            sumar(buf, t, sub, 0.82, 0.82)

        # Plucks en corcheas (2 por tiempo)
        arp = arpegios_a2[idx_prog]
        for sub_idx in range(2):
            nota_arp = arp[(en_compas * 2 + sub_idx) % len(arp)]
            t_nota = t + sub_idx * (beat_a2 * 0.5)
            if t_nota < 56.5:
                vel_p = 0.24 if sub_idx == 0 else 0.17
                pluck = sintetizar_pluck_calido(midi_a_hz(nota_arp), dur_s=0.26, vel=vel_p)
                pan = 0.32 if (en_compas + sub_idx) % 2 == 0 else 0.68
                sumar(buf, t_nota, pluck, 1.0 - pan, pan)

        # Pad luminoso cada compás
        if en_compas == 0:
            dur_pad = min(beat_a2 * 4.0, 56.5 - t)
            if dur_pad > 0.5:
                pad = sintetizar_pad_oscuro(acordes_a2[idx_prog], dur_pad, corte_hz=1100.0, vel=0.30)
                i0 = int(round(t * SR))
                i1 = min(N_TOT, i0 + pad.shape[1])
                buf[:, i0:i1] += pad[:, : i1 - i0]

        t += beat_a2
        paso += 1

    # =========================================================================
    # CIERRE (56.5 - 62.0 s, B11): resolución + fade out limpio + pulso seco loop
    # =========================================================================
    pad_fin = sintetizar_pad_oscuro([50, 53, 57], 4.8, corte_hz=680.0, vel=0.26)
    i0 = int(round(56.5 * SR))
    i1 = min(N_TOT, i0 + pad_fin.shape[1])
    buf[:, i0:i1] += pad_fin[:, : i1 - i0]

    # Pulso seco final a los 61.3 s para empatar en loop con el golpe de 0.0 s
    sumar(buf, 61.3, sintetizar_bombo_tenso(vel=0.42), 0.85, 0.85)

    # =========================================================================
    # CORTES A SILENCIO TÁCTICOS (0.30 s antes de revelaciones B03 y B07)
    # =========================================================================
    aplicar_silencio(buf, 9.10, 9.40)
    aplicar_silencio(buf, 31.80, 32.10)

    # Fade in 0.15 s y fade out suave al final (últimos 0.25 s)
    n_in = int(round(0.15 * SR))
    buf[:, :n_in] *= np.linspace(0.0, 1.0, n_in)[None, :]
    n_out = int(round(0.25 * SR))
    buf[:, -n_out:] *= np.linspace(1.0, 0.0, n_out)[None, :]

    # Bolsillo vocal y normalización segura (-1.5 dBFS pico)
    buf = aplicar_bolsillo_vocal(buf)
    pico = float(np.max(np.abs(buf)))
    if pico > 1e-6:
        buf *= 0.84 / pico

    ruta_salida = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "libreria",
        "audio",
        "musica",
        "fondo_tension_v1.wav",
    )
    os.makedirs(os.path.dirname(ruta_salida), exist_ok=True)
    sf.write(ruta_salida, buf.T.astype(np.float32), SR, subtype="PCM_16")
    print(f"[fondo_tension_v1] Generado: {ruta_salida} ({DUR_S:.1f} s, {SR} Hz estéreo)")


if __name__ == "__main__":
    main()
