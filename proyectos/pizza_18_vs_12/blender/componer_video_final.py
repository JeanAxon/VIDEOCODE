# Compositor 2D limpio para frames de Blender EEVEE (pizza_18_vs_12)
# - SIN marca Geo3D
# - SIN cajas verdes pesadas ni serif vieja: tipografía sans-serif moderna con contorno nítido
# - Soporta resolución borrador (360×640) y HD (720×1280) automáticamente vía --borrador

import os
import re
import sys
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont

ES_BORRADOR = ("--borrador" in sys.argv)
RAIZ = "/home/jean/Escritorio/VIDEOCODE"
DIR_BLENDER = os.path.join(RAIZ, "proyectos/pizza_18_vs_12/blender")
DIR_FRAMES_RAW = os.path.join(RAIZ, "salida/pizza_18_vs_12/frames_blender_borrador" if ES_BORRADOR else "salida/pizza_18_vs_12/frames_blender_raw")
DIR_FRAMES_COMP = os.path.join(RAIZ, "salida/pizza_18_vs_12/frames_blender_comp_borrador" if ES_BORRADOR else "salida/pizza_18_vs_12/frames_blender_comp")
AUDIO_PRO = os.path.join(RAIZ, "salida/pizza_18_vs_12/mezcla_pro.wav")
OUT_MP4 = os.path.join(RAIZ, "salida/pizza_18_vs_12/pizza_18_vs_12_borrador.mp4" if ES_BORRADOR else "salida/pizza_18_vs_12/pizza_18_vs_12_blender.mp4")

os.makedirs(DIR_FRAMES_COMP, exist_ok=True)

with open(os.path.join(RAIZ, "salida/pizza_18_vs_12/audio_tiempos.json"), encoding="utf-8") as f:
    tiempos = json.load(f)
with open(os.path.join(DIR_BLENDER, "proyecciones_2d.json"), encoding="utf-8") as f:
    proy = json.load(f)

with open(os.path.join(RAIZ, "proyectos/pizza_18_vs_12/utileria/anclasPalabras.js"), encoding="utf-8") as f:
    txt_js = f.read()
m = re.search(r"export const ANCLAS\s*=\s*(\{[\s\S]*\})\s*;?\s*$", txt_js)
ANCLAS = json.loads(m.group(1))

FPS = int(tiempos["fps"])
TOTAL_FRAMES = int(tiempos["framesTotales"])
BEATS = tiempos["beats"]

# Detectar resolución real del primer frame disponible (360×640 en borrador, 720×1280 en HD)
sample_im = Image.open(os.path.join(DIR_FRAMES_RAW, "f_0001.jpg"))
W, H = sample_im.size
ESC = W / 720.0

def cargar_fuente(tam):
    t = max(12, int(round(tam * ESC)))
    for r in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if os.path.exists(r):
            return ImageFont.truetype(r, t)
    return ImageFont.load_default()

FONT_SUB = cargar_fuente(38)
FONT_DATA = cargar_fuente(34)
FONT_DATA_SM = cargar_fuente(28)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def dibujar_texto_limpio(draw, cx, cy, texto, color=(255, 255, 255), fuente=FONT_DATA, alpha_ok=True):
    """Tipografía limpia sin cajas: sombra suave + contorno oscuro fino."""
    if not alpha_ok:
        return
    bb = draw.textbbox((0, 0), texto, font=fuente)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    cx = clamp(cx, tw * 0.5 + 16 * ESC, W - tw * 0.5 - 16 * ESC)
    x = cx - tw * 0.5
    y = cy - th * 0.5 - bb[1] * 0.5
    g = max(1, int(round(2.5 * ESC)))
    for dx, dy in [(-g, -g), (g, -g), (-g, g), (g, g), (0, g + 1)]:
        draw.text((x + dx, y + dy), texto, font=fuente, fill=(10, 12, 16))
    draw.text((x, y), texto, font=fuente, fill=color)

def dibujar_subtitulo(draw, id_beat, t_local):
    ancla = ANCLAS.get(id_beat)
    if not ancla or not ancla.get("palabras"):
        return
    pals = ancla["palabras"]
    idx = -1
    for i, w in enumerate(pals):
        if w["t0"] <= t_local <= w["t1"] + 0.14:
            idx = i
            break
    if idx == -1:
        for i in range(len(pals) - 1, -1, -1):
            if t_local >= pals[i]["t0"]:
                idx = i
                break
    if idx < 0 or t_local > (ancla.get("vozFin") or ancla["duracion"]) + 0.22:
        return

    bloque_idx = idx // 4
    bloque = pals[bloque_idx * 4 : bloque_idx * 4 + 4]
    idx_loc = idx - bloque_idx * 4
    textos = [w["txt"].upper() for w in bloque]

    anchos = []
    for txt in textos:
        bb = draw.textbbox((0, 0), txt, font=FONT_SUB)
        anchos.append(bb[2] - bb[0])
    esp = int(round(14 * ESC))
    total_w = sum(anchos) + esp * (len(textos) - 1)

    lineas = []
    if total_w <= W * 0.88 or len(textos) <= 2:
        lineas.append((textos, anchos, idx_loc))
    else:
        mit = len(textos) // 2
        lineas.append((textos[:mit], anchos[:mit], idx_loc if idx_loc < mit else -1))
        lineas.append((textos[mit:], anchos[mit:], idx_loc - mit if idx_loc >= mit else -1))

    y_base = int(round(115 * ESC))
    g = max(1, int(round(2.5 * ESC)))
    for li, (l_txt, l_w, l_act) in enumerate(lineas):
        lw_tot = sum(l_w) + esp * (len(l_txt) - 1)
        x = W * 0.5 - lw_tot * 0.5
        y = y_base + li * int(round(48 * ESC))
        for wi, txt in enumerate(l_txt):
            for dx, dy in [(-g, -g), (g, -g), (-g, g), (g, g), (0, g + 1)]:
                draw.text((x + dx, y + dy), txt, font=FONT_SUB, fill=(10, 12, 16))
            col = (255, 224, 64) if wi == l_act else (255, 255, 255)
            draw.text((x, y), txt, font=FONT_SUB, fill=col)
            x += l_w[wi] + esp

def encontrar_beat(fn):
    for b in BEATS:
        ini = b["inicioFrame"] + 1
        fin = ini + b["frames"] - 1
        if ini <= fn <= fin:
            return b, (fn - ini) / FPS, (fn - ini) / max(1, b["frames"] - 1)
    b = BEATS[-1]
    return b, (fn - (b["inicioFrame"] + 1)) / FPS, 1.0

def procesar_frame(fn):
    src = os.path.join(DIR_FRAMES_RAW, f"f_{fn:04d}.jpg")
    dst = os.path.join(DIR_FRAMES_COMP, f"f_{fn:04d}.jpg")
    if not os.path.exists(src):
        return False
    im = Image.open(src).convert("RGB")
    draw = ImageDraw.Draw(im)

    beat, t, p = encontrar_beat(fn)
    bid = beat["id"]

    # Textos explicativos mínimos, limpios y sincronizados a cada demostración (SIN Geo3D ni cajas)
    if bid == "beat_02" and p >= 0.28:
        dibujar_texto_limpio(draw, W * 0.5, H * 0.78, "2 CAJAS · 16 REBANADAS", (255, 228, 84))
    elif bid == "beat_03":
        if 0.14 <= p < 0.42:
            dibujar_texto_limpio(draw, W * 0.5, H * 0.77, "30 cm", (255, 255, 255))
        elif p >= 0.42:
            dibujar_texto_limpio(draw, W * 0.5, H * 0.75, "30 cm → 45 cm  (+50% ANCHO)", (110, 248, 255), FONT_DATA_SM)
            dibujar_texto_limpio(draw, W * 0.5, H * 0.80, "SUPERFICIE ×2.25", (255, 228, 84), FONT_DATA)
    elif bid == "beat_04" and 0.46 <= p <= 0.76:
        dibujar_texto_limpio(draw, W * 0.5, H * 0.76, "2 MEDIANAS ADENTRO", (255, 212, 72), FONT_DATA_SM)
        dibujar_texto_limpio(draw, W * 0.5, H * 0.81, "SOBRA PIZZA ALREDEDOR", (92, 245, 148), FONT_DATA)
    elif bid == "beat_05":
        if 0.08 <= p < 0.53:
            dibujar_texto_limpio(draw, W * 0.5, H * 0.78, "+2 REBANADAS EXTRA", (92, 245, 148), FONT_DATA)
        elif p >= 0.56:
            dibujar_texto_limpio(draw, W * 0.5, H * 0.34, "2 MEDIANAS: 188 cm DE BORDE", (255, 110, 96), FONT_DATA_SM)
            dibujar_texto_limpio(draw, W * 0.5, H * 0.67, "1 FAMILIAR: 141 cm DE BORDE", (92, 245, 148), FONT_DATA_SM)
    elif bid == "beat_06":
        if 0.20 <= p < 0.60:
            dibujar_texto_limpio(draw, W * 0.5, H * 0.78, "45 cm REALES", (255, 228, 84), FONT_DATA)
        elif p >= 0.65:
            dibujar_texto_limpio(draw, W * 0.5, H * 0.76, "SI MIDE 40 cm...", (255, 110, 96), FONT_DATA_SM)
            dibujar_texto_limpio(draw, W * 0.5, H * 0.81, "GANAN LAS 2 MEDIANAS", (255, 110, 96), FONT_DATA)

    dibujar_subtitulo(draw, bid, t)
    im.save(dst, quality=92 if not ES_BORRADOR else 84)
    return True

print(f"Componiendo {TOTAL_FRAMES} frames ({W}x{H}, borrador={ES_BORRADOR})...")
with ThreadPoolExecutor(max_workers=8) as ex:
    res = list(ex.map(procesar_frame, range(1, TOTAL_FRAMES + 1)))
print(f"Frames compuestos: {sum(1 for r in res if r)}/{TOTAL_FRAMES}")

cmd = [
    "ffmpeg", "-y",
    "-framerate", str(FPS),
    "-i", os.path.join(DIR_FRAMES_COMP, "f_%04d.jpg"),
    "-i", AUDIO_PRO,
    "-c:v", "libx264", "-pix_fmt", "yuv420p",
    "-crf", "24" if ES_BORRADOR else "18",
    "-preset", "veryfast" if ES_BORRADOR else "medium",
    "-c:a", "aac", "-b:a", "160k" if ES_BORRADOR else "192k",
    "-shortest",
    OUT_MP4,
]
subprocess.run(cmd, check=True)
print("MP4_LISTO:", OUT_MP4)
