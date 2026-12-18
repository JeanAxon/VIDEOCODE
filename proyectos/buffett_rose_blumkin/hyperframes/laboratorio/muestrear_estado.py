from pathlib import Path
from playwright.sync_api import sync_playwright

HTML = Path("rostro.html").resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    pg = b.new_page(viewport={"width": 720, "height": 1280})
    pg.goto(HTML)
    pg.wait_for_timeout(300)
    pg.click("#prueba")
    for t in range(0, 7500, 500):
        e = pg.evaluate("window.__RIG_ROSTRO__.estado")
        print(f"t={t/1000:.1f}s", {k: (round(v, 2) if isinstance(v, float) else v) for k, v in e.items()})
        pg.wait_for_timeout(500)
    b.close()
