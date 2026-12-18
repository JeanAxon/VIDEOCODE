// Captura 5 fotogramas (p = 0.08, 0.25, 0.50, 0.75, 0.92) de los beats pedidos y arma una hoja visual.
// Uso: node proyectos/dinero_banco_fallecido/_ver_acto.mjs 12 13 14 15 16
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SALIDA = path.join(RAIZ, 'salida', 'dinero_banco_fallecido');
const TEMP = path.join(SALIDA, '_acto_frames');
const FPS = 30;
const args = process.argv.slice(2).map(Number).filter((n) => n >= 1 && n <= 27);
const beatNums = args.length ? args : [12, 13, 14, 15, 16];

function encontrarChromium() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  const carpetas = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
  for (const c of carpetas) {
    const p = path.join(base, c, 'chrome-win64', 'chrome.exe');
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chromium no encontrado');
}

const tiempos = JSON.parse(fs.readFileSync(path.join(SALIDA, 'audio_tiempos.json'), 'utf8'));
fs.mkdirSync(TEMP, { recursive: true });

const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, strictPort: false }, logLevel: 'silent' });
await servidor.listen();
const { port } = servidor.httpServer.address();
const url = `http://127.0.0.1:${port}/proyectos/dinero_banco_fallecido/index.html`;

const navegador = await chromium.launch({ executablePath: encontrarChromium(), headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'] });
const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
const errores = [];
pagina.on('pageerror', (e) => errores.push(String(e)));
pagina.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });

await pagina.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
await pagina.goto(url, { waitUntil: 'networkidle' });
await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, { timeout: 15000 });

const ps = [0.08, 0.25, 0.50, 0.75, 0.92];
const items = [];
for (const num of beatNums) {
  const id = `beat_${String(num).padStart(2, '0')}`;
  const b = tiempos.beats.find((x) => x.id === id);
  if (!b) continue;
  for (const p of ps) {
    const t = b.inicioSeg + b.duracionSeg * p;
    const f = Math.round(t * FPS);
    await pagina.evaluate((fr) => window.irAFrame(fr, 30), f);
    await pagina.waitForTimeout(35);
    const ruta = path.join(TEMP, `${id}_${Math.round(p * 100)}.png`);
    await pagina.screenshot({ path: ruta });
    items.push({ id, p, ruta });
  }
}

const nodos = await pagina.evaluate(() => document.querySelectorAll('#papel-2d *').length);
await navegador.close();
await servidor.close();

const py = process.env.VIDEOCODE_PYTHON_TTS || path.join(RAIZ, '.venv_qwen3', 'Scripts', 'python.exe');
const pyCode = `
import sys, json
from PIL import Image
items = json.load(open(sys.argv[1], encoding='utf-8'))
cols = 5
filas = (len(items) + cols - 1) // cols
cw, ch = 216, 384
hoja = Image.new('RGB', (cw * cols, ch * filas), (20, 18, 31))
for i, it in enumerate(items):
    im = Image.open(it['ruta']).convert('RGB').resize((cw, ch))
    hoja.paste(im, ((i % cols) * cw, (i // cols) * ch))
hoja.save(sys.argv[2])
`;
const lista = path.join(TEMP, '_lista.json');
const outPng = path.join(SALIDA, 'acto_preview.png');
fs.writeFileSync(lista, JSON.stringify(items));
const r = spawnSync(py, ['-c', pyCode, lista, outPng], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(JSON.stringify({ ok: true, outPng, nodosDom: nodos, errores }));
