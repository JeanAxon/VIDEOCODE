// Oreja de verdad: hélix enrollada, surco, antihélix con sus dos ramas, concha hundida, trago, antitrago y lóbulo.
// Es una sola cáscara: el borde de delante se funde con la piel de la cabeza y la parte de atrás entra en ella.
// Unidades propias: 1 = media altura de la oreja. f = hacia delante, v = hacia arriba, h = hacia fuera.
import * as THREE from 'three';
import { V3, lim, suave, gauss, malla, empalmarNormal } from './malla.js';

const curva2 = (pts, n, cierra = false) => new THREE.CatmullRomCurve3(pts.map(([f, v]) => V3(f, v, 0)), cierra, 'centripetal').getPoints(n);
const BORDE = curva2([[0.44, 0.10], [0.45, 0.42], [0.36, 0.78], [0.08, 1.0], [-0.30, 0.90], [-0.55, 0.56], [-0.60, 0.12], [-0.50, -0.30], [-0.34, -0.62], [-0.18, -0.88], [0.04, -1.0], [0.24, -0.88], [0.34, -0.60], [0.40, -0.25]], 220, true);
const HELIX = curva2([[0.06, 0.04], [0.24, 0.13], [0.345, 0.34], [0.28, 0.70], [0.06, 0.895], [-0.25, 0.80], [-0.455, 0.50], [-0.495, 0.12], [-0.41, -0.26], [-0.28, -0.54]], 90);
const ANTI = curva2([[0.02, -0.47], [-0.13, -0.43], [-0.25, -0.20], [-0.265, 0.10], [-0.20, 0.34]], 50);
const RAMAS = [curva2([[-0.20, 0.34], [-0.17, 0.50], [-0.08, 0.66]], 16), curva2([[-0.20, 0.34], [-0.04, 0.40], [0.16, 0.38]], 16)];
const dist = (c, f, v) => { let m = 9; let u = 0; for (let i = 0; i < c.length - 1; i += 1) { const a = c[i]; const b = c[i + 1]; const bx = b.x - a.x; const by = b.y - a.y; const h = lim(((f - a.x) * bx + (v - a.y) * by) / (bx * bx + by * by + 1e-12)); const d = Math.hypot(f - a.x - bx * h, v - a.y - by * h); if (d < m) { m = d; u = (i + h) / (c.length - 1); } } return [m, u]; };
const CEN = [-0.04, -0.02];

/** Relieve de la cara de fuera y cuánta luz le llega (0 a 1). */
function relieve(f, v) {
  const [dh, uh] = dist(HELIX, f, v); const [da, ua] = dist(ANTI, f, v); const dr = Math.min(dist(RAMAS[0], f, v)[0], dist(RAMAS[1], f, v)[0]);
  const helix = 0.21 * (0.10 + 0.90 * suave(uh / 0.42)) * (1 - 0.75 * suave((uh - 0.72) / 0.28)) * gauss(dh, 0.088);
  const anti = Math.max(0.17 * suave(ua / 0.2 + 0.35) * gauss(da, 0.095), 0.12 * gauss(dr, 0.075));
  const e = Math.hypot((f - 0.07) / 0.29, (v + 0.12) / 0.37); const concha = suave((1.02 - e) / 0.62);
  const trago = 0.24 * gauss(Math.hypot((f - 0.27) / 0.095, (v + 0.16) / 0.16), 1); const muesca = 0.10 * gauss(Math.hypot((f - 0.17) / 0.08, (v + 0.46) / 0.08), 1);
  const lobulo = 0.09 * gauss(Math.hypot((f - 0.03) / 0.22, (v + 0.76) / 0.20), 1);
  const h = 0.10 + helix + anti + trago + lobulo - 0.25 * concha - muesca;
  return [h, 1 - 0.62 * concha * (1 - gauss(Math.hypot((f - 0.27) / 0.095, (v + 0.16) / 0.16), 1)) - 0.30 * lim((0.115 - h + 0.0) / 0.10) * (1 - concha)];
}

/** s: lado (1 = izquierda del personaje). sdf: distancia a la piel de la cabeza. */
export function crearOreja({ s, sdf, mat, alto = 0.115, en = [-0.02, 0.022], abre = 0.38, atras = 0.17 }) {
  const NA = 132; const NR = 46; const NB = 16; const M = new THREE.Matrix4(); const giro = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-atras, -s * abre, -s * 0.07, 'YXZ'));
  const grad = (x, y, z, g) => { const e = 0.002; const a = sdf(x + e, y, z) - sdf(x - e, y, z); const b = sdf(x, y + e, z) - sdf(x, y - e, z); const c = sdf(x, y, z + e) - sdf(x, y, z - e); const l = Math.hypot(a, b, c) || 1; g[0] = a / l; g[1] = b / l; g[2] = c / l; return sdf(x, y, z); };
  let xP = 0.6; for (let i = 0; i < 80; i += 1) { const d = sdf(xP, en[0], en[1]); if (d < 2e-4) break; xP -= d * 0.8; }
  // (f, v, h) → mundo de la cabeza; el punto (0.40, -0.05) del borde de delante descansa en la piel
  const base = new THREE.Matrix4().makeBasis(V3(0, 0, 1), V3(0, 1, 0), V3(s, 0, 0)); M.multiplyMatrices(giro, base).scale(V3(alto, alto, alto)); const ancla = V3(0.40, -0.05, 0).applyMatrix4(M); M.setPosition(V3(s * (xP + 0.010), en[0], en[1]).sub(ancla));
  const P = []; const C = []; const I = []; const W = []; const v3 = V3(); const radioBorde = Array.from({ length: NA }, (_, j) => BORDE[Math.round((j / NA) * 220) % 220]); const g = [0, 0, 0];
  const pon = (f, v, h, luz, pega) => { v3.set(f, v, h).applyMatrix4(M); if (pega > 0) { for (let k = 0; k < 3; k += 1) { const d = grad(v3.x, v3.y, v3.z, g); const q = (d + 0.0015) * pega; v3.x -= g[0] * q; v3.y -= g[1] * q; v3.z -= g[2] * q; } } P.push(v3.x, v3.y, v3.z); const o = luz; C.push(o, o * (0.90 + 0.10 * o), o * (0.88 + 0.12 * o)); W.push(pega); };
  const punto = (j, r) => { const b = radioBorde[j % NA]; return [CEN[0] + (b.x - CEN[0]) * r, CEN[1] + (b.y - CEN[1]) * r, Math.hypot(b.x - CEN[0], b.y - CEN[1]) * (1 - r)]; };
  const pega = (f, v, r) => suave((r - 0.70) / 0.28) * suave((f - 0.13) / 0.20) * suave((v + 0.98) / 0.30) * suave((0.52 - v) / 0.34);
  const tapa = (d) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, d / 0.15)) ** 2));
  for (let i = 0; i <= NR; i += 1) for (let j = 0; j < NA; j += 1) { const r = Math.max(0.004, 1 - (1 - i / NR) ** 1.25); const [f, v, d] = punto(j, r); const [h, luz] = relieve(f, v); pon(f, v, h * tapa(d) + 0.0 , luz, pega(f, v, r)); }
  for (let i = 1; i <= NB; i += 1) for (let j = 0; j < NA; j += 1) { const r = 1 - 0.80 * (i / NB) ** 1.3; const [f, v, d] = punto(j, r); pon(f, v, -0.07 * tapa(d) - 0.95 * suave((0.74 - r) / 0.42), 1 - 0.35 * suave((0.9 - r) / 0.4), pega(f, v, r)); }
  const filas = NR + 1 + NB; for (let i = 0; i < filas - 1; i += 1) for (let j = 0; j < NA; j += 1) { const a = i * NA + j; const b = i * NA + ((j + 1) % NA); if (s > 0) I.push(a, a + NA, b, b, a + NA, b + NA); else I.push(a, b, a + NA, b, b + NA, a + NA); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(I); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
  /* la cara de fuera debe mirar afuera; si quedó al revés, se voltea entera */
  { const n = geo.attributes.normal; let k = 0; for (let j = 0; j < NA * 8; j += 1) k += n.getX(j) * s; if (k < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; geo.computeVertexNormals(); } }
  const N = geo.attributes.normal.array; const col = geo.attributes.color.array; for (let k = 0; k < W.length; k += 1) { const q = k * 3; const d = grad(P[q], P[q + 1], P[q + 2], g); if (d < 0.026) { empalmarNormal(N, q, Math.max(d, -0.025), g, 0.026); const w = W[k]; if (w > 0) { for (let e = 0; e < 3; e += 1) { N[q + e] = N[q + e] * (1 - w) + g[e] * w; col[q + e] = col[q + e] * (1 - w) + w; } } } }
  return malla(geo, mat);
}
