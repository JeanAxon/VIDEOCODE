"""«Misterio», la música del canal: acordes menores que flotan, nube de sintetizador, pulso apagado y un boom grande.
La llama scripts/musica_misterio.mjs con un mapa (tramos con su energía, silencios y golpes). Tono aprobado por el dueño el 2026-12-27.
Determinista: el mismo mapa da siempre el mismo audio.

Uso: python scripts/musica_misterio.py <mapa.json> <salida.f32>   (estéreo intercalado, 48 kHz)
"""
import json
import os
import sys
from functools import lru_cache

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generar_fondo_adictivo as G  # noqa: E402  (mismo sintetizador que el fondo de siempre)

SR = 48000
PASO = .125        # semicorchea a 120 pulsos por minuto
COMPAS = 2.0
NIVEL_RMS_DB = -11.5   # medido donde suena la música; con volumenDb -10 da el equilibrio que aprobó el dueño
REALCE_GOLPE_DB = 6    # el golpe se oye aunque la voz vuelva enseguida
# Acordes de 4 s que casi nunca descansan del todo: (bajo, notas)
CM, AB, FM = (36, [51, 55, 58, 62, 67]), (32, [51, 55, 60, 62, 67]), (41, [51, 55, 56, 60, 67])
GS, DB, EB = (43, [53, 56, 60, 62, 68]), (37, [53, 56, 60, 63, 67]), (39, [53, 55, 58, 62, 65])
ACORDES = [CM, AB, FM, GS, CM, DB, AB, GS, CM, EB, DB, CM]
# energía: (brillo de la nube, brillo del pulso, bajo, bombo, palmada, doble platillo)
ENERGIAS = {
    'gancho': (1200, 1500, 1, 1, 1, 0), 'ritmo': (1350, 1500, 1, 1, 1, 0), 'calma': (600, 700, 0, 0, 0, 0), 'tension': (750, 900, 0, .35, 0, 0),
    'fuerte': (1900, 2300, 1, 1, 1, 1), 'maximo': (2300, 2800, 1, 1, 1, 1), 'cierre': (1100, 1400, 1, .8, 0, 0)}


def hz(m): return 440 * 2 ** ((m - 69) / 12)
def eje(d): return np.arange(int(d * SR)) / SR
def filtro(x, tipo, f, o=2): return sosfilt(butter(o, f, tipo, fs=SR, output='sos'), x, axis=0)


def borde(s, a=.004, r=.03):
    n, m = int(a * SR), int(r * SR)
    s = s.copy()
    s[:n] *= np.linspace(0, 1, n)[:len(s[:n])]
    if m: s[-m:] *= np.linspace(1, 0, m)[-len(s[-m:]):]
    return s


@lru_cache(maxsize=None)
def bajo(m, brillo): return G.sintetizar_bajo_pulsante(hz(m), .235, brillo, 1.)


def componer(mapa):
    total, tramos, final = float(mapa['total']), mapa['tramos'], float(mapa['final'])
    N = int((total + 1.5) * SR)
    rng = np.random.default_rng(7)
    bat, nube, motor, gotas, bajos, hondo, impacto = (np.zeros((N, 2)) for _ in range(7))
    bombos = []

    def poner(b, t, s, vol=1., pan=0.):
        i = int(round(t * SR)); n = min(len(s), N - i)
        if n <= 0: return
        a = (pan + 1) * np.pi / 4
        b[i:i + n, 0] += s[:n] * vol * np.cos(a); b[i:i + n, 1] += s[:n] * vol * np.sin(a)

    def estereo(b, t, st, vol=1.):
        i = int(t * SR); n = min(st.shape[1], N - i)
        if n > 0: b[i:i + n] += st[:, :n].T * vol

    def bombo(t, v):
        """Boom: chasquido que se oye en un celular, golpe que cae de agudo a grave y cola honda."""
        x = eje(.365); fase = 2 * np.pi * np.cumsum(49 + 60 * np.exp(-x * 16) + 170 * np.exp(-x * 75)) / SR
        s = np.tanh(2.8 * np.sin(fase) * np.exp(-x * 5.5)) + .95 * np.sin(2 * fase) * np.exp(-x * 13)
        s += .5 * filtro(rng.standard_normal(len(x)), 'bandpass', [1800, 6000]) * np.exp(-x * 220)
        poner(bat, t, borde(s, .001, .05), v * 1.25); bombos.append((t, v))

    def palmada(t, v):
        x = eje(.24); e = sum(np.where(x >= o, np.exp(-(x - o) * (70 if o < .02 else 20)), 0) for o in (0, .011, .023))
        poner(bat, t, borde(filtro(rng.standard_normal(len(x)), 'bandpass', [900, 5200]) * e, .001), v, .05)

    def platillo(t, v, largo=.05, pan=.2):
        x = eje(max(.06, largo * 3)); poner(bat, t, borde(filtro(rng.standard_normal(len(x)), 'highpass', 7200, 4) * np.exp(-x / largo * 2.2), .001, .01), v * 1.9, pan)

    vuelta = 0
    for t in tramos:
        energia = t['energia']; corte, brillo, con_bajo, con_bombo, con_palmada, doble = ENERGIAS[energia]
        ini, fin = t['ini'], t['suena']; largo = fin - ini
        if t.get('golpe') and ini > 0 and energia in ('maximo', 'cierre'): vuelta = 0   # los golpes grandes vuelven al acorde de casa
        a = 0.
        while a < largo - .05:   # acordes de 4 s; el último se ajusta al tramo
            d = min(4., largo - a)
            if largo - a - d < 1.2: d = largo - a
            raiz, notas = ACORDES[vuelta % 12]; vuelta += 1; t0 = ini + a; m = raiz if raiz > 35 else raiz + 12
            # Con acordes muy cortos la nube no llega a abrirse: necesita al menos medio segundo
            estereo(nube, t0, G.sintetizar_pad_moderno(notas, max(.5, d + .3), corte, 1.), .85 if con_bajo else 1.)
            x = eje(d); poner(hondo, t0, borde(np.sin(2 * np.pi * hz(m) * x) + .35 * np.sin(4 * np.pi * hz(m) * x), min(.3, d / 4), min(.3, d / 4)), .05)
            for j in range(int(round(d / PASO))):
                tj, k = t0 + j * PASO, j % 16
                if tj > fin - .06: break
                c = int((a + j * PASO) // COMPAS); avance = (a + j * PASO) / max(largo, .1)
                if con_bajo and k % 2 == 0 and k // 2 != (5, 3, 7, 1)[c % 4]: poner(bajos, tj, bajo(m, 540 if doble else 400), .5 if k % 4 == 0 else .36)
                tenso = energia == 'tension'
                if not (energia == 'calma' and k % 4):   # pulso apagado: el orden gira en cada compás para no volverse cantinela
                    nota = notas[(k * (2 if c % 2 else 3) + c) % 5]
                    poner(motor, tj, G.sintetizar_pulso_16th(hz(nota), .15, brillo * (1 + 1.6 * avance) if tenso else brillo, 1.), (.17 if k % 4 == 0 else .1) * (.6 + .7 * avance if tenso else 1), .4 if k % 2 else -.4)
                if con_bombo >= .8:
                    patron = {0: 1, 6: .6, 10: .85} if c % 2 == 0 else {0: 1, 3: .55, 10: .85, 13: .5}
                    if k in patron and not (t.get('golpe') and a == 0 and j == 0): bombo(tj, patron[k] * con_bombo)
                elif con_bombo and k in (0, 8): bombo(tj, con_bombo + .25 * avance)   # latido
                if con_palmada and k in (4, 12): palmada(tj, .22 * (1.25 if doble else 1))
                if con_bajo and (doble or k % 2 == 0): platillo(tj, .06 if k % 4 == 2 else .035, .05 if k % 4 == 2 else .025, .3 if k % 4 else -.2)
                if tenso and avance > .5: platillo(tj, .02 + .05 * (avance - .5), .025, .3 if k % 2 else -.3)
            for g, (dt, n) in enumerate(((.6, 4), (2.4, 2))):   # notas sueltas y lejanas
                if dt < d - .3: poner(gotas, t0 + dt + (.25 if vuelta % 2 else 0), G.sintetizar_lead_bell(hz(notas[(n + vuelta) % 5] + 12), 1.4, 1.), .2, .35 if g else -.35)
            a += d

    golpes = [t['ini'] for t in tramos if t.get('golpe')]
    for h in golpes + [final]:
        medido = h == 0 or h == final; fuerza = 1. if medido else 1.35
        bombo(h, fuerza); x = eje(1.1)
        poner(impacto, h, borde(np.sin(2 * np.pi * (41 * x + 3.2 * (1 - np.exp(-x * 14)))) * np.exp(-x * 3.2), .002, .1), .55 * fuerza)
        if h > 0: palmada(h, .3); platillo(h, .16, .9, -.2)
    estereo(nube, final, G.sintetizar_pad_moderno(CM[1], .5, 1200, 1.))

    # Cada boom agacha un instante a los demás
    b2 = np.ones(N)
    for t, v in bombos:
        i = int(t * SR); y = eje(.3); g = 1 - min(.85, .6 * v) * np.exp(-y * 10) * np.minimum(1, y / .004); n = min(len(y), N - i)
        if n > 0: b2[i:i + n] = np.minimum(b2[i:i + n], g[:n])
    b2 = b2[:, None]
    nr = int(2.6 * SR); ir = rng.standard_normal((nr, 2)) * np.exp(-np.arange(nr) / SR * 2.4)[:, None]
    ir = filtro(filtro(ir, 'highpass', 280), 'lowpass', 4200); ir /= np.sqrt((ir ** 2).sum(0))
    nube = G.aplicar_chorus_bbd(nube.T, .45).T
    d = int(.375 * SR); eco = gotas.copy()
    for i in range(1, 6): eco[i * d:] += .5 ** i * (gotas[:-i * d, ::-1] if i % 2 else gotas[:-i * d])
    sala = np.stack([fftconvolve((.35 * nube + eco + .3 * motor)[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
    musica = bat + impacto + bajos * b2 + hondo * b2 + 3.15 * filtro(nube, 'highpass', 130) * b2 + 2.47 * motor * (.4 + .6 * b2) + 1.9 * eco + sala * b2

    puerta = np.ones(N)   # silencios: la música calla en la palabra marcada y vuelve justo en el golpe
    for t in tramos:
        if t['suena'] < t['fin'] - .01:
            a, z = int(t['suena'] * SR), int(t['fin'] * SR); puerta[a:z] = np.maximum(.012, np.exp(-np.arange(z - a) / SR * 14))
    musica *= puerta[:, None]
    for t in tramos:          # aire al revés, solo antes del golpe mayor
        if t['energia'] != 'maximo' or not t.get('golpe') or t['ini'] < 2: continue
        x = eje(1.08); s = sum(np.sin(2 * np.pi * hz(m) * x + m) for m in (60, 63, 67)) * .12 + filtro(rng.standard_normal(len(x)), 'bandpass', [600, 5000]) * .35
        poner(musica, t['ini'] - 1.1, borde(s * (x / x[-1]) ** 3, .02, .008), .22)
    musica = filtro(musica, 'highpass', 30); fin_m = int(total * SR); q = int(.25 * SR)
    musica[fin_m - q:fin_m] *= np.linspace(1, 0, q)[:, None]; musica = musica[:fin_m]; puerta = puerta[:fin_m]
    musica = np.tanh(musica / np.percentile(np.abs(musica), 99.8) * .95)
    musica *= 10 ** (NIVEL_RMS_DB / 20) / np.sqrt(np.mean(musica[puerta > .9] ** 2))

    # Mientras hablan, deja hueco a las consonantes y conserva el boom, que no compite con las palabras
    habla = np.zeros(fin_m)
    for a, z in mapa.get('habla') or []: habla[int(a * SR):int(z * SR)] = 1
    if habla.any():
        env = sosfiltfilt(butter(1, 3.5, fs=SR, output='sos'), habla).clip(0, 1)[:, None]
        centro = sosfiltfilt(butter(1, [900, 3800], 'bandpass', fs=SR, output='sos'), musica, axis=0)
        grave = sosfiltfilt(butter(2, 130, fs=SR, output='sos'), musica, axis=0)
        musica = musica - .45 * centro * env + .6 * grave * env
    tm = np.arange(fin_m) / SR
    for h in golpes:
        if h > 0: musica *= np.where(tm >= h, 1 + (10 ** (REALCE_GOLPE_DB / 20) - 1) * np.exp(-np.maximum(0, tm - h) * 5), 1)[:, None]
    return musica


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf8') as f: datos = json.load(f)
    componer(datos).astype('<f4').tofile(sys.argv[2])
