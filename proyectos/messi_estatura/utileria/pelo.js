// Pelo liso: una masa pegada al cráneo más miles de mechones finos y mates que nacen de la coronilla y caen siguiendo la cabeza.
import * as THREE from 'three';
import { V3, mez, lim, suave, mate, malla, CENTRO } from './base3d.js';
const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Contornos vistos de lado (z, y): frente, sien, patilla, oreja y nuca. */
export const CORTES = {
  corto: [[0.60, 0.250], [0.27, 0.250], [0.205, 0.215], [0.165, 0.120], [0.128, 0.0], [0.100, -0.075], [0.072, -0.075], [0.050, 0.020], [0.010, 0.088], [-0.050, 0.105], [-0.105, 0.070], [-0.135, -0.040], [-0.175, -0.150], [-0.25, -0.235], [-0.60, -0.245]],
  melena: [[0.60, 0.225], [0.27, 0.225], [0.205, 0.180], [0.165, 0.080], [0.135, -0.02], [0.110, -0.085], [0.070, -0.085], [0.030, 0.010], [-0.010, 0.035], [-0.060, 0.030], [-0.100, -0.02], [-0.135, -0.120], [-0.175, -0.220], [-0.25, -0.290], [-0.60, -0.300]],
  entradas: [[0.60, 0.292], [0.27, 0.292], [0.180, 0.262], [0.140, 0.150], [0.118, 0.02], [0.098, -0.070], [0.072, -0.070], [0.050, 0.020], [0.010, 0.088], [-0.050, 0.105], [-0.105, 0.070], [-0.135, -0.040], [-0.175, -0.150], [-0.25, -0.235], [-0.60, -0.245]],
};
const contorno = (p) => new THREE.CatmullRomCurve3(p.map(([z, y]) => V3(z, y, 0)), false, 'centripetal').getPoints(150);
function dentro(C, z, y) { let m = 9; let cr = false; for (let i = 0; i < C.length - 1; i += 1) { const a = C[i]; const b = C[i + 1]; const bx = b.x - a.x; const by = b.y - a.y; const h = lim(((z - a.x) * bx + (y - a.y) * by) / (bx * bx + by * by)); m = Math.min(m, Math.hypot(z - a.x - bx * h, y - a.y - by * h)); if ((a.x > z) !== (b.x > z) && a.y + (by * (z - a.x)) / bx < y) cr = !cr; } return cr ? m : -m; }

/**
 * corte: CORTES[...] · bajo y alto: grosor a los lados y arriba · largo: cuánto cae cada mechón · lado: hacia dónde se peina el flequillo (−1 a 1)
 * varia: contraste entre mechones (bajo en pelo claro: con mucho parece paja) · pelo corto de adulto: mechones muy finos y muchos (`ancho` 0,004, `n` 15000, `seg` 5, `lad` 3); gruesos parecen escamas
 * revuelo: desorden · canas: 0 a 1 · levanta: puntas despegadas
 */
export function peloLiso(cab, color, { corte = 'corto', bajo = 0.014, alto = 0.042, largo = 0.20, lado = 0.35, revuelo = 0.25, levanta = 0.010, canas = 0, n: TOT = 3400, ancho = 0.0125, varia = 1, seg: SEG = 8, lad: LAD = 6, tupe = 0 } = {}) {
  const g = new THREE.Group(); const C = contorno(CORTES[corte]); const { quieta, normales, indice } = cab; const N = quieta.length / 3; const c = new THREE.Color(color); const gris = new THREE.Color('#b9b4ac'); const piel = cab.matPiel.color;
  const sien = (z, y) => canas * lim(0.35 + (0.12 - y) * 3.2 + 0.2 * Math.abs(z));
  const remolino = V3(0.05, 0.90, -0.34).normalize();
  /* hacia dónde cae el pelo en cada punto de la cabeza */
  const flujo = (d, i) => { const t = d.clone().sub(remolino); if (d.z > 0) t.x += lado * suave(d.z * 1.6) * suave((d.y - 0.15) / 0.4) * 1.1; if (tupe) { /* opcional: el pelo de delante no cae sobre la frente, se peina hacia un lado y hacia atrás */ const k = tupe * suave((d.z + 0.02) / 0.40) * suave((d.y - 0.30) / 0.30); t.z -= 1.5 * k; t.x += Math.sign(lado || 1) * 0.9 * k; t.y += 0.35 * k; } t.y -= 0.55 * suave((0.75 - d.y) / 0.6); t.x += revuelo * (azar(i + 2) - 0.5) * 1.6; t.z += revuelo * (azar(i + 4) - 0.5) * 1.2; return t.addScaledVector(d, -t.dot(d)).normalize(); };
  const cima = (y, z) => suave((y - 0.13 - 0.12 * lim(-z / 0.3)) / 0.16);
  { // masa de base: tapa el cuero cabelludo y se pierde en la piel
    const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3); const hay = new Uint8Array(N);
    for (let k = 0; k < N; k += 1) {
      const x = quieta[k * 3]; const y = quieta[k * 3 + 1]; const z = quieta[k * 3 + 2]; const d = dentro(C, z, y); const on = suave((d + 0.004) / 0.034); hay[k] = on > 0 ? 1 : 0; const h = mez(bajo, alto, cima(y, z)) * (0.35 + 0.65 * suave(d / 0.07)); const e = mez(-0.012, h * 0.80, on); const an = Math.atan2(x - 0.02, z + 0.12); const surco = 0.5 + 0.5 * Math.sin(an * 46 + 2.5 * Math.sin(y * 17));
      for (let j = 0; j < 3; j += 1) pos[k * 3 + j] = quieta[k * 3 + j] + normales[k * 3 + j] * (e - 0.004 * surco * on); const q = c.clone().lerp(gris, sien(z, y) * 0.7); const orilla = 0.85 * (1 - suave(d / 0.036)); const s = 0.50 + 0.25 * surco; col.set(['r', 'g', 'b'].map((w) => mez(q[w] * s, piel[w] * 0.8, orilla)), k * 3);
    }
    const I = []; for (let i = 0; i < indice.length; i += 3) if (hay[indice[i]] || hay[indice[i + 1]] || hay[indice[i + 2]]) I.push(indice[i], indice[i + 1], indice[i + 2]);
    const geo = new THREE.BufferGeometry(); geo.setIndex(I); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); g.add(malla(geo, mate('#ffffff', { roughness: 0.92, vertexColors: true, specularIntensity: 0.2 })));
  }
  const P = []; const K = []; const I = []; let nb = 0;
  for (let i = 0; i < TOT; i += 1) {
    const yy = 1 - (1.42 * (i + 0.5)) / TOT; const a = i * 2.399963; const r = Math.sqrt(Math.max(0, 1 - yy * yy)); const d = V3(Math.cos(a) * r, yy, Math.sin(a) * r); const R0 = cab.radio(d.x, d.y, d.z); const o = CENTRO.clone().addScaledVector(d, R0); const dd = dentro(C, o.z, o.y); if (dd < 0.006 + 0.022 * azar(i + 31)) continue;
    const ci = cima(o.y, o.z); const h = mez(bajo, alto, ci); const L = largo * mez(0.42, 1, ci) * (0.72 + 0.5 * azar(i + 3)); const tono = 1 + varia * (0.52 * azar(i + 11) - 0.26); const q = c.clone().lerp(gris, azar(i + 71) < sien(o.z, o.y) ? 0.85 : 0); const capa = 0.45 + 0.75 * azar(i + 17); const cv = []; const dir = d.clone();
    for (let k = 0; k <= SEG; k += 1) { const u = k / SEG; const R = cab.radio(dir.x, dir.y, dir.z); cv.push({ p: CENTRO.clone().addScaledVector(dir, R + h * capa * Math.min(1, 0.35 + u * 2.2) + levanta * u * u * (0.4 + azar(i + 23))), n: dir.clone() }); dir.addScaledVector(flujo(dir, i), L / SEG / R).normalize(); }
    for (let k = 0; k <= SEG; k += 1) {
      const u = k / SEG; const { p, n } = cv[k]; const t = cv[Math.min(SEG, k + 1)].p.clone().sub(cv[Math.max(0, k - 1)].p).normalize(); const B = t.clone().cross(n).normalize(); const M = B.clone().cross(t); const w = ancho * (0.75 + 0.5 * azar(i + 41)) * Math.min(1, 0.45 + u * 3) * (1 - 0.90 * suave((u - 0.45) / 0.55)); const br = tono * (0.72 + 0.38 * u);
      for (let j = 0; j < LAD; j += 1) { const an = (j / LAD) * 6.283; const x = Math.cos(an) * w; const y = Math.sin(an) * w * 0.42; P.push(p.x + B.x * x + M.x * y, p.y + B.y * x + M.y * y, p.z + B.z * x + M.z * y); K.push(q.r * br, q.g * br, q.b * br); if (k < SEG) { const A = nb + k * LAD + j; const D = nb + k * LAD + ((j + 1) % LAD); I.push(A, D, A + LAD, D, D + LAD, A + LAD); } }
    }
    nb += (SEG + 1) * LAD;
  }
  const geo = new THREE.BufferGeometry(); geo.setIndex(I); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); geo.computeVertexNormals(); g.add(malla(geo, mate('#ffffff', { roughness: 0.78, vertexColors: true, side: THREE.DoubleSide, sheen: 0.25, sheenRoughness: 0.5, sheenColor: c.clone().lerp(new THREE.Color('#ffd9b0'), 0.35) }))); return g;
}
