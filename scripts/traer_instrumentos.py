"""Banco de instrumentos grabados para la música que cuenta la historia (scripts/musica_historia.py).
Origen: VSCO 2 Community Edition, de Versilian Studios, dominio público (CC0 1.0): https://github.com/sgossner/VSCO-2-CE
Descarga solo las notas de esta lista, las recorta, mide su afinación real y las deja en libreria/audio/instrumentos/*.npz.
Con nombres detrás trae solo esos (`python scripts/traer_instrumentos.py trompeta percusion`); sin nada, todos. Se ejecuta en Colab.
"""
import io
import os
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

SR = 48000
BASE = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/'
DESTINO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'libreria', 'audio', 'instrumentos')
CLASES = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
# nombre: (ruta con {} en la nota, notas, segundos que se guardan)
NOTAS = {
    'cello': ('Strings/Cello Section/susvib/susvib_{}_v3_1.wav', 'C1 E1 G1 B1 D2 F2 A2 C3 E3 G3', 3.2),
    'cuerdas': ('Strings/Violin Section/susVib/VlnEns_susVib_{}_v1.wav', 'G2 B2 D3 F#3 A3 C4 E4 G4', 3.4),
    'violas': ('Strings/Viola Section/susvib/ViolaEns_susvib_{}_v1_1.wav', 'C2 E2 G2 B2 D3 F3 A3', 3.4),
    'pizzicato': ('Strings/Cello Section/pizzT/pizzT_{}_v2_RR1.wav', 'C1 E1 G1 B1 D2 F2 A2 C3 E3 G3 B3', 1.1),
    'arpa': ('Strings/Harp/KSHarp_{}_mf.wav', 'D2 F2 A2 C3 E3 G3 B3 D4 F4 A4 C5 E5 G5 B5', 2.8),
    'fagot': ('Woodwinds/Bassoon/stac/PSBassoon_{}_v2_rr1.wav', 'A#0 D1 F1 A1 C2 E2 G2 A2 C3 E3 G3', .7),
    'fagot_largo': ('Woodwinds/Bassoon/vib/PSBassoon_{}_v2_1.wav', 'G1 A1 C2 G2 A2 C3 E3 G3', 2.6),
    'flauta': ('Woodwinds/Flute/stac/LDFlute_stac_{}_v2_rr1.wav', 'A3 C4 E4 A4 C5 E5 A5', .6),
    'flauta_largo': ('Woodwinds/Flute/susvib/LDFlute_susvib_{}_v1_1.wav', 'C3 E3 A3 C4 E4 A4 C5 E5', 2.6),
    'clarinete': ('Woodwinds/Clarinet/stac/DCClar_stac_{}_v2_rr1_sum.wav', 'D2 F2 A#2 D3 F3 A#3 D4 F4', .6),
    'clarinete_largo': ('Woodwinds/Clarinet/susLong/DCClar_susLong_{}_v2_rr1_sum.wav', 'D2 F2 A#2 D3 F3 A#3 D4 F4', 2.6),
    'tuba': ('Brass/Tuba/stac/Tuba3_stac_{}_v2_rr1_Sum.wav', 'A#0 D#1 F1 A#1 D2 F2 A#2', .8),
    'trompa': ('Brass/F Horn/stac/MOHorn_stac_{}_v2_rr1.wav', 'A#1 D2 F2 A2 C3 D4 F4', .7),
    'trompa_largo': ('Brass/F Horn/sus/MOHorn_sus_{}_v2_1.wav', 'C1 D#1 G1 A#1 D2 F2 A2 C3', 3.),
    'marimba': ('Percussion/Marimba/Marimba_hit_Outrigger_{}_loud_01.wav', 'F1 C2 G2 B2 F3 C4 G4 B4', 1.3),
    'caja_musica': ('Percussion/Glock/glock_medium_{}.wav', 'G4 C5 G5 C6 G6', 2.),
    'trompeta': ('Brass/Trumpet/stac/Sum_SHTrumpet_stac_{}_v2_rr1.wav', 'F2 A2 C3 D#3 F3 G3 A#3 D4 F4 A4 C5', .6),
    'trompeta_largo': ('Brass/Trumpet/susvib/Sum_SHTrumpet_susvib_{}_v2_rr1.wav', 'F2 A2 C3 D#3 F3 G3 A#3 D4 F4 A4', 2.6),
    'trombon': ('Brass/Tenor Trombone/stac/tenortbn_stac_{}_v3_rr1.wav', 'A#0 F1 A#1 F2 A#2 D3 F3', .7),
    'trombon_largo': ('Brass/Tenor Trombone/sus/tenortbn_sus_{}_v2_1.wav', 'A#0 D#1 F1 A#1 D2 F2 C3 D#3 F3', 2.6),
    'oboe': ('Woodwinds/Oboe/Stacc/Oboe_Stacc_{}_v2_rr1_Main.wav', 'A#2 D3 F3 A#3 D4 F4 A#4', .6),
    'oboe_largo': ('Woodwinds/Oboe/Vib/Oboe_Vib_{}_v3_Main.wav', 'A#2 D3 F3 A#3 D4 F4 A#4', 2.6),
    'violin': ('Strings/Solo Violin/spic/LLVln_spic_{}_v2_rr1.wav', 'G2 A2 C3 E3 G3 A3 C4 E4 G4 A4 C5', .7),
    'violin_largo': ('Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_{}_f.wav', 'G3 A3 C4 E4 G4 A4 C5 E5 G5', 2.8),
    'contrabajo': ('Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_{}_v3_rr1.wav', 'E0 G0 A#0 C1 E1', 1.4),
    'contrabajo_largo': ('Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_{}_v3_rr1.wav', 'G0 A#0 C1 E1 G#1 C#2 E2', 2.8),
    'organo': ('Keys/Organ/Loud/Rode_Man3Open_{}.wav', '01 07 13 19 25 31 37 43 49', 2.8),
    'xilofono': ('Percussion/Xylo/Xylo_Medium_{}_ff_01_far.wav', 'G3 C4 G4 C5 G5 C6', .8),
    'piano': ('Keys/Upright Nr1/UR1_{}_mf_RR2.wav', 'C1 G1 C2 G2 C3 G3 C4 G4 C5', 3.4),
}
V1 = 'VSCO 1 Percussion/'
GOLPES = {   # nombre: (ruta, segundos)
    'tambor_mano': (V1 + 'drums/other/ethnic/giant/hand/EthnicLargeHand_hit_f_1.wav', .9), 'tambor_tenor': (V1 + 'drums/tenor/tenor_lower/tenor_mf_1.wav', .6),
    'pandereta': (V1 + 'varWood/tambourine_up_2.wav', .4), 'bombo_orquesta': (V1 + 'drums/bass/bdrum_f_1.wav', 1.6), 'caja': (V1 + 'drums/snare/drum3_marching/snare3_f_1.wav', .4),
    'plato': ('Percussion/susCymb1-hit_mp_rr1.wav', 1.8), 'madera': (V1 + 'varWood/wood_click_mp.wav', .3), 'claves': (V1 + 'varWood/claves_mf.wav', .3), 'maraca': (V1 + 'varWood/maraca1.wav', .3),
    'taiko': (V1 + 'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', 1.2), 'tambor_alto': (V1 + 'drums/tenor/tenor_higher/tenorH_f_1.wav', .5), 'hendido': (V1 + 'varWood/log_drum/slitdrum1_ff_1.wav', .5),
    'bombo_seco': (V1 + 'drums/bass/bdrum_muted_ff_1.wav', .8), 'timbal': ('Percussion/Timpani/Timpani2_Hit_v4_rr1_Sum.wav', 1.8), 'conga': (V1 + 'drums/other/ethnic/congo/open/ethnicLowOpen_hit_f_1.wav', .6),
    'bongo': (V1 + 'drums/other/Bongos/HighBongo1.wav', .35), 'cabasa': (V1 + 'varMetal/various/cabasa_1.wav', .25), 'cencerro': (V1 + 'varMetal/various/cowbell_mf_1.wav', .35), 'cascabel': (V1 + 'varMetal/various/sleighbell1_hit_1.wav', .45),
    'yunque': ('Percussion/Anvil_Hit1_v2_Sum.wav', .8), 'freno': (V1 + 'varMetal/various/brake_mf_1.wav', .6), 'triangulo': (V1 + 'varMetal/triangle/1/triangle1_hit_mp.wav', 1.2), 'caja_bateria': (V1 + 'drums/snare/drum1/snare1_f_1.wav', .4),
    'gong': (V1 + 'varMetal/Gong/gong_hit_f.wav', 4.), 'choque': (V1 + 'varMetal/Cymbals/clash/crash_hit_ff_loose.wav', 2.8),
}


def bajar(ruta):
    with urllib.request.urlopen(urllib.request.Request(BASE + urllib.parse.quote(ruta), headers={'User-Agent': 'python'}), timeout=60) as r: crudo = r.read()
    sr, x = wavfile.read(io.BytesIO(crudo)); x = x.astype(np.float64)
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    return x / (np.abs(x).max() + 1e-9)


def recortar(x, seg, umbral):
    env = np.convolve(np.abs(x), np.ones(96) / 96, 'same'); i = max(0, int(np.argmax(env > env.max() * umbral)) - 144)
    x = x[i:i + int(seg * SR)].copy(); n = min(len(x) // 4, int(.08 * SR)); x[-n:] *= np.linspace(1, 0, n); x[:96] *= np.linspace(0, 1, 96)
    return x


def afinacion(x, nombre):
    """Nota MIDI real, con decimales: la octava de los nombres cambia de un instrumento a otro."""
    s = x[int(.06 * SR):int(.6 * SR)]; s = s - s.mean(); n = len(s); F = np.fft.rfft(s, 2 * n); ac = np.fft.irfft(np.abs(F) ** 2)[:n] / (np.arange(n, 0, -1)); ac /= ac[0]
    base = 35 + int(nombre) if nombre.isdigit() else CLASES[nombre[:-1]] + 12 * (int(nombre[-1]) + 1); op = []   # el órgano numera sus teclas
    for o in (0, 1):
        m = base + 12 * o; f = 440 * 2 ** ((m - 69) / 12); a, z = int(SR / (f * 2 ** (.7 / 12))), int(np.ceil(SR / (f * 2 ** (-.7 / 12)))) + 1
        if z >= n - 1: continue
        k = a + int(ac[a:z].argmax()); y0, y1, y2 = ac[k - 1:k + 2]; k = k + .5 * (y0 - y2) / (y0 - 2 * y1 + y2 - 1e-12); op.append((y1, 69 + 12 * np.log2(SR / k / 440)))
    mejor = max(v for v, _ in op); return max((m for v, m in op if v > mejor - .08))


def tono_puro(x):
    """Láminas agudas: manda el pico más alto, porque sus armónicos no son enteros y engañan al otro método."""
    s = x[2400:2400 + SR]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 18)); return 69 + 12 * np.log2(S.argmax() * SR / (1 << 18) / 440)


def main():
    os.makedirs(DESTINO, exist_ok=True); fallos = []; pedidos = sys.argv[1:] or list(NOTAS) + ['percusion']
    trabajos = [(k, n, p.format(n), s) for k, (p, ns, s) in NOTAS.items() for n in ns.split()] + [('percusion', k, p, s) for k, (p, s) in GOLPES.items()]
    trabajos = [t for t in trabajos if t[0] in pedidos]
    def hacer(t):
        k, n, ruta, seg = t
        try: x = recortar(bajar(ruta), seg, .02 if k == 'percusion' else .06 if seg > 2 and k not in ('arpa', 'piano') else .03)
        except Exception as e: return k, n, None, str(e)
        return k, n, x, None if k == 'percusion' else tono_puro(x) if k in ('caja_musica', 'xilofono') else afinacion(x, n)
    with ThreadPoolExecutor(12) as ex: hechos = list(ex.map(hacer, trabajos))
    for k in pedidos:
        d = {}; vistas = []
        for c, n, x, m in hechos:
            if c != k: continue
            if x is None: fallos.append(f'{k} {n}: {m}'); continue
            pcm = (x * 32000).astype(np.int16)
            if k == 'percusion': d[n] = pcm; vistas.append(n)
            else: d[f'm{m:.3f}'] = pcm; vistas.append(f'{n}={m:.2f}')
        ruta = os.path.join(DESTINO, f'{k}.npz'); np.savez_compressed(ruta, **d); print(f'{k:16}{os.path.getsize(ruta) / 1e6:5.1f} MB ', ' '.join(vistas))
    print('FALLOS', fallos)
    return bool(fallos)


if __name__ == '__main__': sys.exit(main())
