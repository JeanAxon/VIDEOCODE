from pathlib import Path
from playwright.sync_api import sync_playwright

HTML = Path("rostro.html").resolve().as_uri()
errores = []
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    pg = b.new_page(viewport={"width": 720, "height": 1280})
    pg.on("console", lambda m: errores.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errores.append(f"pageerror: {e}"))
    pg.goto(HTML)
    pg.wait_for_timeout(300)

    def leer():
        return pg.evaluate("""() => {
          const boca = document.getElementById('boca');
          const clip = document.getElementById('clipBocaPath');
          const dientes = document.getElementById('dientes');
          const lengua = document.getElementById('lengua');
          const caja = dientes.getBBox();
          return {
            boca: boca.getAttribute('d').slice(0, 34),
            coincideClip: boca.getAttribute('d') === clip.getAttribute('d'),
            dientesOpacidad: dientes.getAttribute('opacity'),
            dientesAncho: Math.round(caja.width),
            lenguaOpacidad: lengua.getAttribute('opacity'),
          };
        }""")

    print("cerrada:", leer())
    pg.eval_on_selector("#apertura", "(el) => { el.value = 70; el.dispatchEvent(new Event('input', {bubbles:true})); }")
    pg.wait_for_timeout(150)
    print("abierta:", leer())
    pg.eval_on_selector("#boca", "(el) => { el.value = -80; el.dispatchEvent(new Event('input', {bubbles:true})); }")
    pg.wait_for_timeout(150)
    print("triste abierta:", leer())
    pg.screenshot(path="_capturas/11_final_boca.png")
    b.close()

print("errores:", errores if errores else "ninguno")
