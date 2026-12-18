"""Prueba real del rig de rostro con Playwright (HTML estático)."""
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent
HTML = RAIZ / "rostro.html"
CAPTURAS = RAIZ / "_capturas"
CAPTURAS.mkdir(exist_ok=True)

errores = []


def fijar_rango(page, selector, valor):
    page.eval_on_selector(
        selector,
        "(el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }",
        valor,
    )


def fijar_checkbox(page, selector, valor):
    page.eval_on_selector(
        selector,
        "(el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); }",
        valor,
    )


with sync_playwright() as p:
    navegador = p.chromium.launch(headless=True)
    pagina = navegador.new_page(viewport={"width": 720, "height": 1280})
    pagina.on("console", lambda m: errores.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pagina.on("pageerror", lambda e: errores.append(f"pageerror: {e}"))

    pagina.goto(HTML.as_uri())
    pagina.wait_for_timeout(500)
    pagina.screenshot(path=str(CAPTURAS / "00_inicial.png"))

    # Ojos: estrabismo + pupilas grandes
    fijar_rango(pagina, "#estrabismo", 11)
    fijar_rango(pagina, "#pupila", 24)
    pagina.wait_for_timeout(200)
    pagina.screenshot(path=str(CAPTURAS / "01_ojos.png"))

    # Cejas feliz
    fijar_checkbox(pagina, "#feliz", True)
    pagina.wait_for_timeout(200)
    pagina.screenshot(path=str(CAPTURAS / "02_feliz.png"))

    # Cejas enfadada + boca triste
    fijar_checkbox(pagina, "#feliz", False)
    fijar_checkbox(pagina, "#enfadada", True)
    fijar_rango(pagina, "#boca", -80)
    pagina.wait_for_timeout(200)
    pagina.screenshot(path=str(CAPTURAS / "03_enfadada.png"))

    # Boca abierta
    fijar_checkbox(pagina, "#enfadada", False)
    fijar_rango(pagina, "#boca", 90)
    fijar_rango(pagina, "#apertura", 60)
    pagina.wait_for_timeout(200)
    pagina.screenshot(path=str(CAPTURAS / "04_boca_abierta.png"))

    # Color de piel
    fijar_rango(pagina, "#piel", "#8a5a3c")
    pagina.wait_for_timeout(200)
    pagina.screenshot(path=str(CAPTURAS / "05_piel.png"))

    # Reinicio y prueba de movimiento
    pagina.reload()
    pagina.wait_for_timeout(400)
    pagina.click("#prueba")
    for nombre, espera in [
        ("06_prueba_0.4s", 400),
        ("07_prueba_2.4s", 2000),
        ("08_prueba_3.7s", 1300),
        ("09_prueba_5.2s", 1500),
        ("10_prueba_final", 2000),
    ]:
        pagina.wait_for_timeout(espera)
        pagina.screenshot(path=str(CAPTURAS / f"{nombre}.png"))

    navegador.close()

print("capturas:", sorted(f.name for f in CAPTURAS.glob("*.png")))
print("errores:", errores if errores else "ninguno")
