// Ensayo de la Tarea 16. node montar.mjs <escenas|fallos>: monta main.js con tiempos de voz inventados.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const P = import.meta.dirname, RAIZ = path.resolve(P, '../..'), B = path.join(RAIZ, '.agents/skills/vc-directo/base'), w = path.join(P, 'motor/web');
const cual = process.argv[2] || 'escenas', DUR = cual === 'fallos' ? 30 : 29, id = path.basename(P);
const cp = (a, b) => fs.cpSync(a, b, { recursive: true });
const d = path.join(P, 'utileria/_reuso/piezas_directo'); fs.rmSync(d, { recursive: true, force: true }); for (const k of ['motor', 'utileria']) cp(path.join(RAIZ, 'proyectos/piezas_directo', k), path.join(d, k));
cp(path.join(B, 'web'), w); for (const f of ['dibujar.mjs', 'planos.mjs', 'revisar_pagina.js']) fs.copyFileSync(path.join(B, f), path.join(P, 'motor', f));
if (!fs.existsSync(path.join(w, 'm/man.json'))) cp(path.join(RAIZ, 'proyectos/directo_ensayo/motor/web/m'), path.join(w, 'm'));
const L = (f) => fs.readFileSync(path.join(w, f), 'utf8'), esc = fs.readFileSync(path.join(P, `${cual}.js`), 'utf8');
fs.writeFileSync(path.join(P, 'motor/escenas.js'), esc);
fs.writeFileSync(path.join(w, 'main.js'), [L('base.js'), L('comun.js'), L('camara.js'), L('piezas.js'), L('gestos.js'), esc, "iniciar().catch((e) => { console.error(e); window.frame = window.irAFrame = window.revisar = () => { throw e; }; window.duracion = 1; window.__VIDEOCODE_LISTO__ = true; });\n"].join('\n'));
fs.writeFileSync(path.join(w, 'voz.json'), JSON.stringify({ dur: DUR, lines: [{ id: 'beat_01', t0: -9, t1: -8, words: [['nada', -9, -8.9], ['más.', -8.8, -8.7]] }], env: Array(DUR * 30 + 1).fill(0) }));
const salida = path.join(RAIZ, 'salida', id); fs.mkdirSync(salida, { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(DUR), path.join(salida, 'mezcla.wav')]);
