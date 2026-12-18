"""Captura los picos reales de la marcha y el salto sondeando el estado."""
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent
HTML = (RAIZ / "personaje.html").as_uri()
CAPTURAS = RAIZ / "_capturas_cuerpo"

errores = []

with sync_playwright() as p:
    navegador = p.chromium.launch(headless=True)
    pagina = navegador.new_page(viewport={"width": 720, "height": 1280})
    pagina.on("console", lambda m: errores.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pagina.on("pageerror", lambda e: errores.append(f"pageerror: {e}"))
    pagina.goto(HTML)
    pagina.wait_for_timeout(300)

    def estado():
        return pagina.evaluate("window.__RIG_PERSONAJE__.instantanea()")

    # Marcha: capturar cuando la cadera izquierda está arriba.
    pagina.eval_on_selector("#caminar", "(el) => { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }")
    for _ in range(60):
        e = estado()
        if e["caderaIzq"] > 20 and e["rodillaIzq"] > 32:
            break
        pagina.wait_for_timeout(40)
    print("marcha pico:", {k: round(estado()[k], 1) for k in ("caderaIzq", "rodillaIzq", "pieIzq", "hombroDer", "desplaza")})
    pagina.screenshot(path=str(CAPTURAS / "10_marcha_pico.png"))
    print("toggle tras arrancar:", pagina.eval_on_selector("#caminar", "el => el.checked"))
    pagina.eval_on_selector("#caminar", "(el) => { el.checked = false; el.dispatchEvent(new Event('change', { bubbles: true })); }")

    # Prueba: capturar en el aire.
    pagina.click("#prueba")
    for _ in range(120):
        e = estado()
        if e["salto"] < -70:
            break
        pagina.wait_for_timeout(30)
    print("salto pico:", {k: round(estado()[k], 1) for k in ("salto", "estirar", "caderaIzq", "rodillaIzq")})
    pagina.screenshot(path=str(CAPTURAS / "11_salto_pico.png"))

    navegador.close()

# Hoja de contacto final con las capturas clave.
clave = ["01_inicial", "02_brazos", "03_pierna", "04_cuerpo", "05_marcha", "10_marcha_pico",
         "06_saludo", "07_pasos", "11_salto_pico", "08_salto", "09_final"]
minis = [Image.open(CAPTURAS / f"{n}.png").resize((300, 533)) for n in clave]
columnas = 4
filas = (len(minis) + columnas - 1) // columnas
hoja = Image.new("RGB", (columnas * 300, filas * 533), (18, 28, 22))
for i, mini in enumerate(minis):
    hoja.paste(mini, ((i % columnas) * 300, (i // columnas) * 533))
hoja.save(CAPTURAS / "hoja_contacto_2.png")

print("errores:", errores if errores else "ninguno")
