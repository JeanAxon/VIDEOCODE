// npm run probar:marca — la marca del dueño: en objetos 3D (lo normal) o de agua (solo si él la elige), sin tocar el resto de la imagen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';
import { crearEstampador } from '../motor/marcaEnObjetos.js';
import { conMarca, contarMarca, enObjetos, huellaMarca, modoMarca } from './marca.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const raizCon = (cambios, t, propio) => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "vc marca, d'"));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  fs.cpSync(path.join(RAIZ, 'reglas', 'marca'), path.join(raiz, 'reglas', 'marca'), { recursive: true });
  const f = path.join(raiz, 'reglas', 'marca', 'marca.json');
  fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, 'utf8')), modo: 'objetos', ...cambios }));
  if (propio) { fs.mkdirSync(path.join(raiz, 'proyectos', 'x'), { recursive: true }); fs.writeFileSync(path.join(raiz, 'proyectos', 'x', 'marca.json'), JSON.stringify({ modo: propio })); }
  return raiz;
};
const BASE = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
const FOTOS = 5;
const cuadros = (filtro) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', `color=0x808080:s=1080x1920:r=30:d=${FOTOS / 30}`, '-vf', filtro, '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 64 * 1024 * 1024 });
  assert.equal(r.status, 0, String(r.stderr));
  return r.stdout;
};

test('sin elegirla no hay marca de agua; si se elige, sale arriba en todos los fotogramas, lejos de los subtítulos', (t) => {
  assert.equal(conMarca(BASE, 'x', { raiz: raizCon({}, t) }), BASE);
  const raiz = raizCon({}, t, 'agua'); const [sin, con] = [cuadros(BASE), cuadros(conMarca(BASE, 'x', { raiz }))];
  assert.equal(con.length, 1080 * 1920 * FOTOS); assert.equal(sin.length, con.length);
  const filas = Array.from({ length: FOTOS }, () => new Set());
  for (let i = 0; i < con.length; i += 1) if (Math.abs(con[i] - sin[i]) > 3) { const p = Math.floor(i / 1080); filas[Math.floor(p / 1920)].add(p % 1920); }
  for (const f of filas) { assert.ok(f.size > 20, 'no se ve'); assert.ok(Math.min(...f) >= 40 && Math.max(...f) < 130, 'se sale de su sitio'); }
});

test('cada video puede llevar su modo, y otra marca u otro objeto cambian la huella', (t) => {
  const raiz = raizCon({}, t, 'ninguna');
  assert.equal(modoMarca('x', raiz), 'ninguna'); assert.equal(modoMarca('y', raiz), 'objetos'); assert.equal(enObjetos('x', raiz), false);
  assert.equal(huellaMarca('x', [], raiz), ''); assert.notEqual(huellaMarca('y', [], raiz), huellaMarca('y', [{ t: 1 }], raiz));
  assert.throws(() => modoMarca('y', raizCon({ modo: 'grande' }, t)), /desconocido/);
  assert.match(contarMarca('y', [], raiz), /díselo al dueño/);
});

/* ---------- elección del objeto */
const caja = (escena, [w, h, d], [x, y, z], extra = {}, nombre = '') => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0x8a5a30, ...extra })); o.position.set(x, y, z); o.name = nombre; escena.add(o); return o; };
function plató(armar) {
  const escena = new THREE.Scene(); const camara = new THREE.PerspectiveCamera(30, 9 / 16, 0.05, 50); camara.position.set(0, 1.2, 4); camara.lookAt(0, 1.2, 0);
  caja(escena, [8, 8, 0.1], [0, 1, -1.5], { color: 0xcfc6b0 }, 'pared'); const mover = armar(escena, camara);
  return { escena, e: crearEstampador({ escena: () => escena, camara: () => camara, irA: (t) => mover?.(t), sellos: {} }) };
}

test('prefiere un objeto liso y visible antes que la pared, y sigue al objeto si se mueve', async () => {
  const { e } = plató((s) => { const c = caja(s, [0.7, 0.6, 0.5], [0, 1.5, 0], {}, 'cajon'); return (t) => { c.position.x = t * 0.05; }; });
  const [a] = await e.elegir([0, 1, 2]); assert.equal(a.objeto, 'cajon'); assert.equal(a.seVe.length, 3); assert.equal(a.tinta, 'oscura');
});
test('cara y nombre van en objetos distintos y nunca a la vez en pantalla', async () => {
  const { e } = plató((s) => { const a = caja(s, [0.7, 0.6, 0.5], [0, 1.5, 0], {}, 'a'); const b = caja(s, [0.7, 0.6, 0.5], [0, 1.5, 0], {}, 'b'); return (t) => { a.visible = t < 5; b.visible = !a.visible; }; });
  const l = await e.elegir([0, 1, 2, 6, 7, 8]); assert.equal(l.length, 2); assert.notEqual(l[0].forma, l[1].forma); assert.notEqual(l[0].objeto, l[1].objeto);
  assert.ok(!l[0].seVe.some((t) => l[1].seVe.includes(t)));
});
test('nunca en personas, esferas, vidrios ni junto a los subtítulos', async () => {
  const { e } = plató((s) => {
    caja(s, [0.7, 0.4, 0.3], [0, 1.9, 0], {}, 'torso'); caja(s, [0.7, 0.4, 0.3], [0, 1.4, 0], { transparent: true, opacity: 0.5 }, 'vidrio');
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 32), new THREE.MeshStandardMaterial()); b.name = 'pelota'; b.position.set(0, 1.4, 0.4); s.add(b);
    caja(s, [0.9, 0.36, 0.3], [0, 0.65, 0.3], {}, 'bajo_el_subtitulo');
  });
  assert.deepEqual(await e.elegir([0, 1]), []); // ni en la pared
});
test('una pared de verdad no cuenta aunque el cielo sea enorme', async () => {
  const { e } = plató((s) => { caja(s, [3.4, 2.5, 0.1], [0, 1.2, 0], {}, 'tabique'); caja(s, [52, 0.01, 52], [0, -1, 0], {}, 'terreno'); });
  assert.deepEqual(await e.elegir([0, 1]), []);
});
test('si algo lo tapa siempre, no se elige', async () => {
  const { e } = plató((s) => { caja(s, [0.7, 0.6, 0.3], [0, 1.5, 0], {}, 'cajon'); caja(s, [3, 5, 0.05], [0, 1.4, 1], {}, 'cortina'); });
  assert.equal((await e.elegir([0, 1])).length, 0);
});

test('los programas que fabrican el MP4 la conocen', () => {
  for (const f of ['scripts/render_video.mjs', '.agents/skills/vc-directo/base/dibujar.mjs']) assert.match(fs.readFileSync(path.join(RAIZ, f), 'utf8'), /ponerMarca/, f);
  for (const f of ['scripts/render_pixel3d.mjs', 'scripts/montar_manual.mjs']) assert.match(fs.readFileSync(path.join(RAIZ, f), 'utf8'), /conMarca\(/, f);
});
