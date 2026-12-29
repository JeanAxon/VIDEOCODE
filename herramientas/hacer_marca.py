#!/usr/bin/env python3
"""Rehace las imágenes de la marca del dueño (reglas/marca/): su cara y su nombre, siempre por separado.
Uso: python3 herramientas/hacer_marca.py <foto> <centro_x> <centro_y> <radio>   (recorte redondo dentro de la foto)
Sellos de una sola tinta (blanco = donde va la tinta o el tallado): `nombre`, `cara_oscura` y `cara_clara`. De agua: `agua_nombre` y `agua_cara`."""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / 'reglas' / 'marca'
NOMBRE = 'Soren Rousseau'
LETRA = str(RAIZ / 'libreria' / 'fuentes' / 'montserrat-800.woff2')
LADO = 512

def texto(letra, margen):
    f = ImageFont.truetype(LETRA, letra)
    x0, y0, x1, y1 = f.getbbox(NOMBRE)
    img = Image.new('L', (x1 - x0 + 2 * margen, y1 - y0 + 2 * margen), 0)
    ImageDraw.Draw(img).text((margen - x0, margen - y0), NOMBRE, font=f, fill=255)
    return img

origen = Image.open(sys.argv[1]).convert('RGB')
cx, cy, r = map(int, sys.argv[2:5])
foto = origen.crop((cx - r, cy - r, cx + r, cy + r)).resize((LADO, LADO), Image.LANCZOS)
redondo = Image.new('L', (LADO, LADO), 0)
ImageDraw.Draw(redondo).ellipse((2, 2, LADO - 3, LADO - 3), fill=255)
rojo, _, azul = foto.split()
nitido = lambda im, a, z: im.filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: max(0, min(255, int((v - a) * 255 / (z - a)))))
blanco = ImageChops.multiply(nitido(rojo, 105, 165), redondo)   # la cara iluminada
claro = ImageChops.multiply(nitido(azul, 95, 150), redondo)     # cara y pelo: todo lo que no es negro
# silueta: lo claro, cerrando los trazos finos y rellenando lo de dentro (gafas, ojos)
cerrada = claro.point(lambda v: 255 if v > 127 else 0).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13))
fuera = cerrada.copy()
ImageDraw.floodfill(fuera, (0, 0), 128)
silueta = fuera.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.GaussianBlur(1.5))
medio = ImageChops.subtract(claro, blanco)                       # lo azul: media tinta
clara = ImageChops.lighter(blanco, medio.point(lambda v: int(v * .5)))
oscura = ImageChops.multiply(ImageChops.subtract(ImageChops.invert(blanco), medio.point(lambda v: int(v * .42))), silueta)
caja = silueta.point(lambda v: 255 if v > 60 else 0).getbbox()
lado = max(caja[2] - caja[0], caja[3] - caja[1]) + 16
mx, my = (caja[0] + caja[2]) // 2, (caja[1] + caja[3]) // 2
cuadro = (mx - lado // 2, my - lado // 2, mx - lado // 2 + lado, my - lado // 2 + lado)
DESTINO.mkdir(parents=True, exist_ok=True)
oscura.crop(cuadro).resize((LADO, LADO), Image.LANCZOS).save(DESTINO / 'cara_oscura.png')
clara.crop(cuadro).resize((LADO, LADO), Image.LANCZOS).save(DESTINO / 'cara_clara.png')
n = texto(140, 14)
n.resize((1024, round(1024 * n.height / n.width)), Image.LANCZOS).save(DESTINO / 'nombre.png')
# de agua: blanca con una sombra suave, para que se lea sobre cualquier fondo
for nombre, tinta in (('nombre', texto(30, 8)), ('cara', clara.crop(cuadro).resize((84, 84), Image.LANCZOS))):
    agua = Image.new('RGBA', tinta.size, (255, 255, 255, 0)); agua.putalpha(tinta)
    sombra = Image.new('RGBA', tinta.size, (0, 0, 0, 0)); sombra.putalpha(tinta.filter(ImageFilter.GaussianBlur(3)))
    Image.alpha_composite(sombra, agua).save(DESTINO / f'agua_{nombre}.png')
