// Mano articulada de una sola piel: huesos → campo de distancias (uniones suaves) → malla. Nada se pega ni se encaja.
// Cada pose se calcula una vez y se guarda; la muñeca se dobla después hacia el antebrazo sin recalcular.
// Reposo local: muñeca en el origen, dedos hacia +Z, palma mirando a −Y, pulgar en +X (mano derecha; la izquierda se espeja).
import * as THREE from 'three';
import { V3, crearTubo, mate, mez, lim, suave, gauss } from './malla.js';

// Dedo: [flexión del nudillo, flexión media, flexión de la punta, separación lateral]
const REC = [1.45, 1.75, 0.95, 0];
export const POSES_MANO = {
  relajada: { d: [[0.22, 0.38, 0.25, 0.08], [0.28, 0.42, 0.28, 0.01], [0.34, 0.46, 0.3, -0.05], [0.4, 0.5, 0.3, -0.13]], p: [[0.62, -0.38, 0.7], [0.3, -0.3, 0.92]] },
  abierta: { d: [[0.02, 0.1, 0.06, 0.2], [0.0, 0.08, 0.05, 0.04], [0.02, 0.1, 0.06, -0.12], [0.06, 0.14, 0.08, -0.32]], p: [[0.86, -0.12, 0.5], [0.72, -0.1, 0.7]] },
  apoyada: { d: [[0.10, 0.20, 0.14, 0.10], [0.10, 0.20, 0.14, 0.02], [0.12, 0.22, 0.14, -0.06], [0.16, 0.24, 0.14, -0.16]], p: [[0.72, -0.24, 0.62], [0.36, -0.20, 0.92]] },
  copa: { d: [[0.26, 0.34, 0.24, 0.03], [0.24, 0.34, 0.24, 0.0], [0.26, 0.36, 0.24, -0.03], [0.32, 0.4, 0.26, -0.08]], p: [[0.5, -0.4, 0.78], [0.2, -0.32, 0.93]] },
  uno: { d: [[-0.04, 0.10, 0.07, 0.02], REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  dos: { d: [[0.0, 0.05, 0.04, 0.2], [0.0, 0.05, 0.04, -0.17], REC, REC], p: [[-0.05, -0.86, 0.5], [-0.93, -0.28, 0.22]] },
  puño: { d: [REC, REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  lapiz: { d: [[0.72, 0.62, 0.3, 0.02], [0.92, 0.78, 0.36, 0.0], [1.2, 1.15, 0.6, -0.02], [1.3, 1.3, 0.7, -0.05]], p: [[0.3, -0.74, 0.6], [-0.05, -0.52, 0.85]] },
  placa: { d: [[0.62, 0.42, 0.25, 0.08], [0.6, 0.45, 0.25, 0.02], [0.62, 0.48, 0.28, -0.05], [0.7, 0.5, 0.3, -0.12]], p: [[0.7, -0.62, 0.4], [0.2, -0.5, 0.85]] },
  agarre: { d: [[0.95, 1.05, 0.6, 0.03], [0.95, 1.1, 0.62, 0.0], [1.0, 1.15, 0.65, -0.03], [1.08, 1.2, 0.7, -0.07]], p: [[0.25, -0.85, 0.45], [-0.45, -0.62, 0.62]] },
  pinza: { d: [[0.9, 0.9, 0.35, 0.0], [1.0, 1.0, 0.45, 0.0], [1.15, 1.15, 0.6, -0.03], [1.25, 1.25, 0.7, -0.06]], p: [[0.28, -0.5, 0.82], [-0.22, -0.86, 0.25]] },
  botella: { d: [[0.90, 0.54, 0.50, 0.10], [0.96, 0.54, 0.52, 0.02], [0.95, 0.56, 0.54, -0.06], [0.88, 0.58, 0.54, -0.15]], p: [[0.62, -0.55, 0.30], [0.86, -0.22, 0.40]] },
  vaso: { d: [[0.82, 0.46, 0.44, 0.03], [0.84, 0.46, 0.44, 0.0], [0.82, 0.46, 0.44, -0.03], [0.74, 0.46, 0.42, -0.06]], p: [[0.45, -0.88, -0.12], [0.05, -0.95, 0.30]] },
  celular: { d: [[0.03, 1.40, 0.34, 0.03], [0.05, 1.42, 0.34, 0.0], [0.05, 1.42, 0.34, -0.02], [0.02, 1.36, 0.36, -0.05]], p: [[0.50, -0.80, -0.10], [-0.18, -0.22, 0.95]] },
  escribir: { d: [[0.04, 0.16, 0.10, -0.02], [0.04, 0.16, 0.10, 0.0], [0.05, 0.18, 0.12, 0.02], [0.08, 0.20, 0.14, 0.05]], p: [[0.30, -0.82, 0.50], [-0.55, -0.06, 0.83]] },
  volante: { d: [[0.95, 1.25, 0.85, 0.03], [0.95, 1.30, 0.85, 0.0], [1.0, 1.32, 0.88, -0.03], [1.08, 1.35, 0.9, -0.06]], p: [[0.30, -0.80, 0.50], [-0.40, -0.45, 0.80]] },
  ofrecer: { d: [[0.10, 0.22, 0.16, 0.10], [0.12, 0.24, 0.18, 0.02], [0.16, 0.28, 0.20, -0.07], [0.24, 0.34, 0.24, -0.18]], p: [[0.78, -0.30, 0.55], [0.55, -0.28, 0.80]] },
  pellizco: { d: [[0.80, 1.15, 0.55, 0.0], [0.92, 1.20, 0.55, 0.0], [0.98, 1.25, 0.6, -0.02], [1.10, 1.30, 0.6, -0.05]], p: [[0.85, -0.25, 0.46], [0.10, 0.06, 0.98]] },
  suelta: { d: [[0.42, 0.70, 0.35, 0.0], [0.62, 0.85, 0.42, 0.0], [0.78, 0.95, 0.45, -0.03], [0.90, 1.0, 0.5, -0.07]], p: [[0.93, -0.10, 0.36], [0.72, 0.10, 0.70]] },
};
export const BASE = [[0.0365, 0.001, 0.094], [0.0125, 0.0045, 0.101], [-0.0120, 0.0035, 0.098], [-0.0350, -0.001, 0.087]];
export const LARGO = [0.087, 0.096, 0.089, 0.070];
const RAD = [[0.0137, 0.0131, 0.0120, 0.0098], [0.0139, 0.0133, 0.0122, 0.0100], [0.0136, 0.0129, 0.0118, 0.0097], [0.0124, 0.0116, 0.0106, 0.0088]];
const FALANGE = [0.45, 0.30, 0.25]; const PULGAR = { o: [0.031, -0.009, 0.028], l: [0.046, 0.037], r: [0.0172, 0.0150, 0.0146, 0.0112] };
const COLA = 0.075; // antebrazo que lleva la propia mano para entrar en la manga

/** Huesos de una pose ya mezclada: puntos de cada dedo y dirección del dorso de su última falange. */
function huesos(d, p) {
  const dedos = d.map((q, i) => {
    let o = V3(...BASE[i]); const pts = [o.clone()]; let ang = 0; const s = q[3]; let dorso = null;
    FALANGE.forEach((f, j) => { ang += q[j]; o = o.clone().addScaledVector(V3(Math.sin(s) * Math.cos(ang), -Math.sin(ang), Math.cos(s) * Math.cos(ang)), LARGO[i] * f); pts.push(o); dorso = V3(Math.sin(s) * Math.sin(ang), Math.cos(ang), Math.cos(s) * Math.sin(ang)); });
    return { pts, dorso, r: RAD[i] };
  });
  const o = V3(...PULGAR.o); const m = o.clone().addScaledVector(p[0], PULGAR.l[0]); const f = m.clone().addScaledVector(p[1], PULGAR.l[1]);
  const pulgar = { pts: [o, m, f], dorso: p[0].clone().sub(p[1]).add(V3(0, 0.3 * Math.max(0, p[1].z), 0)), r: [PULGAR.r[1] * 1.08, PULGAR.r[2], PULGAR.r[3]] };
  return { dedos, pulgar, recto: Math.max(...d[0].slice(0, 3).map(Math.abs)) < 0.045 };
}

const sm = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - (h * h) / (4 * k) : Math.min(a, b); };
/** Cápsula que se afina, con los números ya preparados. */
const hueso = (a, b, r1, r2) => { const ax = a.x; const ay = a.y; const az = a.z; const bx = b.x - ax; const by = b.y - ay; const bz = b.z - az; const bb = 1 / Math.max(1e-9, bx * bx + by * by + bz * bz); const dr = r2 - r1; return (x, y, z) => { const px = x - ax; const py = y - ay; const pz = z - az; let h = (px * bx + py * by + pz * bz) * bb; h = h < 0 ? 0 : h > 1 ? 1 : h; const u = px - bx * h; const v = py - by * h; const w = pz - bz * h; return Math.sqrt(u * u + v * v + w * w) - r1 - dr * h; }; };

function campo({ dedos, pulgar, recto }, rM) {
  const base = BASE.map((b) => V3(...b)); const X0 = [0.0150, 0.0055, -0.0050, -0.0150];
  const metas = base.map((b, i) => hueso(V3(X0[i], -0.001, 0.004), b.clone().add(V3(0, -0.0035, -0.004)), 0.0190, 0.0142));
  const canto = hueso(V3(-0.0215, -0.007, 0.016), V3(-0.0300, -0.005, 0.066), 0.0150, 0.0130); const cola = hueso(V3(0, -0.001, 0.0), V3(0, 0, -COLA), rM * 0.93, rM * 0.98);
  const monte = hueso(V3(0.0130, -0.0085, 0.010), pulgar.pts[0].clone().lerp(pulgar.pts[1], 0.45), 0.0185, PULGAR.r[0] * 0.95);
  const nudo = base.map((b, i) => hueso(b.clone().add(V3(0, 0.0035, -0.003)), b.clone().add(V3(0, 0.0035, 0.001)), RAD[i][0] * 0.82, RAD[i][0] * 0.80));
  const palma = (x, y, z) => { let d = metas[0](x, y, z); for (let i = 1; i < 4; i += 1) d = sm(d, metas[i](x, y, z), 0.014); d = sm(d, canto(x, y, z), 0.014); d = sm(d, cola(x, y, z), 0.022); for (let i = 0; i < 4; i += 1) d = sm(d, nudo[i](x, y, z), 0.007); return sm(d, monte(x, y, z), 0.017); };
  const cad = [...dedos, pulgar].map(({ pts, r }) => pts.slice(1).map((b, j) => hueso(pts[j], b, r[j], r[j + 1])));
  const dedo = (i, x, y, z) => { const c = cad[i]; let d = c[c.length - 1](x, y, z); for (let j = c.length - 2; j >= 0; j -= 1) d = sm(d, c[j](x, y, z), 0.003); return d; };
  const esfera = [...dedos, pulgar].map(({ pts }) => { const q = pts.slice(1); const c = q.reduce((a, b) => a.add(b), V3()).divideScalar(q.length); return [c.x, c.y, c.z, Math.max(...q.map((p) => p.distanceTo(c))) + 0.0145]; });
  const todo = (x, y, z) => {
    let T = palma(x, y, z); T = sm(T, cad[4][0](x, y, z), 0.017); let S = cad[0][0](x, y, z); for (let i = 1; i < 4; i += 1) S = sm(S, cad[i][0](x, y, z), 0.0055); T = sm(T, S, 0.010);
    for (let i = 0; i < 5; i += 1) { const e = esfera[i]; const a = x - e[0]; const b = y - e[1]; const c = z - e[2]; if (Math.sqrt(a * a + b * b + c * c) - e[3] - 0.0045 > T) continue; for (let j = 1; j < cad[i].length; j += 1) T = sm(T, cad[i][j](x, y, z), recto && i === 0 ? 0.0006 : 0.0045); }
    return T;
  };
  return { todo, dedo };
}

/** Malla del campo: redes de superficie + proyección a la superficie exacta. */
function mallar(f, min, max, h = 0.0026) {
  const B = 4; const n = [0, 1, 2].map((k) => Math.ceil((max[k] - min[k]) / h / B) * B); const [nx, ny, nz] = n; const at = (i, j, k) => i + nx * (j + ny * k); const V = new Float32Array(nx * ny * nz); const corte = h * (B * 0.87 + 1.6);
  for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {
    const m = (B - 1) / 2; const d = f(min[0] + (a + m) * h, min[1] + (b + m) * h, min[2] + (c + m) * h); const lejos = Math.abs(d) > corte;
    for (let k = c; k < c + B; k += 1) for (let j = b; j < b + B; j += 1) for (let i = a; i < a + B; i += 1) V[at(i, j, k)] = lejos ? Math.sign(d) : f(min[0] + i * h, min[1] + j * h, min[2] + k * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1); const pos = []; const nor = []; const ind = []; const E = 0.0006;
  const grad = (x, y, z) => { const a = f(x + E, y - E, z - E); const b = f(x - E, y - E, z + E); const c = f(x - E, y + E, z - E); const d = f(x + E, y + E, z + E); const g = [a - b - c + d, -a - b + c + d, -a + b - c + d]; const l = Math.hypot(...g) || 1; return g.map((v) => v / l); };
  const v = new Float64Array(8); const esq = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => [q & 1, (q >> 1) & 1, q >> 2]); const ari = []; for (let a = 0; a < 8; a += 1) for (const s of [1, 2, 4]) if (!(a & s)) ari.push([a, a | s]); const sal = esq.map(([a, b, c]) => at(a, b, c));
  for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    let s = 0; const o = at(i, j, k); for (let q = 0; q < 8; q += 1) { v[q] = V[o + sal[q]]; if (v[q] < 0) s += 1; } if (s === 0 || s === 8) continue;
    let x = 0; let y = 0; let z = 0; let c = 0; for (const [a, b] of ari) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += mez(esq[a][0], esq[b][0], t); y += mez(esq[a][1], esq[b][1], t); z += mez(esq[a][2], esq[b][2], t); c += 1; }
    x = min[0] + (i + x / c) * h; y = min[1] + (j + y / c) * h; z = min[2] + (k + z / c) * h; let g;
    for (let r = 0; r < 2; r += 1) { g = grad(x, y, z); const d = lim(f(x, y, z), -h * 0.5, h * 0.5); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } g = grad(x, y, z);
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(...g);
  }
  const cara = (a, b, c, d, dentro) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (dentro) ind.push(a, b, c, a, c, d); else ind.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) {
    const s = V[at(i, j, k)] < 0;
    if (s !== V[at(i + 1, j, k)] < 0) cara(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
    if (s !== V[at(i, j + 1, k)] < 0) cara(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
    if (s !== V[at(i, j, k + 1)] < 0) cara(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), ind: new Uint32Array(ind) };
}

/** Uña: lámina curva que nace de la piel del dedo y sigue su lomo; los bordes se hunden. */
function uñaDe(D, sup, ancho = 1) {
  const { pts, r } = D; const b = pts[pts.length - 1]; const f = b.clone().sub(pts[pts.length - 2]).normalize(); const n = D.dorso.clone().addScaledVector(f, -D.dorso.dot(f)).normalize(); const x = n.clone().cross(f); const R = r[r.length - 1]; const N = 26; const pos = []; const ind = [];
  for (let j = 0; j <= N; j += 1) for (let i = 0; i <= N; i += 1) {
    const u = (i / N) * 2 - 1; const v = j / N; const w = v < 0.38 ? Math.sqrt(Math.max(0, 1 - (1 - v / 0.38) ** 2)) : v > 0.72 ? Math.sqrt(Math.max(0, 1 - 0.45 * ((v - 0.72) / 0.28) ** 2)) : 1; const s = mez(-1.20, 0.52 - 0.30 * u ** 4, v) * R; const fi = u * w * 0.80 * ancho;
    const dir = n.clone().multiplyScalar(Math.cos(fi)).addScaledVector(x, Math.sin(fi)); const c = b.clone().addScaledVector(f, Math.min(s, 0.1 * R)); let q = R * 2.4; for (let k = 0; k < 14; k += 1) { const P = c.clone().addScaledVector(dir, q); q -= sup(P.x, P.y, P.z); }
    const borde = Math.max(Math.abs(u) ** 8, v < 0.5 ? (1 - v) ** 14 : 0.5 * v ** 24); const cae = s > 0.1 * R ? 0.995 * R - Math.sqrt(R * R - s * s) : 0; q += R * (0.10 - 0.05 * Math.max(0, v - 0.4) - 0.17 * borde) - cae; const P = b.clone().addScaledVector(f, s).addScaledVector(dir, q); pos.push(P.x, P.y, P.z);
    if (i < N && j < N) { const a = j * (N + 1) + i; ind.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  }
  return { pos, ind };
}

/** Distancia a la piel de una pose, en unidades de mano: para ajustar contactos entre manos. */
export const pielDe = (d, p, rM = 0.03) => { const H = huesos(d, p.map((v) => V3(...v).normalize())); return { H, f: campo(H, rM).todo }; };

const guardadas = new Map();
function esculpir(d, p, rM) {
  const clave = [...d.flat(), ...p.flatMap((v) => v.toArray()), rM].map((v) => Math.round(v * 500)).join(); if (guardadas.has(clave)) return guardadas.get(clave);
  const H = huesos(d, p); const { todo, dedo } = campo(H, rM); const min = [-0.052, -0.046, -COLA - 0.045]; const max = [0.056, 0.046, 0.11]; for (const D of [...H.dedos, H.pulgar]) for (const q of D.pts) q.toArray().forEach((v, k) => { min[k] = Math.min(min[k], v - 0.022); max[k] = Math.max(max[k], v + 0.022); });
  const m = mallar(todo, min, max); const col = new Float32Array(m.pos.length); const cad = [...H.dedos, H.pulgar];
  const curva = (...q) => new THREE.CatmullRomCurve3(q.map(([x, z]) => V3(x, 0, z))).getPoints(12).map((v) => [v.x, v.z]); const lineas = [curva([0.041, 0.058], [0.021, 0.056], [0.004, 0.038], [-0.001, 0.016]), curva([0.038, 0.066], [0.012, 0.062], [-0.022, 0.046]), curva([-0.043, 0.068], [-0.018, 0.071], [0.004, 0.082])]; const seg = (px, pz, [ax, az], [bx, bz]) => { const ux = bx - ax; const uz = bz - az; const h = lim(((px - ax) * ux + (pz - az) * uz) / (ux * ux + uz * uz)); return Math.hypot(px - ax - ux * h, pz - az - uz * h); };
  const P = V3(); for (let i = 0; i < m.pos.length; i += 3) {
    P.set(m.pos[i], m.pos[i + 1], m.pos[i + 2]); let rosa = 0; let osc = 0;
    cad.forEach((D, k) => { const u = D.pts.length - 1; rosa = Math.max(rosa, 0.8 * gauss(P.distanceTo(D.pts[u]), 0.013)); for (let q = k === 4 ? 1 : 0; q < u; q += 1) rosa = Math.max(rosa, 0.55 * gauss(P.distanceTo(D.pts[q]) - D.r[q], 0.006) * gauss(P.distanceTo(D.pts[q]), 0.018)); });
    if (m.nor[i + 1] < -0.35 && P.y < 0) for (const L of lineas) for (let q = 1; q < L.length; q += 1) osc = Math.max(osc, gauss(seg(P.x, P.z, L[q - 1], L[q]), 0.0016) * lim((-0.35 - m.nor[i + 1]) / 0.3) * Math.min(1, (L.length - q) / 5));
    col[i] = 1 - 0.08 * osc; col[i + 1] = (1 - 0.13 * rosa) * (1 - 0.18 * osc); col[i + 2] = (1 - 0.15 * rosa) * (1 - 0.21 * osc);
  }
  const uP = []; const uI = []; cad.forEach((D, k) => { const t = uñaDe(D, (x, y, z) => dedo(k, x, y, z), k === 4 ? 0.95 : 1); const o = uP.length / 3; uP.push(...t.pos); uI.push(...t.ind.map((v) => v + o)); });
  const r = { ...m, col, uP: new Float32Array(uP), uI }; if (guardadas.size > 160) guardadas.delete(guardadas.keys().next().value); guardadas.set(clave, r); return r;
}

/** `muneca`: radio del antebrazo al entrar en la mano (en metros de la persona), para que piel y brazo coincidan. */
export function crearMano(mat, { lado = 1, escala = 1, uñas = true, puño = null, muneca = 0.035 } = {}) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); g.scale.set(lado * escala, escala, escala); raiz.add(g); const rM = muneca / escala;
  const nueva = (m) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
  const piel = nueva(mat); const lam = nueva(mate('#dc9f82', { roughness: 0.42, clearcoat: 0.12, clearcoatRoughness: 0.4, side: THREE.DoubleSide })); lam.castShadow = lam.receiveShadow = false; lam.visible = uñas;
  if (puño) g.add(crearTubo(puño, { seg: 12 }).poner([V3(0, 0, 0.02), V3(0, 0, -0.018)], [0.036, 0.033]));
  let datos = null; let atras = V3(0, 0, -1); let hecho = '';
  const doblar = () => {
    const firma = atras.toArray().map((v) => v.toFixed(3)).join(); if (piel.userData.datos === datos && firma === hecho) return; const nuevos = piel.userData.datos !== datos; hecho = firma; piel.userData.datos = datos;
    if (nuevos) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(datos.pos.slice(), 3)); G.setAttribute('normal', new THREE.BufferAttribute(datos.nor.slice(), 3)); G.setAttribute('color', new THREE.BufferAttribute(datos.col, 3)); G.setIndex(new THREE.BufferAttribute(datos.ind, 1)); piel.geometry.dispose(); piel.geometry = G; const U = new THREE.BufferGeometry(); U.setAttribute('position', new THREE.BufferAttribute(datos.uP, 3)); U.setIndex(datos.uI); U.computeVertexNormals(); lam.geometry.dispose(); lam.geometry = U; }
    const total = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), atras); const tabla = Array.from({ length: 25 }, (_, i) => new THREE.Quaternion().slerp(total, i / 24)); const A = piel.geometry.attributes; const v = V3();
    for (let i = 0; i < datos.pos.length; i += 3) { const z = datos.pos[i + 2]; if (z > 0.014) continue; const q = tabla[Math.round(24 * suave((0.014 - z) / 0.042))]; for (const [a, o] of [[A.position.array, datos.pos], [A.normal.array, datos.nor]]) { v.set(o[i], o[i + 1], o[i + 2]).applyQuaternion(q); a[i] = v.x; a[i + 1] = v.y; a[i + 2] = v.z; } }
    A.position.needsUpdate = A.normal.needsUpdate = true;
  };
  /** pose: nombre o { d, p }. Se puede mezclar hacia otra con (b, k). */
  raiz.poner = (a, b = null, k = 0) => {
    const A = typeof a === 'string' ? POSES_MANO[a] : a; const B = b ? (typeof b === 'string' ? POSES_MANO[b] : b) : A;
    datos = esculpir(A.d.map((q, i) => q.map((v, j) => mez(v, B.d[i][j], k))), A.p.map((v, i) => V3(...v).normalize().lerp(V3(...B.p[i]).normalize(), k).normalize()), rM); doblar(); return raiz;
  };
  /** Hacia dónde sale el antebrazo, en coordenadas de `raiz` ya orientada: dobla la muñeca hacia el brazo. */
  raiz.antebrazo = (dir) => { atras = dir.clone().normalize(); atras.x *= lado; if (atras.z > -0.05) { atras.z = -0.05; atras.normalize(); } doblar(); return raiz; };
  /** Orienta la mano: hacia dónde apuntan los dedos y hacia dónde mira la palma. */
  raiz.orientar = (dedosHacia, palmaHacia) => { const Z = dedosHacia.clone().normalize(); const Y = palmaHacia.clone().multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); raiz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)); return raiz; };
  raiz.interior = g; raiz.poner('relajada');
  return raiz;
}
