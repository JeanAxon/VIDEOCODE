"""
Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento).
48 kHz estéreo · 120.0 BPM exactos · loop perfecto de 64.00 s (32 compases).

Nacida del ADN synthwave cálido de los originales, pero optimizada para mantener al
espectador 100% despierto y enganchado junto a una narración rápida (~195 WPM):
  1. Intro corta de 4.0 s (solo 2 compases, ventana exacta del gancho) CON pulso rítmico
     activo desde el segundo 0 (nunca estática ni lenta).
  2. Groove en tiempo real a 120 BPM (snare/clap nítido en 2 y 4, bombo con empuje
     en 1, 2.5 y 3 — NO half-time somnoliento).
  3. Motor de pulso synthwave en semicorcheas suaves (16th-note pulse) desde el segundo 4:
     genera sensación constante de avance intelectual y curiosidad (efecto Vox/Kurzgesagt).
  4. Progresión ascendente y curiosa en Fm (Fm9 -> Abmaj7 -> Ebadd9 -> Bb9sus4):
     moderna, inteligente y despierta.
  5. Psicoacústica de alerta enfocada:
     - Modulación Beta-baja (16.0 Hz al 2.5% en Side = foco despierto, no relajación Alpha).
     - Missing Fundamental en bajo/bombo para pegada limpia en celular.
     - Bolsillo vocal Mid/Side (-3 dB en 1.2–3.2 kHz en Mid) para cero fatiga cognitiva.
     - Micro-novedades cada 4 compases (hat-rolls + variaciones melódicas = orienting response).

Salida:
  - libreria/audio/musica/fondo_adictivo_v1.wav
"""

from __future__ import annotations

import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
BPM = 120.0
BEAT_S = 60.0 / BPM         # 0.500 s
COMPAS_S = BEAT_S * 4.0     # 2.000 s
NUM_COMPASES = 32           # 64.000 s exactos (loop perfecto)
DUR_S = COMPAS_S * NUM_COMPASES
N_TOT = int(round(DUR_S * SR))


def midi_a_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def saw_bandlimited(fase: np.ndarray, armonicos: int = 12) -> np.ndarray:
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


def sintetizar_pad_moderno(acorde_midis: list[int], dur_s: float, corte_hz: float, vel: float) -> np.ndarray:
    """Pad synthwave luminoso-cálido (5 voces detuned en estéreo con ataque ágil)."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    st = np.zeros((2, n), dtype=np.float64)

    detunes = [-13.0, -6.0, 0.0, 6.0, 13.0]
    paneos = [0.20, 0.36, 0.50, 0.64, 0.80]

    for m_nota in acorde_midis:
        f0 = midi_a_hz(m_nota)
        for i_d, cents in enumerate(detunes):
            f = f0 * (2.0 ** (cents / 1200.0))
            fase = 2.0 * np.pi * f * t + i_d * 1.07
            onda = 0.78 * saw_bandlimited(fase, armonicos=11) + 0.22 * np.sin(fase * 0.5)
            p = paneos[i_d]
            st[0] += onda * (1.0 - p)
            st[1] += onda * p

    na = max(1, int(0.09 * SR))
    nr = max(1, int(0.32 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na) ** 1.2
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.2
    st *= env[None, :] * (vel / (len(acorde_midis) * 2.5))

    sos = butter(3, corte_hz, btype='low', fs=SR, output='sos')
    st[0] = sosfiltfilt(sos, st[0])
    st[1] = sosfiltfilt(sos, st[1])
    return st


def sintetizar_bajo_pulsante(freq: float, dur_s: float, brillo_hz: float = 420.0, vel: float = 1.0) -> np.ndarray:
    """Bajo synthwave con ataque firme y armónicos Missing Fundamental para pegada en móvil."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    sub = np.sin(fase)
    saw = saw_bandlimited(fase, armonicos=9)
    crudo = 0.55 * sub + 0.62 * saw
    sos = butter(3, brillo_hz, btype='low', fs=SR, output='sos')
    filt = sosfilt(sos, crudo)
    env = np.exp(-t * (2.6 / max(0.15, dur_s))) * (1.0 - np.exp(-t * 280.0))
    return np.tanh(filt * env * vel * 1.25) / 1.25


def sintetizar_pulso_16th(freq: float, dur_s: float = 0.14, brillo_hz: float = 2100.0, vel: float = 1.0) -> np.ndarray:
    """Secuenciador synth pluck corto en semicorcheas (motor de curiosidad y avance)."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    onda = 0.50 * np.sin(fase) + 0.50 * saw_bandlimited(fase, armonicos=7)
    env = np.exp(-t * 19.0) * (1.0 - np.exp(-t * 360.0))
    sos = butter(2, brillo_hz, btype='low', fs=SR, output='sos')
    return sosfilt(sos, onda * env) * vel


def sintetizar_lead_bell(freq: float, dur_s: float = 0.65, vel: float = 1.0) -> np.ndarray:
    """Motivo melódico brillante-cálido para elevar el clímax."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    mod = 0.55 * np.exp(-t * 9.0) * np.sin(2.0 * np.pi * freq * 2.0 * t)
    f1 = np.sin(2.0 * np.pi * freq * t + mod)
    f2 = 0.25 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 7.5)
    env = np.exp(-t * 4.5) * (1.0 - np.exp(-t * 320.0))
    return (f1 + f2) * env * vel


def sintetizar_bombo_punch(vel: float = 1.0) -> np.ndarray:
    dur_s = 0.24
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = 48.0 + 95.0 * np.exp(-t * 40.0)
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 15.0)
    punch = np.sin(2.0 * np.pi * 1850.0 * t) * np.exp(-t * 200.0) * 0.18
    return (cuerpo + punch) * vel


def sintetizar_snare_clap(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    """Snare + micro-clap seco y despierto en tiempos 2 y 4."""
    dur_s = 0.20
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    cuerpo = np.sin(2.0 * np.pi * (195.0 + 45.0 * np.exp(-t * 48.0)) * t) * np.exp(-t * 28.0) * 0.52
    ruido = rng.standard_normal(n)
    sos = butter(3, [950.0, 4800.0], btype='band', fs=SR, output='sos')
    # Doble micro-transiente tipo clap para sensación moderna y despierta
    env_clap = np.exp(-t * 20.0) + 0.55 * np.exp(-np.maximum(0.0, t - 0.011) * 28.0) * (t >= 0.011)
    ruido_f = sosfilt(sos, ruido) * env_clap * 0.58
    return (cuerpo + ruido_f) * vel


def sintetizar_hat_agil(rng: np.random.Generator, abierto: bool = False, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.12 if abierto else 0.052
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    ruido = rng.standard_normal(n)
    sos = butter(3, [4800.0, 10500.0], btype='band', fs=SR, output='sos')
    dec = 22.0 if abierto else 68.0
    return sosfilt(sos, ruido) * np.exp(-t * dec) * vel


def aplicar_chorus_bbd(st: np.ndarray, mezcla: float = 0.36) -> np.ndarray:
    n = st.shape[1]
    t = np.arange(n, dtype=np.float64) / SR
    idx = np.arange(n, dtype=np.float64)
    dl = (6.5 + 2.4 * np.sin(2.0 * np.pi * 0.38 * t)) * SR / 1000.0
    dr = (6.5 + 2.4 * np.cos(2.0 * np.pi * 0.38 * t)) * SR / 1000.0
    pl, pr = (idx - dl) % n, (idx - dr) % n
    i0l, i0r = np.floor(pl).astype(np.int64), np.floor(pr).astype(np.int64)
    fl, fr = pl - i0l, pr - i0r
    wl = st[0, i0l] * (1.0 - fl) + st[0, (i0l + 1) % n] * fl
    wr = st[1, i0r] * (1.0 - fr) + st[1, (i0r + 1) % n] * fr
    return np.stack([
        st[0] * (1.0 - mezcla * 0.35) + wl * mezcla,
        st[1] * (1.0 - mezcla * 0.35) + wr * mezcla,
    ], axis=0)


def aplicar_reverb_corta(st: np.ndarray, mezcla: float = 0.22) -> np.ndarray:
    """Reverb corta y moderna (mantiene definición y energía sin emborronar)."""
    wet = np.zeros_like(st)
    taps_l = [(0.023, 0.36), (0.043, 0.25), (0.071, 0.16), (0.109, 0.09)]
    taps_r = [(0.029, 0.36), (0.047, 0.25), (0.079, 0.16), (0.119, 0.09)]
    for d_s, g in taps_l:
        wet[0] += np.roll(st[0], int(d_s * SR)) * g + np.roll(st[1], int((d_s + 0.011) * SR)) * (g * 0.35)
    for d_s, g in taps_r:
        wet[1] += np.roll(st[1], int(d_s * SR)) * g + np.roll(st[0], int((d_s + 0.013) * SR)) * (g * 0.35)
    sos = butter(2, [240.0, 3600.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st * (1.0 - mezcla * 0.20) + wet * mezcla


def aplicar_delay_puntillo(st: np.ndarray, mezcla: float = 0.34) -> np.ndarray:
    d1 = int(round(0.75 * BEAT_S * SR))
    d2 = int(round(1.50 * BEAT_S * SR))
    wet = np.zeros_like(st)
    wet[0] = np.roll(st[1], d1) * 0.52 + np.roll(st[0], d2) * 0.26
    wet[1] = np.roll(st[0], d1) * 0.52 + np.roll(st[1], d2) * 0.26
    sos = butter(2, [400.0, 3800.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st + wet * mezcla


def main():
    rng = np.random.default_rng(20261201)

    # Progresión ascendente, inteligente y despierta en Fa menor:
    # Fm9 -> Abmaj7 -> Ebadd9 -> Bb9sus4 (4 compases por ciclo)
    ciclo_4 = [
        (41, [53, 56, 60, 63, 67], [60, 63, 65, 67], [72, 75, 77, 75]),  # Fm9
        (44, [56, 60, 63, 67, 70], [63, 67, 68, 70], [75, 72, 70, 68]),  # Abmaj7
        (39, [51, 55, 58, 62, 65], [58, 62, 63, 65], [70, 74, 75, 70]),  # Ebadd9
        (46, [53, 58, 60, 63, 65], [60, 63, 65, 67], [72, 70, 68, 67]),  # Bb9sus4 (resuelve con impulso a Fm)
    ]

    pads = np.zeros((2, N_TOT), dtype=np.float64)
    bajos = np.zeros((2, N_TOT), dtype=np.float64)
    pulsos = np.zeros((2, N_TOT), dtype=np.float64)
    leads = np.zeros((2, N_TOT), dtype=np.float64)
    drums = np.zeros((2, N_TOT), dtype=np.float64)
    risers = np.zeros((2, N_TOT), dtype=np.float64)
    tiempos_bombo = []

    for c_idx in range(NUM_COMPASES):
        t0 = c_idx * COMPAS_S
        bajo_m, pad_ms, arp_ms, lead_ms = ciclo_4[c_idx % 4]

        es_intro = c_idx < 2            # Solo 4.0 s (ventana exacta del gancho)
        es_cuerpo = 2 <= c_idx < 14     # 4.0..28.0 s (groove activo)
        es_climax = 14 <= c_idx < 28    # 28.0..56.0 s (clímax brillante + lead)
        es_cierre = c_idx >= 28         # 56.0..64.0 s (aterrizaje con pulso vivo)

        # 1) Pad synthwave luminoso-cálido
        corte_pad = 1100.0 if es_intro else (1550.0 if es_cuerpo else (1950.0 if es_climax else 1350.0))
        vel_pad = 0.50 if es_intro else (0.64 if es_cuerpo else (0.70 if es_climax else 0.56))
        pad_st = sintetizar_pad_moderno(pad_ms, COMPAS_S * 1.12, corte_hz=corte_pad, vel=vel_pad)
        sumar_loop(pads, t0, pad_st[0], 1.0, 0.0)
        sumar_loop(pads, t0, pad_st[1], 0.0, 1.0)

        # 2) Bajo synthwave pulsante en corcheas (impulso constante desde el segundo 0)
        for s in range(8):
            if es_intro and s % 2 == 1:
                continue
            vb = (0.36 if es_intro else (0.48 if s % 2 == 0 else 0.34)) * (1.08 if es_climax else 1.0)
            brillo_b = 260.0 if es_intro else (420.0 if es_cuerpo else 520.0)
            sumar_loop(bajos, t0 + s * (BEAT_S * 0.5), sintetizar_bajo_pulsante(midi_a_hz(bajo_m), BEAT_S * 0.45, brillo_hz=brillo_b, vel=vb), 0.72, 0.72)

        # 3) Motor de pulso en semicorcheas (curiosidad y alerta activa, cero sueño)
        if not es_intro:
            pasos = range(16) if (es_cuerpo or es_climax) else range(0, 16, 2)
            for p_i in pasos:
                m_a = arp_ms[p_i % len(arp_ms)] + (12 if (es_climax and p_i % 4 == 2) else 0)
                acento = 1.25 if p_i % 4 == 0 else (0.85 if p_i % 2 == 0 else 0.58)
                vp = (0.11 if es_cuerpo else (0.135 if es_climax else 0.08)) * acento
                pan = -0.38 if p_i % 2 == 0 else 0.38
                gl, gr = np.cos((pan + 1.0) * np.pi * 0.25), np.sin((pan + 1.0) * np.pi * 0.25)
                sumar_loop(pulsos, t0 + p_i * (BEAT_S * 0.25), sintetizar_pulso_16th(midi_a_hz(m_a), 0.13, brillo_hz=(1900.0 if es_cuerpo else 2450.0), vel=vp), gl, gr)

        # 4) Motivo melódico brillante en clímax y guiño en compases 6, 10
        if es_climax or c_idx in (5, 9, 13):
            eventos = [(0.0, lead_ms[0], 0.21), (1.0 * BEAT_S, lead_ms[1], 0.16), (2.5 * BEAT_S, lead_ms[2], 0.19), (3.5 * BEAT_S, lead_ms[3], 0.14)]
            for off_l, m_l, vl in eventos:
                pan = -0.30 if off_l < 2.0 * BEAT_S else 0.35
                gl, gr = np.cos((pan + 1.0) * np.pi * 0.25), np.sin((pan + 1.0) * np.pi * 0.25)
                sumar_loop(leads, t0 + off_l, sintetizar_lead_bell(midi_a_hz(m_l), 0.58, vel=vl), gl, gr)

        # 5) Batería en TIEMPO REAL (snare en 2 y 4 -> despierto y dinámico)
        if es_intro:
            # Tick de hi-hat ágil desde el segundo 0 para activar atención inmediata
            for s in range(8):
                sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_hat_agil(rng, False, 0.055 if s % 2 == 0 else 0.030), 0.75, 0.65)
        elif es_cuerpo or es_climax:
            # Bombo con empuje: tiempos 1, 2.5 y 3
            for off_k, vk in [(0.0, 0.52), (2.5 * BEAT_S, 0.34), (3.0 * BEAT_S, 0.44)]:
                sumar_loop(drums, t0 + off_k, sintetizar_bombo_punch(vk), 0.72, 0.72)
                tiempos_bombo.append(t0 + off_k)
            # Snare/clap firme en tiempos 2 y 4 (cero sensación lenta)
            for off_s, vs in [(1.0 * BEAT_S, 0.34 if es_cuerpo else 0.38), (3.0 * BEAT_S, 0.36 if es_cuerpo else 0.40)]:
                sumar_loop(drums, t0 + off_s, sintetizar_snare_clap(rng, vs), 0.68, 0.74)
            # Hi-hat en corcheas + abierto al final de cada 2 compases + micro-roll cada 4 compases
            for s in range(8):
                ab = (s == 7 and c_idx % 2 == 1)
                vh = (0.075 if s % 2 == 0 else 0.045) * (1.0 if es_cuerpo else 1.2)
                sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_hat_agil(rng, ab, vh), 0.76, 0.64)
            if c_idx % 4 == 3:
                for r_i in range(3):
                    sumar_loop(drums, t0 + 3.5 * BEAT_S + r_i * (BEAT_S * 0.166), sintetizar_hat_agil(rng, False, 0.065 + r_i * 0.02), 0.60, 0.80)
        else:
            # Cierre: baja bombo/snare suavemente pero mantiene hi-hat vivo
            for s in range(8):
                sumar_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_hat_agil(rng, False, 0.045 if s % 2 == 0 else 0.025), 0.75, 0.65)

        # 6) Micro-riser antes del drop (compás 2) y antes del clímax (compás 14)
        if c_idx in (1, 13):
            dur_r = COMPAS_S * 0.85
            nr = int(round(dur_r * SR))
            tr = np.arange(nr, dtype=np.float64) / SR
            u = tr / dur_r
            f_sw = midi_a_hz(60) * (1.5 ** (u ** 1.4))
            fase_sw = 2.0 * np.pi * np.cumsum(f_sw) / SR
            ruido_r = sosfilt(butter(2, [1600.0, 6200.0], btype='band', fs=SR, output='sos'), rng.standard_normal(nr))
            env_r = (u ** 2.4) * np.exp(-np.maximum(0.0, u - 0.93) * 35.0)
            sumar_loop(risers, t0 + COMPAS_S * 0.15, (np.sin(fase_sw) * 0.07 + ruido_r * 0.04) * env_r, 0.85, 1.15)

    pads_proc = aplicar_reverb_corta(aplicar_chorus_bbd(pads, mezcla=0.36), mezcla=0.22)
    pulsos_proc = aplicar_delay_puntillo(pulsos, mezcla=0.24)
    leads_proc = aplicar_reverb_corta(aplicar_delay_puntillo(leads, mezcla=0.36), mezcla=0.22)
    drums_proc = aplicar_reverb_corta(drums, mezcla=0.10)

    # Sidechain ágil sincronizado al bombo (respiro rítmico que mantiene despierto)
    env_sc = np.ones(N_TOT, dtype=np.float64)
    largo_sc = int(0.22 * SR)
    curva_sc = 1.0 - 0.30 * np.exp(-np.linspace(0.0, 1.0, largo_sc) * 9.5)
    for tb in tiempos_bombo:
        i0 = int(round(tb * SR)) % N_TOT
        i1 = min(N_TOT, i0 + largo_sc)
        env_sc[i0:i1] = np.minimum(env_sc[i0:i1], curva_sc[:i1 - i0])
    pads_proc *= env_sc[None, :]

    mezcla = pads_proc + bajos + pulsos_proc + leads_proc + drums_proc + risers

    # Psicoacústica Mid/Side: bolsillo vocal (-3 dB en 1.2–3.2 kHz en Mid) + Beta-baja (16 Hz = foco alerta) en Side
    t_all = np.arange(N_TOT, dtype=np.float64) / SR
    mid = 0.5 * (mezcla[0] + mezcla[1])
    side = 0.5 * (mezcla[0] - mezcla[1])

    sos_voz = butter(2, [1200.0, 3200.0], btype='band', fs=SR, output='sos')
    mid = mid - 0.30 * sosfiltfilt(sos_voz, mid)

    sos_side_hp = butter(2, 120.0, btype='high', fs=SR, output='sos')
    side = sosfiltfilt(sos_side_hp, side) * (1.16 * (1.0 + 0.025 * np.sin(2.0 * np.pi * 16.0 * t_all)))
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

    ruta_out = os.path.join('libreria', 'audio', 'musica', 'fondo_adictivo_v1.wav')
    sf.write(ruta_out, out.T, SR, subtype='PCM_16')

    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat.setdefault('musica', {})['fondo_adictivo_v1'] = {
        'nombre': 'Fondo Adictivo Original v1 (Alerta Activa · 120 BPM)',
        'archivo': 'libreria/audio/musica/fondo_adictivo_v1.wav',
        'bpm': BPM,
        'loop': True,
        'volumenDb': -20,
        'notas': 'Composición 100% original (64 s loop, 120 BPM, Fm ascendente): intro corta 4 s con pulso activo, snare 2/4 despierto, motor synth 16th-note, modulación Beta-baja 16 Hz (alerta, 0% sueño), bolsillo vocal M/S y Missing Fundamental móvil.',
    }
    cat['musicaPorDefecto'] = 'fondo_adictivo_v1'
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')

    rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(out ** 2)) + 1e-12))
    pico_db = 20.0 * np.log10(float(np.max(np.abs(out)) + 1e-12))
    print(f'[alerta] Generado: {ruta_out} ({DUR_S:.2f} s, 48 kHz estéreo, {BPM} BPM, RMS={rms_db:.1f} dBFS, pico={pico_db:.1f} dBFS)')


if __name__ == '__main__':
    main()
