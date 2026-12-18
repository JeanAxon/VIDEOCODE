"""
Generador de pista musical psicoacústica Hi-Fi inspirada en el ADN real de Stupy Doo.
Diseño 100% libre de ruido y distorsión (síntesis tonal pura + esculpido espectral FFT fase-cero):
  - Tempo exacto del canal: 117.5 BPM con micro-swing humano (53.5%)
  - Armonía del dataset real: Bm9 -> Gmaj7 -> Dmaj9 -> Bbmaj7 (intercambio modal curioso)
  - Cero ruido blanco sucio en marimba/rimshot y cero saturación tanh en el master
  - Evolución por bloques de 4 compases (16 compases = 32.68 s) contra habituación auditiva
  - Esculpido Mid-Side FFT fase-cero: bolsillo limpio de -5.5 dB en 1.6-3.4 kHz en el centro
    para que la voz del narrador destaque con nitidez absoluta sin competir con la música.
  - Loop exacto con wrap-around de colas para transición 100% imperceptible.
"""

import os
import numpy as np
import soundfile as sf
import librosa
from scipy.signal import butter, sosfilt

SR = 44100
BPM = 117.5
BEAT_S = 60.0 / BPM
STEP_S = BEAT_S / 4.0  # Semicorchea
COMPASES = 16
PASOS_POR_COMPAS = 16
TOTAL_PASOS = COMPASES * PASOS_POR_COMPAS
DURACION_S = TOTAL_PASOS * STEP_S
N_MUESTRAS = int(round(DURACION_S * SR))


def midi_a_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def tiempo_paso_con_swing(indice_paso, swing=0.535):
    par = indice_paso // 2
    es_impar = indice_paso % 2
    base = par * (2.0 * STEP_S)
    return base + (2.0 * STEP_S) * swing if es_impar else base


def sumar_con_wrap(buffer_st, senal_mono, inicio_idx, ganancia_l, ganancia_r):
    n = len(senal_mono)
    idx = (inicio_idx + np.arange(n)) % N_MUESTRAS
    buffer_st[0, idx] += senal_mono * ganancia_l
    buffer_st[1, idx] += senal_mono * ganancia_r


def synth_marimba_hifi(freq, dur=0.45, vel=1.0):
    """Marimba/kalimba cristalina de estudio: 100% tonal, cero ruido blanco."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    vib = 1.0 + 0.0008 * np.sin(2 * np.pi * 5.0 * t)
    fase = 2 * np.pi * np.cumsum(freq * vib) / SR

    # Fundamental nítida + 2º armónico cálido + sobretono de madera (4x) muy limpio y fugaz
    onda = (
        1.00 * np.sin(fase) * np.exp(-t * 7.8)
        + 0.22 * np.sin(2.0 * fase) * np.exp(-t * 14.5)
        + 0.09 * np.sin(4.0 * fase) * np.exp(-t * 36.0)
    )
    # Golpe limpio de baqueta usando un micro-chirp tonal (cero ruido)
    golpe = 0.12 * np.sin(2 * np.pi * (freq * 3.0) * t) * np.exp(-t * 160.0)
    env_atk = 1.0 - np.exp(-t / 0.0022)
    fade_out = np.minimum(1.0, (dur - t) / 0.025)
    return (onda + golpe) * env_atk * fade_out * vel * 0.30


def synth_bajo_limpio(freq, dur=0.50, vel=1.0):
    """Bajo redondo, profundo y 100% limpio (sin saturación ni barro en medios-graves)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f_inst = freq * (1.0 + 0.015 * np.exp(-t * 110.0))
    fase = 2 * np.pi * np.cumsum(f_inst) / SR
    onda = 0.88 * np.sin(fase) + 0.14 * np.sin(2.0 * fase) * np.exp(-t * 5.0)
    env = (1.0 - np.exp(-t / 0.006)) * np.exp(-t * 3.6)
    fade_out = np.minimum(1.0, (dur - t) / 0.030)
    return onda * env * fade_out * vel * 0.34


def synth_bombo_limpio(vel=1.0):
    """Bombo suave, compacto y nítido (sin distorsión)."""
    dur = 0.20
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 50.0 + 72.0 * np.exp(-t * 48.0)
    fase = 2 * np.pi * np.cumsum(f) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 17.5)
    ataque = 0.16 * np.sin(2 * np.pi * 165.0 * t) * np.exp(-t * 120.0)
    env_atk = 1.0 - np.exp(-t / 0.0018)
    fade_out = np.minimum(1.0, (dur - t) / 0.018)
    return (cuerpo + ataque) * env_atk * fade_out * vel * 0.36


def synth_woodblock_limpio(vel=1.0, agudo=False):
    """Woodblock / rim tonal ultra-limpio (cero ruido blanco)."""
    dur = 0.075
    n = int(SR * dur)
    t = np.arange(n) / SR
    f1 = 920.0 if agudo else 660.0
    f2 = 1680.0 if agudo else 1240.0
    tono = (
        0.78 * np.sin(2 * np.pi * f1 * t) * np.exp(-t * 68.0)
        + 0.28 * np.sin(2 * np.pi * f2 * t) * np.exp(-t * 115.0)
    )
    env_atk = 1.0 - np.exp(-t / 0.001)
    fade_out = np.minimum(1.0, (dur - t) / 0.012)
    return tono * env_atk * fade_out * vel * 0.19


def synth_tick_sedoso(vel=1.0, abierto=False, rng=None):
    """Hi-hat/shaker ultra-delicado en banda alta sedosa (7-10.5 kHz, volumen sutil, cero siseo sucio)."""
    dur = 0.042 if abierto else 0.024
    n = int(SR * dur)
    t = np.arange(n) / SR
    if rng is None:
        rng = np.random.default_rng(13)
    ruido = rng.normal(0, 1, n)
    sos = butter(3, [6800, 10500], btype='band', fs=SR, output='sos')
    ruido = sosfilt(sos, ruido)
    env = (1.0 - np.exp(-t / 0.002)) * np.exp(-t * (65.0 if abierto else 120.0))
    fade_out = np.minimum(1.0, (dur - t) / 0.006)
    return ruido * env * fade_out * vel * 0.045


def synth_rhodes_cristalino(notas_midi, dur=2.05, vel=1.0):
    """Piano eléctrico Rhodes limpio y aéreo para los lados del campo estéreo."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for idx, m in enumerate(notas_midi):
        f = midi_a_hz(m)
        detune = 1.0 + (idx - 1.5) * 0.0007
        out += 0.78 * np.sin(2 * np.pi * f * detune * t)
        out += 0.12 * np.sin(2 * np.pi * 2.0 * f * detune * t) * np.exp(-t * 3.0)
    out /= max(1, len(notas_midi))
    trem = 0.92 + 0.08 * np.sin(2 * np.pi * (BPM / 60.0) * 0.5 * t)
    env = (1.0 - np.exp(-t / 0.045)) * np.exp(-t * 0.95) * np.minimum(1.0, (dur - t) / 0.14)
    return out * env * trem * vel * 0.16


def aplicar_espacio_limpio(audio_st):
    """Espacio de estudio cristalino (early reflections muy limpias en estéreo con wrap-around)."""
    taps = [
        (0.027, 0.11, 0.04),
        (0.051, 0.04, 0.10),
        (0.083, 0.07, 0.03),
        (0.119, 0.03, 0.06),
    ]
    humedo = np.zeros_like(audio_st)
    for delay_s, gl, gr in taps:
        shift = int(round(delay_s * SR))
        humedo[0] += np.roll(audio_st[0], shift) * gl
        humedo[1] += np.roll(audio_st[1], shift) * gr
    return audio_st + humedo * 0.35


def esculpir_fft_fase_cero(audio_st):
    """
    EQ Mid-Side por FFT de fase cero (100% nítido, cero ringing de filtros IIR):
    - Corte subsónico limpio < 38 Hz y tope suave > 11.5 kHz.
    - Bolsillo de voz en el canal MID (-5.5 dB centrado en 2.3 kHz) para claridad total del narrador.
    - Ligera limpieza en 280 Hz (-2.0 dB en Mid) para evitar barro con el pecho de la voz masculina.
    """
    mid = 0.5 * (audio_st[0] + audio_st[1])
    side = 0.5 * (audio_st[0] - audio_st[1])

    freqs = np.fft.rfftfreq(N_MUESTRAS, d=1.0 / SR)
    M = np.fft.rfft(mid)
    S = np.fft.rfft(side)

    # Curva base de limpieza subsónica y aire suave
    hp = 1.0 / np.sqrt(1.0 + (38.0 / np.maximum(freqs, 1.0)) ** 6)
    lp = 1.0 / np.sqrt(1.0 + (freqs / 11500.0) ** 4)

    # Bolsillo de voz en MID: -5.5 dB en 2.3 kHz (inteligibilidad) y -2.0 dB en 260 Hz (cuerpo de voz)
    dip_voz_db = -5.5 * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / 2300.0)) / 0.55) ** 2)
    dip_barro_db = -2.2 * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / 260.0)) / 0.45) ** 2)
    ganancia_mid = hp * lp * (10.0 ** ((dip_voz_db + dip_barro_db) / 20.0))

    # SIDES: limpios abajo (< 140 Hz mono para pegada limpia) y abiertos alrededor de la voz
    hp_side = 1.0 / np.sqrt(1.0 + (140.0 / np.maximum(freqs, 1.0)) ** 4)
    ganancia_side = hp_side * lp * 1.12

    mid_out = np.fft.irfft(M * ganancia_mid, n=N_MUESTRAS)
    side_out = np.fft.irfft(S * ganancia_side, n=N_MUESTRAS)

    return np.stack([mid_out + side_out, mid_out - side_out], axis=0)


def generar_pista():
    rng = np.random.default_rng(2026)

    ciclo_acordes = [
        (47, [59, 62, 66, 69, 73], [62, 66, 69, 73, 74, 71]),  # Bm9
        (43, [55, 59, 62, 66, 71], [59, 62, 66, 71, 69, 66]),  # Gmaj7
        (50, [62, 66, 69, 73, 76], [66, 69, 73, 74, 76, 73]),  # Dmaj9
        (46, [58, 62, 65, 69, 74], [62, 65, 69, 74, 70, 69]),  # Bbmaj7
    ]

    bus_armonia = np.zeros((2, N_MUESTRAS), dtype=np.float64)
    bus_percusion = np.zeros((2, N_MUESTRAS), dtype=np.float64)

    patron_marimba = [
        (0, 0, 1.00),
        (3, 1, 0.76),
        (6, 2, 0.90),
        (8, 3, 0.84),
        (10, 2, 0.72),
        (12, 4, 0.95),
        (14, 1, 0.70),
    ]

    patron_contra = [
        (2, 4, 0.46),
        (7, 5, 0.42),
        (11, 3, 0.45),
        (15, 4, 0.40),
    ]

    for compas in range(COMPASES):
        bloque = compas // 4
        bajo_m, acorde_m, arp_m = ciclo_acordes[compas % 4]
        paso_base = compas * PASOS_POR_COMPAS

        # 1. Rhodes cristalino en los Lados (bloques 1, 2, 3)
        if bloque >= 1:
            t0 = tiempo_paso_con_swing(paso_base)
            idx0 = int(round(t0 * SR))
            vel_pad = 0.45 if bloque == 1 else (0.68 if bloque == 2 else 0.78)
            pad = synth_rhodes_cristalino(acorde_m[:4], dur=PASOS_POR_COMPAS * STEP_S * 1.02, vel=vel_pad)
            sumar_con_wrap(bus_armonia, pad, idx0, 0.82, 0.22)
            sumar_con_wrap(bus_armonia, pad, idx0 + int(0.012 * SR), 0.22, 0.82)

        # 2. Bajo limpio y profundo
        pasos_bajo = [(0, 1.0, 0.50), (6, 0.80, 0.34), (10, 0.88, 0.42), (14, 0.68, 0.24)]
        for p_rel, vel_b, dur_b in pasos_bajo:
            t_b = tiempo_paso_con_swing(paso_base + p_rel)
            idx_b = int(round(t_b * SR))
            nota_b = bajo_m
            if p_rel == 14 and (compas % 4 == 3):
                nota_b = bajo_m + 1
            elif p_rel == 14:
                nota_b = bajo_m + 7
            bajo_sig = synth_bajo_limpio(midi_a_hz(nota_b), dur=dur_b, vel=vel_b)
            sumar_con_wrap(bus_armonia, bajo_sig, idx_b, 0.72, 0.72)

        # 3. Marimba principal cristalina
        for p_rel, idx_nota, vel_m in patron_marimba:
            t_m = tiempo_paso_con_swing(paso_base + p_rel)
            idx_m = int(round(t_m * SR))
            n_idx = (idx_nota + (1 if compas % 2 == 1 and p_rel in (6, 12) else 0)) % len(arp_m)
            sig = synth_marimba_hifi(midi_a_hz(arp_m[n_idx]), dur=0.42, vel=vel_m)
            pan = 0.34 if (p_rel % 4 == 0) else 0.66
            sumar_con_wrap(bus_armonia, sig, idx_m, 1.0 - pan, pan)

        # 4. Contramelodía cristalina en bloques 2 y 3
        if bloque >= 2:
            for p_rel, idx_nota, vel_c in patron_contra:
                t_c = tiempo_paso_con_swing(paso_base + p_rel)
                idx_c = int(round(t_c * SR))
                nota = arp_m[idx_nota % len(arp_m)] + 12
                sig = synth_marimba_hifi(midi_a_hz(nota), dur=0.32, vel=vel_c * 0.55)
                pan = 0.74 if (p_rel % 2 == 0) else 0.26
                sumar_con_wrap(bus_armonia, sig, idx_c, 1.0 - pan, pan)

        # 5. Percusión 100% limpia (bombo redondo + woodblock tonal + micro-tick sedoso)
        pasos_bombo = [0, 6, 10] if compas % 2 == 0 else [0, 6, 10, 14]
        for p_rel in pasos_bombo:
            t_k = tiempo_paso_con_swing(paso_base + p_rel)
            vel_k = 1.0 if p_rel == 0 else (0.76 if p_rel == 10 else 0.62)
            sumar_con_wrap(bus_percusion, synth_bombo_limpio(vel=vel_k), int(round(t_k * SR)), 0.72, 0.72)

        rims = [(4, 0.90, False), (12, 0.94, False), (9, 0.34, True), (15, 0.38, True)]
        if compas == COMPASES - 1:
            rims += [(13, 0.52, True), (14, 0.68, False)]
        for p_rel, vel_r, es_agudo in rims:
            t_r = tiempo_paso_con_swing(paso_base + p_rel)
            pan = 0.42 if not es_agudo else 0.58
            sumar_con_wrap(bus_percusion, synth_woodblock_limpio(vel=vel_r, agudo=es_agudo), int(round(t_r * SR)), 1.0 - pan, pan)

        if bloque >= 1:
            for p_rel in range(0, 16, 2):
                t_s = tiempo_paso_con_swing(paso_base + p_rel)
                abierto = p_rel in (2, 10)
                vel_s = 0.72 if abierto else (0.52 if p_rel % 4 == 0 else 0.36)
                pan = 0.62 if p_rel % 4 == 0 else 0.38
                sumar_con_wrap(bus_percusion, synth_tick_sedoso(vel=vel_s, abierto=abierto, rng=rng), int(round(t_s * SR)), 1.0 - pan, pan)

    # Espacio estéreo limpio en la armonía + suma lineal pura (cero distorsión tanh)
    bus_armonia = aplicar_espacio_limpio(bus_armonia)
    mezcla = bus_armonia + bus_percusion * 0.95

    # Esculpido espectral FFT fase-cero (nitidez cristalina + bolsillo para la voz)
    mezcla = esculpir_fft_fase_cero(mezcla)

    # Normalización lineal limpia a -18 dBFS RMS (máximo rango dinámico, cero recorte)
    rms_final = float(np.sqrt(np.mean(mezcla ** 2)) + 1e-9)
    mezcla = mezcla / rms_final * 0.125
    pico = float(np.max(np.abs(mezcla)))
    if pico > 0.85:
        mezcla = mezcla / pico * 0.85

    ruta_salida = 'referencias/analisis/stupy_doo_psicoacustica_v2.wav'
    os.makedirs(os.path.dirname(ruta_salida), exist_ok=True)
    sf.write(ruta_salida, mezcla.T, SR, subtype='PCM_16')

    mono = np.mean(mezcla, axis=0)
    tempo_est, _ = librosa.beat.beat_track(y=mono, sr=SR)
    centroide = float(np.mean(librosa.feature.spectral_centroid(y=mono, sr=SR)))
    rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(mono ** 2)) + 1e-9))
    peak_db = 20.0 * np.log10(float(np.max(np.abs(mezcla)) + 1e-9))

    print(f'Pista Hi-Fi limpia generada: {ruta_salida}')
    print(f'  Duracion loop exacto : {DURACION_S:.2f} s ({COMPASES} compases @ {BPM} BPM)')
    print(f'  Tempo detectado      : {float(np.atleast_1d(tempo_est)[0]):.1f} BPM')
    print(f'  Centroide espectral  : {centroide:.1f} Hz')
    print(f'  Nivel RMS / Pico     : {rms_db:.1f} dBFS / {peak_db:.1f} dBFS (cero clipping)')


if __name__ == '__main__':
    generar_pista()
