"""
Composición 100% ORIGINAL para `firma_de_aval` (huella sonora única).
48 kHz estéreo · 124.0 BPM exactos · loop perfecto de 61.94 s (32 compases).

Arquitectura en Mi menor (Em) con apertura armónica a Sol mayor (G):
  - Bajo pizzicato tenso + tic-tac percusivo de reloj + arpegio de marimba oscura
    en los primeros 24 compases (Em9 -> Cmaj7 -> Am9 -> B7sus4).
  - Apertura armónica a Sol mayor (Gmaj7 -> Dadd9 -> Em9 -> Cmaj7) en los
    compases 24..31 para acompañar el giro hacia la solución.
  - Bolsillo vocal Mid/Side (-3 dB en 1.2–3.2 kHz en Mid) y modulación
    Beta-baja (16 Hz) en Side para mantener atención sin fatigar la voz.

Salida:
  - libreria/audio/musica/fondo_aval_v1.wav
"""

from __future__ import annotations

import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
BPM = 124.0
BEAT_S = 60.0 / BPM          # ~0.48387 s
COMPAS_S = BEAT_S * 4.0      # ~1.93548 s
NUM_COMPASES = 32            # ~61.93548 s exactos
DUR_S = COMPAS_S * NUM_COMPASES
N_TOT = int(round(DUR_S * SR))


def midi_a_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def saw_bandlimited(fase: np.ndarray, armonicos: int = 10) -> np.ndarray:
    y = np.zeros_like(fase)
    for k in range(1, armonicos + 1):
        y += ((-1.0) ** (k + 1)) * (1.0 / k) * np.sin(k * fase)
    return y * (2.0 / np.pi)


def sumar_loop(buf: np.ndarray, t_ini: float, onda: np.ndarray, gl: float, gr: float):
    i0 = int(round(t_ini * SR)) % N_TOT
    m = len(onda)
    i1 = i0 + m
    if i1 <= N_TOT:
        buf[0, i0:i1] += onda * gl
        buf[1, i0:i1] += onda * gr
    else:
        p1 = N_TOT - i0
        p2 = m - p1
        buf[0, i0:] += onda[:p1] * gl
        buf[1, i0:] += onda[:p1] * gr
        buf[0, :p2] += onda[p1:] * gl
        buf[1, :p2] += onda[p1:] * gr


def sintetizar_pad_editorial(acorde_midis: list[int], dur_s: float, corte_hz: float, vel: float) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    st = np.zeros((2, n), dtype=np.float64)
    detunes = [-11.0, -5.0, 0.0, 5.0, 11.0]
    paneos = [0.22, 0.36, 0.50, 0.64, 0.78]

    for m_nota in acorde_midis:
        f0 = midi_a_hz(m_nota)
        for i_d, cents in enumerate(detunes):
            f = f0 * (2.0 ** (cents / 1200.0))
            fase = 2.0 * np.pi * f * t + i_d * 0.91
            onda = 0.72 * saw_bandlimited(fase, armonicos=9) + 0.28 * np.sin(fase * 0.5)
            p = paneos[i_d]
            st[0] += onda * (1.0 - p)
            st[1] += onda * p

    na = max(1, int(0.08 * SR))
    nr = max(1, int(0.28 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na) ** 1.2
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.2
    st *= env[None, :] * (vel / (len(acorde_midis) * 2.6))

    sos = butter(3, corte_hz, btype='low', fs=SR, output='sos')
    st[0] = sosfiltfilt(sos, st[0])
    st[1] = sosfiltfilt(sos, st[1])
    return st


def sintetizar_bajo_pizzicato(freq: float, dur_s: float, brillo_hz: float = 380.0, vel: float = 1.0) -> np.ndarray:
    """Bajo pizzicato tenso con ataque seco y cuerpo limpio para celular."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    cuerpo = 0.65 * np.sin(fase) + 0.35 * np.sin(2.0 * fase) * np.exp(-t * 14.0)
    pizz = 0.30 * saw_bandlimited(fase, armonicos=7) * np.exp(-t * 18.0)
    sos = butter(3, brillo_hz, btype='low', fs=SR, output='sos')
    filt = sosfilt(sos, cuerpo + pizz)
    env = np.exp(-t * (4.2 / max(0.12, dur_s))) * (1.0 - np.exp(-t * 420.0))
    return np.tanh(filt * env * vel * 1.2) / 1.2


def sintetizar_marimba_oscura(freq: float, dur_s: float = 0.28, vel: float = 1.0) -> np.ndarray:
    """Arpegio de marimba oscura (armónico 4:1 muy breve + fundamental cálida)."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f1 = np.sin(2.0 * np.pi * freq * t) * np.exp(-t * 11.0)
    f4 = 0.22 * np.sin(2.0 * np.pi * freq * 3.98 * t) * np.exp(-t * 36.0)
    ataque = 1.0 - np.exp(-t * 480.0)
    return (f1 + f4) * ataque * vel


def sintetizar_tictac_reloj(rng: np.random.Generator, acento: bool = False, vel: float = 1.0) -> np.ndarray:
    """Tic-tac percusivo de reloj notarial/contrato."""
    dur_s = 0.045
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_click = 2950.0 if acento else 2350.0
    tono = np.sin(2.0 * np.pi * f_click * t) * np.exp(-t * 140.0)
    ruido = rng.standard_normal(n)
    sos = butter(2, [2200.0, 6800.0], btype='band', fs=SR, output='sos')
    tic = sosfilt(sos, ruido) * np.exp(-t * 180.0) * 0.45
    return (tono * 0.65 + tic) * vel


def sintetizar_bombo_pulso(vel: float = 1.0) -> np.ndarray:
    dur_s = 0.22
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = 50.0 + 90.0 * np.exp(-t * 42.0)
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 16.0)
    punch = np.sin(2.0 * np.pi * 1650.0 * t) * np.exp(-t * 210.0) * 0.14
    return (cuerpo + punch) * vel


def sintetizar_snare_seco(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.18
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    cuerpo = np.sin(2.0 * np.pi * (185.0 + 40.0 * np.exp(-t * 50.0)) * t) * np.exp(-t * 30.0) * 0.48
    ruido = rng.standard_normal(n)
    sos = butter(3, [1100.0, 5200.0], btype='band', fs=SR, output='sos')
    ruido_f = sosfilt(sos, ruido) * np.exp(-t * 24.0) * 0.52
    return (cuerpo + ruido_f) * vel


def aplicar_reverb_corta(st: np.ndarray, mezcla: float = 0.20) -> np.ndarray:
    wet = np.zeros_like(st)
    taps_l = [(0.021, 0.34), (0.041, 0.23), (0.067, 0.15), (0.103, 0.08)]
    taps_r = [(0.027, 0.34), (0.045, 0.23), (0.075, 0.15), (0.113, 0.08)]
    for d_s, g in taps_l:
        wet[0] += np.roll(st[0], int(d_s * SR)) * g + np.roll(st[1], int((d_s + 0.011) * SR)) * (g * 0.35)
    for d_s, g in taps_r:
        wet[1] += np.roll(st[1], int(d_s * SR)) * g + np.roll(st[0], int((d_s + 0.013) * SR)) * (g * 0.35)
    sos = butter(2, [240.0, 3500.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st * (1.0 - mezcla * 0.20) + wet * mezcla


def aplicar_delay_puntillo(st: np.ndarray, mezcla: float = 0.28) -> np.ndarray:
    d1 = int(round(0.75 * BEAT_S * SR))
    d2 = int(round(1.50 * BEAT_S * SR))
    wet = np.zeros_like(st)
    wet[0] = np.roll(st[1], d1) * 0.48 + np.roll(st[0], d2) * 0.24
    wet[1] = np.roll(st[0], d1) * 0.48 + np.roll(st[1], d2) * 0.24
    sos = butter(2, [380.0, 3600.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st + wet * mezcla


def main():
    rng = np.random.default_rng(20261203)

    # Actos 1-3 (compases 0..23): Mi menor tenso (Em9 -> Cmaj7 -> Am9 -> B7sus4)
    ciclo_em = [
        (40, [52, 55, 59, 62, 66], [59, 62, 64, 66]),  # Em9
        (36, [48, 52, 55, 59, 64], [55, 59, 60, 64]),  # Cmaj7
        (45, [57, 60, 64, 67, 71], [60, 64, 67, 71]),  # Am9
        (35, [47, 52, 54, 57, 63], [54, 57, 59, 63]),  # B7sus4/B7
    ]
    # Apertura armónica a Sol mayor (compases 24..31): Gmaj7 -> Dadd9 -> Em9 -> Cmaj7
    ciclo_g = [
        (43, [55, 59, 62, 66, 69], [62, 66, 67, 71]),  # Gmaj7
        (38, [50, 54, 57, 61, 64], [57, 62, 64, 66]),  # Dadd9
        (40, [52, 55, 59, 62, 66], [59, 62, 64, 67]),  # Em9
        (36, [48, 52, 55, 59, 64], [55, 59, 62, 64]),  # Cmaj7
    ]

    pads = np.zeros((2, N_TOT), dtype=np.float64)
    bajos = np.zeros((2, N_TOT), dtype=np.float64)
    marimba = np.zeros((2, N_TOT), dtype=np.float64)
    drums = np.zeros((2, N_TOT), dtype=np.float64)
    tiempos_bombo = []

    for c_idx in range(NUM_COMPASES):
        t0 = c_idx * COMPAS_S
        es_apertura_g = c_idx >= 24
        bajo_m, pad_ms, arp_ms = (ciclo_g[c_idx % 4] if es_apertura_g else ciclo_em[c_idx % 4])

        es_intro = c_idx < 2
        es_climax = 12 <= c_idx < 24

        # 1) Pad editorial
        corte_pad = 1050.0 if es_intro else (1500.0 if not es_climax else 1850.0)
        if es_apertura_g:
            corte_pad = 1700.0
        vel_pad = 0.44 if es_intro else (0.58 if not es_climax else 0.64)
        pad_st = sintetizar_pad_editorial(pad_ms, COMPAS_S * 1.10, corte_hz=corte_pad, vel=vel_pad)
        sumar_loop(pads, t0, pad_st[0], 1.0, 0.0)
        sumar_loop(pads, t0, pad_st[1], 0.0, 1.0)

        # 2) Bajo pizzicato tenso en corcheas
        for s in range(8):
            if es_intro and s % 2 == 1:
                continue
            vb = (0.42 if s % 2 == 0 else 0.28) * (1.10 if es_climax else 1.0)
            sumar_loop(
                bajos,
                t0 + s * (BEAT_S * 0.5),
                sintetizar_bajo_pizzicato(midi_a_hz(bajo_m), BEAT_S * 0.42, brillo_hz=420.0, vel=vb),
                0.72,
                0.72,
            )

        # 3) Arpegio de marimba oscura en semicorcheas (o corcheas en intro)
        pasos = range(0, 16, 2) if es_intro else range(16)
        for p_i in pasos:
            m_a = arp_ms[p_i % len(arp_ms)] + (12 if (es_climax and p_i % 4 == 2) else 0)
            acento = 1.20 if p_i % 4 == 0 else (0.85 if p_i % 2 == 0 else 0.58)
            vm = (0.11 if not es_climax else 0.14) * acento
            pan = -0.35 if p_i % 2 == 0 else 0.35
            gl, gr = np.cos((pan + 1.0) * np.pi * 0.25), np.sin((pan + 1.0) * np.pi * 0.25)
            sumar_loop(
                marimba,
                t0 + p_i * (BEAT_S * 0.25),
                sintetizar_marimba_oscura(midi_a_hz(m_a), 0.24, vel=vm),
                gl,
                gr,
            )

        # 4) Tic-tac percusivo de reloj + batería contenida
        for s in range(8):
            acento_tic = (s % 2 == 0)
            vt = 0.065 if acento_tic else 0.038
            sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_tictac_reloj(rng, acento_tic, vt), 0.65, 0.78)

        if not es_intro:
            for off_k, vk in [(0.0, 0.48), (2.5 * BEAT_S, 0.32), (3.0 * BEAT_S, 0.40)]:
                sumar_loop(drums, t0 + off_k, sintetizar_bombo_pulso(vk), 0.72, 0.72)
                tiempos_bombo.append(t0 + off_k)
            for off_s, vs in [(1.0 * BEAT_S, 0.30), (3.0 * BEAT_S, 0.33)]:
                sumar_loop(drums, t0 + off_s, sintetizar_snare_seco(rng, vs), 0.68, 0.74)

    pads_proc = aplicar_reverb_corta(pads, mezcla=0.20)
    marimba_proc = aplicar_reverb_corta(aplicar_delay_puntillo(marimba, mezcla=0.26), mezcla=0.18)
    drums_proc = aplicar_reverb_corta(drums, mezcla=0.08)

    env_sc = np.ones(N_TOT, dtype=np.float64)
    largo_sc = int(0.20 * SR)
    curva_sc = 1.0 - 0.28 * np.exp(-np.linspace(0.0, 1.0, largo_sc) * 9.5)
    for tb in tiempos_bombo:
        i0 = int(round(tb * SR)) % N_TOT
        i1 = min(N_TOT, i0 + largo_sc)
        env_sc[i0:i1] = np.minimum(env_sc[i0:i1], curva_sc[:i1 - i0])
    pads_proc *= env_sc[None, :]

    mezcla = pads_proc + bajos + marimba_proc + drums_proc

    t_all = np.arange(N_TOT, dtype=np.float64) / SR
    mid = 0.5 * (mezcla[0] + mezcla[1])
    side = 0.5 * (mezcla[0] - mezcla[1])

    sos_voz = butter(2, [1200.0, 3200.0], btype='band', fs=SR, output='sos')
    mid = mid - 0.30 * sosfiltfilt(sos_voz, mid)

    sos_side_hp = butter(2, 120.0, btype='high', fs=SR, output='sos')
    side = sosfiltfilt(sos_side_hp, side) * (1.14 * (1.0 + 0.025 * np.sin(2.0 * np.pi * 16.0 * t_all)))
    out = np.stack([mid + side, mid - side], axis=0)

    sos_hp = butter(2, 30.0, btype='high', fs=SR, output='sos')
    sos_lp = butter(2, 13500.0, btype='low', fs=SR, output='sos')
    for ch in range(2):
        out[ch] = sosfiltfilt(sos_lp, sosfiltfilt(sos_hp, out[ch]))

    rms_obj = 0.165
    rms = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = np.tanh((out / rms * rms_obj) * 1.15) / 1.15
    rms2 = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = out / rms2 * rms_obj
    pico = float(np.max(np.abs(out)))
    if pico > 0.89:
        out = out / pico * 0.89

    os.makedirs(os.path.join('libreria', 'audio', 'musica'), exist_ok=True)
    ruta_out = os.path.join('libreria', 'audio', 'musica', 'fondo_aval_v1.wav')
    sf.write(ruta_out, out.T, SR, subtype='PCM_16')

    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat.setdefault('musica', {})['fondo_aval_v1'] = {
        'nombre': 'Fondo Aval Original v1 (Em -> G · 124 BPM)',
        'archivo': 'libreria/audio/musica/fondo_aval_v1.wav',
        'bpm': BPM,
        'loop': True,
        'volumenDb': -12,
        'notas': 'Composición original para firma_de_aval (61.94 s loop, 124 BPM, Mi menor a Sol mayor): bajo pizzicato tenso, tic-tac percusivo de reloj y arpegio de marimba oscura.',
    }
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')

    rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(out ** 2)) + 1e-12))
    pico_db = 20.0 * np.log10(float(np.max(np.abs(out)) + 1e-12))
    print(f'[fondo_aval_v1] Generado: {ruta_out} ({DUR_S:.2f} s, 48 kHz estéreo, {BPM} BPM, RMS={rms_db:.1f} dBFS, pico={pico_db:.1f} dBFS)')


if __name__ == '__main__':
    main()
