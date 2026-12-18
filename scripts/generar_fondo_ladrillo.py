# -*- coding: utf-8 -*-
"""fondo_ladrillo_v1 — música original para el short `construir_terreno_suegros` (VIDEOCODE).

Composición 100 % original sintetizada con numpy: Re menor (Dm) a 120 BPM exactos
(1 compás = 2.0 s), 48 kHz estéreo PCM_16, armada por actos sobre la línea de tiempo
real del video (PLAN_MAESTRO, sección 6.1):

  - B01       : sub-drop grave + pulso minimalista (la voz manda en el gancho).
  - B02-B04   : entra percusión seca de madera/bloque + bajo en corcheas + shaker.
  - B05-B08   : se añade arpegio tenso de marimba grave en Re menor.
  - B09-B12   : filtro paso-bajo tenso; silencio táctico total de 0.30 s en B12 justo
                antes de «¿conoces a alguien construyendo en terreno prestado?».
  - B13-B16   : groove limpio con palmas rítmicas (sección por país).
  - B17-B20   : modulación luminosa a Fa mayor (F) + capa de brillo (solución).
  - B21-B22   : silencio táctico de 0.35 s al final de B21; piano cálido resolutivo en
                B22 y corte limpio para el loop.

Uso:
  python scripts/generar_fondo_ladrillo.py

La línea de tiempo se toma de salida/construir_terreno_suegros/audio_tiempos.json (voz
real); si no existe aún, de proyectos/construir_terreno_suegros/proyecto.json y, en último
recurso, de las duraciones estimadas del plan. Conviene relanzarlo después de generar la
voz para clavar los silencios. Solo requiere numpy: el WAV se escribe con `wave`.

Salida: libreria/audio/musica/fondo_ladrillo_v1.wav
"""
from __future__ import annotations

import json
import math
import re
import wave
from pathlib import Path

try:
    import numpy as np
except ModuleNotFoundError:
    # El `python` del PATH puede no traer numpy: se relanza con el intérprete del entorno de TTS
    # (misma convención VIDEOCODE_PYTHON_TTS que usan los scripts .mjs del repo).
    import os
    import subprocess
    import sys

    for exe in (
        os.environ.get("VIDEOCODE_PYTHON_TTS"),
        str(Path(__file__).resolve().parent.parent / ".venv_qwen3" / "Scripts" / "python.exe"),
        r"C:\Users\Jean\AppData\Local\Programs\Python\Python311\python.exe",
    ):
        if exe and Path(exe).is_file():
            script = str(Path(sys.argv[0]).resolve())
            sys.exit(subprocess.call([exe, script, *sys.argv[1:]]))
    raise

PROYECTO = "construir_terreno_suegros"
RAIZ = Path(__file__).resolve().parent.parent
RUTA_TIEMPOS = RAIZ / "salida" / PROYECTO / "audio_tiempos.json"
RUTA_PROYECTO = RAIZ / "proyectos" / PROYECTO / "proyecto.json"
RUTA_GUION = RAIZ / "proyectos" / PROYECTO / "guion.json"
RUTA_SALIDA = RAIZ / "libreria" / "audio" / "musica" / "fondo_ladrillo_v1.wav"

SR = 48000
BPM = 120.0
NEG_S = 60.0 / BPM        # 0.5 s
COMPAS_S = 4 * NEG_S      # 2.0 s
CORCHEA_S = NEG_S / 2     # 0.25 s
SEMIS_S = NEG_S / 4       # 0.125 s

# Índices (desde 0) del beat donde arranca cada acto y donde van los silencios tácticos.
INICIO_ACTO = {"B": 1, "C": 4, "D": 8, "E": 12, "F": 16, "G": 20}
BEAT_PREGUNTA = 11        # B12: silencio antes de «¿conoces a alguien...?»
BEAT_SILENCIO_FINAL = 20  # B21: silencio al cierre
SILENCIO_B12_S = 0.30
SILENCIO_B21_S = 0.35

# Respaldo mientras no existan tiempos: duraciones estimadas del plan (22 beats).
DUR_ESTIMADAS = [5.4, 5.8, 6.0, 5.8, 6.4, 6.0, 6.2, 6.2, 6.4, 6.2, 6.2, 6.8,
                 5.6, 6.8, 6.8, 6.2, 6.4, 6.8, 6.4, 6.2, 6.6, 8.0]

# nombre → (raíz del bajo MIDI, voicing del pad, tonos del arpegio)
ACORDES = {
    "Dm": (38, [50, 57, 62, 65], [62, 65, 69, 74]),
    "Bb": (34, [46, 53, 58, 62], [58, 62, 65, 70]),
    "Gm": (43, [43, 50, 55, 58], [55, 58, 62, 67]),
    "A":  (45, [45, 52, 57, 61], [57, 61, 64, 69]),
    "F":  (41, [41, 48, 53, 57], [65, 69, 72, 77]),
    "C":  (36, [48, 55, 60, 64], [60, 64, 67, 72]),
}
PROGRESION = {
    "Dm": ["Dm", "Bb", "Gm", "A"],   # tenso: i - VI - iv - V
    "F":  ["F", "C", "Dm", "Bb"],    # luminoso: I - V - vi - IV
}


# ---------------------------------------------------------------- utilidades

def leer_json(ruta: Path):
    try:
        return json.loads(ruta.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return None


def midi_a_hz(midi: float) -> float:
    return 440.0 * 2.0 ** ((midi - 69) / 12.0)


def hash01(n: float) -> float:
    """Seudoaleatorio determinista en [0, 1) (misma fórmula que hash01 del motor)."""
    s = math.sin(n * 127.1 + 311.7) * 43758.5453
    return s - math.floor(s)


def contar_silabas(palabra: str) -> int:
    return max(1, sum(1 for c in palabra.lower() if c in "aeiouáéíóúü"))


def env_exp(n: int, tau: float, ataque: float = 0.002) -> np.ndarray:
    t = np.arange(n) / SR
    e = np.exp(-t / tau)
    a = max(1, min(n, int(ataque * SR)))
    e[:a] *= np.linspace(0.0, 1.0, a, endpoint=False)
    return e


def ruido_banda(n: int, centro: float, ancho: float, semilla: int) -> np.ndarray:
    """Ruido blanco limitado a una banda gaussiana alrededor de `centro` Hz."""
    g = np.random.default_rng(semilla)
    X = np.fft.rfft(g.standard_normal(n))
    f = np.fft.rfftfreq(n, 1.0 / SR)
    X *= np.exp(-0.5 * ((f - centro) / ancho) ** 2)
    y = np.fft.irfft(X, n)
    pico = float(np.max(np.abs(y)))
    return y / pico if pico > 1e-9 else y


def barrido(f_ini: float, f_fin: float, dur: float, curva: float) -> np.ndarray:
    """Seno con frecuencia que cae de f_ini a f_fin (bombo, sub-drop, pulso)."""
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    f = f_fin + (f_ini - f_fin) * np.exp(-curva * t / dur)
    return np.sin(2.0 * np.pi * np.cumsum(f) / SR)


# ---------------------------------------------------------- instrumentos

def crear_percusion() -> dict:
    p = {}
    n = int(1.2 * SR)
    p["sub_drop"] = barrido(85.0, 31.0, 1.2, 4.5) * env_exp(n, 0.42, 0.004)
    n = int(0.45 * SR)
    p["pulso"] = barrido(62.0, 40.0, 0.45, 5.0) * env_exp(n, 0.13, 0.003)
    n = int(0.34 * SR)
    click = np.zeros(n)
    c = ruido_banda(int(0.02 * SR), 2500.0, 1100.0, 101) * env_exp(int(0.02 * SR), 0.004, 0.0005)
    click[: c.size] += 0.35 * c
    p["bombo"] = barrido(125.0, 48.0, 0.34, 6.0) * env_exp(n, 0.085, 0.002) + click
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    p["bloque"] = (np.sin(2 * np.pi * 820.0 * t) * env_exp(n, 0.02, 0.001)
                   + 0.5 * np.sin(2 * np.pi * 1645.0 * t) * env_exp(n, 0.009, 0.001)
                   + 0.6 * ruido_banda(n, 2400.0, 1200.0, 102) * env_exp(n, 0.004, 0.0005))
    n = int(0.10 * SR)
    p["shaker"] = ruido_banda(n, 7800.0, 3400.0, 103) * env_exp(n, 0.022, 0.012)
    n = int(0.09 * SR)
    p["tic"] = ruido_banda(n, 2700.0, 1100.0, 104) * env_exp(n, 0.016, 0.003)
    n = int(0.26 * SR)
    palma = np.zeros(n)
    for i, (desf, semilla) in enumerate(((0.0, 105), (0.011, 106), (0.022, 107))):
        b = ruido_banda(int(0.05 * SR), 1500.0, 1300.0, semilla) * env_exp(int(0.05 * SR), 0.012, 0.001)
        i0 = int(desf * SR)
        palma[i0:i0 + b.size] += b
    palma += 0.7 * ruido_banda(n, 1900.0, 1500.0, 108) * env_exp(n, 0.07, 0.02)
    p["palma"] = palma
    for clave in p:
        pico = float(np.max(np.abs(p[clave])))
        if pico > 1e-9:
            p[clave] = p[clave] / pico
    return p


def tono(freq: float, dur: float, parciales, taus, ataque: float = 0.004, release: float = 0.03) -> np.ndarray:
    """Suma de parciales con decaimiento propio, ataque corto y salida suave."""
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    y = np.zeros(n)
    for (h, a), tau in zip(parciales, taus):
        y += a * np.sin(2.0 * np.pi * freq * h * t) * np.exp(-t / tau)
    y *= env_exp(n, 1e9, ataque)
    r = max(1, min(n, int(release * SR)))
    y[-r:] *= np.linspace(1.0, 0.0, r)
    return y


def bajo(freq: float, dur: float, brillo: float) -> np.ndarray:
    y = tono(freq, dur, [(1, 1.0), (2, 0.35 * brillo), (3, 0.15 * brillo)], [0.5, 0.18, 0.1], 0.005, 0.04)
    return np.tanh(1.4 * y)


def marimba(freq: float, dur: float, brillo: float) -> np.ndarray:
    y = tono(freq, min(dur, 0.7), [(1, 1.0), (4, 0.55 * brillo), (10, 0.12 * brillo)], [0.30, 0.06, 0.025], 0.0015, 0.02)
    n = int(0.012 * SR)
    y[:n] += 0.25 * ruido_banda(n, 3200.0, 1600.0, int(freq) % 9973) * env_exp(n, 0.003, 0.0005)
    return y


def piano(freq: float, dur: float, vel: float = 1.0) -> np.ndarray:
    escala = min(1.0, dur / 1.6)
    taus = [1.6 * escala, 1.0 * escala, 0.7 * escala, 0.45 * escala, 0.3 * escala, 0.2 * escala]
    y = tono(freq, dur, [(1, 1.0), (2.003, 0.55), (3.01, 0.30), (4.02, 0.16), (5.05, 0.08), (6.08, 0.04)], taus, 0.003, 0.08)
    n = int(0.01 * SR)
    y[:n] += 0.12 * vel * ruido_banda(n, 2800.0, 1800.0, 120) * env_exp(n, 0.002, 0.0003)
    return y * vel


def campana(freq: float, dur: float) -> np.ndarray:
    return tono(freq, min(dur, 0.9), [(1, 1.0), (2.76, 0.5), (5.40, 0.25), (8.93, 0.12)], [0.55, 0.32, 0.18, 0.10], 0.002, 0.05)


def pad(notas, dur: float, brillo: float) -> np.ndarray:
    """Pad estéreo (2, n) con detune simétrico por canal y armónicos limitados por `brillo`."""
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for m in notas:
        f = midi_a_hz(m)
        for h in range(1, 7):
            a = (1.0 / h ** 1.25) * brillo ** (h - 1)
            out[0] += a * np.sin(2.0 * np.pi * f * h * 2.0 ** (0.06 / 12.0) * t)
            out[1] += a * np.sin(2.0 * np.pi * f * h * 2.0 ** (-0.06 / 12.0) * t)
    out *= 1.0 / len(notas)
    lfo = 1.0 - 0.08 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.35 * t))
    ataque = max(1, min(n, int(0.10 * SR)))
    release = max(1, min(n, int(0.35 * SR)))
    env = np.ones(n)
    env[:ataque] = 0.5 - 0.5 * np.cos(np.linspace(0.0, np.pi, ataque))
    env[-release:] *= np.linspace(1.0, 0.0, release)
    return out * env * lfo


# ----------------------------------------------------------- línea de tiempo

def cargar_linea_tiempo():
    """Devuelve (beats, total_s, fuente). Cada beat lleva id, inicio, fin, voz_ini, voz_fin, texto."""
    guion = leer_json(RUTA_GUION) or {}
    textos = [b.get("texto", "") for b in guion.get("beats", [])]

    def armar(durs, fuente, pausa_pre, pausa_post):
        beats, cursor = [], 0.0
        for i, dur in enumerate(durs):
            inicio, fin = cursor, cursor + dur
            beats.append({
                "id": f"beat_{i + 1:02d}", "inicio": inicio, "fin": fin,
                "voz_ini": inicio + pausa_pre, "voz_fin": max(inicio + pausa_pre + 0.2, fin - pausa_post),
                "texto": textos[i] if i < len(textos) else "",
            })
            cursor = fin
        return beats, cursor, fuente

    datos = leer_json(RUTA_TIEMPOS)
    if datos and datos.get("beats"):
        beats, cursor = [], 0.0
        for b in datos["beats"]:
            dur = float(b.get("duracionSeg") or 0.0)
            pre = float(b.get("pausaPreSeg") or 0.0)
            voz = float(b.get("duracionVozSeg") or 0.0)
            beats.append({
                "id": b.get("id", ""), "inicio": cursor, "fin": cursor + dur,
                "voz_ini": cursor + pre, "voz_fin": cursor + pre + voz,
                "texto": b.get("texto") or "",
            })
            cursor += dur
        return beats, cursor, "audio_tiempos.json (voz real)"
    manifiesto = leer_json(RUTA_PROYECTO)
    if manifiesto and manifiesto.get("beats"):
        durs = [float(b.get("duracionSeg") or 0.0) for b in manifiesto["beats"]]
        return armar(durs, "proyecto.json (estimaciones)", 0.05, 0.30)
    return armar(DUR_ESTIMADAS, "duraciones estimadas del plan", 0.05, 0.30)


def instante_pregunta(beat) -> float:
    """Instante aproximado de «¿conoces...» repartiendo la voz por sílabas."""
    palabras = [p for p in re.split(r"\s+", beat["texto"]) if p]
    idx = next((i for i, p in enumerate(palabras) if "conoces" in p.lower()), max(0, len(palabras) - 6))
    silabas = [contar_silabas(p) for p in palabras]
    frac = sum(silabas[:idx]) / max(1, sum(silabas))
    return beat["voz_ini"] + frac * (beat["voz_fin"] - beat["voz_ini"])


# ------------------------------------------------------------------ mezcla

def sumar(buf: np.ndarray, t_ini: float, onda, gl: float, gr: float) -> None:
    i0 = int(round(t_ini * SR))
    if i0 >= buf.shape[1] or i0 < 0:
        return
    n = min(onda.shape[-1], buf.shape[1] - i0)
    if n <= 0:
        return
    if onda.ndim == 1:
        buf[0, i0:i0 + n] += onda[:n] * gl
        buf[1, i0:i0 + n] += onda[:n] * gr
    else:
        buf[0, i0:i0 + n] += onda[0, :n] * gl
        buf[1, i0:i0 + n] += onda[1, :n] * gr


def compas_groove(buf, k, t0, acto, ctx) -> None:
    perc = ctx["perc"]
    tonalidad = "F" if acto == "F" else "Dm"
    nombre = PROGRESION[tonalidad][k % 4]
    raiz, voicing, tonos = ACORDES[nombre]
    brillo_pad = {"B": 0.4, "C": 0.45, "E": 0.6, "F": 0.8}.get(acto, 0.2)

    # Bajo en corcheas
    if acto == "D":
        slots_bajo, brillo_bajo, vel_bajo = {0: 0, 1: 0, 3: 0, 5: 0, 6: 12}, 0.2, 0.42
    else:
        slots_bajo, brillo_bajo, vel_bajo = {0: 0, 2: 0, 3: 12, 5: 0, 6: 7}, 0.6, 0.36
    for s, salto in slots_bajo.items():
        sumar(buf, t0 + s * CORCHEA_S, bajo(midi_a_hz(raiz + salto), CORCHEA_S * 0.95, brillo_bajo), vel_bajo, vel_bajo)

    # Bombo
    bombo = {"B": [(0, 0.34), (1.25, 0.24)], "C": [(0, 0.34), (1.25, 0.24)],
             "D": [(0, 0.3)], "E": [(0, 0.38), (1.25, 0.3)], "F": [(0, 0.38), (1.25, 0.3)]}[acto]
    for beat, vel in bombo:
        sumar(buf, t0 + beat * NEG_S, perc["bombo"], vel, vel)

    # Shaker en semicorcheas (o tic oscuro en el paso-bajo)
    if acto == "D":
        for s in (1, 3, 5, 7):
            sumar(buf, t0 + s * CORCHEA_S, perc["tic"], 0.16, 0.19)
    else:
        for s in range(16):
            vel = [0.13, 0.06, 0.095, 0.06][s % 4]
            sumar(buf, t0 + s * SEMIS_S, perc["shaker"], vel * 0.88, vel * 1.12)

    # Bloque de madera: clave 3-2 repartida en dos compases
    if acto in ("B", "C"):
        for s in ([0, 3, 6] if k % 2 == 0 else [2, 4]):
            sumar(buf, t0 + s * CORCHEA_S, perc["bloque"], 0.26, 0.17)

    # Palmas en 2 y 4
    if acto in ("E", "F"):
        for beat, vel in ((0.5, 0.27), (1.5, 0.27), (1.75, 0.09)):
            sumar(buf, t0 + beat * NEG_S * 2, perc["palma"], vel, vel)

    # Marimba grave: tensa en semicorcheas (D: en corcheas, una octava abajo)
    if acto in ("C", "D", "E", "F"):
        patron = [0, 2, 1, 3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 2, 1, 2]
        if acto == "D":
            pasos, salto, vel = [(i, patron[i]) for i in (0, 2, 3, 5, 6, 8, 10, 11, 13, 14)], -12, 0.2
        else:
            pasos, salto, vel = list(enumerate(patron)), 0, {"C": 0.17, "E": 0.17, "F": 0.15}[acto]
        brillo_m = {"C": 0.6, "D": 0.25, "E": 0.9, "F": 0.9}[acto]
        for s, idx in pasos:
            v = vel * (1.0 if s % 4 == 0 else 0.68)
            sumar(buf, t0 + s * SEMIS_S, marimba(midi_a_hz(tonos[idx] + salto), 0.5, brillo_m), v, v * 0.92)

    # Capa de brillo: campanas en corcheas con crescendo a lo largo de la solución
    if acto == "F":
        progreso = 0.35 + 0.65 * ctx["progreso_acto"](k, "F")
        patron = [0, 1, 2, 3, 2, 1, 0, 2]
        for s, idx in enumerate(patron):
            v = 0.09 + 0.13 * progreso
            sumar(buf, t0 + s * CORCHEA_S, campana(midi_a_hz(tonos[idx] + 12), CORCHEA_S * 1.6), v * 0.7, v * 1.3)

    # Pad: en el paso-bajo se va cerrando compás a compás
    if acto == "D":
        brillo_pad = 0.25 - 0.19 * ctx["progreso_acto"](k, "D")
    vel_pad = {"B": 0.2, "C": 0.26, "D": 0.34, "E": 0.24, "F": 0.28}[acto]
    sumar(buf, t0, pad(voicing, COMPAS_S + 0.1, brillo_pad), vel_pad * 1.25, vel_pad * 1.25)


def compas_cierre(buf, k, t0, ctx) -> None:
    perc = ctx["perc"]
    if k < ctx["compas_resolucion"]:
        # B21: pulso contenido + pad suspendido (VI - V) esperando la resolución
        for beat, vel in ((0, 0.4), (2, 0.28)):
            sumar(buf, t0 + beat * NEG_S, perc["pulso"], vel, vel)
        for s in (1, 3, 5, 7):
            sumar(buf, t0 + s * CORCHEA_S, perc["tic"], 0.1, 0.12)
        nombre = ["Bb", "A"][k % 2]
        sumar(buf, t0, pad(ACORDES[nombre][1], COMPAS_S + 0.1, 0.3), 0.3, 0.3)
        return
    # B22: piano cálido resolutivo en Fa mayor (arpegio de llegada, luego vi - IV - I sostenido)
    total_s = ctx["total_s"]
    if (k - ctx["compas_resolucion"]) % 2 == 0:
        for s, m in enumerate((53, 57, 60, 65)):
            sumar(buf, t0 + s * CORCHEA_S, piano(midi_a_hz(m), 1.2, 0.9), 0.34, 0.3)
    else:
        for m in (62, 65, 69):
            sumar(buf, t0, piano(midi_a_hz(m), 0.9, 0.75), 0.24, 0.22)
        for m in (58, 62, 65):
            sumar(buf, t0 + 0.5, piano(midi_a_hz(m), 0.9, 0.75), 0.24, 0.22)
    restante = max(0.3, total_s - (t0 + 1.0))
    for m in (53, 57, 60, 65):
        sumar(buf, t0 + 1.0, piano(midi_a_hz(m), restante, 0.85), 0.3, 0.3)
    sumar(buf, t0, bajo(midi_a_hz(41), COMPAS_S * 0.95, 0.5), 0.3, 0.3)
    sumar(buf, t0, pad(ACORDES["F"][1], COMPAS_S + 0.1, 0.6), 0.2, 0.2)


def aplicar_silencio(buf: np.ndarray, t0: float, t1: float, rampa: float = 0.02) -> None:
    i0 = max(0, int(round(t0 * SR)))
    i1 = min(buf.shape[1], int(round(t1 * SR)))
    nr = max(1, int(rampa * SR))
    env = np.ones(buf.shape[1])
    env[i0:i1] = 0.0
    if i0 - nr >= 0:
        env[i0 - nr:i0] = np.linspace(1.0, 0.0, nr)
    if i1 + nr <= env.size:
        env[i1:i1 + nr] = np.linspace(0.0, 1.0, nr)
    buf *= env


def aplicar_filtro(buf: np.ndarray, corte: float, tipo: str, orden: int = 2) -> None:
    """Butterworth por magnitud, aplicado multiplicando el espectro (suficiente para música de fondo)."""
    X = np.fft.rfft(buf, axis=1)
    f = np.fft.rfftfreq(buf.shape[1], 1.0 / SR)
    f = np.maximum(f, 1e-3)
    r = (corte / f) ** (2 * orden) if tipo == "low" else (f / corte) ** (2 * orden)
    X /= np.sqrt(1.0 + r)
    buf[:] = np.fft.irfft(X, n=buf.shape[1], axis=1)


def escribir_wav(ruta: Path, buf: np.ndarray) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    datos = np.clip(buf.T, -0.9999, 0.9999)
    enteros = (datos * 32767.0).round().astype("<i2")
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(enteros.tobytes())


def main() -> int:
    beats, total_s, fuente = cargar_linea_tiempo()
    n_tot = int(round(total_s * SR))
    buf = np.zeros((2, n_tot), dtype=np.float64)

    # Los cambios de acto caen en el compás más cercano; la percusión entra en el
    # primer compás completo después del gancho para no pisar la voz en B01.
    compas_acto = {a: int(round(beats[i]["inicio"] / COMPAS_S)) for a, i in INICIO_ACTO.items()}
    compas_acto["B"] = max(compas_acto["B"], math.ceil(beats[1]["inicio"] / COMPAS_S))
    compas_resolucion = int(round(beats[21]["inicio"] / COMPAS_S))
    total_compases = int(math.ceil(total_s / COMPAS_S))

    def progreso_acto(k: int, acto: str) -> float:
        """Avance 0→1 del compás k dentro de su acto (para cerrar el paso-bajo y abrir el brillo)."""
        inicio = compas_acto[acto]
        fin = min(compas_resolucion, compas_acto[{"D": "E", "F": "G"}.get(acto, "G")])
        return min(1.0, max(0.0, (k - inicio) / max(1, fin - inicio - 1)))

    ctx = {"perc": crear_percusion(), "progreso_acto": progreso_acto,
           "compas_resolucion": compas_resolucion, "total_s": total_s}

    for k in range(total_compases):
        t0 = k * COMPAS_S
        if k == 0:
            sumar(buf, 0.0, ctx["perc"]["sub_drop"], 0.62, 0.62)
        acto = "A"
        for nombre in ("B", "C", "D", "E", "F", "G"):
            if k >= compas_acto[nombre]:
                acto = nombre
        if acto == "A":
            for beat, vel in ((0, 0.36), (2, 0.25)):
                if k == 0 and beat == 0:
                    continue  # el sub-drop ocupa el arranque
                sumar(buf, t0 + beat * NEG_S, ctx["perc"]["pulso"], vel, vel)
            sumar(buf, t0, pad(ACORDES["Dm"][1], COMPAS_S + 0.1, 0.18), 0.26, 0.26)
        elif acto == "G":
            compas_cierre(buf, k, t0, ctx)
        else:
            compas_groove(buf, k, t0, acto, ctx)

    # Silencios tácticos (siempre con rampas cortas para no producir clic).
    t_preg = instante_pregunta(beats[BEAT_PREGUNTA])
    aplicar_silencio(buf, t_preg - SILENCIO_B12_S - 0.01, t_preg + 0.01)
    t_fin_b21 = beats[BEAT_SILENCIO_FINAL]["voz_fin"]
    aplicar_silencio(buf, t_fin_b21 - 0.01, t_fin_b21 + SILENCIO_B21_S)

    aplicar_filtro(buf, 32.0, "high")
    aplicar_filtro(buf, 16000.0, "low")

    # Corte limpio: entrada y salida breves, sin cola.
    fi, fo = int(0.05 * SR), int(0.15 * SR)
    buf[:, :fi] *= np.linspace(0.0, 1.0, fi)
    buf[:, -fo:] *= np.linspace(1.0, 0.0, fo)

    pico = float(np.max(np.abs(buf)))
    if pico > 1e-9:
        buf *= 0.71 / pico
    escribir_wav(RUTA_SALIDA, buf)

    rms_db = 20.0 * math.log10(max(1e-9, float(np.sqrt(np.mean(buf ** 2)))))
    print(f"[fondo_ladrillo_v1] Generado: {RUTA_SALIDA} ({total_s:.2f} s, {SR} Hz estéreo, {BPM:.0f} BPM, "
          f"RMS={rms_db:.1f} dBFS, pico={20.0 * math.log10(0.71):.1f} dBFS)")
    print(f"[fondo_ladrillo_v1] Línea de tiempo: {fuente}")
    print(f"[fondo_ladrillo_v1] Cambios de acto (compás → s): " + ", ".join(
        f"{a}={compas_acto[a]}→{compas_acto[a] * COMPAS_S:.1f}s" for a in ("B", "C", "D", "E", "F", "G")))
    print(f"[fondo_ladrillo_v1] Silencio B12: {t_preg - SILENCIO_B12_S:.2f}–{t_preg + 0.02:.2f} s | "
          f"Silencio B21: {t_fin_b21:.2f}–{t_fin_b21 + SILENCIO_B21_S:.2f} s | Resolución piano: compás {compas_resolucion}")
    print("[fondo_ladrillo_v1] Entrada para libreria/audio/catalogo.json:")
    print(json.dumps({
        "fondo_ladrillo_v1": {
            "nombre": "Fondo Ladrillo Original v1 (Los Ladrillos sin Nombre · 120 BPM · Dm→F)",
            "archivo": "libreria/audio/musica/fondo_ladrillo_v1.wav",
            "bpm": BPM,
            "loop": False,
            "volumenDb": -12,
            "notas": (f"Pista 100 % original para construir_terreno_suegros ({total_s:.1f} s, 48 kHz estéreo, "
                      "120 BPM, Re menor → Fa mayor): sub-drop y pulso minimalista en el gancho, bloque de madera y "
                      "bajo en corcheas, marimba grave tensa, paso-bajo con silencio táctico de 0.30 s en B12, palmas, "
                      "modulación a Fa mayor con campanas y piano resolutivo. Generada por scripts/generar_fondo_ladrillo.py."),
        }
    }, ensure_ascii=False, indent=8))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
