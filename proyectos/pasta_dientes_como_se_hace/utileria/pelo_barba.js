// Pelo y barba del protagonista: UNA masa continua (casquete + mechones grandes fundidos) convertida en malla una sola vez.
// Unidades de cabeza.js. Mechón de pelo: puntos [giro°, altura°, separación de la piel]. Mechón de barba: puntos [x, y, z].
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V3, lim, suave, mez, malla, tubo } from '@libreria/piezas3d/index.js';
import { CENTRO } from '@libreria/piezas3d/cabeza.js';

const RAD = Math.PI / 180; const APLANA = 1.55; const N = 14;
const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** Perfil del mechón: nace ancho dentro de la masa y acaba en punta. */
const perfil = (u) => (u < 0.3 ? mez(0.75, 1, u / 0.3) : 1 - 0.96 * ((u - 0.3) / 0.7) ** 1.12);

/** Radio de la piel en cualquier dirección, en tabla: el original se busca a pasos y aquí se pide cientos de miles de veces. */
const tablas = new WeakMap();
function tablaRadio(cab) { if (!tablas.has(cab)) tablas.set(cab, hacerTabla(cab)); return tablas.get(cab); }
function hacerTabla(cab) {
  const A = 180; const B = 90; const T = new Float32Array((A + 1) * (B + 1));
  for (let j = 0; j <= B; j += 1) for (let i = 0; i <= A; i += 1) { const th = (j / B) * Math.PI; const ph = (i / A) * Math.PI * 2 - Math.PI; T[j * (A + 1) + i] = cab.radio(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)); }
  return (x, y, z) => { const r = Math.hypot(x, y, z) || 1e-6; const v = (Math.acos(lim((y / r + 1) / 2) * 2 - 1) / Math.PI) * B; const u = ((Math.atan2(x, z) + Math.PI) / (Math.PI * 2)) * A; const i = Math.min(A - 1, Math.floor(u)); const j = Math.min(B - 1, Math.floor(v)); const a = u - i; const b = v - j; const q = j * (A + 1) + i; return mez(mez(T[q], T[q + 1], a), mez(T[q + A + 1], T[q + A + 2], a), b); };
}

function crearMechon(P, r, fuera) {
  const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'); const Q = []; for (let i = 0; i <= N; i += 1) { const p = c.getPoint(i / N); Q.push({ p, r: r * perfil(i / N), n: fuera(p) }); }
  const caja = new THREE.Sphere().setFromPoints(Q.map((q) => q.p)); const R = caja.radius + r;
  const dist = (x, y, z, tope) => {
    const L = Math.hypot(x - caja.center.x, y - caja.center.y, z - caja.center.z) - R; if (L > tope) return L; let m = 9;
    for (let i = 0; i < N; i += 1) { const a = Q[i]; const b = Q[i + 1]; const bx = b.p.x - a.p.x; const by = b.p.y - a.p.y; const bz = b.p.z - a.p.z; const h = lim(((x - a.p.x) * bx + (y - a.p.y) * by + (z - a.p.z) * bz) / (bx * bx + by * by + bz * bz)); const dx = x - a.p.x - bx * h; const dy = y - a.p.y - by * h; const dz = z - a.p.z - bz * h; const e = dx * a.n.x + dy * a.n.y + dz * a.n.z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz + e * e * (APLANA * APLANA - 1)) - mez(a.r, b.r, h); if (d < m) m = d; }
    return m;
  };
  /* línea interior: una sola, sobre el lomo del mechón, de grosor desigual */
  const trazo = (lado = 0) => { const pts = []; for (let i = 4; i <= 12; i += 2) { const q = Q[i]; const t = Q[i + 1].p.clone().sub(Q[i - 1].p).normalize(); const s = t.cross(q.n).normalize(); pts.push(q.p.clone().addScaledVector(q.n, (q.r / APLANA) * Math.sqrt(1 - lado * lado) + 0.0005).addScaledVector(s, lado * q.r)); } return pts; };
  return { dist, trazo };
}

/** Convierte un campo (negativo dentro) en una malla suave. */
function mallar(campo, piel, [x0, y0, z0], [x1, y1, z1], c) {
  const nx = Math.ceil((x1 - x0) / c) + 1; const ny = Math.ceil((y1 - y0) / c) + 1; const nz = Math.ceil((z1 - z0) / c) + 1; const F = new Float32Array(nx * ny * nz); const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += 1) for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) F[id(i, j, k)] = campo(x0 + i * c, y0 + j * c, z0 + k * c);
  const V = new Int32Array(nx * ny * nz).fill(-1); const P = []; const E = [[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 1, 1, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 0, 1, 0], [1, 1, 1, 0], [2, 0, 0, 0], [2, 1, 0, 0], [2, 0, 1, 0], [2, 1, 1, 0]];
  for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    let n = 0; let sx = 0; let sy = 0; let sz = 0;
    for (const [eje, a, b] of E) { const o = eje === 0 ? [0, a, b] : eje === 1 ? [a, 0, b] : [a, b, 0]; const f = F[id(i + o[0], j + o[1], k + o[2])]; const g = F[id(i + o[0] + (eje === 0), j + o[1] + (eje === 1), k + o[2] + (eje === 2))]; if ((f < 0) === (g < 0)) continue; const t = f / (f - g); n += 1; sx += o[0] + (eje === 0 ? t : 0); sy += o[1] + (eje === 1 ? t : 0); sz += o[2] + (eje === 2 ? t : 0); }
    if (n) { V[id(i, j, k)] = P.length / 3; P.push(x0 + (i + sx / n) * c, y0 + (j + sy / n) * c, z0 + (k + sz / n) * c); }
  }
  const total = P.length / 3; const hondo = new Uint8Array(total); for (let i = 0; i < total; i += 1) hondo[i] = piel(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) < -0.014 ? 1 : 0;
  const I = []; const cuadro = (a, b, d, e, si) => { if (a < 0 || b < 0 || d < 0 || e < 0 || (hondo[a] && hondo[b] && hondo[d] && hondo[e])) return; if (si) I.push(a, b, d, a, d, e); else I.push(a, d, b, a, e, d); };
  for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) { const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) cuadro(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], s);
    if (s !== F[id(i, j + 1, k)] < 0) cuadro(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], s);
    if (s !== F[id(i, j, k + 1)] < 0) cuadro(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], s); }
  /* fuera las migas: solo queda lo que está unido a la masa */
  const pa = Int32Array.from({ length: total }, (_, i) => i); const raiz = (i) => { let q = i; while (pa[q] !== q) { pa[q] = pa[pa[q]]; q = pa[q]; } return q; }; for (let i = 0; i < I.length; i += 3) { pa[raiz(I[i])] = raiz(I[i + 1]); pa[raiz(I[i + 1])] = raiz(I[i + 2]); }
  const cuenta = new Map(); for (const i of I) { const r = raiz(i); cuenta.set(r, (cuenta.get(r) || 0) + 1); } const J = []; for (let i = 0; i < I.length; i += 3) if (cuenta.get(raiz(I[i])) > I.length * 0.08) J.push(I[i], I[i + 1], I[i + 2]);
  const nuevo = new Int32Array(total).fill(-1); const Q = []; const K = J.map((i) => { if (nuevo[i] < 0) { nuevo[i] = Q.length / 3; Q.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); } return nuevo[i]; });
  const M = new Float32Array(Q.length); const h = c * 0.6; for (let i = 0; i < Q.length; i += 3) { const [x, y, z] = [Q[i], Q[i + 1], Q[i + 2]]; const v = V3(campo(x + h, y, z) - campo(x - h, y, z), campo(x, y + h, z) - campo(x, y - h, z), campo(x, y, z + h) - campo(x, y, z - h)).normalize(); M.set([v.x, v.y, v.z], i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 3)); g.setIndex(K); return g;
}

const pintar = (g, k) => { g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(k), 3)); return g; };

/* ——— Peinado: remolino descentrado, flequillo que cae hacia un lado, coronilla en puntas y melena hasta la nuca ——— */
const PELO = [
  [[[-24, 66, 0.03], [-2, 56, 0.09], [22, 40, 0.095], [37, 15, 0.030]], 0.086, 0], [[[-34, 62, 0.03], [-48, 50, 0.09], [-59, 34, 0.085], [-62, 8, 0.040]], 0.080, null], [[[-24, 68, 0.03], [-20, 54, 0.085], [-15, 38, 0.080], [-25, 16, 0.024]], 0.066, null], [[[14, 68, 0.03], [44, 55, 0.10], [62, 38, 0.10], [72, 17, 0.06]], 0.080, 0.2],
  [[[-4, 80, 0.02], [8, 80, 0.09], [30, 73, 0.16], [46, 63, 0.20]], 0.074, null], [[[-60, 74, 0.02], [-64, 70, 0.10], [-70, 60, 0.17], [-74, 48, 0.20]], 0.084, null], [[[100, 74, 0.02], [94, 64, 0.10], [92, 52, 0.15], [94, 37, 0.17]], 0.086, null], [[[180, 78, 0.02], [188, 68, 0.11], [200, 56, 0.17], [206, 42, 0.19]], 0.090, 0.2], [[[-120, 70, 0.02], [-118, 56, 0.10], [-112, 42, 0.14], [-106, 25, 0.16]], 0.088, null], [[[150, 66, 0.02], [147, 50, 0.10], [140, 36, 0.14], [134, 18, 0.16]], 0.092, null],
  [[[78, 40, 0.03], [86, 20, 0.075], [92, 0, 0.095], [90, -20, 0.075]], 0.074, null], [[[112, 36, 0.03], [115, 8, 0.08], [116, -18, 0.11], [110, -40, 0.15]], 0.092, 0.25], [[[-80, 38, 0.03], [-88, 20, 0.08], [-95, 2, 0.10], [-101, -15, 0.13]], 0.078, null], [[[-114, 34, 0.03], [-117, 6, 0.08], [-116, -20, 0.11], [-105, -44, 0.13]], 0.094, null],
  [[[142, 26, 0.03], [144, -4, 0.075], [142, -32, 0.12], [132, -53, 0.16]], 0.098, null], [[[172, 26, 0.03], [174, -6, 0.07], [170, -36, 0.10], [178, -57, 0.13]], 0.100, 0.2], [[[-160, 24, 0.03], [-158, -6, 0.07], [-160, -34, 0.10], [-152, -52, 0.14]], 0.094, null], [[[-137, 24, 0.03], [-138, -4, 0.075], [-136, -30, 0.11], [-126, -52, 0.15]], 0.096, null],
];
export function crearPelo(cab, mat) {
  const R = tablaRadio(cab); const piel = (x, y, z) => { const a = x - CENTRO.x; const b = y - CENTRO.y; const c = z - CENTRO.z; return Math.hypot(a, b, c) - R(a, b, c); }; const fuera = (p) => p.clone().sub(CENTRO).normalize();
  const M = PELO.map(([P, r]) => crearMechon(P.map(([az, el, h]) => { const d = V3(Math.cos(el * RAD) * Math.sin(az * RAD), Math.sin(el * RAD), Math.cos(el * RAD) * Math.cos(az * RAD)); return CENTRO.clone().addScaledVector(d, R(d.x, d.y, d.z) + h); }), r, fuera));
  const linea = (x, z) => (z > 0 ? mez(-0.02, 0.235, suave(z / 0.22)) : mez(-0.02, -0.28, suave(-z / 0.2))) + 0.020 * Math.sin(x * 21 + 1);
  const campo = (x, y, z) => { const h = piel(x, y, z); if (h > 0.34 || h < -0.12) return h; const casco = h - mez(-0.05, 0.034 + 0.02 * suave((y - 0.2) / 0.2), suave((y - linea(x, z)) / 0.07)); let m = 9; for (const q of M) m = une(m, q.dist(x, y, z, Math.min(m, 0.2) + 0.03), 0.014); return une(casco, m, 0.035); };
  const masa = pintar(mallar(campo, piel, [-0.62, -0.42, -0.66], [0.62, 0.70, 0.52], 0.0125), 1); const L = PELO.flatMap(([, , l], i) => (l === null ? [] : [pintar(tubo(M[i].trazo(l), [0.0006, 0.0024, 0.0028, 0.0018, 0.0005], mat, 16, 6).geometry, 0.5)]));
  const m = malla(mergeGeometries([masa, ...L]), mat); m.frustumCulled = false; return m;
}

/* ——— Barbas ——— */
const BARBAS = {
  larga: { piel: 0.034, cuerpo: [0, -0.390, 0.135, 0.225, 0.158, 0.178], celda: 0.0105, mechones: [
    [[[-0.02, -0.36, 0.30], [0.01, -0.46, 0.325], [0.04, -0.57, 0.315], [0.005, -0.685, 0.265]], 0.080, 0.1], [[[0.11, -0.33, 0.26], [0.145, -0.43, 0.285], [0.145, -0.53, 0.28], [0.10, -0.615, 0.26]], 0.074, 0], [[[-0.12, -0.33, 0.26], [-0.155, -0.43, 0.285], [-0.165, -0.51, 0.275], [-0.215, -0.565, 0.25]], 0.082, 0], [[[0.20, -0.25, 0.18], [0.24, -0.35, 0.195], [0.25, -0.445, 0.18], [0.215, -0.535, 0.15]], 0.074, null], [[[-0.205, -0.24, 0.18], [-0.245, -0.34, 0.19], [-0.262, -0.42, 0.17], [-0.300, -0.475, 0.13]], 0.070, 0], [[[0.262, -0.12, 0.085], [0.292, -0.23, 0.085], [0.305, -0.33, 0.07], [0.325, -0.405, 0.03]], 0.058, 0], [[[-0.262, -0.12, 0.085], [-0.295, -0.24, 0.08], [-0.292, -0.35, 0.06], [-0.255, -0.445, 0.03]], 0.062, null]] },
  recortada: { piel: 0.026, cuerpo: [0, -0.340, 0.130, 0.218, 0.120, 0.172], celda: 0.0100, mechones: [
    [[[0.02, -0.33, 0.28], [0.03, -0.39, 0.305], [0.02, -0.44, 0.30], [-0.015, -0.49, 0.28]], 0.074, 0], [[[0.12, -0.31, 0.24], [0.14, -0.37, 0.26], [0.135, -0.42, 0.25], [0.10, -0.462, 0.23]], 0.062, null], [[[-0.10, -0.32, 0.25], [-0.125, -0.38, 0.27], [-0.13, -0.425, 0.26], [-0.155, -0.465, 0.235]], 0.064, 0], [[[0.20, -0.24, 0.17], [0.228, -0.31, 0.175], [0.23, -0.37, 0.16], [0.205, -0.42, 0.13]], 0.054, 0], [[[-0.20, -0.24, 0.17], [-0.226, -0.31, 0.175], [-0.232, -0.36, 0.16], [-0.25, -0.40, 0.125]], 0.052, null]] },
  corta: { piel: 0.013, cuerpo: null, celda: 0.0095, mechones: [] },
};
/** Borde de la mejilla: nace en la comisura y sube en curva hasta la patilla, un poco irregular. */
function borde(x, y, z) { const a = Math.atan2(Math.abs(x), z + 0.02) / RAD; const P = [[0, -0.318], [6, -0.330], [16, -0.328], [23, -0.290], [32, -0.252], [45, -0.205], [58, -0.135], [67, -0.045], [73, 0.060], [79, 0.170], [120, 0.170]]; let i = 0; while (i < P.length - 2 && a > P[i + 1][0]) i += 1; const k = lim((a - P[i][0]) / (P[i + 1][0] - P[i][0])); return mez(P[i][1], P[i + 1][1], k) + suave((a - 24) / 12) * (0.011 * Math.sin(a * 0.42 + (x > 0 ? 0.6 : 2.4)) + 0.006 * Math.sin(a * 0.97 + x * 9)); }
export function crearBarba(cab, mat, cual) {
  const B = BARBAS[cual]; const R = tablaRadio(cab); const piel = (x, y, z) => { const a = x - CENTRO.x; const b = y - CENTRO.y; const c = z - CENTRO.z; return Math.hypot(a, b, c) - R(a, b, c); }; const fuera = (p) => V3(p.x, 0.25 * (p.y + 0.2), p.z + 0.02).normalize();
  const M = B.mechones.map(([P, r]) => crearMechon(P.map((p) => V3(...p)), r, fuera)); const c = B.cuerpo;
  const campo = (x, y, z) => { const h = piel(x, y, z); if (h > 0.30 || h < -0.12) return h; const a = Math.atan2(Math.abs(x), z + 0.02) / RAD; const k = suave((borde(x, y, z) - y) / 0.050) * suave((112 - a) / 14 + (y < -0.30 ? 1 : 0)); let d = h - mez(-0.03, B.piel * mez(1, 0.42, suave((y + 0.17) / 0.16)), k); if (c) { const q = Math.hypot((x - c[0]) / c[3], (y - c[1]) / c[4], (z - c[2]) / c[5]); d = une(d, (q - 1) * 0.15, 0.05); } if (!M.length) return d; let m = 9; for (const q of M) m = une(m, q.dist(x, y, z, Math.min(m, 0.2) + 0.03), 0.014); return une(d, m, 0.032); };
  const masa = pintar(mallar(campo, piel, [-0.40, -0.70, -0.20], [0.40, 0.22, 0.46], B.celda), 1); const L = B.mechones.flatMap(([, , l], i) => (l === null ? [] : [pintar(tubo(M[i].trazo(l), [0.0006, 0.0022, 0.0026, 0.0017, 0.0005], mat, 16, 6).geometry, 0.5)]));
  return blanda(malla(mergeGeometries([masa, ...L]), mat));
}
/** Bigote: dos guías que salen de debajo de la nariz, rodean la comisura y entran en la barba. */
export function crearBigote(cab, mat, cual) {
  const q = { larga: [0.030, 0.012, 1], recortada: [0.025, 0.008, 0.86], corta: [0.019, 0.002, 0.72] }[cual]; const fuera = (p) => V3(p.x * 0.8, 0, p.z + 0.02).normalize(); const M = [];
  for (const s of [-1, 1]) { const P = [[0.002, -0.208], [0.050, -0.206], [0.108, -0.216], [0.166, -0.252], [0.188, -0.252 - 0.085 * q[2] + 0.008 * s]].map(([x, y]) => V3(s * x, y, cab.zCara(s * x, y) + q[1])); M.push(crearMechon(P, q[0], fuera)); }
  const campo = (x, y, z) => une(M[0].dist(x, y, z, 0.1), M[1].dist(x, y, z, 0.1), 0.012); const m = malla(pintar(mallar(campo, () => 1, [-0.26, -0.40, 0.10], [0.26, -0.12, 0.50], 0.0075), 1), mat); m.frustumCulled = false;
  /* con la boca abierta, cada columna del bigote sube con el labio y queda siempre por delante de él */
  const Y = (x) => { const a = Math.abs(x); const T = [[0, -0.208], [0.05, -0.206], [0.108, -0.216], [0.166, -0.252], [0.188, -0.30]]; let i = 0; while (i < 3 && a > T[i + 1][0]) i += 1; return mez(T[i][1], T[i + 1][1], lim((a - T[i][0]) / (T[i + 1][0] - T[i][0]))); };
  const NX = 52; const X = Array.from({ length: NX + 1 }, (_, i) => -0.26 + (0.52 * i) / NX); const Z0 = X.map((x) => cab.zCara(x, Y(x)) + q[1]); const p = m.geometry.attributes.position; const Q = Float32Array.from(p.array); let antes = '';
  m.montar = (E) => {
    const k = [E.abreBoca, E.arriba, E.ancho, E.boca, E.ladeo].map((v) => v.toFixed(3)).join(); if (k === antes) return; antes = k; const ab = E.abreBoca < 0.006 ? 0 : E.abreBoca; const w = E.ancho; const arco = (s) => Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.3));
    const DY = X.map((x) => 0.5 * ab * E.arriba * arco(x / (w * 1.35))); const D = X.map((x, i) => { if (!ab) return 0; const s = x / w; let z = Math.abs(x) > 0.09 ? cab.zCara(x, Y(x) + DY[i]) + q[1] * 0.6 : -1; if (Math.abs(s) < 1) { const y = -0.250 + E.boca * 0.040 * (Math.abs(s) ** 1.7 - 0.22) + E.ladeo * 0.024 * s * Math.abs(s) ** 0.4 + ab * E.arriba * arco(s); for (const g of [0, 0.4, 0.75, 1]) z = Math.max(z, cab.zCara(x, y + 0.026 * g) + 0.016 * (0.1 + 0.9 * (1 - s * s) ** 0.55) + 0.006); } return Math.max(0, z - Z0[i]); }); const DZ = D.map((d, i) => Math.max(d, ((D[i - 1] ?? d) + d + (D[i + 1] ?? d)) / 3));
    for (let i = 0; i < p.count; i += 1) { const u = lim((Q[i * 3] + 0.26) / 0.52, 0, 0.9999) * NX; const j = Math.floor(u); p.array[i * 3 + 1] = Q[i * 3 + 1] + mez(DY[j], DY[j + 1], u - j); p.array[i * 3 + 2] = Q[i * 3 + 2] + mez(DZ[j], DZ[j + 1], u - j); } p.needsUpdate = true;
  }; return m;
}
/** La barba baja con la mandíbula igual que la piel (mismos pesos que cabeza.js), sin despegarse de la mejilla. */
function blanda(m) {
  const p = m.geometry.attributes.position; const Q = Float32Array.from(p.array); const W = new Float32Array(p.count); for (let i = 0; i < p.count; i += 1) W[i] = suave((-0.238 - Q[i * 3 + 1]) / 0.06) * suave((Q[i * 3 + 2] + 0.10) / 0.22); let antes = '';
  m.frustumCulled = false; m.abrir = (baja, atras) => { const k = `${baja.toFixed(4)},${atras.toFixed(4)}`; if (k === antes) return; antes = k; for (let i = 0; i < W.length; i += 1) { p.array[i * 3 + 1] = Q[i * 3 + 1] - baja * W[i]; p.array[i * 3 + 2] = Q[i * 3 + 2] - atras * W[i]; } p.needsUpdate = true; }; return m;
}
