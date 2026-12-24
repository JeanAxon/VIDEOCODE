// Fotogramas fijos para aprobar (imágenes sueltas a 720×1280). No renderiza video.
// Uso, desde la raíz: node proyectos/cuenta_congelada_definitivo/utileria/capturar_styleframes.mjs [--solo=01a,06b | --beats=1..6] [--salida=carpeta] [--hojas]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createServer } from 'vite'; import { chromium } from 'playwright-core';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'); const ID = 'cuenta_congelada_definitivo'; const op = Object.fromEntries(process.argv.slice(2).map((x) => { const [k, v] = x.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const salida = path.resolve(RAIZ, op.salida || `salida/${ID}/styleframes`); fs.mkdirSync(salida, { recursive: true }); const { default: config } = await import(path.join(RAIZ, 'vite.config.mjs')); const [b0, b1] = op.beats ? op.beats.split('..').map(Number) : [1, 99];
const quiere = (f) => (op.solo ? op.solo.split(',').some((q) => f.cuadro.startsWith(q)) : Number(f.beat.slice(5)) >= b0 && Number(f.beat.slice(5)) <= (b1 || b0));
const s = await createServer({ ...config, configFile: false, plugins: [], logLevel: 'error', server: { host: '127.0.0.1', port: 0 } }); await s.listen(); const n = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
try {
  const p = await n.newPage({ viewport: { width: 720, height: 1280 } }); const fallos = []; p.on('pageerror', (e) => fallos.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error') fallos.push(m.text().slice(0, 900)); });
  await p.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, JSON.parse(fs.readFileSync(path.join(RAIZ, 'salida', ID, 'audio_tiempos.json'), 'utf8')));
  await p.goto(`http://127.0.0.1:${s.httpServer.address().port}/proyectos/${ID}/${op.pagina || 'index.html'}`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: 90000 }).catch((e) => { console.log(fallos.join('\n')); throw e; });
  const info = await p.evaluate(() => ({ s: window.__STYLEFRAMES__, b: window.__TIMELINE_INFO__.beats })); const avisos = []; if (op.tiempos) info.s = op.tiempos.split(',').map((x) => { const [n, t] = x.split(':'); return { beat: `beat_${n.padStart(2, '0')}`, cuadro: `${n.padStart(2, '0')}_${Number(t).toFixed(2)}`, nombre: '', t: Number(t), palabra: '' }; });
else if (op.cada) { info.s = info.b.flatMap((b) => { const l = []; for (let t = Number(op.desde || 0); t < (op.hasta ? Number(op.hasta) : b.tFin - b.tInicio); t += Number(op.cada)) l.push({ beat: b.id, cuadro: `${b.id.slice(5)}_${t.toFixed(2)}`, nombre: '', t, palabra: '' }); return l; }); }
  for (const f of op.reves ? [...info.s].reverse() : info.s) {
    f.archivo = path.join(salida, `${f.cuadro}_${f.nombre.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '_').toLowerCase()}.png`); if (op.solohojas || !quiere(f)) continue; const b = info.b.find((x) => x.id === f.beat); const cuadro = Math.round((b.tInicio + f.t) * 30);
    const r = await p.evaluate((c) => { window.irAFrame(c, 30); window.irAFrame(c, 30); return { alcance: [...new Set(window.__ALCANCE__ || [])], flota: (window.__MARCAS__?.apoyos || []).filter((a) => a.flota).map((a) => `${a.id} y=${a.y} piso=${a.piso}`) }; }, cuadro); if (r.alcance.length || r.flota.length) avisos.push(`${f.cuadro}: ${[...r.alcance, ...r.flota].join(' · ')}`); await p.screenshot({ path: f.archivo });
  }
  console.log('fotogramas:', info.s.filter(quiere).length, avisos.length ? `\n${avisos.join('\n')}` : ''); if (fallos.length) { console.log('FALLOS:\n' + [...new Set(fallos)].join('\n').slice(0, 5000)); process.exitCode = 1; }
  if (op.hojas) {
    const G = JSON.parse(fs.readFileSync(path.join(RAIZ, 'proyectos', ID, 'guion.json'), 'utf8')).beats; const h = await n.newPage({ viewport: { width: 1960, height: 900 } });
    for (const [a, z] of [[1, 6], [7, 12], [13, 17]]) {
      const filas = G.slice(a - 1, z).map((b, i) => `<section><h2>Beat ${a + i} · ${b.titularSugerido}</h2><p>${b.texto}</p><div class="f">${info.s.filter((f) => f.beat === b.id).map((f) => `<figure><img src="data:image/jpeg;base64,${JPG(f.archivo)}"><figcaption><b>«${f.palabra}»</b> ${f.nombre}</figcaption></figure>`).join('')}</div></section>`).join('');
      await h.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:40px;width:1960px;background:#f4f3ef;color:#17171c;font:28px/1.3 system-ui,sans-serif}section{background:#fff;border-radius:18px;padding:26px;margin-bottom:34px}h2{margin:0;font-size:42px}p{margin:4px 0 18px;color:#555}.f{display:flex;gap:18px}figure{margin:0;width:${Math.floor((1960 - 80 - 52 - 72) / 5)}px}img{width:100%;border-radius:10px;display:block}figcaption{padding-top:10px;font-size:26px;line-height:1.25}</style>${filas}`); await h.waitForTimeout(400);
      await h.screenshot({ path: path.join(salida, `hoja_${String(a).padStart(2, '0')}_a_${z}.png`), fullPage: true });
    }
    console.log('hojas listas en', salida);
  }
} finally { await n.close(); await s.close(); }
function JPG(f) { return fs.readFileSync(f).toString('base64'); }
