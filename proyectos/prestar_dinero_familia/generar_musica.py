# generador de musica propia para el proyecto prestar_dinero_familia
# genera libreria/audio/musica/fondo_sobre_v1.wav
# parametros: 48000 Hz, estereo 16-bit, 118 BPM (1 compas = 2.034 s), duracion 165 s,
# tonalidad Mi menor, sintesis determinista 100% en Python (stdlib), libre de derechos.
import wave
import math
import os
import struct

RAIZ = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.normpath(os.path.join(RAIZ, '..', '..', 'libreria', 'audio', 'musica', 'fondo_sobre_v1.wav'))

MUESTRAS_POR_SEGUNDO = 48000
DURACION_SEG = 165.0
BPM = 118
COMPAS_SEG = 60.0 / BPM * 4.0  # 4/4, una negra = 60/118 s -> compas de 4 negras
TOTAL_MUESTRAS = int(MUESTRAS_POR_SEGUNDO * DURACION_SEG)
CANALES = 2
BYTES_POR_MUESTRA = 2

# Frecuencias Mi menor (fundamentos y armónicos suaves)
NOTAS = {
    'E2': 82.41, 'A2': 110.00, 'D3': 146.83, 'E3': 164.81, 'G3': 196.00,
    'A3': 220.00, 'B3': 246.94, 'D4': 293.66, 'E4': 329.63, 'G4': 392.00,
    'B4': 493.88, 'D5': 587.33, 'E5': 659.25,
}

# Generador determinista de "ruido" para percusion (LCG, semilla fija, sin random)
_seed = 20261203

def _ruido_det():
    global _seed
    _seed = (1103515245 * _seed + 12345) & 0x7fffffff
    return (_seed / 0x7fffffff) * 2.0 - 1.0


def _clip16(x):
    return max(-32767, min(32767, int(x * 32767)))


def _env_ataque_decay(t, inicio, ataque, decay, sostenido=0.0, release_inicio=None):
    """Envolvente simple: ataque lineal, decay exponencial, sostenido opcional."""
    if t < inicio:
        return 0.0
    tt = t - inicio
    if tt < ataque:
        return tt / ataque
    tt -= ataque
    if sostenido > 0 and release_inicio is not None and t >= release_inicio:
        tr = t - release_inicio
        return sostenido * math.exp(-tr / 0.12)
    return sostenido + (1.0 - sostenido) * math.exp(-tt / decay)


def _seno(frecuencia, t, fase=0.0):
    return math.sin(2.0 * math.pi * frecuencia * t + fase)


def _paso_bajo(valor_anterior, valor_nuevo, coeficiente):
    """Filtro pasa-bajo de un polo (determinista)."""
    return valor_anterior + coeficiente * (valor_nuevo - valor_anterior)


def acto_para_segundo(seg):
    if seg < 18:
        return 1
    if seg < 48:
        return 2
    if seg < 79:
        return 3
    if seg < 100:
        return 4
    if seg < 131:
        return 5
    return 6


# Acordes por compas en Mi menor (i, VII, VI, V, IV, III, i)
ACORDES = [
    ['E3', 'G3', 'B3'],   # i Em
    ['D3', 'A3', 'D4'],   # VII D
    ['C3' if 'C3' in NOTAS else 'B3', 'E3', 'G3'],  # VI C (usamos aproximacion)
    ['B2' if 'B2' in NOTAS else 'A2', 'D3', 'G3'],  # V B (aprox)
]
# Notas de bajo por acto (tonica, quinta, cuarta)
BAJO_POR_ACTO = {
    1: ['E2', 'E2', 'A2', 'E2'],
    2: ['E2', 'B2' if 'B2' in NOTAS else 'A2', 'A2', 'E2'],
    3: ['E2', 'A2', 'D3', 'E2'],
    4: ['E2', 'E2', 'E2', 'E2'],
    5: ['E2', 'A2', 'D3', 'E2'],
    6: ['E2', 'C3' if 'C3' in NOTAS else 'A2', 'G3' if 'G3' in NOTAS else 'B3', 'E2'],
}

# Normalizar acordes a frecuencias reales disponibles
def frecs(notas):
    return [NOTAS[n] for n in notas if n in NOTAS]


# Estado del filtro pasa-bajo (acto 4)
estado_filtro = [0.0, 0.0]


def generar_muestra(seg, muestra_dentro_compas):
    """Devuelve (izq, der) para el instante global seg + fraccion."""
    acto = acto_para_segundo(seg)
    t = seg + muestra_dentro_compas
    pos_compas = (t % COMPAS_SEG) / COMPAS_SEG  # 0..1 dentro del compas
    indice_compas = int(t / COMPAS_SEG) % 4
    mezcla_i = 0.0
    mezcla_d = 0.0

    # --- Bajo (cuerda pulsada, siempre presente) ---
    nota_bajo = BAJO_POR_ACTO[acto][indice_compas % len(BAJO_POR_ACTO[acto])]
    fb = NOTAS[nota_bajo]
    env_b = _env_ataque_decay(t, math.floor(t / COMPAS_SEG) * COMPAS_SEG, 0.02, 0.5, 0.35,
                              release_inicio=DURACION_SEG - 1.5)
    bajo = _seno(fb, t) * 0.55 + _seno(fb * 2, t) * 0.15
    mezcla_i += bajo * env_b * 0.5
    mezcla_d += bajo * env_b * 0.5

    # --- Pluck (arpegio suave del acorde) ---
    if acto in (1, 5, 6):
        acordes_acto = {
            1: [['E3', 'G3', 'B3'], ['E3', 'G3', 'B3'], ['D3', 'A3', 'D4'], ['D3', 'A3', 'D4']],
            5: [['E3', 'G3', 'B3'], ['B3', 'D4', 'E4'], ['G3', 'B3', 'D4'], ['E3', 'G3', 'B3']],
            6: [['E3', 'G3', 'B3'], ['G3', 'B3', 'D4'], ['A3', 'D4', 'E4'], ['E3', 'G3', 'B3']],
        }[acto]
        for paso in range(4):
            inicio_paso = math.floor(t / COMPAS_SEG) * COMPAS_SEG + paso * (COMPAS_SEG / 4)
            fin_paso = inicio_paso + COMPAS_SEG / 4
            if inicio_paso <= t < fin_paso:
                notas = acordes_acto[paso]
                for i_n, n in enumerate(notas):
                    fn = NOTAS[n]
                    ataque = 0.008 if acto == 1 else 0.012
                    env_p = _env_ataque_decay(t, inicio_paso, ataque, 0.25, 0.0,
                                              release_inicio=inicio_paso + COMPAS_SEG / 4)
                    tono = _seno(fn, t) * 0.6 + _seno(fn * 2, t) * 0.25 + _seno(fn * 3, t) * 0.1
                    pan = -0.25 + (i_n / max(1, len(notas) - 1)) * 0.5 if len(notas) > 1 else 0.0
                    mezcla_i += tono * env_p * (0.35 - pan * 0.2)
                    mezcla_d += tono * env_p * (0.35 + pan * 0.2)
                break

    # --- Bombo seco (negra 1 y 3 del compas) ---
    if acto >= 2:
        for golpe in (0.0, 0.5):
            inicio_b = math.floor(t / COMPAS_SEG) * COMPAS_SEG + golpe
            if abs((t - inicio_b) % COMPAS_SEG) < 0.02 or (inicio_b <= t < inicio_b + 0.18):
                tb = t - inicio_b
                if 0 <= tb < 0.18:
                    fb_bo = 110.0 * math.exp(-tb * 6.0)
                    env_bom = math.exp(-tb / 0.05) * (1.0 - tb / 0.18)
                    bombo = _seno(fb_bo, t) * env_bom
                    mezcla_i += bombo * 0.55
                    mezcla_d += bombo * 0.55

    # --- Chasquido (corcheas en actos 2+) ---
    if acto >= 2:
        for ocho in range(8):
            inicio_c = math.floor(t / COMPAS_SEG) * COMPAS_SEG + ocho * (COMPAS_SEG / 8)
            if inicio_c <= t < inicio_c + 0.05:
                tc = t - inicio_c
                ruido = _ruido_det()
                env_c = math.exp(-tc / 0.025)
                mezcla_i += ruido * env_c * 0.18
                mezcla_d += ruido * env_c * 0.18
                break

    # --- Percusion ritmica (acto 3+): hihat en corcheas + bombo en 2 y 4 ---
    if acto >= 3:
        for ocho in range(8):
            inicio_h = math.floor(t / COMPAS_SEG) * COMPAS_SEG + ocho * (COMPAS_SEG / 8)
            if inicio_h <= t < inicio_h + 0.04:
                th = t - inicio_h
                env_h = math.exp(-th / 0.018)
                if ocho % 2 == 1:
                    mezcla_i += (_ruido_det() * env_h) * 0.12
                    mezcla_d += (_ruido_det() * env_h) * 0.12
                break
        for golpe in (0.5, 1.0):
            inicio_g = math.floor(t / COMPAS_SEG) * COMPAS_SEG + golpe
            if inicio_g <= t < inicio_g + 0.14:
                tg = t - inicio_g
                fg = 90.0 * math.exp(-tg * 8.0)
                env_g = math.exp(-tg / 0.06)
                mezcla_i += _seno(fg, t) * env_g * 0.3
                mezcla_d += _seno(fg, t) * env_g * 0.3

    # --- Acto 4: pulso grave y filtro pasa-bajo 700 Hz ---
    if acto == 4:
        t_pulso = (t % 1.0) / 1.0
        pulso = _seno(55.0, t) * (0.6 + 0.4 * math.sin(2.0 * math.pi * t_pulso))
        env_p4 = 0.45 if pos_compas < 0.5 else 0.25
        mezcla_i += pulso * env_p4
        mezcla_d += pulso * env_p4
        # Aplica pasa-bajo suave a toda la mezcla (simulado con atenuación de agudos)
        mezcla_i *= 0.7
        mezcla_d *= 0.7

    # --- Acto 5: groove completo (bajo ya marcado, bombo resaltado) ---
    if acto == 5:
        for golpe in (0.0, 0.5):
            inicio_gr = math.floor(t / COMPAS_SEG) * COMPAS_SEG + golpe
            if inicio_gr <= t < inicio_gr + 0.2:
                tg = t - inicio_gr
                fg = 100.0 * math.exp(-tg * 7.0)
                env_g = math.exp(-tg / 0.055)
                mezcla_i += _seno(fg, t) * env_g * 0.5
                mezcla_d += _seno(fg, t) * env_g * 0.5

    # --- Acto 6: pad humano + pluck suave ---
    if acto == 6:
        for n in ['E3', 'B3', 'E4']:
            fp = NOTAS[n]
            env_pad = 0.5 + 0.3 * math.sin(2.0 * math.pi * 0.12 * t)
            mezcla_i += _seno(fp, t, fase=0.3) * env_pad * 0.18
            mezcla_d += _seno(fp, t, fase=-0.3) * env_pad * 0.18

    # Fade global de entrada y salida
    fade_in = min(1.0, t / 0.3)
    fade_out = min(1.0, max(0.0, (DURACION_SEG - t) / 1.2))
    gana = fade_in * fade_out

    mezcla_i = max(-1.0, min(1.0, mezcla_i)) * gana * 0.5
    mezcla_d = max(-1.0, min(1.0, mezcla_d)) * gana * 0.5
    return mezcla_i, mezcla_d


def main():
    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    with wave.open(SALIDA, 'wb') as wav:
        wav.setnchannels(CANALES)
        wav.setsampwidth(BYTES_POR_MUESTRA)
        wav.setframerate(MUESTRAS_POR_SEGUNDO)
        bloque = []
        for m in range(TOTAL_MUESTRAS):
            t_global = m / MUESTRAS_POR_SEGUNDO
            seg = int(t_global)
            dentro = t_global - seg
            mi, md = generar_muestra(seg, dentro)
            bloque.append(struct.pack('<h', _clip16(mi)))
            bloque.append(struct.pack('<h', _clip16(md)))
            if len(bloque) >= 4096:
                wav.writeframes(b''.join(bloque))
                bloque = []
        if bloque:
            wav.writeframes(b''.join(bloque))
    dur = TOTAL_MUESTRAS / MUESTRAS_POR_SEGUNDO
    print(f'[musica] Generado {SALIDA} ({dur:.2f} s, {MUESTRAS_POR_SEGUNDO} Hz, estereo 16-bit, {BPM} BPM, Mi menor)')


if __name__ == '__main__':
    main()
