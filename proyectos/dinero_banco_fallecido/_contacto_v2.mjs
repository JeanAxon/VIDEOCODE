// Genera contact_sheet_v2.png (1 fotograma clave por beat, 27) + frames sueltos full-res + métricas numéricas.
// Uso: node proyectos/dinero_banco_fallecido/_contacto_v2.mjs  (requiere haber construido; usa Vite + Playwright)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PROYECTO = 'dinero_banco_fallecido';
const ANCHO = 720, ALTO = 1280, FPS = 30;
const SALIDA = path.join(RAIZ, 'salida', PROYECTO);
const TEMP = path.join(SALIDA, '_contacto_v2_frames');

function encontrarChromium() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  const carpetas = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
  for (const c of carpetas) { const p = path.join(base, c, 'chrome-win64', 'chrome.exe'); if (fs.existsSync(p)) return p; }
  throw new Error('Chromium no encontrado');
}

const tiempos = JSON.parse(fs.readFileSync(path.join(SALIDA, 'audio_tiempos.json'), 'utf8'));

fs.mkdirSync(TEMP, { recursive: true });

const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, strictPort: false }, logLevel: 'silent' });
await servidor.listen();
const { port } = servidor.httpServer.address();
const url = `http://127.0.0.1:${port}/proyectos/${PROYECTO}/index.html`;

const navegador = await chromium.launch({ executablePath: encontrarChromium(), headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'] });
const pagina = await navegador.newPage({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: 1 });
await pagina.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
await pagina.goto(url, { waitUntil: 'networkidle' });
await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, { timeout: 15000 });

const beats = (tiempos.beats || []).slice().sort((a, b) => a.inicioSeg - b.inicioSeg);
const clave = [];
for (const b of beats) {
  const t = b.inicioSeg + b.duracionSeg * 0.5; // fotograma clave: mitad del beat
  const frame = Math.round(t * FPS);
  await pagina.evaluate((f) => window.irAFrame(f, 30), frame);
  await pagina.waitForTimeout(60);
  const ruta = path.join(TEMP, `${b.id}.png`);
  await pagina.screenshot({ path: ruta });
  clave.push({ id: b.id, ruta, inicioSeg: b.inicioSeg, duracionSeg: b.duracionSeg, frame });
}
await navegador.close();
await servidor.close();

// Métricas + hoja de contactos via python PIL.
const { spawnSync } = await import('node:child_process');
const py = process.env.VIDEOCODE_PYTHON_TTS || path.join(RAIZ, '.venv_qwen3', 'Scripts', 'python.exe');
const pyScript = `
import sys, json, os
from PIL import Image
import numpy as np
items = json.load(open(sys.argv[1], encoding='utf-8'))
salida = sys.argv[2]
metricas = []
cols = 3
filas = (len(items) + cols - 1) // cols
cw, ch = 360, 640
hoja = Image.new('RGB', (cw*cols, ch*filas), (255,255,255))
for i, it in enumerate(items):
    img = Image.open(it['ruta']).convert('RGB').resize((720,1280))
    a = np.asarray(img, dtype=np.float32)/255.0
    luma = 0.299*a[:,:,0]+0.587*a[:,:,1]+0.114*a[:,:,2]
    h, w = luma.shape
    cmax=np.max(a,axis=2); cmin=np.min(a,axis=2); sat=np.where(cmax>1e-6,(cmax-cmin)/np.maximum(cmax,1e-6),0.0)
    brillo=round(float(luma.mean()),4); contraste=round(float(luma.std()),4); satur=round(float(sat.mean()),4)
    bg=float(np.median(luma[0:12,0:12]))
    # ocupación protagonista en banda media (0.30-0.72 altura, evita tercio superior/inferior)
    band=luma[int(h*0.30):int(h*0.72), int(w*0.04):int(w*0.96)]
    occ=round(float((np.abs(band-bg)>0.06).mean()),4)
    bottom=luma[int(h*0.75):,:]; bottom_occ=round(float((np.abs(bottom-bg)>0.06).mean()),4)
    right=luma[int(h*0.25):int(h*0.72),-int(w*0.04):]; right_occ=round(float((np.abs(right-bg)>0.06).mean()),4)
    metricas.append(dict(id=it['id'], brillo=brillo, contraste=contraste, saturacion=satur, ocupacion_media=occ, tercio_inferior=bottom_occ, borde_derecho=right_occ))
    thumb = img.resize((cw, ch))
    hoja.paste(thumb, ((i%cols)*cw, (i//cols)*ch))
hoja.save(salida)
print(json.dumps(metricas))
`;
const listaRuta = path.join(TEMP, '_lista.json');
fs.writeFileSync(listaRuta, JSON.stringify(clave));
const sheetRuta = path.join(SALIDA, 'contact_sheet_v2.png');
const res = spawnSync(py, ['-c', pyScript, listaRuta, sheetRuta], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (res.status !== 0) { console.error(res.stderr); process.exit(1); }
const metricas = JSON.parse(res.stdout.trim().split(/\r?\n/).pop());
fs.writeFileSync(path.join(SALIDA, 'metricas_contacto_v2.json'), JSON.stringify(metricas, null, 2));
console.log(`contact_sheet_v2.png: ${sheetRuta}`);
console.log(`beats: ${clave.length}`);
const fuera = metricas.filter((m) => m.brillo < 0.55 || m.brillo > 0.75 || m.contraste > 0.25);
console.log('fuera_de_rango', JSON.stringify(fuera));
console.log(JSON.stringify(metricas.slice(0, 3), null, 1));
