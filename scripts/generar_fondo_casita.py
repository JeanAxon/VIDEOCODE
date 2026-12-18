"""
Composición 100% ORIGINAL para `seguro_casa_infonavit` (LA CASITA Y SUS DOS BOTONES).
48 kHz estéreo · 116.0 BPM exactos · loop perfecto de 66.21 s (32 compases).

Arquitectura de estudio (mismo estándar que `generar_fondo_aval.py`):
  - Re mayor cálido y esperanzador (Dmaj9 -> Aadd9 -> Bm9 -> Gmaj7) en actos 1, 3, 4 y cierre,
    con sección de tensión suave en vi-IV (Bm9 -> Gmaj7) en compases 8..15.
  - Pad editorial 5 voces detuned con filtro paso bajo + reverb corta + sidechain al bombo.
  - Bajo redondo/pizzicato limpio para bocina de celular.
  - Marimba/vibráfono sincopado con delay de puntillo + reverb corta.
  - Percusión suave (bombo cálido, palmas/snare seco, shaker ágil) + bolsillo vocal Mid/Side.

Salida:
  - libreria/audio/musica/fondo_casita_v1.wav
"""

from __future__ import annotations

import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
BPM = 116.0
BEAT_S = 60.0 / BPM          # ~0.51724 s
COMPAS_S = BEAT_S * 4.0      # ~2.06897 s
NUM_COMPASES = 32            # ~66.2069 s exactos (loop perfecto)
DUR_S = COMPAS_S * NUM_COMPASES
N_TOT = int(round(DUR_S * SR))


def midi_a_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def saw_bandlimited(fase: np.ndarray, armonicos: int = 8) -> np.ndarray:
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


def sintetizar_pad_calido(acorde_midis: list[int], dur_s: float, corte_hz: float, vel: float) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    st = np.zeros((2, n), dtype=np.float64)
    detunes = [-10.0, -4.5, 0.0, 4.5, 10.0]
    paneos = [0.22, 0.36, 0.50, 0.64, 0.78]

    for m_nota in acorde_midis:
        f0 = midi_a_hz(m_nota)
        for i_d, cents in enumerate(detunes):
            f = f0 * (2.0 ** (cents / 1200.0))
            fase = 2.0 * np.pi * f * t + i_d * 0.83
            onda = 0.62 * saw_bandlimited(fase, armonicos=7) + 0.38 * np.sin(fase * 0.5)
            p = paneos[i_d]
            st[0] += onda * (1.0 - p)
            st[1] += onda * p

    na = max(1, int(0.09 * SR))
    nr = max(1, int(0.30 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na) ** 1.2
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.2
    st *= env[None, :] * (vel / (len(acorde_midis) * 2.6))

    sos = butter(3, corte_hz, btype='low', fs=SR, output='sos')
    st[0] = sosfiltfilt(sos, st[0])
    st[1] = sosfiltfilt(sos, st[1])
    return st


def sintetizar_bajo_redondo(freq: float, dur_s: float, brillo_hz: float = 360.0, vel: float = 1.0) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    cuerpo = 0.72 * np.sin(fase) + 0.28 * np.sin(2.0 * fase) * np.exp(-t * 11.0)
    pizz = 0.22 * saw_bandlimited(fase, armonicos=6) * np.exp(-t * 16.0)
    sos = butter(3, brillo_hz, btype='low', fs=SR, output='sos')
    filt = sosfilt(sos, cuerpo + pizz)
    env = np.exp(-t * (3.6 / max(0.14, dur_s))) * (1.0 - np.exp(-t * 380.0))
    return np.tanh(filt * env * vel * 1.15) / 1.15


def sintetizar_marimba_calida(freq: float, dur_s: float = 0.30, vel: float = 1.0) -> np.ndarray:
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f1 = np.sin(2.0 * np.pi * freq * t) * np.exp(-t * 9.5)
    f2 = 0.16 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 16.0)
    f4 = 0.18 * np.sin(2.0 * np.pi * freq * 3.98 * t) * np.exp(-t * 38.0)
    ataque = 1.0 - np.exp(-t * 460.0)
    return (f1 + f2 + f4) * ataque * vel


def sintetizar_shaker(rng: np.random.Generator, acento: bool = False, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.048
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    ruido = rng.standard_normal(n)
    sos = butter(2, [2100.0, 5800.0], btype='band', fs=SR, output='sos')
    band = sosfilt(sos, ruido) * np.exp(-t * (110.0 if acento else 160.0))
    return band * vel


def sintetizar_bombo_calido(vel: float = 1.0) -> np.ndarray:
    dur_s = 0.22
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = 48.0 + 82.0 * np.exp(-t * 40.0)
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 15.0)
    punch = np.sin(2.0 * np.pi * 1350.0 * t) * np.exp(-t * 190.0) * 0.12
    return (cuerpo + punch) * vel


def sintetizar_palma_seco(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.14
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    cuerpo = np.sin(2.0 * np.pi * 195.0 * t) * np.exp(-t * 32.0) * 0.35
    ruido = rng.standard_normal(n)
    sos = butter(3, [950.0, 4200.0], btype='band', fs=SR, output='sos')
    ruido_f = sosfilt(sos, ruido) * np.exp(-t * 28.0) * 0.65
    return (cuerpo + ruido_f) * vel


def aplicar_reverb_corta(st: np.ndarray, mezcla: float = 0.22) -> np.ndarray:
    wet = np.zeros_like(st)
    taps_l = [(0.023, 0.34), (0.043, 0.23), (0.071, 0.15), (0.107, 0.08)]
    taps_r = [(0.029, 0.34), (0.049, 0.23), (0.079, 0.15), (0.119, 0.08)]
    for d_s, g in taps_l:
        wet[0] += np.roll(st[0], int(d_s * SR)) * g + np.roll(st[1], int((d_s + 0.011) * SR)) * (g * 0.35)
    for d_s, g in taps_r:
        wet[1] += np.roll(st[1], int(d_s * SR)) * g + np.roll(st[0], int((d_s + 0.013) * SR)) * (g * 0.35)
    sos = butter(2, [220.0, 3200.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st * (1.0 - mezcla * 0.20) + wet * mezcla


def aplicar_delay_puntillo(st: np.ndarray, mezcla: float = 0.26) -> np.ndarray:
    d1 = int(round(0.75 * BEAT_S * SR))
    d2 = int(round(1.50 * BEAT_S * SR))
    wet = np.zeros_like(st)
    wet[0] = np.roll(st[1], d1) * 0.48 + np.roll(st[0], d2) * 0.24
    wet[1] = np.roll(st[0], d1) * 0.48 + np.roll(st[1], d2) * 0.24
    sos = butter(2, [340.0, 3200.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st + wet * mezcla


def main():
    rng = np.random.default_rng(20261204)

    # Re mayor (I - V - vi - IV): Dmaj9 -> Aadd9 -> Bm9 -> Gmaj7
    ciclo_d = [
        (38, [50, 54, 57, 61, 64], [62, 66, 69, 73]),  # Dmaj9
        (45, [45, 52, 57, 59, 61], [61, 64, 69, 71]),  # Aadd9
        (47, [47, 54, 57, 61, 62], [62, 66, 69, 71]),  # Bm9
        (43, [43, 50, 54, 59, 62], [59, 62, 66, 71]),  # Gmaj7
    ]
    # Sección de tensión suave (vi - IV): Bm9 -> Gmaj7 -> Bm9 -> Aadd9
    ciclo_tension = [
        (47, [47, 54, 57, 61, 62], [62, 66, 69, 71]),
        (43, [43, 50, 54, 59, 62], [59, 62, 66, 71]),
        (47, [47, 54, 57, 61, 62], [62, 66, 69, 74]),
        (45, [45, 52, 57, 59, 61], [61, 64, 69, 73]),
    ]

    pads = np.zeros((2, N_TOT), dtype=np.float64)
    bajos = np.zeros((2, N_TOT), dtype=np.float64)
    marimba = np.zeros((2, N_TOT), dtype=np.float64)
    drums = np.zeros((2, N_TOT), dtype=np.float64)
    tiempos_bombo = []

    for c_idx in range(NUM_COMPASES):
        t0 = c_idx * COMPAS_S
        es_intro = c_idx < 2
        es_tension = 8 <= c_idx < 16
        es_climax = 16 <= c_idx < 28

        bajo_m, pad_ms, arp_ms = (ciclo_tension[c_idx % 4] if es_tension else ciclo_d[c_idx % 4])

        # 1) Pad cálido
        corte_pad = 950.0 if es_intro else (1300.0 if es_tension else 1550.0)
        vel_pad = 0.40 if es_intro else (0.56 if not es_climax else 0.62)
        pad_st = sintetizar_pad_calido(pad_ms, COMPAS_S * 1.08, corte_hz=corte_pad, vel=vel_pad)
        sumar_loop(pads, t0, pad_st[0], 1.0, 0.0)
        sumar_loop(pads, t0, pad_st[1], 0.0, 1.0)

        # 2) Bajo redondo en patrón dinámico
        for s in range(8):
            if es_intro and s % 2 == 1:
                continue
            if s in (0, 3, 4, 6):
                vb = (0.44 if s == 0 else 0.30) * (1.08 if es_climax else 1.0)
                sumar_loop(
                    bajos,
                    t0 + s * (BEAT_S * 0.5),
                    sintetizar_bajo_redondo(midi_a_hz(bajo_m), BEAT_S * 0.55, brillo_hz=360.0, vel=vb),
                    0.72,
                    0.72,
                )

        # 3) Marimba/vibráfono sincopado con variación cada 4 compases
        pasos = range(0, 16, 2) if es_intro else range(16)
        for p_i in pasos:
            if not es_intro and p_i in (3, 7, 11, 15) and (c_idx % 2 == 0):
                continue
            m_a = arp_ms[p_i % len(arp_ms)] + (12 if (es_climax and p_i % 4 == 2) else 0)
            acento = 1.18 if p_i % 4 == 0 else (0.86 if p_i % 2 == 0 else 0.60)
            vm = (0.11 if not es_climax else 0.14) * acento
            pan = -0.34 if p_i % 2 == 0 else 0.34
            gl, gr = np.cos((pan + 1.0) * np.pi * 0.25), np.sin((pan + 1.0) * np.pi * 0.25)
            sumar_loop(
                marimba,
                t0 + p_i * (BEAT_S * 0.25),
                sintetizar_marimba_calida(midi_a_hz(m_a), 0.28, vel=vm),
                gl,
                gr,
            )

        # 4) Shaker suave + bombo y palmas secas
        for s in range(8):
            ac = (s % 2 == 0)
            vs = 0.055 if ac else 0.032
            sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_shaker(rng, ac, vs), 0.66, 0.76)

        if not es_intro:
            for off_k, vk in [(0.0, 0.44), (2.5 * BEAT_S, 0.30), (3.0 * BEAT_S, 0.38)]:
                sumar_loop(drums, t0 + off_k, sintetizar_bombo_calido(vk), 0.72, 0.72)
                tiempos_bombo.append(t0 + off_k)
            for off_s, vs in [(1.0 * BEAT_S, 0.24), (3.0 * BEAT_S, 0.27)]:
                sumar_loop(drums, t0 + off_s, sintetizar_palma_seco(rng, vs), 0.68, 0.74)

    pads_proc = aplicar_reverb_corta(pads, mezcla=0.22)
    marimba_proc = aplicar_reverb_corta(aplicar_delay_puntillo(marimba, mezcla=0.26), mezcla=0.20)
    drums_proc = aplicar_reverb_corta(drums, mezcla=0.08)

    env_sc = np.ones(N_TOT, dtype=np.float64)
    largo_sc = int(0.20 * SR)
    curva_sc = 1.0 - 0.26 * np.exp(-np.linspace(0.0, 1.0, largo_sc) * 9.5)
    for tb in tiempos_bombo:
        i0 = int(round(tb * SR)) % N_TOT
        i1 = min(N_TOT, i0 + largo_sc)
        env_sc[i0:i1] = np.minimum(env_sc[i0:i1], curva_sc[: i1 - i0])
    pads_proc *= env_sc[None, :]

    mezcla = pads_proc + bajos + marimba_proc + drums_proc

    t_all = np.arange(N_TOT, dtype=np.float64) / SR
    mid = 0.5 * (mezcla[0] + mezcla[1])
    side = 0.5 * (mezcla[0] - mezcla[1])

    sos_voz = butter(2, [1200.0, 3200.0], btype='band', fs=SR, output='sos')
    mid = mid - 0.30 * sosfiltfilt(sos_voz, mid)

    sos_side_hp = butter(2, 120.0, btype='high', fs=SR, output='sos')
    side = sosfiltfilt(sos_side_hp, side) * (1.14 * (1.0 + 0.024 * np.sin(2.0 * np.pi * 15.0 * t_all)))
    out = np.stack([mid + side, mid - side], axis=0)

    sos_hp = butter(2, 32.0, btype='high', fs=SR, output='sos')
    sos_lp = butter(2, 11500.0, btype='low', fs=SR, output='sos')
    for ch in range(2):
        out[ch] = sosfiltfilt(sos_lp, sosfiltfilt(sos_hp, out[ch]))

    rms_obj = 0.165
    rms = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = np.tanh((out / rms * rms_obj) * 1.14) / 1.14
    rms2 = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = out / rms2 * rms_obj
    pico = float(np.max(np.abs(out)))
    if pico > 0.89:
        out = out / pico * 0.89

    os.makedirs(os.path.join('libreria', 'audio', 'musica'), exist_ok=True)
    ruta_out = os.path.join('libreria', 'audio', 'musica', 'fondo_casita_v1.wav')
    sf.write(ruta_out, out.T, SR, subtype='PCM_16')

    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat.setdefault('musica', {})['fondo_casita_v1'] = {
        'nombre': 'Fondo Casita Original v1 (Dmaj9 · 116 BPM)',
        'archivo': 'libreria/audio/musica/fondo_casita_v1.wav',
        'bpm': BPM,
        'loop': True,
        'volumenDb': -12,
        'notas': 'Composición original para seguro_casa_infonavit (66.21 s loop, 116 BPM, Re mayor Dmaj9->Aadd9->Bm9->Gmaj7 con sección vi-IV, reverb corta, delay puntillo, sidechain y bolsillo vocal Mid/Side).',
    }
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')

    rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(out ** 2)) + 1e-12))
    pico_db = 20.0 * np.log10(float(np.max(np.abs(out)) + 1e-12))
    print(f'[fondo_casita_v1] Generado: {ruta_out} ({DUR_S:.2f} s, 48 kHz estéreo, {BPM} BPM, RMS={rms_db:.1f} dBFS, pico={pico_db:.1f} dBFS)')


if __name__ == '__main__':
    main()
