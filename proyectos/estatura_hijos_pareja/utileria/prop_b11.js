// Fichas de dominó: sueltas, en montones y en torres. Las que «suman» llevan el remache del centro dorado. Las usan las escenas 11 y 12.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { caja, madera, mate, lienzo } from './malla.js';
/** Largo (x), grueso (y) y ancho (z), en metros de escena. La cara con puntos mira a +Y. */
export const FICHA = { l: 0.110, h: 0.036, a: 0.055 };
export const azar = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 7853.3; return v - Math.floor(v); };
const PUNTOS = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, -1], [0, 1]] };
let geo = null; let lado = null; let canto = null; const caras = {};
const MARFIL = '#f6ecd6';
const cara = (a, b, oro) => (caras[`${a}${b}${oro}`] ||= mate('#ffffff', { roughness: 0.32, clearcoat: 0.5, map: lienzo(256, 128, (g) => { g.fillStyle = MARFIL; g.fillRect(0, 0, 256, 128); g.fillStyle = '#231a18'; [[a, 64], [b, 192]].forEach(([n, cx]) => PUNTOS[n].forEach(([x, y]) => { g.beginPath(); g.arc(cx + x * 30, 64 + y * 34, 11, 0, 7); g.fill(); })); g.fillRect(126, 14, 4, 100); if (oro) { const f = g.createRadialGradient(122, 58, 2, 128, 64, 25); f.addColorStop(0, '#ffe89a'); f.addColorStop(0.6, '#eda91c'); f.addColorStop(1, '#a86a08'); g.fillStyle = f; g.beginPath(); g.arc(128, 64, 25, 0, 7); g.fill(); } }) }));
/** Una ficha. `oro`: punto dorado arriba y en los dos cantos largos, para que se vea también apilada. */
export function crearFicha(a, b, oro = false) {
  geo ||= new RoundedBoxGeometry(FICHA.l, FICHA.h, FICHA.a, 3, 0.007); lado ||= mate('#efe2c6', { roughness: 0.4, clearcoat: 0.4 }); canto ||= mate('#ffffff', { roughness: 0.32, clearcoat: 0.5, map: lienzo(256, 84, (g) => { g.fillStyle = '#efe2c6'; g.fillRect(0, 0, 256, 84); const f = g.createRadialGradient(121, 36, 2, 128, 42, 25); f.addColorStop(0, '#ffe89a'); f.addColorStop(0.6, '#eda91c'); f.addColorStop(1, '#a86a08'); g.fillStyle = f; g.beginPath(); g.arc(128, 42, 25, 0, 7); g.fill(); }) });
  const c = oro ? canto : lado; const m = new THREE.Mesh(geo, [lado, lado, cara(a, b, oro), lado, c, c]); m.castShadow = m.receiveShadow = true; m.oro = oro; m.poner = (x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ'); m.visible = true; return m; }; return m;
}
/** Bolsa de `n` fichas; una de cada `cada` es dorada. */
export function crearBolsa(n, { cada = 3 } = {}) { const g = new THREE.Group(); const f = []; for (let i = 0; i < n; i += 1) { const a = Math.floor(azar(i) * 7); const b = Math.floor(azar(i + 500) * 7); const q = crearFicha(Math.min(a, b), Math.max(a, b), i % cada === 0); f.push(q); g.add(q); } g.f = f; g.guardar = () => { for (const q of f) q.visible = false; return g; }; return g; }
/** Reparte `n` fichas sobre la mesa sin encimarlas; las que no caben van montadas en una segunda capa. dentro(x, z) → bool */
export function esparcir(n, { x0, x1, z0, z1, dentro = () => true, sep = 0.106, semilla = 1 }) {
  const capas = [[], []]; for (let i = 0; i < 9000 && capas[0].length + capas[1].length < n; i += 1) { const x = x0 + (x1 - x0) * azar(i * 2 + semilla * 977); const z = z0 + (z1 - z0) * azar(i * 2 + 1 + semilla * 977); if (!dentro(x, z)) continue; const c = i < 5000 ? 0 : 1; if (capas[c].some((p) => Math.hypot(p[0] - x, p[2] - z) < sep * (c ? 1.5 : 1))) continue; capas[c].push([x, FICHA.h / 2 + c * FICHA.h, z, 0, azar(i + 40) * Math.PI * 2, 0]); }
  return [...capas[0], ...capas[1]];
}
/** Torre cruzada: dos fichas por piso, un piso a lo largo y otro a lo ancho. Aguanta aunque falte una. */
export function crearTorre(pisos, { oro = true } = {}) {
  const g = new THREE.Group(); const f = []; for (let i = 0; i < pisos; i += 1) { const cruz = i % 2; const par = []; for (const s of [-1, 1]) { const q = crearFicha(Math.floor(azar(i * 3 + s + 9) * 7), Math.floor(azar(i * 5 + s + 70) * 7), oro); const d = s * FICHA.a / 2; const v = (azar(i * 7 + s) - 0.5) * 0.05; q.base = cruz ? d : 0; q.lado = s; q.poner(cruz ? d : 0, (i + 0.5) * FICHA.h, cruz ? 0 : d, 0, (cruz ? Math.PI / 2 : 0) + v); par.push(q); g.add(q); } f.push(par); }
  /** n pisos a la vista; `hueco`: piso (desde 0, par) al que le falta la ficha de delante. Devuelve la altura. */
  g.pisos = (n, hueco = -1) => { f.forEach((par, i) => { par[0].visible = i < n; par[1].visible = i < n && i !== hueco; for (const q of par) q.position.x = q.base; }); return n * FICHA.h; }; g.f = f;
  /** Crece de n0 a n1 pisos: quien va encima salta y cada piso entra por los dos lados bajo sus pies, uno cada `dt` desde `a`. Devuelve la altura de los pies. */
  g.crece = (t, n0, n1, a, dt = 0.06, hueco = -1) => {
    f.forEach((par, i) => { const p = i < n0 ? 1 : i >= n1 ? 0 : Math.min(1, Math.max(0, (t - a - (i - n0) * dt) / 0.10)); par.forEach((q, j) => { q.visible = p > 0 && !(j && i === hueco); q.position.x = q.base + q.lado * 0.17 * (1 - p) ** 2; }); });
    const fin = a + (n1 - n0 - 1) * dt + 0.10; const bota = t < fin || t > fin + 0.26 ? 0 : 0.016 * Math.sin((Math.PI * (t - fin)) / 0.26); return FICHA.h * (n0 + Math.min(n1 - n0, Math.max(0, (t - a + dt) / dt))) + bota;
  }; return g;
}
/** Caja de madera del dominó, abierta por arriba (+Y). */
export function crearCajaDomino({ l = 0.36, h = 0.12, a = 0.22 } = {}) { const g = new THREE.Group(); const m = madera('#8b5430'); const e = 0.014; g.add(caja(l, e, a, m, 0, -h / 2, 0, 0.004)); for (const s of [-1, 1]) g.add(caja(l, h, e, m, 0, 0, s * (a / 2 - e / 2), 0.004), caja(e, h, a - e * 2, m, s * (l / 2 - e / 2), 0, 0, 0.004)); Object.assign(g, { l, h, a }); return g; }
