"""Música que cuenta la historia: cada tramo del guion trae la emoción que debe sentir el público y los instrumentos que la evocan.
La llama scripts/musica_historia.mjs con el mapa ya puesto en segundos. El criterio para escribirlo está en la skill vc-musica.
Determinista: el mismo mapa da siempre el mismo audio.

Uso: python scripts/musica_historia.py <mapa.json> <salida.f32>   (estéreo intercalado, 48 kHz)
"""
import json
import os
import sys
from functools import lru_cache

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt, sosfiltfilt

AQUI = os.path.dirname(os.path.abspath(__file__))
if AQUI not in sys.path:
    sys.path.insert(0, AQUI)
import generar_fondo_adictivo as G  # noqa: E402  (timbres cálidos sin aliasing)

SR = 48000
NIVEL_RMS_DB = -11.5   # el mismo de «Misterio»: con volumenDb -10 da el equilibrio que aprobó el dueño
MODOS = {'mayor': [0, 2, 4, 5, 7, 9, 11], 'menor': [0, 2, 3, 5, 7, 8, 10], 'dorico': [0, 2, 3, 5, 7, 9, 10], 'frigio': [0, 1, 3, 5, 7, 8, 10],
         'lidio': [0, 2, 4, 6, 7, 9, 11], 'mixolidio': [0, 2, 4, 5, 7, 9, 10]}
with open(os.path.join(AQUI, '..', 'reglas', 'musica_emociones.json'), encoding='utf8') as f: EMOCIONES = json.load(f)['emociones']


def hz(m): return 440 * 2 ** ((m - 69) / 12)
def eje(d): return np.arange(max(1, int(d * SR))) / SR
def filtro(x, tipo, f, o=2): return sosfilt(butter(o, f, tipo, fs=SR, output='sos'), x, axis=0)


def borde(s, a=.004, r=.03):
    n, m, s = int(a * SR), int(r * SR), s.copy()
    if n: s[:n] *= np.linspace(0, 1, n)[:len(s[:n])]
    if m: s[-m:] *= np.linspace(1, 0, m)[-len(s[-m:]):]
    return s


def igualar(s): return s / (np.sqrt(np.mean(s[:int(.35 * SR)] ** 2)) + 1e-9) * .16   # todos los instrumentos parten del mismo volumen


# ---------------------------------------------------------------- instrumentos
def cuerda(m, d, viva, suave, cuerpo, semilla):
    """Cuerda pulsada: Karplus-Strong con doble resonancia de caja acústica y ataque suave de púa."""
    f = hz(m); vuelta = SR / f - suave; p = max(2, int(vuelta)); r = vuelta - p; n = int(d * SR)
    rng_c = np.random.default_rng(semilla + int(m))
    x = np.zeros(n); k = min(n, p); x[:k] = rng_c.uniform(-1, 1, k)
    x = filtro(x, 'lowpass', min(4800, f * 8 + 650), 2); g = .001 ** (1 / max(1.0, f * viva))
    a = np.zeros(p + 3); a[0] = 1; a[p:p + 3] = -g * np.convolve([1 - r, r], [1 - suave, suave])
    y = lfilter([1.], a, x)
    y = filtro(y, 'lowpass', min(5600, f * 11 + 1100), 2)
    caja = cuerpo * (.55 * filtro(y, 'bandpass', [95, 220]) + .65 * filtro(y, 'bandpass', [220, 520]))
    pua = .08 * filtro(rng_c.standard_normal(n), 'bandpass', [1400, 3800]) * np.exp(-eje(d) * 180)
    return borde(filtro(y, 'highpass', 68) + caja + pua, .0025, .055)


def soplo(m, d, armonicos, aire, ataque, vibra):
    x = eje(d); f = hz(m); fase = 2 * np.pi * np.cumsum(f * (1 + vibra * np.sin(2 * np.pi * 5.1 * x) * np.minimum(1, x / .35))) / SR
    s = sum(a * np.sin(k * fase) for k, a in enumerate(armonicos, 1) if k * f < 14000)
    if aire: s = s + aire * filtro(np.random.default_rng(int(m)).standard_normal(len(x)), 'bandpass', [f * .9, min(f * 2.4, 12000)])
    return borde(s, min(ataque, d / 3), min(.14, d / 3))


def capa(m, d, corte, ataque, voces=5, coro=False):
    """Colchón cálido sin aliasing (saw band-limited + fundamental + detune suave)."""
    x = eje(d); f = hz(m); r = np.random.default_rng(int(m) * 7); s = np.zeros(len(x))
    desafinaciones = np.linspace(-11.0, 11.0, max(1, voces)) if voces > 1 else [0.0]
    for v, cents in enumerate(desafinaciones):
        fv = f * (2.0 ** (cents / 1200.0))
        fase = 2 * np.pi * (fv * x + r.uniform()) + .0014 * fv / 5 * np.sin(2 * np.pi * (4.4 + .35 * v) * x + v)
        s += .72 * G.saw_bandlimited(fase, armonicos=9) + .28 * np.sin(fase)
    s = filtro(s, 'lowpass', corte, 2)
    if coro:
        aire_c = .06 * filtro(r.standard_normal(len(x)), 'bandpass', [1400, 3600])
        s = 1.15 * filtro(s, 'bandpass', [520, 780]) + .65 * filtro(s, 'bandpass', [980, 1320]) + .28 * filtro(s, 'bandpass', [2200, 2700]) + .32 * filtro(s, 'lowpass', 420) + aire_c
    return borde(s, min(ataque, d * .4), min(.45, d * .4))


def lamina(m, d, parciales, caida):
    x = eje(d); f = hz(m)
    return borde(sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * caida * c) for k, a, c in parciales if f * k < 15000), .0015, .05)


def teclas(m, d):
    x = eje(d); f = hz(m); s = np.zeros(len(x))
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk < 12000: s += np.sin(2 * np.pi * fk * x) / k ** 1.5 * (.6 * np.exp(-x * (1.1 + .5 * k)) + .4 * np.exp(-x * (.45 + .16 * k)))
    return borde(s, .003, .15)


def nube(m, d): return capa(m, d, 1150, .32, 5) + .45 * capa(m + 12, d, 950, .55, 3)


def sinte(m, d, voces=1, abre=0., cierra=0., techo=7000, salto=1, ataque=.004, vibra=0., caida=0.):
    """Sintetizador: suma de armónicos que se van cerrando, como un filtro. `abre` separa las voces; `salto=2` da la onda cuadrada."""
    x = eje(d); f = hz(m); r = np.random.default_rng(int(m) * 3); s = np.zeros(len(x))
    for v in range(voces):
        fase = 2 * np.pi * (f * 2 ** ((v - (voces - 1) / 2) * abre / 12) * x + r.uniform()) + vibra * f / 5.3 * np.sin(2 * np.pi * 5.3 * x) * np.minimum(1, x / .4)
        for k in range(1, max(2, int(techo / f) + 1), salto): s += np.sin(k * fase) / k * np.exp(-x * cierra * k * f / 1000) * (1 - .8 * k * f / max(techo, k * f))
    return borde(s * np.exp(-x * caida), min(ataque, d * .4), min(.1 + ataque, d * .4))


def subgrave(m, d):
    x = eje(d); f = hz(m); fase = 2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-x * 45))) / SR
    return borde(np.tanh(2.0 * np.sin(fase) * np.exp(-x * 1.6)), .002, .08)


def teclas_electricas(m, d):
    x = eje(d); w = 2 * np.pi * hz(m)
    return borde((np.sin(w * x + 1.1 * np.exp(-x * 5) * np.sin(w * x)) + .16 * np.sin(w * 7 * x) * np.exp(-x * 22)) * np.exp(-x * 1.5) * (1 + .15 * np.sin(2 * np.pi * 4.6 * x)), .002, .1)


def electrica(m, d): return filtro(np.tanh(6 * cuerda(m, d, 3.0, .35, .25, 53)), 'lowpass', 3200, 3)


def vibrafono_calido(m, d):
    s = G.sintetizar_lead_bell(hz(m), max(d, 1.1), 1.0)
    return borde(s * (1.0 + .14 * np.sin(2 * np.pi * 4.8 * eje(len(s) / SR))), .002, .12)


INSTRUMENTOS = {   # nombre: (función(nota, duración), cuánto dura como mínimo una nota, octava cómoda)
    'laud': (lambda m, d: cuerda(m, d, 1.5, .42, .7, 11), 1.2, 0), 'guitarra': (lambda m, d: cuerda(m, d, 2.6, .5, .9, 23), 1.8, 0),
    'arpa': (lambda m, d: cuerda(m, d, 3.4, .5, .3, 37), 2.2, 0), 'pizzicato': (lambda m, d: cuerda(m, d, .5, .5, 1.5, 41), .5, 0),
    'piano': (teclas, 2.0, 0), 'caja_musica': (lambda m, d: lamina(m, d, [(1, 1, 1), (3.01, .3, 2.4), (6.2, .12, 5)], 2.6), 1.8, 1),
    'marimba': (lambda m, d: lamina(m, d, [(1, 1, 1), (3.93, .32, 3), (9.5, .1, 6)], 7), .7, 0),
    'campanas': (lambda m, d: lamina(m, d, [(.5, .5, .5), (1, 1, 1), (1.19, .5, 1.1), (2.0, .55, 1.5), (2.74, .3, 2.2), (4.1, .15, 4)], 1.1), 3.2, 0),
    'flauta': (lambda m, d: soplo(m, d, [1, .28, .1, .03], .10, .05, .0045), .16, 1), 'clarinete': (lambda m, d: soplo(m, d, [1, .04, .42, .03, .2, .02, .08], .015, .03, .002), .14, 0),
    'fagot': (lambda m, d: soplo(m, d, [.55, 1, .8, .5, .32, .2, .12, .07], .02, .018, .001), .14, 0), 'tuba': (lambda m, d: soplo(m, d, [1, .75, .4, .2, .1, .05], .03, .03, .001), .18, 0),
    'trompa': (lambda m, d: soplo(m, d, [1, .8, .6, .42, .28, .17, .1, .05], .01, .06, .0015), .25, 0),
    'cuerdas': (lambda m, d: capa(m, d, 2300, .28), .5, 0), 'cello': (lambda m, d: capa(m, d, 1300, .09, 3), .25, 0),
    'coro': (lambda m, d: capa(m, d, 3000, .5, 6, True), .8, 0), 'nube': (nube, .6, 0),
    'trompeta': (lambda m, d: soplo(m, d, [.7, 1, .9, .7, .5, .35, .22, .14, .08], .01, .025, .002), .15, 0), 'trombon': (lambda m, d: soplo(m, d, [.8, 1, .8, .55, .35, .2, .12], .01, .04, .0012), .2, 0),
    'oboe': (lambda m, d: soplo(m, d, [.5, .9, 1, .6, .4, .3, .2, .1], .02, .03, .003), .15, 0), 'violin': (lambda m, d: capa(m, d, 4000, .07, 1), .2, 0),
    'contrabajo': (lambda m, d: cuerda(m, d, .8, .5, 1.2, 61), .8, 0), 'organo': (lambda m, d: soplo(m, d, [1, .7, .35, .5, .1, .2, .05, .25], .01, .04, 0), .3, 0),
    'xilofono': (lambda m, d: lamina(m, d, [(1, 1, 1), (3, .4, 2), (6.1, .15, 4)], 11), .5, 1), 'vibrafono': (vibrafono_calido, 1.2, 0),
    'kalimba': (lambda m, d: lamina(m, d, [(1, 1, 1), (2.0, .12, 2), (5.4, .2, 9)], 4), 1., 0), 'silbido': (lambda m, d: soplo(m, d, [1, .04, .01], .05, .04, .007), .2, 1),
    'ukelele': (lambda m, d: cuerda(m, d, .8, .45, 1., 43), .8, 0), 'banjo': (lambda m, d: cuerda(m, d, .5, .15, .3, 47), .5, 0), 'clavecin': (lambda m, d: cuerda(m, d, 1.8, .08, .1, 59) + .5 * cuerda(m + 12, d, 1.4, .08, .1, 67), 1.2, 0),
    'acordeon': (lambda m, d: sinte(m, d, 2, .14, 0, 4400, ataque=.05), .2, 0), 'theremin': (lambda m, d: soplo(m, d, [1, .14, .04], .0, .12, .014), .4, 0),
    'bajo_electrico': (lambda m, d: filtro(cuerda(m, d, 1.1, .6, .3, 71), 'lowpass', 1200), .4, 0), 'guitarra_electrica': (electrica, .5, 0), 'piano_electrico': (teclas_electricas, 1.2, 0),
    'bajo_sint': (lambda m, d: G.sintetizar_bajo_pulsante(hz(m), max(d, .22), 540.0, 1.0), .22, 0), 'subgrave': (subgrave, .5, 0),
    'solista_sint': (lambda m, d: sinte(m, d, 2, .12, .12, 5800, ataque=.012, vibra=.004), .2, 0), 'colchon_sint': (lambda m, d: capa(m, d, 1800, .35, 5), .8, 0),
    'punteo_sint': (lambda m, d: G.sintetizar_pulso_16th(hz(m), max(d, .18), 2400.0, 1.0), .18, 0), 'ocho_bits': (lambda m, d: sinte(m, d, 1, 0, 0, 8000, 2, caida=1.5), .12, 0),
    'pulso': (lambda m, d: G.sintetizar_pulso_16th(hz(m), max(d, .15), 1850.0, 1.0), .15, 0),
}


# ---------------------------------------------------------------- grabaciones (scripts/traer_instrumentos.py, CC0)
BANCO = os.path.join(AQUI, '..', 'libreria', 'audio', 'instrumentos')


@lru_cache(maxsize=None)
def grabaciones(nombre):
    ruta = os.path.join(BANCO, f'{nombre}.npz')
    if not os.path.exists(ruta): return {}
    with np.load(ruta) as z: return {(float(k[1:]) if nombre != 'percusion' else k): z[k].astype(np.float64) / 32768 for k in z.files}


def nivelar(s):
    """Todas las tomas al mismo volumen, medido donde más suenan."""
    v = np.sqrt(np.convolve(s ** 2, np.ones(4800) / 4800, 'same')[::480].max() + 1e-12); return s / v * .19


def grabada(nombre, m, d):
    """La nota grabada más cercana, llevada a su afinación exacta. Si hace falta más larga, se funde consigo misma."""
    notas = grabaciones(nombre); raiz = min(notas, key=lambda k: abs(k - m)); s = notas[raiz]; r = 2 ** ((m - raiz) / 12)
    s = np.interp(np.arange(0, len(s) - 1, r), np.arange(len(s)), s); quiere = int(d * SR); suelta = min(.12, d * .4)
    if nombre in SOSTENIDOS:
        cruce = int(.35 * SR); a, z = int(.7 * SR), len(s) - int(.12 * SR)
        while len(s) < quiere and z - a > 2 * cruce:
            w = np.sin(np.linspace(0, np.pi / 2, cruce)); cola = s[a:z]; fin = len(s) - int(.1 * SR)
            s = np.concatenate([s[:fin - cruce], s[fin - cruce:fin] * w[::-1] + cola[:cruce] * w, cola[cruce:]])
    # Ataque expresivo real: arco gradual en cuerdas sostenidas, soplo suave en vientos largos
    if nombre in ('cuerdas', 'violas', 'cello', 'violin_largo', 'contrabajo_largo'): ataque = min(.11, d * .28)
    elif nombre in SOSTENIDOS: ataque = min(.055, d * .22)
    else: ataque = .003
    return borde(nivelar(s[:max(quiere, 200)]), ataque, suelta)


SOSTENIDOS = {'cello', 'cuerdas', 'violas', 'fagot_largo', 'flauta_largo', 'clarinete_largo', 'trompa_largo', 'trompeta_largo', 'trombon_largo', 'oboe_largo', 'violin_largo', 'contrabajo_largo', 'organo'}
SUENAN_SOLAS = {'arpa': 2.6, 'piano': 2.6, 'marimba': 1.2, 'caja_musica': 1.9, 'pizzicato': 1., 'tuba': 0, 'contrabajo': 1., 'xilofono': .7}   # se apagan a su ritmo


def fuente(instrumento, m, d):
    n = instrumento
    if n == 'cuerdas' and m < 60: n = 'violas' if m >= 50 else 'cello'
    if d > .42 and f'{n}_largo' in SOSTENIDOS: n += '_largo'
    return n if grabaciones(n) else None


@lru_cache(maxsize=None)
def nota(instrumento, m, d):
    octava = INSTRUMENTOS[instrumento][2]; real = fuente(instrumento, m + 12 * octava, d)
    if real: return grabada(real, m + 12 * octava, max(d + .05, SUENAN_SOLAS.get(instrumento, 0)))
    f, minimo, octava = INSTRUMENTOS[instrumento]
    return igualar(f(m + 12 * octava, max(d, minimo)))


# ---------------------------------------------------------------- percusión: (grave, medio, agudo)
def parche(f0, caida, golpe=.35, d=.6):
    x = eje(d); fase = 2 * np.pi * np.cumsum(f0 * (1 + .7 * np.exp(-x * 38))) / SR; r = np.random.default_rng(int(f0)).standard_normal(len(x))
    return borde(np.sin(fase) * np.exp(-x * caida) + .35 * np.sin(1.59 * fase) * np.exp(-x * caida * 2) + golpe * filtro(r, 'bandpass', [900, 4200]) * np.exp(-x * 95), .001, .05)


def ruido(banda, caida, d=.25, semilla=5):
    return borde(filtro(np.random.default_rng(semilla).standard_normal(int(d * SR)), 'bandpass', banda) * np.exp(-eje(d) * caida), .001, .02)


def madera(f): return borde((np.sin(2 * np.pi * f * eje(.12)) + .6 * np.sin(2 * np.pi * f * 1.52 * eje(.12))) * np.exp(-eje(.12) * 60), .0008, .01)


def bombo():
    x = eje(.365); fase = 2 * np.pi * np.cumsum(49 + 60 * np.exp(-x * 16) + 170 * np.exp(-x * 75)) / SR
    return borde(np.tanh(2.8 * np.sin(fase) * np.exp(-x * 5.5)) + .95 * np.sin(2 * fase) * np.exp(-x * 13) + .5 * ruido([1800, 6000], 220, .365)[:len(x)], .001, .05)


def sonajas(): return sum(np.sin(2 * np.pi * f * eje(.16)) for f in (6100, 7350, 8900, 10300)) * .16 * np.exp(-eje(.16) * 28) + ruido([5500, 13000], 32, .16)


def latido():
    """Latido cinematográfico profundo (lub-dub sub-grave sin clic)."""
    x1 = eje(.24); f1 = 2 * np.pi * np.cumsum(34 + 28 * np.exp(-x1 * 26)) / SR
    lub = borde(np.tanh(2.1 * np.sin(f1) * np.exp(-x1 * 11)), .008, .06)
    x2 = eje(.22); f2 = 2 * np.pi * np.cumsum(38 + 24 * np.exp(-x2 * 30)) / SR
    dub = borde(np.tanh(1.8 * np.sin(f2) * np.exp(-x2 * 14)), .006, .06) * .72
    s = np.zeros(int(.62 * SR)); s[:len(lub)] += lub; k = int(.21 * SR); s[k:k + len(dub)] += dub
    return filtro(s, 'lowpass', 180, 2)


GRABADAS = {'medieval': (('tambor_mano', 2.4), ('tambor_tenor', 2.6), ('pandereta', 3.)), 'orquesta': (('bombo_orquesta', 2.6), ('caja', 2.6), ('plato', 1.6)), 'casera': (('tambor_mano', 1.4), ('madera', 3.), ('maraca', 2.6)),
            'tambores': (('taiko', 2.8), ('tambor_alto', 2.8), ('hendido', 3.)), 'timbales': (('timbal', 2.8), ('caja', 2.6), ('triangulo', 1.4)), 'marcha': (('bombo_seco', 2.6), ('caja', 2.8), ('pandereta', 2.)),
            'tropical': (('conga', 2.2), ('bongo', 2.8), ('cabasa', 2.8)), 'oriental': (('taiko', 2.4), ('madera', 3.), ('triangulo', 1.6)), 'navidad': (('bombo_seco', 1.8), ('pandereta', 2.4), ('cascabel', 2.8)),
            'metal': (('taiko', 2.4), ('freno', 2.), ('yunque', 1.2)), 'bateria': (('bombo', 1), ('caja_bateria', 2.6), ('platillo', 1))}


@lru_cache(maxsize=None)
def bateria(nombre):
    p = grabaciones('percusion')
    r_bat = np.random.default_rng(19)
    hechas = {'bombo': lambda: G.sintetizar_bombo_punch(1.15), 'platillo': lambda: G.sintetizar_hat_agil(r_bat, False, 1.0)}
    if p and nombre in GRABADAS: return tuple(hechas[x]() * v if x in hechas else nivelar(p[x]) * v for x, v in GRABADAS[nombre])
    if p and nombre == 'reloj' and 'madera' in p and 'claves' in p:
        return (nivelar(p['madera']) * 1.1, nivelar(p['claves']) * .95, nivelar(p['madera']) * .75)
    return {'medieval': lambda: (parche(78, 7), parche(175, 15, .5, .3), sonajas()), 'orquesta': lambda: (parche(58, 4.2, .3, .95), ruido([700, 7000], 17, .3) + .5 * parche(190, 22, .2, .3), ruido([5000, 14000], 9, .5)),
            'moderna': lambda: (G.sintetizar_bombo_punch(1.15), G.sintetizar_snare_clap(r_bat, 1.0), G.sintetizar_hat_agil(r_bat, False, .95)), 'casera': lambda: (parche(120, 18, .5, .3), madera(620), madera(1250)),
            'electronica': lambda: (np.tanh(1.8 * G.sintetizar_bombo_punch(1.25)), G.sintetizar_snare_clap(r_bat, 1.05), G.sintetizar_hat_agil(r_bat, False, 1.0)),
            'juego': lambda: (parche(90, 20, 0, .2), np.repeat(ruido([300, 9000], 26, .2)[::6], 6)[:int(.2 * SR)], np.repeat(ruido([2000, 11000], 80, .06)[::3], 3)[:int(.06 * SR)]),
            'reloj': lambda: (madera(340) * .6, madera(1500) * .5, madera(2100) * .4), 'corazon': lambda: (latido(), np.zeros(10), np.zeros(10))}[nombre if nombre not in GRABADAS or nombre in ('medieval', 'orquesta', 'casera') else 'orquesta']()


VOLUMEN = {'bajo': .62, 'arpegio': .5, 'acordes': .3, 'manto': .17, 'comentario': .62, 'grave': .5, 'medio': .2, 'agudo': .09}


def oir_voz(ruta):
    """Tono de quien habla: (grave, centro, agudo) en notas. La música se afina con ese centro y le deja libre ese sitio."""
    if not ruta or not os.path.exists(ruta): return None
    sr = SR // 3; x = np.fromfile(ruta, '<f4').astype(np.float64); x = filtro(x, 'lowpass', 900)[::3]; suena = np.abs(x) > 1e-4
    if not suena.any(): return None
    n = int(.05 * sr); fuerte = np.sqrt(np.mean(x[suena] ** 2)); notas = []
    for i in range(0, min(len(x), sr * 90) - 2 * n, int(.04 * sr)):
        s = x[i:i + 2 * n]
        if np.sqrt(np.mean(s ** 2)) < fuerte * .6: continue
        F = np.fft.rfft(s - s.mean(), 4 * n); ac = np.fft.irfft(np.abs(F) ** 2)[:2 * n] / np.arange(2 * n, 0, -1); a, z = int(sr / 380), int(sr / 65); k = a + int(ac[a:z].argmax())
        if ac[k] > .55 * ac[0]: notas.append(69 + 12 * np.log2(sr / k / 440))
    return tuple(np.percentile(notas, [10, 50, 90])) if len(notas) > 30 else None


def tonica_para(voz):
    """La nota de casa que deja el centro de la voz sobre la tónica o la quinta, las dos notas más estables."""
    lejos = lambda x: abs((x + 6) % 12 - 6)
    return min(range(60, 72), key=lambda t: min(lejos(voz[1] - t), lejos(voz[1] - t - 7) + .15))


def acorde(tonica, modo, grado, extra, suelo=57, prev=None):
    """Acorde abierto con conducción de voces: evita choques de segunda pegados y salta lo mínimo desde `prev`."""
    e = MODOS[modo]; g = lambda i: tonica + e[i % 7] + 12 * (i // 7)
    raiz = g(grado)
    base = [raiz, g(grado + 2), g(grado + 4)]
    color = [g(grado + x) for x in extra]
    # Coloca la triada en posición abierta sobre `suelo` y las tensiones (7ª/9ª) arriba para dar aire
    cerrada = sorted(suelo + (n - suelo) % 12 for n in set(base))
    if len(cerrada) >= 3:
        abierta = [cerrada[0], cerrada[2], cerrada[1] + 12]
    else:
        abierta = list(cerrada)
    for n in color:
        m = abierta[-1] + 1 + (n - abierta[-1] - 1) % 12
        if m - abierta[-1] <= 2: m += 12
        if m <= suelo + 22: abierta.append(m)
    if prev:
        centro_prev = sum(prev) / len(prev)
        candidatos = []
        for despl in (-12, 0, 12):
            v = [n + despl for n in abierta]
            if min(v) >= suelo - 3 and max(v) <= suelo + 22:
                dist = abs(sum(v) / len(v) - centro_prev)
                candidatos.append((dist, v))
        if candidatos:
            abierta = min(candidatos, key=lambda x: x[0])[1]
    return raiz, sorted(set(abierta))


# Banco de variedad compositiva: cada video (según su semilla) recibe progresiones, groove y motivo melódico propios
PROGRESIONES_MODO = {
    'menor': ([0, 5, 3, 4], [0, 6, 5, 4], [0, 3, 6, 2], [0, 2, 5, 4]),
    'mayor': ([0, 4, 5, 3], [0, 3, 5, 4], [3, 4, 0, 5], [0, 5, 1, 4]),
    'dorico': ([0, 3, 0, 4], [0, 6, 3, 4], [0, 1, 3, 0], [0, 3, 6, 4]),
    'frigio': ([0, 1, 0, 6], [0, 1, 2, 1], [0, 6, 1, 0], [0, 1, 0, 4]),
    'lidio': ([0, 1, 0, 4], [0, 1, 4, 0], [0, 4, 1, 0], [0, 1, 2, 0]),
    'mixolidio': ([0, 6, 3, 0], [0, 6, 4, 0], [0, 3, 6, 4], [0, 6, 3, 4]),
}
# Motivos melódicos con ritmo musical real (grados en escala del acorde, duración en pulsos): pregunta A y respuesta B
MOTIVOS_MELODICOS = (
    ([(0, .75), (2, .25), (4, 1.0), (3, 1.0)], [(4, .5), (3, .5), (2, .5), (0, 1.5)]),
    ([(4, .75), (3, .75), (2, .5), (1, 1.0)], [(2, .5), (4, .5), (3, .5), (0, 1.5)]),
    ([(0, .5), (4, 1.0), (3, .5), (2, 1.0)], [(3, .75), (2, .25), (1, .5), (0, 1.5)]),
    ([(2, .5), (3, .5), (4, 1.0), (2, 1.0)], [(4, .5), (5, .5), (4, .5), (2, 1.5)]),
    ([(0, 1.0), (1, .5), (2, .5), (4, 1.0)], [(3, .5), (2, .5), (1, .5), (0, 1.5)]),
    ([(4, .5), (2, .5), (3, 1.0), (1, 1.0)], [(2, .75), (1, .25), (0, 2.0)]),
)
# Variaciones de groove para que el pulso no sea idéntico en todos los videos
GROOVES_ARPEGIO = (
    None,                  # usa el patrón base de la emoción
    '0..2..4...3.1...',    # sincopado moderno con aire
    '0.1..3.2..4.2.1.',    # empuje cinematográfico
    '0...2.4...1...3.',    # minimalista espaciado
)
GROOVES_ACORDES = (None, 'x.....x...x.....', '....x.......x.x.', 'x.........x.....')


def componer(mapa):
    total, final, tramos = float(mapa['total']), float(mapa['final']), mapa['tramos']
    beat = 60 / float(mapa['pulso']); paso = beat / 4; voz = oir_voz(mapa.get('voz'))
    tonica = int(mapa['tonica']) if mapa.get('tonica') else tonica_para(voz) if voz else 62
    suelo = int(np.clip(np.ceil(voz[2]) + 1, 55, 63)) if voz else 57   # los acordes, por encima de la voz
    techo = int(np.clip(np.floor(voz[0]) - 3, 43, 47)) if voz else 47  # el bajo, por debajo
    print(json.dumps({'voz': [round(float(v), 1) for v in voz] if voz else None, 'tonica': tonica, 'suelo': suelo, 'techo': techo}))
    semilla = int(mapa.get('semilla', 7))
    N = int((total + 3.5) * SR); rng = np.random.default_rng(semilla)
    motivo_A, motivo_B = MOTIVOS_MELODICOS[semilla % len(MOTIVOS_MELODICOS)]
    estilo_groove = semilla % len(GROOVES_ARPEGIO)
    seco, mojado, firma = (np.zeros((N, 2)) for _ in range(3)); booms = []
    habla = []   # frases enteras: las pausas cortas entre palabras no abren la música, que si no sube y baja sin parar
    for a, z in mapa.get('habla') or []:
        if habla and a - habla[-1][1] < .7: habla[-1][1] = z
        else: habla.append([a, z])
    hablando = lambda t: any(a <= t <= z for a, z in habla)

    def poner(b, t, s, vol=1., pan=0.):
        i = int(round(t * SR)); n = min(len(s), N - i)
        if n <= 0 or i < 0: return
        a = (pan + 1) * np.pi / 4; b[i:i + n, 0] += s[:n] * vol * np.cos(a); b[i:i + n, 1] += s[:n] * vol * np.sin(a)

    def poner_estereo(b, t, st, vol=1.):
        i = int(round(t * SR)); n = min(st.shape[1], N - i)
        if n <= 0 or i < 0: return
        b[i:i + n, 0] += st[0, :n] * vol; b[i:i + n, 1] += st[1, :n] * vol

    def tocar(papel, inst, t, m, d, v, pan=0., sala=.25):
        s = nota(inst, int(m), round(d * 24) / 24 or .04); v = v * VOLUMEN[papel]
        poner(seco, t, s, v, pan)
        if sala > 0: poner(mojado, t, s, v * sala, -pan)

    def boom(t, v):
        poner(firma, t, bombo(), v); x = eje(1.1); booms.append((t, v))
        poner(firma, t, borde(np.sin(2 * np.pi * (41 * x + 3.2 * (1 - np.exp(-x * 14)))) * np.exp(-x * 3.2), .002, .1), .45 * v)

    def subida_aire(t_fin, dur=1.25, vol=.26, semilla_a=11):
        """Barrido de aire suave (reverse swell) que anuncia un giro o remate sin estorbar a la voz."""
        dur = max(.45, min(1.8, dur)); x = eje(dur); r = np.random.default_rng(semilla_a)
        st = np.stack([filtro(r.standard_normal(len(x)), 'bandpass', [520, 4400], 2) for _ in (0, 1)], 0)
        env = ((x / max(dur, .1)) ** 2.6) * np.minimum(1.0, (dur - x) / .03)
        poner_estereo(mojado, t_fin - dur, st * env[None, :], vol * .9)
        poner_estereo(seco, t_fin - dur, st * env[None, :], vol * .45)

    curva_brillo = np.ones(N)
    prev_acorde = None
    for q, t in enumerate(tramos):
        e = EMOCIONES[t['emocion']]; ini, fin = t['ini'], t['suena']; largo = fin - ini; fuerza = float(t.get('fuerza', 1)); crece = bool(t.get('crece'))
        inst = {k: v for k, v in {**mapa['instrumentos'], **(t.get('instrumentos') or {})}.items() if v and v != 'nada'}
        nivel = lambda x: e['nivel'] * fuerza * (.55 + .65 * min(1, (x - ini) / max(largo, .1)) if crece else 1)
        pasos = max(1, int(round(e['tiempos'] * 4))); bloques = int(np.ceil(largo / (pasos * paso) - .15)) or 1
        variante = (semilla + q) % 2
        # Progresión propia para este video y tramo (en vez de repetir siempre los mismos 4 acordes)
        opciones_prog = PROGRESIONES_MODO.get(e['modo'], (e['grados'],))
        grados_tramo = e['grados'] if len(e['grados']) <= 2 else opciones_prog[(semilla + q) % len(opciones_prog)]
        # Groove propio del video (combina con el patrón original de la emoción)
        pat_arp = (GROOVES_ARPEGIO[(estilo_groove + q) % len(GROOVES_ARPEGIO)] if e.get('arpegio') and estilo_groove else None) or e.get('arpegio', '')
        pat_aco = (GROOVES_ACORDES[(estilo_groove + q) % len(GROOVES_ACORDES)] if e.get('acordes') and estilo_groove else None) or e.get('acordes', '')
        # Dinámica real de timbre: en crescendos el filtro abre poco a poco; en tramos suaves suena más íntimo
        i_ini, i_fin = max(0, int(ini * SR)), min(N, int(fin * SR))
        if i_fin > i_ini:
            if crece: curva_brillo[i_ini:i_fin] = .22 + .78 * (np.linspace(0.0, 1.0, i_fin - i_ini) ** 1.4)
            elif fuerza < .78: curva_brillo[i_ini:i_fin] = .58
        # Barrido suave de transición antes de giros grandes o remates
        if q > 0 and tramos[q - 1]['emocion'] != 'silencio':
            prev_t = tramos[q - 1]
            remate_fuerte = t.get('remate') in ('boom', 'brillo', 'campana', 'triunfo', 'gong', 'platillos')
            giro_alto = t['emocion'] in ('tension', 'prisa', 'enojo', 'grandeza', 'triunfo', 'alivio') and prev_t['emocion'] != t['emocion']
            if (remate_fuerte or giro_alto) and (prev_t['suena'] - prev_t['ini']) >= 2.0:
                subida_aire(prev_t['suena'], min(1.35, (prev_t['suena'] - prev_t['ini']) * .4), .24 if remate_fuerte else .16, 17 + q)
        for b in range(bloques):
            t0 = ini + b * pasos * paso; d = min(pasos * paso, fin - t0) if b < bloques - 1 else fin - t0
            avance_b = min(1.0, (t0 + d / 2 - ini) / max(largo, .1))
            grado = grados_tramo[b % len(grados_tramo)]; raiz, notas = acorde(tonica, e['modo'], grado, e.get('extra', []), suelo, prev_acorde)
            # Calcula también la raíz del siguiente bloque para insertar nota de paso (walking bass)
            grado_sig = grados_tramo[(b + 1) % len(grados_tramo)]
            raiz_sig, _ = acorde(tonica, e['modo'], grado_sig, [], suelo)
            prev_acorde = notas
            grave = techo - 11 + (raiz - techo + 11) % 12
            grave_sig = techo - 11 + (raiz_sig - techo + 11) % 12
            if 'manto' in inst and e.get('manto') and d > .25:
                v_manto = e['manto'] * nivel(t0 + d / 2)
                if inst['manto'] in ('nube', 'colchon_sint'):
                    base_corte = 1350.0 if inst['manto'] == 'nube' else 1750.0
                    corte = (720.0 + 1680.0 * avance_b) if crece else (base_corte * float(np.clip(fuerza, .72, 1.3)))
                    pad = G.sintetizar_pad_moderno(notas, max(.5, d + .28), corte, v_manto * VOLUMEN['manto'] * 1.45)
                    poner_estereo(seco, t0, pad, .82); poner_estereo(mojado, t0, pad, .38)
                else:
                    for k, m in enumerate(notas): tocar('manto', inst['manto'], t0, m, d + .22, v_manto, (-.55, .55, -.25, .3, 0)[k % 5], .45)
            n_pasos_b = int(np.ceil(d / paso))
            for j in range(n_pasos_b):
                tj = t0 + j * paso
                if tj > fin - .05: break
                k = (b * pasos + j) % 16; compas = (b * pasos + j) // 16; v = nivel(tj); acento = 1.12 if k % 8 == 0 else (.96 if k % 4 == 0 else .82); bajo_voz = hablando(tj)
                avance_t = min(1.0, (tj - ini) / max(largo, .1))
                micro = abs(rng.normal(0, .0015))   # humanización sutil solo en arpegio/acordes; bajo y bombo quedan firmes
                # Arreglo vivo: en tramos largos, cada 4º compás respira quitando percusión 1 tiempo antes del cierre
                micro_respiro = (bloques >= 3 and compas % 4 == 2 and k in (8, 9, 10, 11) and not crece)
                c = e.get('bajo', '')[k:k + 1]
                # Nota de paso del bajo (walking bass) en el penúltimo paso antes de cambiar de acorde
                if 'bajo' in inst and b < bloques - 1 and j == n_pasos_b - 2 and grave_sig != grave and d >= 1.2:
                    nota_paso = grave_sig - 1 if grave_sig > grave else grave_sig + 2
                    tocar('bajo', inst['bajo'], tj, nota_paso, paso * 1.8, v * .82, 0, .0)
                elif 'bajo' in inst and c not in ('', '.'):
                    tocar('bajo', inst['bajo'], tj, grave + {'1': 0, '5': 7, '8': 12, '4': 5}[c], paso * e.get('largo_bajo', 1.6), v * acento, 0, .0)
                c = pat_arp[k:k + 1]
                if 'arpegio' in inst and c not in ('', '.') and not (k % 4 and rng.uniform() < (.72 if bajo_voz else .10)):
                    # Desarrollo por compás: alterna dirección suavemente y abre brillo en la segunda mitad
                    idx_base = int(c)
                    i = (len(notas) - 1 - (idx_base % len(notas))) if ((compas + variante) % 2 == 1 and k % 8 >= 4) else (idx_base % len(notas))
                    destello = 12 if (not bajo_voz and ((compas % 2 == 1 and k == 12) or (crece and avance_t > .65 and k == 14))) else 0
                    tocar('arpegio', inst['arpegio'], tj + micro, notas[i] + destello, paso * 1.45, v * acento * (.62 if bajo_voz else 1) * rng.uniform(.9, 1.05), .32 if (j + compas) % 2 else -.32, .24)
                if 'acordes' in inst and pat_aco[k:k + 1] == 'x':
                    for i, m in enumerate(notas[-3:]): tocar('acordes', inst['acordes'], tj + micro + i * .011, m, paso * e.get('largo_acordes', 1.2), v * acento * (.48 if bajo_voz else .95), (i - 1) * .32, .28)
                if 'percusion' in inst and not micro_respiro:
                    kit = bateria(inst['percusion'])
                    apertura_hat = (.70 if (bloques >= 2 and compas == 0) else 1.0) * (.65 + .55 * avance_t if crece else 1.0)
                    for z, (parte, pan, sala_p) in enumerate((('grave', 0, .06), ('medio', .15, .22), ('agudo', -.3, .18))):
                        c = e.get(parte, '')[k:k + 1]; suave = (.78, .38, .32)[z] if bajo_voz else 1
                        mult = apertura_hat if z == 2 else 1.0
                        if c not in ('', '.'): poner(seco, tj, kit[z], VOLUMEN[parte] * int(c) / 9 * v * suave * mult, pan); poner(mojado, tj, kit[z], VOLUMEN[parte] * int(c) / 9 * v * suave * mult * sala_p, -pan)
                    # Redoble sutil (fill) al cerrar cada 4º compás para impulsar el siguiente bloque
                    if compas % 4 == 3 and k in (13, 14, 15) and e.get('grave'):
                        v_fill = VOLUMEN['medio'] * (.18 + .10 * (k - 13)) * v * (.45 if bajo_voz else .9)
                        poner(seco, tj, kit[1], v_fill, .12 * (k - 14)); poner(mojado, tj, kit[1], v_fill * .25, -.12 * (k - 14))
        # Melodía propia del video (pregunta A / respuesta B) en las pausas de la voz, con ritmo real (no pasos iguales)
        if 'comentario' in inst and (e.get('comentario') or largo >= 5.0):
            huecos = [(max(a, ini), min(z, fin)) for a, z in zip([ini] + [h[1] for h in habla], [h[0] for h in habla] + [total])]; antes = -9; turno = 0
            modo_e = MODOS[e['modo']]
            for a, z in huecos:
                if z - a < beat * .9 or a - antes < 3.6: continue
                frase = motivo_A if (turno + q) % 2 == 0 else motivo_B
                oct_extra = 12 if (q % 2 == 1 and inst['comentario'] in ('vibrafono', 'piano', 'arpa', 'marimba')) else 0
                pos = a + .04
                for idx_f, (g_m, dur_p) in enumerate(frase):
                    dur_s = dur_p * beat
                    if pos + .12 > z + .35: break
                    m = tonica + oct_extra + modo_e[g_m % 7] + 12 * (g_m // 7)
                    if m < suelo: m += 12
                    vel_f = nivel(pos) * (.76 if idx_f < len(frase) - 1 else .94)
                    tocar('comentario', inst['comentario'], pos, m, min(dur_s * 1.05, max(.25, z - pos + .3)), vel_f, .16 if turno % 2 == 0 else -.16, .40)
                    pos += dur_s
                antes = a; turno += 1

    # El tema del personaje: pocas veces, siempre cambiado por la emoción de ese momento, y apenas insinuado si alguien habla
    for t in tramos:
        if not t.get('tema') or 'tema' not in mapa: continue
        como = t['tema']; e = EMOCIONES[t['emocion']]; modo = MODOS[e['modo']]; ns, ts = list(mapa['tema']['notas']), list(mapa['tema']['tiempos'])
        if como == 'roto': ns, ts = ns[:-1], ts[:-1]
        paleta = {**mapa['instrumentos'], **(t.get('instrumentos') or {})}; canta = paleta.get('comentario'); canta = canta if canta and canta != 'nada' else 'cello'
        x = t['ini'] + (beat if t.get('remate') else 0); estira = 1.6 if como == 'lento' else 1
        for g, dur in zip(ns, ts):
            largo = dur * beat * estira
            if x + .15 > t['suena']: break
            m = tonica - (0 if como == 'triunfal' or voz else 12) + modo[g % 7] + 12 * (g // 7); v = e['nivel'] ** .5 * float(t.get('fuerza', 1)); d = min(largo * .92, t['suena'] - x); v *= .4 if hablando(x) else 1
            tocar('comentario', canta, x, m, d, .8 * v, .1, .6)
            if como == 'triunfal': tocar('comentario', 'trompa', x, m - 12, d, .7 * v, -.2, .6)
            x += largo

    # Remates: lo que pasa justo cuando la palabra marcada termina de sonar
    casa = 48 + (tonica - 48) % 12
    for t in tramos:
        r, h = t.get('remate'), t['ini']; v = float(t.get('fuerza', 1))
        if not r: continue
        if r in ('boom', 'campana', 'triunfo'): boom(h, 1.15 * v if h else .85)
        if r == 'seco':
            for m, vol in ((casa - 12, 1.2), (casa, 1.)): tocar('bajo', 'pizzicato', h, m, .4, vol * 1.5 * v, 0, .5)
            poner(seco, h, nivelar(grabaciones('percusion').get('madera', madera(520))), .5 * v)
        if r == 'torpe':   # tropiezo: tres notas que bajan y una que se queda sentada
            for i, m in enumerate((6, 5, 4, -1)): tocar('bajo', 'fagot', h + i * .17, casa + m, .15 if i < 3 else .55, 1.25 * v, .1)
        if r == 'brillo':
            for i, m in enumerate((0, 7, 12, 16, 19, 24)): tocar('comentario', 'arpa', h + i * .055, casa + 12 + m, 1.5, .75 * v, -.4 + i * .16, .9)
        if r in ('gong', 'platillos'):
            g = grabaciones('percusion').get('gong' if r == 'gong' else 'choque')
            if g is not None: poner(firma, h, nivelar(g), (1.5 if r == 'gong' else 1.1) * v)
            boom(h, .6 * v)
        if r == 'campana':
            for m in (casa, casa + 12): tocar('comentario', 'campanas', h, m, 3., .8 * v, 0, .9)
        if r == 'triunfo':
            for i, m in enumerate((0, 4, 7, 12)): tocar('comentario', 'trompa', h, casa + m, .9, .6 * v, -.3 + .2 * i, .7)
    # Cierre adaptado a la emoción final (suspenso abierto, calma cálida o resolución firme)
    emocion_final = tramos[-1]['emocion']
    e = EMOCIONES[emocion_final]; ultimo = {**mapa['instrumentos'], **(tramos[-1].get('instrumentos') or {})}
    es_suspenso = emocion_final in ('intriga', 'miedo', 'tension', 'curiosidad')
    es_suave = emocion_final in ('calma', 'alivio', 'ternura', 'nostalgia', 'tristeza', 'solemne')
    if mapa.get('cierre', 'boom') == 'boom':
        boom(final, .55 if (es_suave or es_suspenso) else .9)
    extra_fin = [8] if es_suspenso else []
    raiz_fin, notas_fin = acorde(tonica, e['modo'], 0, extra_fin, suelo)
    inst_fin = ultimo.get('acordes') or ultimo.get('arpegio') or 'piano'
    if inst_fin == 'nada': inst_fin = 'arpa'
    if es_suave:
        tocar('bajo', ultimo.get('bajo') if ultimo.get('bajo') not in (None, 'nada') else 'cello', final, techo - 11 + (raiz_fin - techo + 11) % 12, 2.1, .65, 0, .1)
        for i, m in enumerate(notas_fin): tocar('arpegio', inst_fin, final + i * .045, m, 2.2, .72, (i - 1) * .35, .65)
    elif es_suspenso:
        for i, m in enumerate(notas_fin): tocar('arpegio', inst_fin, final + i * .06, m, 2.0, .68, (i - 1) * .38, .75)
    else:
        for i, m in enumerate(notas_fin): tocar('arpegio', ultimo.get('arpegio') or 'arpa', final + i * .02, m, 1.6, .9, (i - 1) * .3, .55)

    # Filtro de brillo dinámico: abre armónicos en crescendos y vuelve más íntimos los pasajes suaves
    if np.any(curva_brillo < .99):
        oscuro = filtro(seco, 'lowpass', 1150, 2)
        seco = oscuro + (seco - oscuro) * curva_brillo[:, None]

    # Sala 3D: primeras reflexiones reales de estudio (13–52 ms) + cola corta y cálida
    nr = int(1.45 * SR); r2 = np.random.default_rng(3); ir = r2.standard_normal((nr, 2)) * np.exp(-np.arange(nr) / SR * 4.3)[:, None]
    ir[:int(.022 * SR)] *= np.linspace(0, 1, int(.022 * SR))[:, None]   # pre-delay natural de 22 ms para no ensuciar transientes
    ir = filtro(filtro(ir, 'highpass', 280), 'lowpass', 4200); ir /= np.sqrt((ir ** 2).sum(0)) + 1e-12
    for ms, g_l, g_r in ((13, .22, .08), (19, .09, .20), (27, .16, .06), (34, .06, .15), (43, .11, .05), (52, .04, .10)):
        idx = int(ms * SR / 1000); ir[idx, 0] += g_l; ir[idx, 1] += g_r
    aire = np.stack([fftconvolve(mojado[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
    agacha = np.ones(N)
    for t, v in booms:
        i = int(t * SR); y = eje(.35); g = 1 - min(.7, .55 * v) * np.exp(-y * 9) * np.minimum(1, y / .004); n = min(len(y), N - i)
        if n > 0: agacha[i:i + n] = np.minimum(agacha[i:i + n], g[:n])
    puerta = np.ones(N)
    for t in tramos:
        a, z = int(t['suena'] * SR), int(t['fin'] * SR)
        if z - a > .01 * SR: puerta[a:z] = np.maximum(.01, np.exp(-np.arange(z - a) / SR * 12))
        if t['emocion'] == 'silencio': puerta[int(t['ini'] * SR):z] = np.maximum(.01, np.exp(-np.arange(z - int(t['ini'] * SR)) / SR * 5))
    musica = ((seco + .40 * aire) * agacha[:, None] + firma) * puerta[:, None]
    # Calidez de bus (cuerpo 110–240 Hz, agudos sedosos) + pegamento suave (compresión RMS)
    musica = filtro(musica, 'highpass', 32)
    musica = musica + .12 * filtro(musica, 'bandpass', [110, 240], 2) - .10 * filtro(musica, 'highpass', 8500, 2)
    fin_m = int(total * SR); q = int(.3 * SR)
    musica[fin_m - q:fin_m] *= np.linspace(1, 0, q)[:, None]; musica = musica[:fin_m]; puerta = puerta[:fin_m]
    rms_env = np.sqrt(sosfiltfilt(butter(1, 3.5, fs=SR, output='sos'), (musica ** 2).mean(1)).clip(1e-10))
    umbral = float(np.percentile(rms_env, 78))
    gan_bus = np.where(rms_env > umbral, (umbral / rms_env) ** .55, 1.0)
    musica = musica * gan_bus[:, None]
    musica = np.tanh(musica / np.percentile(np.abs(musica), 99.8) * 1.1)
    musica *= 10 ** (NIVEL_RMS_DB / 20) / np.sqrt(np.mean(musica[puerta > .9] ** 2))
    dice = np.zeros(fin_m)
    for a, z in habla: dice[int(a * SR):int(z * SR)] = 1
    if dice.any():   # bolsillo Mid/Side: limpia el centro donde vive la voz y conserva aire estéreo a los lados
        env = sosfiltfilt(butter(1, 1.6, fs=SR, output='sos'), dice).clip(0, 1)
        mid = .5 * (musica[:, 0] + musica[:, 1]); side = .5 * (musica[:, 0] - musica[:, 1])
        mid_voz = sosfiltfilt(butter(1, [260, 4000], 'bandpass', fs=SR, output='sos'), mid)
        side_voz = sosfiltfilt(butter(1, [400, 3400], 'bandpass', fs=SR, output='sos'), side)
        mid = (mid - .72 * mid_voz * env) * (1 - .32 * env)
        side = (side - .32 * side_voz * env) * (1 - .18 * env)
        musica = np.stack([mid + side, mid - side], 1)
    tm = np.arange(fin_m) / SR
    for t in tramos:
        if t.get('golpe') and t['ini'] > 0: musica *= np.where(tm >= t['ini'], 1 + .8 * np.exp(-np.maximum(0, tm - t['ini']) * 4), 1)[:, None]
    # Limitador suave final: impide saturación en los golpes sin aplastar el cuerpo
    pico = float(np.abs(musica).max())
    if pico > .95: musica = .95 * np.tanh(musica / .95)
    return musica


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf8') as f: datos = json.load(f)
    componer(datos).astype('<f4').tofile(sys.argv[2])
