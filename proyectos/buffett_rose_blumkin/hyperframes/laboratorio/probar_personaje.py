"""Prueba del cuerpo completo: controles, marcha y prueba animada."""
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent
HTML = (RAIZ / "personaje.html").as_uri()
CAPTURAS = RAIZ / "_capturas_cuerpo"
CAPTURAS.mkdir(exist_ok=True)

errores = []


def fijar(page, selector, valor):
    page.eval_on_selector(
        selector,
        "(el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }",
        valor,
    )


def check(page, selector, valor):
    page.eval_on_selector(
        selector,
        "(el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); }",
        valor,
    )


def estado(page):
    e = page.evaluate("window.__RIG_PERSONAJE__.instantanea()")
    claves = ["hombroIzq", "hombroDer", "codoIzq", "caderaIzq", "rodillaIzq",
              "inclinaCuerpo", "estirar", "salto", "boca", "feliz"]
    return {k: (round(e[k], 2) if isinstance(e[k], float) else e[k]) for k in claves}


nombres = []

with sync_playwright() as p:
    navegador = p.chromium.launch(headless=True)
    pagina = navegador.new_page(viewport={"width": 720, "height": 1280})
    pagina.on("console", lambda m: errores.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pagina.on("pageerror", lambda e: errores.append(f"pageerror: {e}"))

    pagina.goto(HTML)
    pagina.wait_for_timeout(400)

    def captura(nombre):
        ruta = CAPTURAS / f"{nombre}.png"
        pagina.screenshot(path=str(ruta))
        nombres.append(ruta)
        print(f"[captura] {nombre}")

    captura("01_inicial")

    fijar(pagina, "#hombroIzq", 70)
    fijar(pagina, "#hombroDer", 70)
    fijar(pagina, "#codoIzq", 40)
    fijar(pagina, "#codoDer", 40)
    pagina.wait_for_timeout(200)
    captura("02_brazos")

    fijar(pagina, "#hombroIzq", 0)
    fijar(pagina, "#hombroDer", 0)
    fijar(pagina, "#codoIzq", 0)
    fijar(pagina, "#codoDer", 0)
    fijar(pagina, "#caderaIzq", 32)
    fijar(pagina, "#rodillaIzq", 40)
    pagina.wait_for_timeout(200)
    captura("03_pierna")

    fijar(pagina, "#caderaIzq", 0)
    fijar(pagina, "#rodillaIzq", 0)
    fijar(pagina, "#inclinaCuerpo", 8)
    fijar(pagina, "#estirar", 118)
    fijar(pagina, "#salto", -60)
    pagina.wait_for_timeout(200)
    captura("04_cuerpo")

    # Marcha en bucle
    check(pagina, "#caminar", True)
    for t in (250, 400, 400):
        pagina.wait_for_timeout(t)
        print("marcha:", estado(pagina))
    captura("05_marcha")

    # Prueba animada completa
    pagina.reload()
    pagina.wait_for_timeout(400)
    pagina.click("#prueba")
    for nombre, espera in [("06_saludo", 1000), ("07_pasos", 1100), ("08_salto", 1500), ("09_final", 2000)]:
        pagina.wait_for_timeout(espera)
        print(f"prueba {nombre}:", estado(pagina))
        captura(nombre)

    navegador.close()

# Hoja de contacto para revisar todo con una sola imagen.
minis = [Image.open(r).resize((320, 569)) for r in nombres]
columnas = 3
filas = (len(minis) + columnas - 1) // columnas
hoja = Image.new("RGB", (columnas * 320, filas * 569), (20, 30, 25))
for i, mini in enumerate(minis):
    hoja.paste(mini, ((i % columnas) * 320, (i // columnas) * 569))
hoja.save(CAPTURAS / "hoja_contacto.png")

print("errores:", errores if errores else "ninguno")
