"""
Pista musical original mejorada v3 — Basada en el ADN forense real de `stupy_doo_original_forense.wav`:
  - Tempo exacto detectado en los 21 videos originales: 120.00 BPM (1 compás = 2.000 s exactos)
  - Tonalidad y progresión reales: Re menor / Dórico curioso (Dm9 -> C6/9 -> Dm7 -> Bbmaj7 -> C)
  - Firma espectral auténtica de Stupy Doo:
      * ~78% energía en sub y bajo cálido/elástico (35-260 Hz) — pulso hipnótico que engancha
      * ~19% energía en medios-graves cálidos (260-850 Hz) — gancho melódico tipo Rhodes/pluck sordo
      * <3% en medios-altos (>850 Hz) — espacio 100% despejado para la voz del narrador
  - Balance percusivo ligeramente por encima de la armonía (exacto al HPSS forense: perc > arm)
  - Psicología de retención auditiva:
      * Pulso 120 BPM ("latido de foco alerta") + micro-swing humano
      * Evolución cada 4 compases (16 compases = 32.000 s exactos) contra habituación
      * Micro-tensión modal en el 4º compás + respiro rítmico en compás 16 que relanza el loop
      * Síntesis 100% tonal limpia + EQ FFT fase-cero (cero ruido, cero distorsión)
"""

import os
import numpy as np
import soundfile as sf
import librosa

SR = 44100
BPM = 120.0
BEAT_S = 60.0 / BPM          # 0.500 s exacto
STEP_S = BEAT_S / 4.0        # 0.125 s exacto (semicorchea)
COMPASES = 16                # 16 compases = 32.000 s exactos (múltiplo exacto del ciclo de 8.0 s)
PASOS_POR_COMPAS = 16
TOTAL_PASOS = COMPASES * PASOS_POR_COMPAS
DURACION_S = TOTAL_PASOS * STEP_S
N_MUESTRAS = int(round(DURACION_S * SR))


def midi_a_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def tiempo_paso(indice_paso, swing=0.525):
    par = indice_paso // 2
    base = par * (2.0 * STEP_S)
    return base + (2.0 * STEP_S) * swing if (indice_paso % 2 == 1) else base


def sumar_wrap(buf, senal, idx0, gl, gr):
    idx = (idx0 + np.arange(len(senal))) % N_MUESTRAS
    buf[0, idx] += senal * gl
    buf[1, idx] += senal * gr


def synth_bombo_profundo(vel=1.0):
    """Bombo redondo y profundo estilo Stupy Doo (el 'latido' hipnótico a 120 BPM)."""
    dur = 0.24
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Barrido limpio de 115 Hz -> 46 Hz con pegada táctil cálida
    f = 46.0 + 69.0 * np.exp(-t * 42.0)
    fase = 2.0 * np.pi * np.cumsum(f) / SR
    sub = np.sin(fase) * np.exp(-t * 14.5)
    # 2º armónico muy breve para que se sienta también en parlantes de celular
    punch = 0.24 * np.sin(2.0 * np.pi * (140.0 * np.exp(-t * 25.0)) * t) * np.exp(-t * 65.0)
    atk = 1.0 - np.exp(-t / 0.002)
    out_env = np.minimum(1.0, (dur - t) / 0.020)
    return (sub + punch) * atk * out_env * vel * 0.40


def synth_golpe_sordo(vel=1.0, tono_hz=175.0):
    """Golpe percusivo sordo/táctil (tipo palm-mute / tom grave suave) en tiempos 2 y 4."""
    dur = 0.12
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = tono_hz * (0.72 + 0.28 * np.exp(-t * 55.0))
    fase = 2.0 * np.pi * np.cumsum(f) / SR
    cuerpo = np.sin(fase) * np.exp(-t * 34.0)
    toque = 0.42 * np.sin(2.0 * np.pi * (tono_hz * 2.6) * t) * np.exp(-t * 85.0)
    atk = 1.0 - np.exp(-t / 0.0015)
    out_env = np.minimum(1.0, (dur - t) / 0.015)
    return (cuerpo + toque) * atk * out_env * vel * 0.44


def synth_pulso_reloj(vel=1.0, agudo=False):
    """Micro-pulso tonal seco tipo 'reloj de curiosidad' en medios-bajos (440-660 Hz, cero ruido)."""
    dur = 0.060
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 660.0 if agudo else 460.0
    onda = np.sin(2.0 * np.pi * f * t) * np.exp(-t * 78.0)
    onda += 0.28 * np.sin(2.0 * np.pi * (f * 1.5) * t) * np.exp(-t * 115.0)
    atk = 1.0 - np.exp(-t / 0.001)
    return onda * atk * vel * 0.30


def synth_bajo_hipnotico(freq, dur=0.48, vel=1.0):
    """Bajo cálido y elástico (sub puro + 2º/3º armónico suave para celular, cero distorsión)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f_inst = freq * (1.0 + 0.018 * np.exp(-t * 90.0))
    fase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    onda = (
        0.72 * np.sin(fase)
        + 0.34 * np.sin(2.0 * fase) * np.exp(-t * 3.0)
        + 0.14 * np.sin(3.0 * fase) * np.exp(-t * 7.5)
    )
    atk = 1.0 - np.exp(-t / 0.006)
    dec = np.exp(-t * 3.2)
    out_env = np.minimum(1.0, (dur - t) / 0.030)
    return onda * atk * dec * out_env * vel * 0.34


def synth_pluck_sordo(freq, dur=0.38, vel=1.0):
    """Pluck cálido y aterciopelado en 260-850 Hz (gancho curioso audible en cualquier parlante)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    fase = 2.0 * np.pi * freq * t
    onda = (
        0.85 * np.sin(fase) * np.exp(-t * 6.8)
        + 0.28 * np.sin(2.0 * fase) * np.exp(-t * 13.0)
        + 0.09 * np.sin(3.0 * fase) * np.exp(-t * 22.0)
    )
    atk = 1.0 - np.exp(-t / 0.0025)
    out_env = np.minimum(1.0, (dur - t) / 0.025)
    return onda * atk * out_env * vel * 0.46


def synth_pad_oscuro(notas_midi, dur=2.02, vel=1.0):
    """Colchón cálido tipo Rhodes oscuro en los Lados (250-750 Hz)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for i, m in enumerate(notas_midi):
        f = midi_a_hz(m)
        det = 1.0 + (i - 1.0) * 0.0008
        out += np.sin(2.0 * np.pi * f * det * t)
    out /= max(1, len(notas_midi))
    respiro = 0.84 + 0.16 * np.sin(2.0 * np.pi * 1.0 * t - np.pi / 2)
    atk = 1.0 - np.exp(-t / 0.06)
    out_env = np.minimum(1.0, (dur - t) / 0.15)
    return out * respiro * atk * out_env * vel * 0.28


def aplicar_espacio_calido(audio_st):
    """Reverberación corta y limpia en estéreo con wrap-around."""
    taps = [(0.031, 0.10, 0.03), (0.059, 0.03, 0.09), (0.097, 0.05, 0.02)]
    humedo = np.zeros_like(audio_st)
    for d, gl, gr in taps:
        s = int(round(d * SR))
        humedo[0] += np.roll(audio_st[0], s) * gl
        humedo[1] += np.roll(audio_st[1], s) * gr
    return audio_st + humedo * 0.30


def esculpir_firma_stupy_fft(audio_st):
    """
    Esculpido espectral FFT fase-cero siguiendo la firma real de `stupy_doo_original_forense.wav`:
      - Sub y bajo firmes y limpios (35-250 Hz) en mono centrado para máxima pegada.
      - Calidez melódica en 250-750 Hz abierta en estéreo.
      - Bolsillo profundo de voz en 950-3500 Hz (especialmente en Mid) para que la pista pueda sonar
        fuerte y adictiva SIN tapar jamás la narración.
      - Techo suave a 2600 Hz (cero aspereza ni siseo).
    """
    mid = 0.5 * (audio_st[0] + audio_st[1])
    side = 0.5 * (audio_st[0] - audio_st[1])

    freqs = np.fft.rfftfreq(N_MUESTRAS, d=1.0 / SR)
    M = np.fft.rfft(mid)
    S = np.fft.rfft(side)

    hp = 1.0 / np.sqrt(1.0 + (34.0 / np.maximum(freqs, 1.0)) ** 6)
    lp_mid = 1.0 / np.sqrt(1.0 + (freqs / 1600.0) ** 4)
    lp_side = 1.0 / np.sqrt(1.0 + (freqs / 2400.0) ** 4)

    # Bolsillo de voz limpio en Mid (-6 dB alrededor de 1.8 kHz)
    dip_voz = 10.0 ** ((-6.0 * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / 1800.0)) / 0.6) ** 2)) / 20.0)

    # Sub/bajo (<130 Hz) centrado en mono para limpieza absoluta
    hp_side = 1.0 / np.sqrt(1.0 + (150.0 / np.maximum(freqs, 1.0)) ** 4)

    m_out = np.fft.irfft(M * hp * lp_mid * dip_voz, n=N_MUESTRAS)
    s_out = np.fft.irfft(S * hp_side * lp_side * 1.25, n=N_MUESTRAS)

    return np.stack([m_out + s_out, m_out - s_out], axis=0)


def generar():
    # Progresión de 4 compases fiel al ADN forense (Dm -> Cadd9 -> Dm7 -> Bb/C)
    # Notas graves en octava 2 (D2=38, C2=36, Bb1=34, A2=45, F2=41, E2=40)
    ciclo = [
        # (bajo_midi, notas_pad_midi, motivo_pluck_midi)
        (38, [50, 53, 57, 64], [57, 60, 62, 64, 62, 60]),  # Dm9 (tensión curiosa)
        (36, [48, 52, 55, 62], [55, 57, 60, 62, 60, 57]),  # Cadd9 (avance)
        (38, [50, 53, 57, 60], [57, 62, 65, 64, 62, 57]),  # Dm7 (profundidad)
        (34, [46, 50, 53, 60], [53, 57, 58, 60, 62, 60]),  # Bbmaj7 -> C (giro magnético!)
    ]

    bus_arm = np.zeros((2, N_MUESTRAS), dtype=np.float64)
    bus_perc = np.zeros((2, N_MUESTRAS), dtype=np.float64)

    for compas in range(COMPASES):
        bloque = compas // 4  # 0..3 evolución anti-habituación cada 4 compases (8 s)
        bajo_m, pad_m, pluck_m = ciclo[compas % 4]
        base_p = compas * PASOS_POR_COMPAS

        # 1. Bombo hipnótico a 120 BPM (pulso constante + síncopa en paso 10)
        pasos_bombo = [(0, 1.0), (4, 0.72), (8, 0.94), (10, 0.62), (12, 0.76)]
        if compas == COMPASES - 1:
            # Micro-respiro en el último compás antes de relanzar el compás 1
            pasos_bombo = [(0, 1.0), (4, 0.72), (8, 0.94), (14, 0.85)]
        for p_rel, vel in pasos_bombo:
            idx = int(round(tiempo_paso(base_p + p_rel) * SR))
            sumar_wrap(bus_perc, synth_bombo_profundo(vel=vel), idx, 0.72, 0.72)

        # 2. Golpe táctil sordo en 2 y 4 (pasos 4 y 12) + notas fantasma en bloques 1..3
        golpes = [(4, 0.82, 170.0), (12, 0.88, 165.0)]
        if bloque >= 1:
            golpes += [(7, 0.34, 210.0), (15, 0.38, 195.0)]
        if compas == COMPASES - 1:
            golpes += [(13, 0.55, 200.0), (15, 0.70, 185.0)]
        for p_rel, vel, f_t in golpes:
            idx = int(round(tiempo_paso(base_p + p_rel) * SR))
            pan = 0.45 if p_rel % 4 == 0 else 0.56
            sumar_wrap(bus_perc, synth_golpe_sordo(vel=vel, tono_hz=f_t), idx, 1.0 - pan, pan)

        # 3. Pulso de reloj sutil en semicorcheas (crea sensación de descubrimiento continuo)
        if bloque >= 1:
            for p_rel in (2, 6, 10, 14):
                idx = int(round(tiempo_paso(base_p + p_rel) * SR))
                vel = 0.52 if bloque == 1 else 0.72
                pan = 0.62 if p_rel in (2, 10) else 0.38
                sumar_wrap(bus_perc, synth_pulso_reloj(vel=vel, agudo=(p_rel == 14)), idx, 1.0 - pan, pan)

        # 4. Bajo hipnótico profundo (ancla principal, presente en los 16 compases)
        pasos_bajo = [(0, 1.00, 0.46), (3, 0.65, 0.24), (6, 0.86, 0.36), (10, 0.90, 0.38), (14, 0.74, 0.24)]
        for p_rel, vel, dur in pasos_bajo:
            idx = int(round(tiempo_paso(base_p + p_rel) * SR))
            nota = bajo_m
            # En el 4º compás, subir de Bb a C en la segunda mitad (resolución magnética hacia Dm)
            if (compas % 4 == 3) and p_rel >= 8:
                nota = 36  # C2
            elif p_rel == 14:
                nota = bajo_m + 7  # Quinta de tracción
            sumar_wrap(bus_arm, synth_bajo_hipnotico(midi_a_hz(nota), dur=dur, vel=vel), idx, 0.72, 0.72)

        # 5. Pad oscuro en los Lados (entra en bloque 1 y crece sutilmente)
        if bloque >= 1:
            idx0 = int(round(tiempo_paso(base_p) * SR))
            vel_p = 0.50 if bloque == 1 else (0.72 if bloque == 2 else 0.85)
            pad = synth_pad_oscuro(pad_m, dur=2.04, vel=vel_p)
            sumar_wrap(bus_arm, pad, idx0, 0.84, 0.18)
            sumar_wrap(bus_arm, pad, idx0 + int(0.013 * SR), 0.18, 0.84)

        # 6. Gancho melódico cálido (pluck sordo en 260-650 Hz, entra completo en bloques 2 y 3)
        if bloque == 0:
            patron_p = [(0, 0, 0.65), (6, 2, 0.55), (12, 1, 0.60)]
        elif bloque == 1:
            patron_p = [(0, 0, 0.75), (3, 1, 0.55), (6, 2, 0.72), (10, 3, 0.65), (12, 1, 0.68)]
        else:
            patron_p = [(0, 0, 0.88), (3, 1, 0.68), (6, 2, 0.82), (8, 3, 0.75), (10, 4, 0.72), (12, 5, 0.85), (14, 2, 0.65)]
        for p_rel, n_i, vel in patron_p:
            idx = int(round(tiempo_paso(base_p + p_rel) * SR))
            sig = synth_pluck_sordo(midi_a_hz(pluck_m[n_i % len(pluck_m)]), dur=0.34, vel=vel)
            pan = 0.30 if (p_rel % 4 == 0) else 0.70
            sumar_wrap(bus_arm, sig, idx, 1.0 - pan, pan)

    bus_arm = aplicar_espacio_calido(bus_arm)

    # Balance fiel al forense: percusión ligeramente presente + bajo firme
    rms_a = float(np.sqrt(np.mean(bus_arm ** 2)) + 1e-9)
    rms_p = float(np.sqrt(np.mean(bus_perc ** 2)) + 1e-9)
    mezcla = bus_arm + bus_perc * (rms_a / rms_p) * 1.05

    # Esculpido espectral FFT fase-cero (firma Stupy Doo real + bolsillo limpio de voz)
    mezcla = esculpir_firma_stupy_fft(mezcla)

    # Normalizar a -16.0 dBFS RMS (nivel fuerte, limpio y con headroom)
    rms = float(np.sqrt(np.mean(mezcla ** 2)) + 1e-9)
    mezcla = mezcla / rms * 0.158
    pico = float(np.max(np.abs(mezcla)))
    if pico > 0.88:
        mezcla = mezcla / pico * 0.88

    ruta = 'referencias/analisis/stupy_doo_original_mejorada_v3.wav'
    sf.write(ruta, mezcla.T, SR, subtype='PCM_16')

    mono = 0.5 * (mezcla[0] + mezcla[1])
    S_mag = np.abs(librosa.stft(mono, n_fft=2048))
    freqs = librosa.fft_frequencies(sr=SR, n_fft=2048)
    tot = float(np.sum(S_mag ** 2) + 1e-12)
    pct_grave = 100.0 * float(np.sum(S_mag[(freqs >= 20) & (freqs < 260)] ** 2)) / tot
    pct_medb = 100.0 * float(np.sum(S_mag[(freqs >= 260) & (freqs < 850)] ** 2)) / tot
    pct_med = 100.0 * float(np.sum(S_mag[(freqs >= 850) & (freqs < 3000)] ** 2)) / tot
    yh, yp = librosa.effects.hpss(mono)
    print(f'Pista v3 generada: {ruta} ({DURACION_S:.2f} s @ {BPM} BPM)')
    print(f'  Espectro : graves(20-260Hz)={pct_grave:.1f}% | med-bajo(260-850Hz)={pct_medb:.1f}% | medios(850-3k)={pct_med:.1f}%')
    print(f'  HPSS     : arm={20*np.log10(np.sqrt(np.mean(yh**2))+1e-9):.1f} dB | perc={20*np.log10(np.sqrt(np.mean(yp**2))+1e-9):.1f} dB')
    print(f'  Nivel    : RMS={20*np.log10(np.sqrt(np.mean(mono**2))+1e-9):.1f} dBFS | Pico={20*np.log10(np.max(np.abs(mezcla))+1e-9):.1f} dBFS')


if __name__ == '__main__':
    generar()
