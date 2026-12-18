"""
Composición 100% ORIGINAL de fondo para el concepto EL BUZÓN (`deudas_fallecido`).
48 kHz estéreo · 118.0 BPM exactos · loop perfecto de 32 compases (~65.08 s).

Huella sonora completamente distinta de `fondo_hielo_v1` (122 BPM, Am) y de Buffett:
  - 118 BPM, tonalidad Re mayor / Si menor sobrio (Bm9 -> Gmaj7 -> Dadd9 -> A6sus4).
  - Intro de 4 compases (~8.1 s) minimalista (pulso seco + pad contenido) para dejar
    respirar el gancho de escena (B1-B2); entra el groove en compás 4 (B3).
  - Timbre cálido de piano eléctrico FM + bajo redondo + arpegio sincopado.
  - Bolsillo vocal Mid/Side (-3 dB en 1.1–3.1 kHz en Mid) para máxima inteligibilidad.

Salida:
  - libreria/audio/musica/fondo_buzon_v1.wav
"""

from __future__ import annotations

import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
BPM = 118.0
BEAT_S = 60.0 / BPM
COMPAS_S = BEAT_S * 4.0
NUM_COMPASES = 32
DUR_S = COMPAS_S * NUM_COMPASES
N_TOT = int(round(DUR_S * SR))


def midi_a_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def tri_suave(fase: np.ndarray, armonicos: int = 7) -> np.ndarray:
    y = np.zeros_like(fase)
    for k in range(1, armonicos + 1, 2):
        signo = 1.0 if ((k - 1) // 2) % 2 == 0 else -1.0
        y += signo * (1.0 / (k * k)) * np.sin(k * fase)
    return y * (8.0 / (np.pi * np.pi))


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


def sintetizar_pad_calido(acorde_midis: list[int], dur_s: float, corte_hz: float, vel: float) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    st = np.zeros((2, n), dtype=np.float64)

    detunes = [-9.0, -3.5, 0.0, 3.5, 9.0]
    paneos = [0.24, 0.38, 0.50, 0.62, 0.76]

    for m_nota in acorde_midis:
        f0 = midi_a_hz(m_nota)
        for i_d, cents in enumerate(detunes):
            f = f0 * (2.0 ** (cents / 1200.0))
            fase = 2.0 * np.pi * f * t + i_d * 1.31
            onda = 0.65 * tri_suave(fase, armonicos=7) + 0.35 * np.sin(fase)
            p = paneos[i_d]
            st[0] += onda * (1.0 - p)
            st[1] += onda * p

    na = max(1, int(0.11 * SR))
    nr = max(1, int(0.35 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na) ** 1.3
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.3
    st *= env[None, :] * (vel / (len(acorde_midis) * 2.4))

    sos = butter(3, corte_hz, btype='low', fs=SR, output='sos')
    st[0] = sosfiltfilt(sos, st[0])
    st[1] = sosfiltfilt(sos, st[1])
    return st


def sintetizar_bajo_redondo(freq: float, dur_s: float, brillo_hz: float = 380.0, vel: float = 1.0) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    crudo = 0.68 * np.sin(fase) + 0.42 * tri_suave(fase, armonicos=5) + 0.14 * np.sin(2.0 * fase)
    sos = butter(3, brillo_hz, btype='low', fs=SR, output='sos')
    filt = sosfilt(sos, crudo)
    env = np.exp(-t * (2.4 / max(0.15, dur_s))) * (1.0 - np.exp(-t * 240.0))
    return np.tanh(filt * env * vel * 1.2) / 1.2


def sintetizar_tecla_fm(freq: float, dur_s: float = 0.24, vel: float = 1.0) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    mod = 0.62 * np.exp(-t * 14.0) * np.sin(2.0 * np.pi * freq * 3.0 * t)
    onda = np.sin(2.0 * np.pi * freq * t + mod) + 0.18 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 12.0)
    env = np.exp(-t * 10.5) * (1.0 - np.exp(-t * 320.0))
    return onda * env * vel


def sintetizar_bombo_seco(vel: float = 1.0) -> np.ndarray:
    dur_s = 0.22
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = 46.0 + 88.0 * np.exp(-t * 42.0)
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 16.5)
    clic = np.sin(2.0 * np.pi * 1600.0 * t) * np.exp(-t * 210.0) * 0.14
    return (cuerpo + clic) * vel


def sintetizar_rimshot(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.15
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    madera = np.sin(2.0 * np.pi * 430.0 * t) * np.exp(-t * 45.0) * 0.55
    ruido = rng.standard_normal(n)
    sos = butter(3, [1200.0, 5400.0], btype='band', fs=SR, output='sos')
    ch = sosfilt(sos, ruido) * np.exp(-t * 32.0) * 0.48
    return (madera + ch) * vel


def sintetizar_shaker(rng: np.random.Generator, acento: bool = False, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.085 if acento else 0.048
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    ruido = rng.standard_normal(n)
    sos = butter(3, [5200.0, 11200.0], btype='band', fs=SR, output='sos')
    dec = 28.0 if acento else 64.0
    return sosfilt(sos, ruido) * np.exp(-t * dec) * vel


def aplicar_reverb_corta(st: np.ndarray, mezcla: float = 0.20) -> np.ndarray:
    wet = np.zeros_like(st)
    taps_l = [(0.021, 0.34), (0.041, 0.24), (0.067, 0.15), (0.103, 0.08)]
    taps_r = [(0.027, 0.34), (0.049, 0.24), (0.073, 0.15), (0.113, 0.08)]
    for d_s, g in taps_l:
        wet[0] += np.roll(st[0], int(d_s * SR)) * g + np.roll(st[1], int((d_s + 0.010) * SR)) * (g * 0.30)
    for d_s, g in taps_r:
        wet[1] += np.roll(st[1], int(d_s * SR)) * g + np.roll(st[0], int((d_s + 0.012) * SR)) * (g * 0.30)
    sos = butter(2, [260.0, 3500.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st * (1.0 - mezcla * 0.18) + wet * mezcla


def main():
    rng = np.random.default_rng(20261203)

    # Progresión sobria y esperanzadora en Si menor / Re mayor (118 BPM):
    # Bm9 -> Gmaj7 -> Dadd9 -> A6sus4
    ciclo_4 = [
        (47, [59, 62, 66, 69, 73], [66, 69, 71, 73], [74, 73, 71, 69]),  # Bm9
        (43, [55, 59, 62, 66, 71], [62, 66, 67, 71], [74, 71, 69, 66]),  # Gmaj7
        (50, [57, 62, 64, 66, 69], [64, 66, 69, 74], [76, 74, 73, 71]),  # Dadd9
        (45, [57, 61, 64, 66, 69], [64, 66, 69, 73], [73, 71, 69, 66]),  # A6sus4
    ]

    pads = np.zeros((2, N_TOT), dtype=np.float64)
    bajos = np.zeros((2, N_TOT), dtype=np.float64)
    teclas = np.zeros((2, N_TOT), dtype=np.float64)
    drums = np.zeros((2, N_TOT), dtype=np.float64)
    tiempos_bombo = []

    for c_idx in range(NUM_COMPASES):
        t0 = c_idx * COMPAS_S
        bajo_m, pad_ms, arp_ms, lead_ms = ciclo_4[c_idx % 4]

        es_intro = c_idx < 4            # ~8.1 s: minimalista para el gancho
        es_cuerpo = 4 <= c_idx < 16
        es_climax = 16 <= c_idx < 28
        es_cierre = c_idx >= 28

        corte_pad = 950.0 if es_intro else (1450.0 if es_cuerpo else (1850.0 if es_climax else 1250.0))
        vel_pad = 0.36 if es_intro else (0.58 if es_cuerpo else (0.66 if es_climax else 0.52))
        pad_st = sintetizar_pad_calido(pad_ms, COMPAS_S * 1.1, corte_hz=corte_pad, vel=vel_pad)
        sumar_loop(pads, t0, pad_st[0], 1.0, 0.0)
        sumar_loop(pads, t0, pad_st[1], 0.0, 1.0)

        # Bajo sincopado distinto de fondo_hielo
        patron_bajo = [(0.0, 0.44), (1.5 * BEAT_S, 0.32), (2.5 * BEAT_S, 0.38), (3.5 * BEAT_S, 0.28)]
        if es_intro:
            patron_bajo = [(0.0, 0.30)]
        for off_b, vb in patron_bajo:
            mult = 1.1 if es_climax else 1.0
            sumar_loop(
                bajos,
                t0 + off_b,
                sintetizar_bajo_redondo(midi_a_hz(bajo_m), BEAT_S * 0.72, brillo_hz=(280.0 if es_intro else 420.0), vel=vb * mult),
                0.72,
                0.72,
            )

        # Pulso de teclas FM en corcheas sincopadas
        if not es_intro:
            indices = [0, 2, 3, 5, 6, 7] if (es_cuerpo or es_climax) else [0, 3, 6]
            for idx_p in indices:
                m_a = arp_ms[idx_p % len(arp_ms)] + (12 if (es_climax and idx_p in (3, 7)) else 0)
                vp = (0.12 if es_cuerpo else (0.145 if es_climax else 0.09)) * (1.2 if idx_p == 0 else 0.85)
                pan = -0.35 if idx_p % 2 == 0 else 0.35
                gl, gr = np.cos((pan + 1.0) * np.pi * 0.25), np.sin((pan + 1.0) * np.pi * 0.25)
                sumar_loop(teclas, t0 + idx_p * (BEAT_S * 0.5), sintetizar_tecla_fm(midi_a_hz(m_a), 0.28, vel=vp), gl, gr)

        if es_climax or c_idx in (8, 12):
            for off_l, m_l, vl in [(0.0, lead_ms[0], 0.16), (1.5 * BEAT_S, lead_ms[1], 0.13), (3.0 * BEAT_S, lead_ms[2], 0.15)]:
                pan = -0.25 if off_l < 1.6 * BEAT_S else 0.30
                gl, gr = np.cos((pan + 1.0) * np.pi * 0.25), np.sin((pan + 1.0) * np.pi * 0.25)
                sumar_loop(teclas, t0 + off_l, sintetizar_tecla_fm(midi_a_hz(m_l), 0.52, vel=vl), gl, gr)

        # Percusión seca tipo editorial
        if es_intro:
            for s in range(0, 8, 2):
                sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_shaker(rng, False, 0.04), 0.72, 0.68)
        elif es_cuerpo or es_climax:
            for off_k, vk in [(0.0, 0.48), (2.0 * BEAT_S, 0.42), (3.5 * BEAT_S, 0.26)]:
                sumar_loop(drums, t0 + off_k, sintetizar_bombo_seco(vk), 0.72, 0.72)
                tiempos_bombo.append(t0 + off_k)
            for off_r, vr in [(1.0 * BEAT_S, 0.32), (3.0 * BEAT_S, 0.36)]:
                sumar_loop(drums, t0 + off_r, sintetizar_rimshot(rng, vr), 0.66, 0.76)
            for s in range(8):
                ac = (s == 6 and c_idx % 2 == 1)
                vh = (0.065 if s % 2 == 0 else 0.038) * (1.0 if es_cuerpo else 1.15)
                sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_shaker(rng, ac, vh), 0.74, 0.66)
        else:
            for s in range(8):
                sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_shaker(rng, False, 0.04 if s % 2 == 0 else 0.02), 0.72, 0.68)

    pads_proc = aplicar_reverb_corta(pads, mezcla=0.22)
    teclas_proc = aplicar_reverb_corta(teclas, mezcla=0.26)
    drums_proc = aplicar_reverb_corta(drums, mezcla=0.08)

    env_sc = np.ones(N_TOT, dtype=np.float64)
    largo_sc = int(0.20 * SR)
    curva_sc = 1.0 - 0.28 * np.exp(-np.linspace(0.0, 1.0, largo_sc) * 9.0)
    for tb in tiempos_bombo:
        i0 = int(round(tb * SR)) % N_TOT
        i1 = min(N_TOT, i0 + largo_sc)
        env_sc[i0:i1] = np.minimum(env_sc[i0:i1], curva_sc[:i1 - i0])
    pads_proc *= env_sc[None, :]

    mezcla = pads_proc + bajos + teclas_proc + drums_proc

    mid = 0.5 * (mezcla[0] + mezcla[1])
    side = 0.5 * (mezcla[0] - mezcla[1])
    sos_voz = butter(2, [1100.0, 3100.0], btype='band', fs=SR, output='sos')
    mid = mid - 0.30 * sosfiltfilt(sos_voz, mid)
    sos_side_hp = butter(2, 120.0, btype='high', fs=SR, output='sos')
    side = sosfiltfilt(sos_side_hp, side) * 1.14
    out = np.stack([mid + side, mid - side], axis=0)

    sos_hp = butter(2, 30.0, btype='high', fs=SR, output='sos')
    sos_lp = butter(2, 13200.0, btype='low', fs=SR, output='sos')
    for ch in range(2):
        out[ch] = sosfiltfilt(sos_lp, sosfiltfilt(sos_hp, out[ch]))

    rms_obj = 0.16
    rms = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = np.tanh((out / rms * rms_obj) * 1.12) / 1.12
    rms2 = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = out / rms2 * rms_obj
    pico = float(np.max(np.abs(out)))
    if pico > 0.89:
        out = out / pico * 0.89

    ruta_out = os.path.join('libreria', 'audio', 'musica', 'fondo_buzon_v1.wav')
    sf.write(ruta_out, out.T, SR, subtype='PCM_16')

    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat.setdefault('musica', {})['fondo_buzon_v1'] = {
        'nombre': 'Fondo Buzón Original v1 (El Buzón · 118 BPM · Bm/D)',
        'archivo': 'libreria/audio/musica/fondo_buzon_v1.wav',
        'bpm': BPM,
        'loop': True,
        'volumenDb': -18,
        'notas': 'Pista 100% original para deudas_fallecido (~65 s loop, 118 BPM, Si menor / Re mayor sobrio, intro minimalista de 4 compases, teclas FM y rimshot editorial). Generada por scripts/generar_fondo_buzon.py.',
    }
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')

    rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(out ** 2)) + 1e-12))
    pico_db = 20.0 * np.log10(float(np.max(np.abs(out)) + 1e-12))
    print(f'[buzon] Generado: {ruta_out} ({DUR_S:.2f} s, 48 kHz estéreo, {BPM} BPM, RMS={rms_db:.1f} dBFS, pico={pico_db:.1f} dBFS)')


if __name__ == '__main__':
    main()
