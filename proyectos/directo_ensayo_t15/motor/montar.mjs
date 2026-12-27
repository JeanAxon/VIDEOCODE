import fs from 'node:fs'; import path from 'node:path';
const P = path.resolve(import.meta.dirname, '..'), RAIZ = path.resolve(P, '../..'), B = path.join(RAIZ, '.agents/skills/vc-directo/base'), w = path.join(P, 'motor/web'), DUR = Number(process.env.DUR || 60);
const cp = (a, b) => fs.cpSync(a, b, { recursive: true });
for (const v of ['piezas_directo', 'casa_por_dentro']) { const d = path.join(P, 'utileria/_reuso', v); fs.rmSync(d, { recursive: true, force: true }); for (const k of ['motor', 'utileria']) { const o = path.join(RAIZ, 'proyectos', v, k); if (v === 'piezas_directo' || k === 'utileria') cp(o, path.join(d, k)); } }
fs.copyFileSync(path.join(RAIZ, 'proyectos/directo_ropa/utileria/lavaderos.js'), path.join(P, 'utileria/lavaderos_antes.js'));
cp(path.join(B, 'web'), w); for (const f of ['dibujar.mjs', 'planos.mjs', 'revisar_pagina.js']) fs.copyFileSync(path.join(B, f), path.join(P, 'motor', f));
if (!fs.existsSync(path.join(w, 'm/man.json'))) cp(path.join(RAIZ, 'proyectos/directo_ensayo/motor/web/m'), path.join(w, 'm'));
const L = (f) => fs.readFileSync(path.join(w, f), 'utf8'), esc = fs.readFileSync(path.join(P, 'motor/escenas.js'), 'utf8');
const prep = fs.readFileSync(path.join(B, 'preparar.mjs'), 'utf8'), fin = "iniciar().catch((e) => { console.error(e); window.frame = window.irAFrame = window.revisar = () => { throw e; }; window.duracion = 1; window.__VIDEOCODE_LISTO__ = true; });";
fs.writeFileSync(path.join(w, 'main.js'), [L('base.js'), L('comun.js'), L('camara.js'), L('piezas.js'), L('gestos.js'), esc, fin].join('\n'));
fs.writeFileSync(path.join(w, 'voz.json'), JSON.stringify({ dur: DUR, lines: [{ id: 'beat_01', t0: -9, t1: -8, words: [['nada', -9, -8.9], ['más.', -8.8, -8.7]] }], env: Array(Math.ceil(DUR * 30) + 1).fill(0) }));
