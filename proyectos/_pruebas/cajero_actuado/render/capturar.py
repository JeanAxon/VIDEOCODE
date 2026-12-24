# Captura fotogramas de la página. Uso: capturar.py pagina.html carpeta desde hasta salto resto [paso]
import os, sys
from playwright.sync_api import sync_playwright
pag, car, a, b, n, r = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
os.makedirs(car, exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox", "--force-color-profile=srgb", "--font-render-hinting=none"])
    h = nav.new_page(viewport={"width": 1080, "height": 1920}); err = []
    h.on("pageerror", lambda e: err.append(str(e)))
    h.goto("file://" + os.path.abspath(pag))
    h.evaluate("Promise.all([400,600,700,800].map(w=>document.fonts.load(w+' 40px \"Bricolage Grotesque\"','Aáñ$1'))).then(()=>document.fonts.ready)")
    assert h.evaluate("document.fonts.check('800 40px \"Bricolage Grotesque\"')"), "sin fuente"
    b = min(b, h.evaluate("TOTAL"))
    for k in range(a, b):
        if k % n != r: continue
        h.evaluate("k=>dibuja(k)", k)
        h.screenshot(path=f"{car}/{k:05d}.jpg", type="jpeg", quality=96)
        if (k // n) % 100 == 0: print("fotograma", k, flush=True)
    nav.close()
    if err: sys.exit("errores de página: " + err[0])
