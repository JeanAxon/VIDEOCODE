// Escultor: volúmenes que se funden entre sí (distancias) y su malla suave. Todo en centímetros y repetible.
import * as THREE from 'three';

export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mez = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
export const paso = (a, b, x) => suave((x - a) / (b - a));

/** Unión y resta con transición blanda de ancho k. */
export const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
/** Unión más blanda, para masas de carne que nacen unas de otras. */
export const funde = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const resta = (a, b, k) => -une(-a, b, k);
export const elipsoide = (x, y, z, c, r) => {
  const a = (x - c[0]) / r[0]; const b = (y - c[1]) / r[1]; const d = (z - c[2]) / r[2];
  const k0 = Math.sqrt(a * a + b * b + d * d); if (k0 < 1e-6) return -Math.min(...r);
  const k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return (k0 * (k0 - 1)) / k1;
};
/** Cápsula de radio variable entre dos puntos [x, y, z, r]. */
export const capsula = (x, y, z, a, b) => {
  const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const px = x - a[0]; const py = y - a[1]; const pz = z - a[2];
  const h = lim((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)); const dx = px - bx * h; const dy = py - by * h; const dz = pz - bz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - mez(a[3], b[3], h);
};
/** Curva suave por puntos de cualquier dimensión, muestreada en n tramos. */
export function curva(puntos, n) {
  const N = puntos.length - 1; const r = []; const D = puntos[0].length;
  for (let i = 0; i <= n; i += 1) {
    const u = (i / n) * N; const k = Math.min(N - 1, Math.floor(u)); const t = u - k; const p = [k - 1, k, k + 1, k + 2].map((q) => puntos[Math.max(0, Math.min(N, q))]); const s = [];
    for (let d = 0; d < D; d += 1) s.push(0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t * t * t));
    r.push(s);
  }
  return r;
}
export const cordon = (x, y, z, pts) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i += 1) d = Math.min(d, capsula(x, y, z, pts[i], pts[i + 1])); return d; };

/** Ruido suave y repetible, de -1 a 1. */
const az3 = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y, z) {
  const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); let a = x - i; let b = y - j; let c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const p = (dz) => mez(mez(az3(i, j, k + dz), az3(i + 1, j, k + dz), a), mez(az3(i, j + 1, k + dz), az3(i + 1, j + 1, k + dz), a), b); return mez(p(0), p(1), c) * 2 - 1;
}
export const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Malla suave de un volumen f(x,y,z). Solo calcula los bloques cercanos a la superficie, así que admite celdas finas.
 * `color(C, p, n, sombra)` pinta cada punto y devuelve su brillo (0 seco, 1 húmedo o uña). Sin navegador: se hornea con Node.
 */
export function malla(f, min, max, h, color, { hueco = 0.9 } = {}) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / h) + 1); const [nx, ny, nz] = n; const v = new Float32Array(nx * ny * nz).fill(NaN); const id = (i, j, k) => i + nx * (j + ny * k);
  const B = 6; const lejos = (B * h * Math.sqrt(3)) / 2 * 1.6 + 0.12; const bloques = [];
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    if (Math.abs(f(min[0] + (i + B / 2) * h, min[1] + (j + B / 2) * h, min[2] + (k + B / 2) * h)) > lejos) continue; bloques.push([i, j, k]);
    for (let c = k; c <= Math.min(k + B, nz - 1); c += 1) for (let b = j; b <= Math.min(j + B, ny - 1); b += 1) for (let a = i; a <= Math.min(i + B, nx - 1); a += 1) { const q = id(a, b, c); if (Number.isNaN(v[q])) v[q] = f(min[0] + a * h, min[1] + b * h, min[2] + c * h); }
  }
  const celda = new Int32Array(nx * ny * nz).fill(-1); const pos = []; const ind = []; const c = new Float64Array(8);
  const ARI = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const recorre = (fn) => { for (const [i0, j0, k0] of bloques) for (let k = k0; k < Math.min(k0 + B, nz - 1); k += 1) for (let j = j0; j < Math.min(j0 + B, ny - 1); j += 1) for (let i = i0; i < Math.min(i0 + B, nx - 1); i += 1) fn(i, j, k); };
  recorre((i, j, k) => {
    let m = 0; for (let q = 0; q < 8; q += 1) { c[q] = v[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (c[q] < 0) m += 1; } if (!m || m === 8) return;
    let x = 0; let y = 0; let z = 0; let s = 0;
    for (const [a, b] of ARI) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); x += mez(a & 1, b & 1, t); y += mez((a >> 1) & 1, (b >> 1) & 1, t); z += mez(a >> 2, b >> 2, t); s += 1; }
    celda[id(i, j, k)] = pos.length / 3; pos.push(min[0] + (i + x / s) * h, min[1] + (j + y / s) * h, min[2] + (k + z / s) * h);
  });
  const cara = (a, b, d, e, inv) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (inv) ind.push(a, d, b, a, e, d); else ind.push(a, b, d, a, d, e); };
  recorre((i, j, k) => {
    if (!i || !j || !k) return; const o = v[id(i, j, k)] < 0;
    if (o !== (v[id(i + 1, j, k)] < 0)) cara(celda[id(i, j - 1, k - 1)], celda[id(i, j, k - 1)], celda[id(i, j, k)], celda[id(i, j - 1, k)], !o);
    if (o !== (v[id(i, j + 1, k)] < 0)) cara(celda[id(i - 1, j, k - 1)], celda[id(i - 1, j, k)], celda[id(i, j, k)], celda[id(i, j, k - 1)], !o);
    if (o !== (v[id(i, j, k + 1)] < 0)) cara(celda[id(i - 1, j - 1, k)], celda[id(i, j - 1, k)], celda[id(i, j, k)], celda[id(i - 1, j, k)], !o);
  });
  const N = pos.length / 3; const nor = new Float32Array(N * 3); const col = new Float32Array(N * 4); const e = Math.max(0.015, h * 0.5); const C = new THREE.Color();
  for (let q = 0; q < N; q += 1) {
    const x = pos[q * 3]; const y = pos[q * 3 + 1]; const z = pos[q * 3 + 2]; let a = f(x + e, y, z) - f(x - e, y, z); let b = f(x, y + e, z) - f(x, y - e, z); let d = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, d) || 1; a /= l; b /= l; d /= l; nor.set([a, b, d], q * 3);
    let oc = 0; for (let s = 1; s <= 5; s += 1) { const g = (hueco * s) / 5; oc += Math.max(0, g - f(x + a * g, y + b * g, z + d * g)) / g / (1 + s * 0.25); }
    const brillo = color(C, [x, y, z], [a, b, d], lim(1 - oc * 0.36)) || 0; col.set([lim(C.r), lim(C.g), lim(C.b), brillo], q * 4);
  }
  return { pos: new Float32Array(pos), nor, col, ind: new Uint32Array(ind) };
}
/** Sombra de los huecos teñida de rojo, como en la piel de verdad. */
export const ocluye = (C, s) => { C.r *= s ** 0.62; C.g *= s ** 1.02; C.b *= s ** 1.08; return C; };
