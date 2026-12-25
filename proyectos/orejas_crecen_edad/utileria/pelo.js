// Pelo de Julián: hebras finas y cortas, canas con algo oscuro, peinadas hacia atrás y despejando la oreja. Más cejas y pestañas.
import * as THREE from 'three';
import { azar, ruido, lim, mez, paso } from './escultor.js';
import { craneoF, cabezaF, pelada, Z0, OJO, R_PARPADO, MEDIO_OJO, bordeArriba, bordeAbajo } from './anatomia_cabeza.js';
import { pabellonF } from './anatomia_oreja.js';

const TONOS = ['#a8a39d', '#c4bfb8', '#8b8580', '#d6d1c9', '#5b534e', '#3d3632', '#99938d', '#736b65'].map((c) => new THREE.Color(c));
/** Cintas finas a partir de hebras { c: puntos, n: normales, r: medio ancho, col, col2 }. */
export function cintas(hebras) {
  const S = hebras[0].c.length; const N = hebras.length * S * 2; const pos = new Float32Array(N * 3); const nor = new Float32Array(N * 3); const col = new Float32Array(N * 3); const ind = new Uint32Array(hebras.length * (S - 1) * 6); let v = 0; let q = 0;
  for (const h of hebras) for (let i = 0; i < S; i += 1) {
    const a = h.c[Math.max(0, i - 1)]; const b = h.c[Math.min(S - 1, i + 1)]; let tx = b[0] - a[0]; let ty = b[1] - a[1]; let tz = b[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const [nx, ny, nz] = h.n[i]; let wx = ty * nz - tz * ny; let wy = tz * nx - tx * nz; let wz = tx * ny - ty * nx; const m = Math.hypot(wx, wy, wz) || 1; wx /= m; wy /= m; wz /= m; const k = i / (S - 1); const r = h.r * (k < 0.55 ? 1 : mez(1, 0.18, (k - 0.55) / 0.45));
    for (const s of [-1, 1]) { pos.set([h.c[i][0] + wx * r * s, h.c[i][1] + wy * r * s, h.c[i][2] + wz * r * s], v * 3); nor.set([nx + wx * s * 0.55, ny + wy * s * 0.55, nz + wz * s * 0.55], v * 3); const f = mez(h.raiz ?? 0.55, 1, lim(k * 2.2)); col.set([h.col.r * f, h.col.g * f, h.col.b * f], v * 3); v += 1; }
    if (i) { const o = v - 4; ind.set([o, o + 1, o + 2, o + 1, o + 3, o + 2], q); q += 6; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(ind, 1)); return g;
}
const grad = (f, p, e = 0.06) => { const d = f(p[0], p[1], p[2]); const n = [f(p[0] + e, p[1], p[2]) - d, f(p[0], p[1] + e, p[2]) - d, f(p[0], p[1], p[2] + e) - d]; const l = Math.hypot(...n) || 1; return [d, n.map((v) => v / l)]; };
const posa = (f, p, h) => { let n; for (let i = 0; i < 2; i += 1) { const [d, m] = grad(f, p); n = m; p = p.map((v, k) => v - (d - h) * m[k]); } return [p, n]; };
/** Hacia dónde va el pelo en cada punto de la cabeza. */
function corriente(p) {
  const z = Math.abs(p[2]); const s = p[2] < 0 ? -1 : 1; const arriba = paso(6.2, 9.8, p[1] - 0.25 * Math.max(0, p[0])); const nuca = paso(3.5, 8, p[0]); const lado = [mez(0.62, 0.25, nuca), mez(-0.75, -1, nuca), 0]; const top = [1, 0.05, 0.16 * s * paso(0.5, 3, z) + 0.1]; const v = [0, 1, 2].map((i) => mez(lado[i], top[i], arriba)); const g = 0.42 * ruido(p[0] * 0.42, p[1] * 0.42, p[2] * 0.42) + 0.3 * ruido(p[0] * 1.5, p[1] * 1.5, p[2] * 1.5 + 7); return [v[0] - v[1] * g * 0.9, v[1] + v[0] * g * 0.6, v[2] + 0.45 * g * arriba];
}
export function cabellera(cuantas = 60000, S = 10) {
  const hebras = []; for (let i = 0, k = 0; k < cuantas && i < cuantas * 6; i += 1) {
    const u = azar(i) * 2 - 1; const f = azar(i + 0.37) * Math.PI * 2; const q = Math.sqrt(1 - u * u); const dir = [q * Math.cos(f), u, q * Math.sin(f)]; let t = 4; let p; for (let m = 0; m < 9; m += 1) { p = [0.6 + dir[0] * t, 3.2 + dir[1] * t, dir[2] * t]; t -= craneoF(...p); }
    const e = pelada(...p) + 0.3 * ruido(p[0] * 1.8, p[1] * 1.8, p[2] * 1.8); if (p[1] < -6.6 || e < 0.05 + 1.1 * azar(i + 0.71) ** 1.5) continue; if (p[0] > -2 && p[0] < 3.4 && p[1] > -5 && p[1] < 4.4 && pabellonF(p[0], p[1], Math.abs(p[2]) - Z0) < 0.3) continue; if (p[0] > -2.2 && p[0] < 1.4 && p[1] < 1 && p[1] > -2) continue; k += 1;
    const arriba = paso(6.0, 9.4, p[1] - 0.25 * Math.max(0, p[0])); const frente = paso(-3.5, -7, p[0]) * arriba; const libre = lim(0.25 + e * 0.6); const largo = mez(mez(1.0, 2.1, paso(-1, 6, p[1])), 5.2, arriba) * (0.75 + 0.45 * azar(i + 0.13)) * mez(libre, 1, arriba); const alto = mez(0.12 + 0.28 * azar(i + 0.5) * libre * paso(-6, 3, p[1]), 0.35 + 0.95 * azar(i + 0.5) + 0.45 * frente, arriba);
    const c = []; const n = []; const paso1 = largo / (S - 1); let x = p.slice(); let v = corriente(p); for (let j = 0; j < S; j += 1) { const s = j / (S - 1); const h = alto * (1 - (1 - s) ** 2.4) * (1 - 0.35 * s * s) + 0.02; const [y, m] = posa(craneoF, x, h); c.push(y); n.push(m); const w = corriente(y); v = v.map((a, b) => mez(a, w[b], 0.35)); const d = v[0] * m[0] + v[1] * m[1] + v[2] * m[2]; const T = v.map((a, b) => a - d * m[b]); const l = Math.hypot(...T) || 1; x = y.map((a, b) => a + (T[b] / l) * paso1); }
    const mata = ruido(p[0] * 1.1 + 3, p[1] * 1.1, p[2] * 1.1); const blanco = 0.55 * paso(-0.5, -4, p[0]) * (1 - arriba) + 0.15 * mata; const r = azar(i + 0.9) - blanco; const col = r < 0.5 ? TONOS[Math.floor(azar(i + 0.21) * 4)] : TONOS[4 + Math.floor(azar(i + 0.21) * 4)]; hebras.push({ c, n, r: mez(0.0105, 0.0165, arriba) * (0.8 + 0.5 * azar(i + 0.6)), col, raiz: 0.55 });
  }
  return cintas(hebras);
}
/** Cejas y pestañas en su posición de reposo; julian.js las mueve con cada gesto. */
export function cejas() {
  const H = []; for (let i = 0; i < 1100; i += 1) { const l = i % 2 ? 1 : -1; const u = azar(i + 2000); const ancho = 0.3 * paso(-0.15, 0.25, u) * mez(1, 0.35, paso(0.6, 1, u)); const z = mez(1.25, 5.35, u); const y = 3.95 + 0.55 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) - 0.75 * paso(0.62, 1, u) + (azar(i + 2100) - 0.5) * 2 * ancho; let p = [-(9.6 - 0.09 * z * z), y, z]; const v = [0.1 + 0.25 * u, mez(0.95, -0.28, paso(0, 0.38, u + 0.12 * azar(i + 2200))) + 0.35 * (azar(i + 2300) - 0.5), 1]; const L = mez(0.5, 0.78, azar(i + 2400)) * mez(1, 0.7, u); const c = []; const n = []; for (let j = 0; j < 6; j += 1) { const [y1, m] = posa(cabezaF, p, 0.02 + 0.1 * Math.sin((j / 5) * 2.2)); c.push([y1[0], y1[1], y1[2] * l]); n.push([m[0], m[1], m[2] * l]); const d = v[0] * m[0] + v[1] * m[1] + v[2] * m[2]; const T = v.map((a, b) => a - d * m[b]); const q = Math.hypot(...T); p = y1.map((a, b) => a + (T[b] / q) * (L / 5)); } H.push({ c, n, r: 0.0135, raiz: 0.8, col: TONOS[[2, 4, 4, 5, 7, 5, 0, 4][Math.floor(azar(i + 2500) * 8)]] }); } return H;
}
export function pestanas() {
  const H = []; const col = new THREE.Color('#3a2c25'); for (let i = 0; i < 260; i += 1) { const l = i % 2 ? 1 : -1; const abajo = i % 6 > 3; const u = mez(-0.8, 0.96, azar(i + 3000)); const el = abajo ? bordeAbajo(u) + 0.03 : bordeArriba(u) + 0.02; const R = R_PARPADO - (abajo ? 0.07 : 0.02); const c0 = Math.sqrt(R * R - (u * MEDIO_OJO) ** 2); const L = (abajo ? 0.19 : 0.27) * (0.6 + 0.6 * azar(i + 3100)); const c = []; for (let j = 0; j < 6; j += 1) { const s = j / 5; const e = el + (abajo ? -0.05 * s - 0.05 * s * s : -0.1 * s + 0.26 * s * s); const r = c0 + L * s; c.push([OJO[0] - r * Math.cos(e), OJO[1] + r * Math.sin(e), (OJO[2] + u * MEDIO_OJO + 0.28 * L * s * u) * l]); } H.push({ c, n: c.map(() => [-0.7, 0.7, 0]), r: abajo ? 0.0055 : 0.008, col, raiz: 1, ancla: c[0], abajo, u }); } return H;
}
/** Pelusa que nace en la propia malla y se mueve con ella. `clase(v, i)` → { L, r, col, caida } o null. Devuelve `() → hebras` para el gesto actual. */
export function pelusa(g, cuantas, semilla, clase) {
  const N = g.index.count; const ix = g.index.array; const b = g.attributes.base.array; const H = []; for (let i = 0; i < cuantas * 14 && H.length < cuantas; i += 1) { const v = ix[Math.floor(azar(i * 1.37 + semilla) * N)]; // solo puntos en uso: los quitados al abrir la boca siguen en la lista
    const c = clase(v, [b[v * 3], b[v * 3 + 1], b[v * 3 + 2]], i + semilla); if (c) H.push({ v, i: i + semilla, ...c }); }
  return () => { const p = g.attributes.position.array; const n = g.attributes.normal.array; return H.map((h) => { const o = h.v * 3; const m = [n[o], n[o + 1], n[o + 2]]; const l = Math.hypot(...m) || 1; for (let k = 0; k < 3; k += 1) m[k] /= l; const w = [0.35 + 0.9 * (azar(h.i + 0.3) - 0.5), -0.8 + 0.5 * (azar(h.i + 0.6) - 0.5), 0.5 * (azar(h.i + 0.8) - 0.5)]; const d = w[0] * m[0] + w[1] * m[1] + w[2] * m[2]; const T = w.map((a, k) => a - d * m[k]); const c = []; for (let j = 0; j < 4; j += 1) { const s = j / 3; const a = h.L * (h.caida * s); const e = h.L * (0.75 * s - 0.35 * h.caida * s * s) - 0.004; c.push([0, 1, 2].map((k) => p[o + k] + T[k] * a + m[k] * e)); } return { c, n: [m, m, m, m], r: h.r, col: h.col, raiz: 1 }; }); };
}
