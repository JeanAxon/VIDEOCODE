// Cimbra (cuatro tableros de tabla con barrotes) y armado de acero de la columna, con el tubo blanco del drenaje en medio.
import * as THREE from 'three';
import { V3, lim, suave, malla, caja, cilindro, tubo, mate, madera } from './malla.js';
import { concreto } from './obra.js';
import { crearVarilla } from './varilla.js';
import { A, HC } from './columna.js';
import { curva } from './animar.js';

export const RTUBO = 0.076;
export const maderaV = (color) => { const m = madera(color, 1, 1); m.map = m.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(0.35, 1); for (const t of [m.map, m.bumpMap]) t.rotation = Math.PI / 2; m.roughness = 0.75; return m; };
/** `.poner({ cierra, cae })`: cierra 0 lejos → 1 puesta; cae 0 de pie → 1 en el piso. `.nivel(y)` mezcla dentro (0 = vacía). */
export function crearCimbra() {
  const g = new THREE.Group(); const tablas = ['#d2a56a', '#c4935a', '#dbb47c'].map(maderaV); const bar = madera('#b07f49', 1, 1); const T = 0.045;
  const pan = [0, 1, 2, 3].map((i) => {
    const eje = new THREE.Group(); eje.rotation.y = i * Math.PI / 2; const b = new THREE.Group(); eje.add(b); g.add(eje); const w = A + (i % 2 ? 0 : 2 * T);
    for (let j = 0; j < 3; j += 1) b.add(caja(w / 3 - 0.007, HC - 0.012 * ((j + i) % 3), T, tablas[(j + i) % 3], (j - 1) * w / 3, HC / 2, T / 2, 0.008));
    for (const y of [0.22, 0.95, 1.70, 2.45, 3.20, 3.95]) { const L = w + (i % 2 ? 0.02 : 0.36); b.add(caja(L, 0.11, 0.075, bar, 0, y + (i % 2 ? 0.115 : 0), T + 0.036, 0.012)); for (const s of [-1, 1]) b.add(cilindro(0.013, 0.013, 0.012, mate('#6b6f73', { roughness: 0.4, metalness: 0.7 }), s * w * 0.33, y + (i % 2 ? 0.115 : 0), T + 0.078).rotateX(Math.PI / 2)); }
    return b;
  });
  const mez = malla(new THREE.PlaneGeometry(A, A, 24, 24).rotateX(-Math.PI / 2), concreto('#8b8880', { rep: [0.8, 0.8] })); mez.material.roughness = 0.35; g.add(mez);
  g.nivel = (y) => { mez.visible = y > 0; mez.position.y = y; return g; };
  g.poner = ({ cierra = 1, cae = 0 } = {}) => { pan.forEach((b, i) => { const k = curva(lim(cierra * 1.45 - i * 0.15)); const c = lim(cae * 1.35 - [0, 0.12, 0.35, 0.2][i]); const q = c * c; b.position.set((1 - k) * (i % 2 ? 1.2 : -1.6), (1 - k) * 2.4 + 0.115 * q, A / 2 + (1 - k) * 5.5); b.rotation.set((1 - k) * 1.1 + q * Math.PI / 2, 0, (1 - k) * (i % 2 ? 0.8 : -0.7)); b.visible = k > 0.02; }); return g; };
  g.nivel(0); return g.poner();
}
/** Jaula de fierros con anillos. `.completa(k)`: anillos puestos (0..1). `.tubo` se puede ocultar o mover. */
export function crearArmado({ desde = 0, tubo: conTubo = true } = {}) {
  const g = new THREE.Group(); const top = HC + 0.60; const largo = top - desde; const D = 0.165; for (const a of [-1, 1]) for (const b of [-1, 1]) { const v = crearVarilla({ r: 0.031, largo, nU: Math.round(150 * largo), nV: 18, comida: () => 0 }).oxido(0); v.position.set(a * D, desde + largo / 2, b * D); g.add(v, cilindro(0.030, 0.030, 0.006, mate('#a5aaad'), a * D, top, b * D)); }
  const R = D + 0.043; const c = 0.05; const pts = [[0, R], [R - c, R], [R - 0.012, R - 0.012], [R, R - c], [R, -R + c], [R - 0.012, -R + 0.012], [R - c, -R], [-R + c, -R], [-R + 0.012, -R + 0.012], [-R, -R + c], [-R, R - c], [-R + 0.012, R - 0.012], [-R + c, R], [0.03, R]].map(([x, z]) => V3(x, 0, z)); const mA = mate('#8d9296', { roughness: 0.45, metalness: 0.35 });
  g.anillos = []; for (let y = 0.2; y < HC + 0.3; y += 0.30) if (y > desde) { const q = tubo(pts, [0.013, 0.013], mA, 90, 8); q.position.y = y; g.add(q); g.anillos.push(q); }
  g.completa = (k) => { g.anillos.forEach((q, i) => { const e = suave(lim(k * 1.6 - (i / g.anillos.length) * 0.6)); q.visible = e > 0; q.position.y = 0.2 + (i + (desde ? 14 : 0)) * 0.30 + (1 - e) * 2.4; }); return g; };
  const t = crearTuboBlanco(HC + 0.86 - desde); t.position.y = desde; t.visible = conTubo; g.add(t); g.tubo = t; return g;
}
/** Tubo blanco de drenaje, abierto arriba, con su cople. */
export function crearTuboBlanco(largo, r = RTUBO) {
  const g = new THREE.Group(); const pvc = mate('#f5f6f3', { roughness: 0.30, clearcoat: 0.5 }); const s = new THREE.LatheGeometry([[r * 0.84, largo - 0.5], [r * 0.84, largo], [r, largo], [r, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 48); g.add(malla(s, pvc)); g.add(malla(new THREE.CircleGeometry(r * 0.85, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#16181a' }), 0, largo - 0.10, 0));
  g.add(malla(new THREE.LatheGeometry([[r, -0.13], [r * 1.20, -0.12], [r * 1.22, 0.11], [r * 1.30, 0.12], [r * 1.30, 0.15], [r, 0.16]].map(([x, y]) => new THREE.Vector2(x, y)), 48), pvc, 0, largo - 0.42, 0)); return g;
}
