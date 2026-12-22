#!/usr/bin/env python3
"""Sintetizador determinista de música chiptune 8-bit/16-bit + SFX sincronizados
para la réplica Glock 18 Pixel3D (28.80 s exactos, 48 kHz estéreo, -14 LUFS).
"""
import os
import wave
import numpy as np

SR = 48000
DURACION = 28.8
N = int(round(SR * DURACION))

rng = np.random.default_rng(1818)

def midi_a_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def pulso_cuadrado(fase, duty=0.25):
    return np.where((fase % 1.0) < duty, 1.0, -1.0)

def onda_triangulo(fase):
    x = fase % 1.0
    return 4.0 * np.abs(x - 0.5) - 1.0

def agregar_evento(buf, t_seg, senal, gan=1.0):
    i0 = int(round(t_seg * SR))
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(senal))
    buf[i0:i1] += senal[: i1 - i0] * gan

# ---------------------------------------------------------
# 1) BANDA SONORA CHIPTUNE (modula velocidad/pitch con el frenado y aceleración)
# ---------------------------------------------------------
t = np.arange(N, dtype=np.float64) / SR

# Factor de velocidad/pitch de la música según la narrativa:
# 0..1.8 rápido, 1.8..3.8 tape-stop dramático, 3.8..19.2 cámara lenta investigativa,
# 19.2..23.0 aceleración progresiva, 23.0..28.8 velocidad real
vel_musica = np.ones(N, dtype=np.float64)
m_freno = (t >= 1.8) & (t < 3.8)
vel_musica[m_freno] = 1.0 - 0.72 * ((t[m_freno] - 1.8) / 2.0) ** 1.3
m_lento = (t >= 3.8) & (t < 19.2)
vel_musica[m_lento] = 0.78
m_acel = (t >= 19.2) & (t < 23.0)
vel_musica[m_acel] = 0.78 + 0.32 * ((t[m_acel] - 19.2) / 3.8) ** 1.6

# Tiempo musical acumulado (pasos de semicorchea a ~135 BPM)
pasos_por_seg = 9.0
tiempo_mus = np.cumsum(vel_musica) / SR * pasos_por_seg
paso_idx = np.floor(tiempo_mus).astype(np.int64)
frac_paso = tiempo_mus - paso_idx

# Progresión retro menor (Am - F - C - G) en arpegio 8-bit pegadizo
acordes = [
    [57, 60, 64, 69],  # Am
    [53, 57, 60, 65],  # F
    [48, 52, 55, 60],  # C
    [55, 59, 62, 67],  # G
]
melodia_patron = [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 3, 2, 1, 0, 2, 1]
bajo_notas = [45, 41, 36, 43]  # A2, F2, C2, G2

bloque_acorde = (paso_idx // 16) % 4
nota_arp_idx = np.array([acordes[b][melodia_patron[p % 16]] for b, p in zip(bloque_acorde, paso_idx)])
nota_bajo = np.array([bajo_notas[b] for b in bloque_acorde])

# Pitch-bend descendente durante el tape-stop (1.8..3.8 s)
factor_pitch = np.ones(N, dtype=np.float64)
factor_pitch[m_freno] = 1.0 - 0.58 * ((t[m_freno] - 1.8) / 2.0) ** 1.4
factor_pitch[m_acel] = 1.0 + 0.08 * ((t[m_acel] - 19.2) / 3.8)

hz_lead = midi_a_hz(nota_arp_idx) * factor_pitch
hz_bajo = midi_a_hz(nota_bajo) * factor_pitch

fase_lead = np.cumsum(hz_lead) / SR
fase_bajo = np.cumsum(hz_bajo) / SR

env_lead = np.exp(-frac_paso * 3.8) * (1.0 - np.exp(-frac_paso * 60.0))
env_bajo = np.exp(-((paso_idx % 2) * 0.5 + frac_paso * 0.5) * 2.5)

lead = pulso_cuadrado(fase_lead, 0.25) * env_lead * 0.19
bajo = onda_triangulo(fase_bajo) * env_bajo * 0.26

# Percusión retro (kick + hi-hat de ruido en pasos pares/impares)
ruido = rng.uniform(-1.0, 1.0, N)
es_hihat = (paso_idx % 2) == 1
hihat = ruido * np.where(es_hihat, np.exp(-frac_paso * 28.0), 0.0) * 0.07

# Envolvente general de volumen musical (más suave en cámara lenta, a tope en ráfagas)
gan_mus = np.where(m_lento, 0.58, 0.88)
gan_mus[m_freno] = 0.85 * (1.0 - 0.55 * ((t[m_freno] - 1.8) / 2.0))
musica = (lead + bajo + hihat) * gan_mus

# ---------------------------------------------------------
# 2) SFX 8-BIT SINCRONIZADOS A CADA EVENTO MECÁNICO
# ---------------------------------------------------------
sfx = np.zeros(N, dtype=np.float64)

def sfx_disparo_8bit(dur=0.055, pitch=1.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    # Burst de ruido + caída rápida de onda cuadrada grave
    f = 320.0 * pitch * np.exp(-tt * 42.0) + 45.0
    ph = np.cumsum(f) / SR
    cuerpo = pulso_cuadrado(ph, 0.5) * np.exp(-tt * 38.0)
    crack = rng.uniform(-1.0, 1.0, n) * np.exp(-tt * 65.0)
    return (cuerpo * 0.55 + crack * 0.75)

def sfx_clic_tecla():
    n = int(0.018 * SR)
    tt = np.arange(n) / SR
    return pulso_cuadrado(tt * 1450.0, 0.25) * np.exp(-tt * 160.0) * 0.22

def sfx_golpe_freno():
    n = int(0.28 * SR)
    tt = np.arange(n) / SR
    f = 220.0 * np.exp(-tt * 14.0) + 38.0
    ph = np.cumsum(f) / SR
    return np.sin(2 * np.pi * ph) * np.exp(-tt * 9.0) * 0.9 + rng.uniform(-1, 1, n) * np.exp(-tt * 28.0) * 0.35

def sfx_ignicion():
    n = int(0.45 * SR)
    tt = np.arange(n) / SR
    f = 180.0 * np.exp(-tt * 6.0) + 40.0
    ph = np.cumsum(f) / SR
    return (pulso_cuadrado(ph, 0.4) * 0.35 + rng.uniform(-1, 1, n) * 0.65) * np.exp(-tt * 7.5)

def sfx_pop_vaina():
    n = int(0.14 * SR)
    tt = np.arange(n) / SR
    f = 420.0 + 520.0 * (tt / 0.14) ** 0.7
    ph = np.cumsum(f) / SR
    return pulso_cuadrado(ph, 0.3) * np.exp(-tt * 20.0) * 0.42

def sfx_resorte():
    n = int(0.32 * SR)
    tt = np.arange(n) / SR
    f = 260.0 + 180.0 * np.sin(2 * np.pi * 22.0 * tt) * np.exp(-tt * 4.0)
    ph = np.cumsum(f) / SR
    return onda_triangulo(ph) * np.exp(-tt * 6.0) * 0.45

# Ráfaga inicial (0.00..1.80 s, 20 disparos/s)
for k in range(36):
    agregar_evento(sfx, k * 0.05, sfx_disparo_8bit(0.052, 1.0 + (k % 3) * 0.04), 0.62)

# Disparos ralentizados al frenar (1.85, 2.05, 2.35, 2.85) + golpe seco en 3.78 s
for td, p in [(1.86, 0.75), (2.06, 0.55), (2.36, 0.42), (2.82, 0.32)]:
    agregar_evento(sfx, td, sfx_disparo_8bit(0.09, p), 0.55)
agregar_evento(sfx, 3.78, sfx_golpe_freno(), 0.85)

# Clics de typewriter para cada caja RPG
inicios_cajas = [
    (0.85, 22), (3.85, 26), (7.85, 19), (9.75, 20), (11.55, 26),
    (13.55, 26), (15.45, 18), (17.35, 21), (19.25, 36), (23.05, 26), (25.35, 22),
]
clic = sfx_clic_tecla()
for t0, nchars in inicios_cajas:
    for c in range(0, nchars, 2):
        agregar_evento(sfx, t0 + c / 30.0, clic, 0.48)

# Eventos mecánicos de los 5 pasos
agregar_evento(sfx, 6.45, sfx_clic_tecla() * 2.2, 0.75)     # Percutor golpea fulminante
agregar_evento(sfx, 7.82, sfx_ignicion(), 0.82)             # Ignición de pólvora
agregar_evento(sfx, 10.65, sfx_disparo_8bit(0.11, 0.7), 0.55) # Bala sale del cañón
agregar_evento(sfx, 11.75, sfx_golpe_freno() * 0.55, 0.65)  # Golpe corredera atrás
agregar_evento(sfx, 13.55, sfx_pop_vaina(), 0.72)           # Expulsor saca vaina
agregar_evento(sfx, 15.65, sfx_resorte(), 0.70)             # Muelle devuelve corredera
agregar_evento(sfx, 18.65, sfx_clic_tecla() * 2.5, 0.75)    # Siguiente bala encaja
agregar_evento(sfx, 20.10, sfx_clic_tecla() * 2.8, 0.85)    # Selector baja a AUTO

# Aceleración escalonada (21.2..23.0 s) + Ráfaga final de 33 balas (23.0..25.2 s)
tiempos_acel = [21.35, 21.85, 22.22, 22.50, 22.72, 22.88]
for idx, td in enumerate(tiempos_acel):
    agregar_evento(sfx, td, sfx_disparo_8bit(0.06, 0.78 + idx * 0.05), 0.65)
for k in range(44):
    agregar_evento(sfx, 23.0 + k * 0.05, sfx_disparo_8bit(0.052, 1.0 + (k % 3) * 0.04), 0.72)

# ---------------------------------------------------------
# 3) MEZCLA ESTÉREO + NORMALIZACIÓN A -14 LUFS aprox / -1.0 dBTP + FADE LOOP
# ---------------------------------------------------------
mezcla = musica + sfx
# Suave saturación tipo limitador analógico + normalización RMS a ~-14.2 dBFS
rms_actual = np.sqrt(np.mean(mezcla ** 2) + 1e-12)
objetivo_rms = 10.0 ** (-14.2 / 20.0)
mezcla = mezcla * (objetivo_rms / rms_actual)
mezcla = np.tanh(mezcla * 1.15) / 1.15

pico = np.max(np.abs(mezcla)) + 1e-12
techo = 10.0 ** (-1.0 / 20.0)
if pico > techo:
    mezcla = mezcla * (techo / pico)

# Micro fade-in/out de 8 ms en los extremos para loop sin clic
fade = int(0.008 * SR)
mezcla[:fade] *= np.linspace(0.0, 1.0, fade)
mezcla[-fade:] *= np.linspace(1.0, 0.0, fade)

# Estéreo sutil (canal R con ligero desfase de 0.8 ms en la música para amplitud)
izq = mezcla
der = np.roll(mezcla, int(0.0008 * SR))
estereo = np.stack([izq, der], axis=1)
pcm = np.clip(estereo * 32767.0, -32768, 32767).astype(np.int16)

salida_dir = "/home/jean/Escritorio/VIDEOCODE/salida/glock18_pixel3d"
os.makedirs(salida_dir, exist_ok=True)
wav_path = os.path.join(salida_dir, "mezcla.wav")

with wave.open(wav_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

rms_final = 20.0 * np.log10(np.sqrt(np.mean(mezcla ** 2) + 1e-12))
peak_final = 20.0 * np.log10(np.max(np.abs(mezcla)) + 1e-12)
print(f"[chiptune] Generado {wav_path} ({DURACION}s, 48kHz stereo, RMS={rms_final:.1f} dB, Peak={peak_final:.1f} dB)")
