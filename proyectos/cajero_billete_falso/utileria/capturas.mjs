// Captura tomas del video a tamaño completo (720 × 1280, con subtítulos), sin tocar styleframes/ ni ver_beats.png.
// Uso, desde la raíz del repositorio:
//   node proyectos/cajero_billete_falso/utileria/capturas.mjs --tomas=1-16                 4 instantes por toma, en dos láminas de dos
//   node proyectos/cajero_billete_falso/utileria/capturas.mjs --tomas=5 --tira=1           todos los fotogramas en una tira pequeña (1 = cada uno, 2 = uno sí y uno no…)
//   node proyectos/cajero_billete_falso/utileria/capturas.mjs --tomas=1-52 --fijos=<dir>   el fotograma `foto` de cada toma, para comparar con styleframes/
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), id = 'cajero_billete_falso', FPS = 30;
const op = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const pide = new Set((op.tomas || '1-52').split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }));
const destino = path.resolve(raiz, op.fijos || `salida/${id}/tandas/capturas`);
fs.mkdirSync(destino, { recursive: true });
const tiempos = JSON.parse(fs.readFileSync(path.join(raiz, `salida/${id}/audio_tiempos.json`), 'utf8'));
const chrome = process.env.CHROMIUM_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'].find((r) => fs.existsSync(r)) || chromium.executablePath();
const vite = await createServer({ configFile: path.join(raiz, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null }, logLevel: 'silent' });
await vite.listen();
const nav = await chromium.launch({ executablePath: chrome, headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'] });
try {
  const pag = await nav.newPage({ viewport: { width: 720, height: 1280 } });
  pag.on('pageerror', (e) => console.error('ERROR DE PÁGINA', String(e)));
  await pag.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
  const dir = `http://127.0.0.1:${vite.httpServer.address().port}`;
  if (op.tira) {
    // Tira: solo el dibujo de la toma, en pequeño y sin el motor 3D ni los subtítulos. Mucho más rápida.
    await pag.setViewportSize({ width: 240, height: 300 });
    await pag.route('**/_tira.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#000"></body>' }));
    await pag.goto(`${dir}/_tira.html`);
  } else {
    await pag.goto(`${dir}/proyectos/${id}/index.html`, { waitUntil: 'networkidle', timeout: 120000 });
    await pag.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: 120000 });
  }
  const tomas = await pag.evaluate(async ([proy, beats]) => {
    const [{ PLANOS }, { ANCLAS }, { programarPlanos }, { DEFS_ESCENA }, { precargarFuentes }] = await Promise.all([import(`/proyectos/${proy}/utileria/planos.js`), import(`/proyectos/${proy}/utileria/anclasPalabras.js`), import('/libreria/personajes2d/escenas.js'), import('/libreria/personajes2d/trazos.js'), import('/libreria/laboratorio2d/index.js')]);
    await precargarFuentes('/libreria/fuentes');
    const limpia = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
    const seg = (b, [w, mas]) => { const [q, vez = '1'] = w.split('#'); return ANCLAS[b].palabras.filter((x) => limpia(x.txt) === limpia(q))[vez - 1].t0 + mas; };
    window.__pintaToma = (b, n, t) => {
      const i = beats.findIndex((x) => x.id === b), planos = programarPlanos(b, PLANOS[b], ANCLAS[b], (beats[i + 1]?.inicioSeg ?? beats[i].finSeg) - beats[i].inicioSeg), p = planos.find((x) => x.n === n), dur = p.fin - p.ini;
      document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 60 720 900" width="240" height="300" style="display:block">${DEFS_ESCENA}${p.svg(t, { dur, p: t / dur, tBeat: p.ini + t, s: (w) => seg(b, [w, 0]) - p.ini })}</svg>`;
    };
    return beats.flatMap((b, i) => programarPlanos(b.id, PLANOS[b.id], ANCLAS[b.id], (beats[i + 1]?.inicioSeg ?? b.finSeg) - b.inicioSeg).map((p) => ({ n: p.n, beat: b.id, titulo: p.titulo, ini: b.inicioSeg + p.ini, fin: b.inicioSeg + p.fin,
      fotos: [p.foto, p.foto2].filter(Boolean).map((f) => b.inicioSeg + (typeof f === 'number' ? p.ini + f : seg(b.id, f))) })));
  }, [id, tiempos.beats]);
  const foto = async (cuadro, ruta) => { await pag.evaluate(([f, r]) => window.irAFrame(f, r), [cuadro, FPS]); await pag.waitForTimeout(40); await pag.screenshot({ path: ruta }); return ruta; };
  const une = (rutas, sale, filtro) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...rutas.flatMap((x) => ['-i', x]), '-filter_complex', filtro, '-frames:v', '1', sale]); if (r.status) throw new Error(String(r.stderr)); rutas.forEach((x) => fs.rmSync(x)); };
  for (const p of tomas.filter((x) => pide.has(x.n))) {
    const dos = String(p.n).padStart(2, '0'), a = Math.floor(p.ini * FPS + 1e-3) + 1, z = Math.ceil(p.fin * FPS - 1e-3) - 1, base = path.join(destino, `toma_${dos}`);
    if (op.fijos) { for (const [i, s] of p.fotos.entries()) await foto(Math.round(s * FPS), `${base}${p.fotos.length > 1 ? 'ab'[i] : ''}.png`); continue; }
    if (op.tira) {
      const rutas = []; for (let f = a; f <= z; f += Number(op.tira)) { const r = `${base}_t${String(rutas.length).padStart(3, '0')}.png`; await pag.evaluate(([b, n, t]) => window.__pintaToma(b, n, t), [p.beat, p.n, Math.max(0, f / FPS - p.ini)]); await pag.screenshot({ path: r }); rutas.push(r); }
      const col = 8; while (rutas.length % col) { const r = `${base}_t${String(rutas.length).padStart(3, '0')}.png`; fs.copyFileSync(rutas.at(-1), r); rutas.push(r); }
      const w = 240, h = 300;
      une(rutas, `${base}_tira.png`, `${rutas.map((_, i) => `[${i}]null[v${i}]`).join(';')};${rutas.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${rutas.length}:layout=${rutas.map((_, i) => `${(i % col) * w}_${Math.floor(i / col) * h}`).join('|')}`);
    } else {
      const cuadros = [a, Math.round(a + (z - a) / 3), Math.round(a + (z - a) * 2 / 3), z], rutas = [];
      for (const [i, f] of cuadros.entries()) rutas.push(await foto(f, `${base}_i${i}.png`));
      une(rutas.slice(0, 2), `${base}_a.png`, 'hstack'); une(rutas.slice(2), `${base}_b.png`, 'hstack');
    }
    console.log(`toma ${p.n} · ${p.beat} · ${p.titulo} · fotogramas ${a}-${z} (${(p.fin - p.ini).toFixed(2)} s)`);
  }
} finally { await nav.close(); await vite.close(); }
