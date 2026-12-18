"""
Generador Hi-Fi de pistas de fondo estilo Synthwave / Analog Pad Retro (estilo Juno-106 / Lo-Fi 80s),
fiel al timbre, atmósfera y progresión real escuchada en los fondos originales de Stupy Doo:
  - Pads analógicos cálidos multi-oscilador (5 voces detuned + sub) con chorus estéreo BBD
    y filtro paso-bajo cálido resonante.
  - Bajo de sintetizador analógico profundo y sostenido (sawtooth + sub filtrado).
  - Batería electrónica retro suave (bombo redondo + snare vintage con reverb plate corta).
  - Bolsillo espectral suave para que la voz de narración y los SFX encajen sin pelear.

Genera y registra en libreria/audio/catalogo.json:
  1. libreria/audio/musica/fondo_principal_v1_hifi.wav  (48 s: intro atmosférica -> cuerpo synthwave)
  2. libreria/audio/musica/fondo_variacion_v2_hifi.wav  (32 s: groove synthwave directo en loop)
"""

from __future__ import annotations

import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
BPM = 120.0
BEAT_S = 60.0 / BPM     # 0.500 s
COMPAS_S = BEAT_S * 4.0 # 2.000 s


def midi_a_hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def diente_sierra_bl(fase: np.ndarray, armonicos: int = 12) -> np.ndarray:
    """Onda diente de sierra band-limited (aditiva, cero aliasing, ultra cálida)."""
    y = np.zeros_like(fase)
    for k in range(1, armonicos + 1):
        y += ((-1.0) ** (k + 1)) * (1.0 / k) * np.sin(k * fase)
    return y * (2.0 / np.pi)


def sumar_en_loop(buf: np.ndarray, inicio_s: float, onda: np.ndarray, gan_l: float, gan_r: float):
    n_tot = buf.shape[1]
    i0 = int(round(inicio_s * SR)) % n_tot
    m = len(onda)
    i1 = i0 + m
    if i1 <= n_tot:
        buf[0, i0:i1] += onda * gan_l
        buf[1, i0:i1] += onda * gan_r
    else:
        p1 = n_tot - i0
        p2 = m - p1
        buf[0, i0:] += onda[:p1] * gan_l
        buf[1, i0:] += onda[:p1] * gan_r
        buf[0, :p2] += onda[p1:] * gan_l
        buf[1, :p2] += onda[p1:] * gan_r


def sintetizar_pad_juno(acorde_midis: list[int], dur_s: float, brillo_hz: float = 1350.0, vel: float = 1.0) -> np.ndarray:
    """
    Pad analógico estilo Juno-106 en estéreo real:
      - Cada nota genera 5 osciladores detuned (-14, -7, 0, +7, +14 cents) en L y R.
      - Envolvente lenta con ataque suave y release envolvente.
      - Filtro paso-bajo cálido que reproduce la textura nostálgica synthwave.
    """
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    st = np.zeros((2, n), dtype=np.float64)

    detunes_cents = [-14.0, -6.5, 0.0, 6.5, 14.0]
    paneos = [0.22, 0.38, 0.50, 0.62, 0.78]

    for m_nota in acorde_midis:
        f0 = midi_a_hz(m_nota)
        for idx_d, cents in enumerate(detunes_cents):
            f = f0 * (2.0 ** (cents / 1200.0))
            # Deriva analógica ultra sutil (LFO 0.25 Hz)
            vibrato = 0.0018 * np.sin(2.0 * np.pi * (0.22 + 0.05 * idx_d) * t + idx_d)
            fase = 2.0 * np.pi * f * (t + vibrato / max(1.0, f)) + idx_d * 1.13
            onda = diente_sierra_bl(fase, armonicos=10)
            p = paneos[idx_d]
            st[0] += onda * (1.0 - p)
            st[1] += onda * p

    # Envolvente suave de pad
    na = max(1, int(0.18 * SR))
    nr = max(1, int(0.45 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na) ** 1.4
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.3
    st *= env[None, :] * (vel / (len(acorde_midis) * 2.5))

    # Filtro cálido estilo analógico
    sos = butter(3, brillo_hz, btype='low', fs=SR, output='sos')
    st[0] = sosfiltfilt(sos, st[0])
    st[1] = sosfiltfilt(sos, st[1])
    return st


def sintetizar_bajo_synth(freq: float, dur_s: float, corte_hz: float = 280.0, vel: float = 1.0) -> np.ndarray:
    """Bajo analógico cálido (sawtooth band-limited + sub senoidal puro)."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    saw = diente_sierra_bl(fase, armonicos=8)
    sub = np.sin(fase)
    crudo = 0.55 * saw + 0.65 * sub
    sos = butter(3, corte_hz, btype='low', fs=SR, output='sos')
    filtrado = sosfilt(sos, crudo)

    na = max(1, int(0.015 * SR))
    nr = max(1, int(min(0.16, dur_s * 0.25) * SR))
    env = np.ones(n, dtype=np.float64)
    env[:na] = np.linspace(0.0, 1.0, na)
    env[-nr:] = np.linspace(1.0, 0.0, nr)
    return filtrado * env * vel


def sintetizar_arp_suave(freq: float, dur_s: float, vel: float = 1.0) -> np.ndarray:
    """Pulso de sintetizador retro muy suave y filtrado en el fondo."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    fase = 2.0 * np.pi * freq * t
    onda = 0.65 * np.sin(fase) + 0.35 * diente_sierra_bl(fase, armonicos=5)
    env = np.exp(-t * 8.5) * (1.0 - np.exp(-t * 220.0))
    sos = butter(2, 1600.0, btype='low', fs=SR, output='sos')
    return sosfilt(sos, onda * env) * vel


def sintetizar_bombo_80s(vel: float = 1.0) -> np.ndarray:
    """Bombo retro cálido y profundo (barrido 105 -> 46 Hz)."""
    dur_s = 0.34
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_inst = 46.0 + 62.0 * np.exp(-t * 26.0)
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 10.5)
    golpe = np.sin(2.0 * np.pi * 190.0 * t) * np.exp(-t * 45.0) * 0.28
    return (cuerpo + golpe) * vel


def sintetizar_snare_80s(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    """Snare synthwave suave con cuerpo cálido + ruido filtrado tipo plate corta."""
    dur_s = 0.28
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    cuerpo = np.sin(2.0 * np.pi * (175.0 + 35.0 * np.exp(-t * 35.0)) * t) * np.exp(-t * 22.0) * 0.55
    ruido = rng.standard_normal(n)
    sos = butter(3, [650.0, 3400.0], btype='band', fs=SR, output='sos')
    ruido_f = sosfilt(sos, ruido) * np.exp(-t * 12.5) * 0.65
    return (cuerpo + ruido_f) * vel


def sintetizar_hat_80s(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    dur_s = 0.08
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    ruido = rng.standard_normal(n)
    sos = butter(3, [3000.0, 7200.0], btype='band', fs=SR, output='sos')
    return sosfilt(sos, ruido) * np.exp(-t * 48.0) * vel


def aplicar_chorus_bbd(st: np.ndarray, profundidad_ms: float = 2.8, freq_hz: float = 0.35, mezcla: float = 0.35) -> np.ndarray:
    """Chorus analógico BBD estéreo (sonido clásico Juno-106)."""
    n = st.shape[1]
    t = np.arange(n, dtype=np.float64) / SR
    idx = np.arange(n, dtype=np.float64)
    base_ms = 7.5
    d_l = (base_ms + profundidad_ms * np.sin(2.0 * np.pi * freq_hz * t)) * SR / 1000.0
    d_r = (base_ms + profundidad_ms * np.cos(2.0 * np.pi * freq_hz * t)) * SR / 1000.0

    pos_l = (idx - d_l) % n
    pos_r = (idx - d_r) % n
    i0_l = np.floor(pos_l).astype(np.int64)
    f_l = pos_l - i0_l
    wet_l = st[0, i0_l] * (1.0 - f_l) + st[0, (i0_l + 1) % n] * f_l

    i0_r = np.floor(pos_r).astype(np.int64)
    f_r = pos_r - i0_r
    wet_r = st[1, i0_r] * (1.0 - f_r) + st[1, (i0_r + 1) % n] * f_r

    out = st.copy()
    out[0] = st[0] * (1.0 - mezcla * 0.4) + wet_l * mezcla
    out[1] = st[1] * (1.0 - mezcla * 0.4) + wet_r * mezcla
    return out


def aplicar_reverb_plate(st: np.ndarray, mezcla: float = 0.28) -> np.ndarray:
    wet = np.zeros_like(st)
    taps_l = [(0.031, 0.36), (0.053, 0.28), (0.083, 0.20), (0.127, 0.14), (0.191, 0.09)]
    taps_r = [(0.037, 0.36), (0.059, 0.28), (0.089, 0.20), (0.137, 0.14), (0.199, 0.09)]
    for d_s, g in taps_l:
        wet[0] += np.roll(st[0], int(d_s * SR)) * g + np.roll(st[1], int((d_s + 0.013) * SR)) * (g * 0.4)
    for d_s, g in taps_r:
        wet[1] += np.roll(st[1], int(d_s * SR)) * g + np.roll(st[0], int((d_s + 0.017) * SR)) * (g * 0.4)
    sos = butter(2, [180.0, 2600.0], btype='band', fs=SR, output='sos')
    wet[0] = sosfiltfilt(sos, wet[0])
    wet[1] = sosfiltfilt(sos, wet[1])
    return st * (1.0 - mezcla * 0.22) + wet * mezcla


def masterizar_synthwave(st: np.ndarray, corte_agudos: float = 3600.0, rms_obj: float = 0.16) -> np.ndarray:
    out = st.copy()
    sos_hp = butter(2, 30.0, btype='high', fs=SR, output='sos')
    sos_lp = butter(2, corte_agudos, btype='low', fs=SR, output='sos')
    sos_voz = butter(2, [1400.0, 2900.0], btype='band', fs=SR, output='sos')
    for ch in range(2):
        x = sosfiltfilt(sos_hp, out[ch])
        x = sosfiltfilt(sos_lp, x)
        # Bolsillo vocal sutil para que la narración brille encima
        x = x - 0.22 * sosfiltfilt(sos_voz, x)
        out[ch] = x

    rms = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = np.tanh((out / rms * rms_obj) * 1.18) / 1.18
    rms2 = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = out / rms2 * rms_obj
    pico = float(np.max(np.abs(out)))
    if pico > 0.88:
        out = out / pico * 0.88
    return out


def construir_pista(variante: str) -> tuple[np.ndarray, float]:
    es_v2 = variante == 'v2_groove'
    num_compases = 16 if es_v2 else 24  # 32 s (v2) o 48 s (v1 con intro atmosférica de 4 compases)
    dur_s = num_compases * COMPAS_S
    n_tot = int(round(dur_s * SR))
    rng = np.random.default_rng(198401 if not es_v2 else 198402)

    # Progresión synthwave cálida-nostálgica fiel a la escucha real (Dm -> Bb -> F -> C + puente Em7/D)
    # (bajo_midi, [pad_midis], [arp_midis])
    ciclo_8 = [
        (38, [50, 57, 60, 64, 65], [62, 65, 69, 72]),  # Dm9
        (38, [50, 57, 62, 65, 69], [62, 65, 69, 74]),  # Dm7
        (34, [46, 53, 57, 62, 65], [65, 69, 70, 74]),  # Bbmaj7
        (34, [46, 53, 57, 60, 62], [62, 65, 69, 70]),  # Bbmaj9
        (41, [53, 57, 60, 64, 69], [60, 64, 69, 72]),  # Fmaj7
        (41, [53, 57, 60, 64, 67], [60, 64, 67, 72]),  # Fmaj9
        (36, [48, 55, 60, 62, 67], [60, 62, 67, 72]),  # Csus2
        (40, [52, 55, 59, 62, 64], [59, 62, 64, 67]),  # Em7 (resuelve nostálgico a Dm)
    ]

    pads = np.zeros((2, n_tot), dtype=np.float64)
    bajos = np.zeros((2, n_tot), dtype=np.float64)
    arps = np.zeros((2, n_tot), dtype=np.float64)
    drums = np.zeros((2, n_tot), dtype=np.float64)

    for c_idx in range(num_compases):
        t0 = c_idx * COMPAS_S
        es_intro = (not es_v2) and (c_idx < 4)
        bajo_m, pad_ms, arp_ms = ciclo_8[c_idx % 8]

        # 1) Pad analógico Juno-106 largo y envolvente (2.35 s para solapamiento suave)
        brillo = 950.0 if es_intro else (1380.0 if not es_v2 else 1550.0)
        vel_pad = 0.58 if es_intro else 0.72
        pad_st = sintetizar_pad_juno(pad_ms, COMPAS_S * 1.18, brillo_hz=brillo, vel=vel_pad)
        sumar_en_loop(pads, t0, pad_st[0], 1.0, 0.0)
        sumar_en_loop(pads, t0, pad_st[1], 0.0, 1.0)

        # 2) Bajo synth analógico sostenido/pulsante
        if es_intro:
            onda_b = sintetizar_bajo_synth(midi_a_hz(bajo_m), COMPAS_S * 0.96, corte_hz=180.0, vel=0.35)
            sumar_en_loop(bajos, t0, onda_b, 0.72, 0.72)
        elif not es_v2:
            # Pulso cálido en tiempos 1 y 3
            for off_b, dur_b, vb in [(0.0, 0.95, 0.50), (2.0 * BEAT_S, 0.95, 0.44)]:
                onda_b = sintetizar_bajo_synth(midi_a_hz(bajo_m), dur_b, corte_hz=260.0, vel=vb)
                sumar_en_loop(bajos, t0 + off_b, onda_b, 0.72, 0.72)
        else:
            # Bajo synthwave pulsante en corcheas suaves (clásico 80s)
            for step in range(8):
                vb = 0.44 if step % 2 == 0 else 0.30
                onda_b = sintetizar_bajo_synth(midi_a_hz(bajo_m), BEAT_S * 0.46, corte_hz=310.0, vel=vb)
                sumar_en_loop(bajos, t0 + step * (BEAT_S * 0.5), onda_b, 0.72, 0.72)

        # 3) Arpegio retro muy suave en el fondo (solo en el cuerpo)
        if not es_intro:
            for step in range(8):
                m_a = arp_ms[step % len(arp_ms)]
                pan = -0.35 if step % 2 == 0 else 0.35
                gl = np.cos((pan + 1.0) * np.pi * 0.25)
                gr = np.sin((pan + 1.0) * np.pi * 0.25)
                va = 0.09 if not es_v2 else 0.12
                sumar_en_loop(arps, t0 + step * (BEAT_S * 0.5), sintetizar_arp_suave(midi_a_hz(m_a), 0.24, vel=va), gl, gr)

        # 4) Batería synthwave retro suave (entra después de la intro en v1, directo en v2)
        if not es_intro:
            # Bombo en 1 y 3 (+ fantasma suave en 3.5 en v2)
            bombos = [(0.0, 0.44), (2.0 * BEAT_S, 0.38)] if not es_v2 else [(0.0, 0.48), (1.5 * BEAT_S, 0.22), (2.0 * BEAT_S, 0.44)]
            for off_k, vk in bombos:
                sumar_en_loop(drums, t0 + off_k, sintetizar_bombo_80s(vk), 0.72, 0.72)
            # Snare retro suave en 2 y 4
            for off_s, vs in [(1.0 * BEAT_S, 0.26 if not es_v2 else 0.32), (3.0 * BEAT_S, 0.28 if not es_v2 else 0.34)]:
                sumar_en_loop(drums, t0 + off_s, sintetizar_snare_80s(rng, vs), 0.70, 0.72)
            # Hi-hat muy sutil en corcheas
            for s in range(8):
                vh = (0.045 if s % 2 == 0 else 0.025) * (1.0 if not es_v2 else 1.35)
                sumar_en_loop(drums, t0 + s * (BEAT_S * 0.5), sintetizar_hat_80s(rng, vh), 0.76, 0.64)

    # Procesamiento analógico Juno: Chorus BBD + Reverb plate sobre pads y arpegios
    pads_proc = aplicar_reverb_plate(aplicar_chorus_bbd(pads, profundidad_ms=3.0, freq_hz=0.32, mezcla=0.42), mezcla=0.30)
    arps_proc = aplicar_reverb_plate(arps, mezcla=0.25)

    # Sidechain suave del bombo sobre los pads (respiro synthwave clásico)
    t_all = np.arange(n_tot, dtype=np.float64) / SR
    fase_bombo = (t_all % (BEAT_S * 2.0)) / (BEAT_S * 2.0)
    env_sc = 1.0 - (0.20 if not es_v2 else 0.26) * np.exp(-fase_bombo * 10.0)
    if not es_v2:
        # Sin sidechain durante los primeros 4 compases de intro atmosférica
        env_sc[:int(4 * COMPAS_S * SR)] = 1.0
    pads_proc *= env_sc[None, :]

    mezcla = pads_proc + bajos + arps_proc + drums
    corte_final = 3200.0 if not es_v2 else 3900.0
    return masterizar_synthwave(mezcla, corte_agudos=corte_final, rms_obj=0.16), dur_s


def registrar_en_catalogo(entradas: dict, por_defecto: str):
    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat.setdefault('musica', {}).update(entradas)
    cat['musicaPorDefecto'] = por_defecto
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')


def main():
    dir_out = os.path.join('libreria', 'audio', 'musica')
    os.makedirs(dir_out, exist_ok=True)

    especs = [
        ('v1_atmosferica', 'fondo_principal_v1_hifi', 'Fondo Principal v1 Hi-Fi (Synthwave Juno atmosférico)', 'Pads analógicos Juno + chorus BBD + intro flotante -> groove synthwave suave (48 kHz, 120 BPM, 48 s).'),
        ('v2_groove', 'fondo_variacion_v2_hifi', 'Fondo Variación v2 Hi-Fi (Synthwave groove directo)', 'Groove synthwave directo con bajo analógico pulsante + pads Juno anchos (48 kHz, 120 BPM, 32 s).'),
    ]

    entradas_cat = {}
    for var_id, nombre_archivo, titulo, notas in especs:
        audio, dur_s = construir_pista(var_id)
        ruta = os.path.join(dir_out, f'{nombre_archivo}.wav')
        sf.write(ruta, audio.T, SR, subtype='PCM_16')
        rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(audio ** 2)) + 1e-12))
        pico_db = 20.0 * np.log10(float(np.max(np.abs(audio)) + 1e-12))
        print(f'[synthwave] Generado: {ruta} ({dur_s:.2f} s, 48 kHz estéreo, RMS={rms_db:.1f} dBFS, pico={pico_db:.1f} dBFS)')
        entradas_cat[nombre_archivo] = {
            'nombre': titulo,
            'archivo': f'libreria/audio/musica/{nombre_archivo}.wav',
            'bpm': BPM,
            'loop': True,
            'volumenDb': -20,
            'notas': notas,
        }

    registrar_en_catalogo(entradas_cat, por_defecto='fondo_principal_v1_hifi')
    print('[synthwave] Catálogo libreria/audio/catalogo.json actualizado.')


if __name__ == '__main__':
    main()
