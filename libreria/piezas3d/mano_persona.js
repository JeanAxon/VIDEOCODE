// Mano de los personajes de persona.js: afina la piel de cerca y se une a la manga (de mujeres_al_volante). Los demás usan mano.js.
// Mano articulada: palma + cuatro dedos + pulgar, cada dedo de una sola pieza continua.
// Reposo local: muñeca en el origen, dedos hacia +Z, palma mirando a −Y, pulgar en +X (mano derecha; la izquierda se espeja).
import * as THREE from 'three';
import { V3, crearTubo, malla, mate, mez, lim, suave, gauss, fundir, distCadena, empalmarNormal, alisarUnion } from './malla.js';
import { crearPielFina } from './mano_fina.js';

// Dedo: [flexión del nudillo, flexión media, flexión de la punta, separación lateral]
const REC = [1.45, 1.75, 0.95, 0];
export const POSES_MANO = {
  // agarres de este video: cada uno está medido sobre el objeto (ver agarres.js)
  pinza: { d: [[0.9, 0.9, 0.35, 0.0], [1.0, 1.0, 0.45, 0.0], [1.15, 1.15, 0.6, -0.03], [1.25, 1.25, 0.7, -0.06]], p: [[0.28, -0.5, 0.82], [-0.22, -0.86, 0.25]] },
  botella: { d: [[0.90, 0.54, 0.50, 0.10], [0.96, 0.54, 0.52, 0.02], [0.95, 0.56, 0.54, -0.06], [0.88, 0.58, 0.54, -0.15]], p: [[0.62, -0.55, 0.30], [0.86, -0.22, 0.40]] },
  vaso: { d: [[0.82, 0.46, 0.44, 0.03], [0.84, 0.46, 0.44, 0.0], [0.82, 0.46, 0.44, -0.03], [0.74, 0.46, 0.42, -0.06]], p: [[0.45, -0.88, -0.12], [0.05, -0.95, 0.30]] },
  celular: { d: [[0.03, 1.40, 0.34, 0.03], [0.05, 1.42, 0.34, 0.0], [0.05, 1.42, 0.34, -0.02], [0.02, 1.36, 0.36, -0.05]], p: [[0.50, -0.80, -0.10], [-0.18, -0.22, 0.95]] },
  // de pie, por la base: los cuatro dedos quedan detrás del teléfono y el pulgar escribe
  escribir: { d: [[0.04, 0.16, 0.10, -0.02], [0.04, 0.16, 0.10, 0.0], [0.05, 0.18, 0.12, 0.02], [0.08, 0.20, 0.14, 0.05]], p: [[0.30, -0.82, 0.50], [-0.55, -0.06, 0.83]] },
  volante: { d: [[0.95, 1.25, 0.85, 0.03], [0.95, 1.30, 0.85, 0.0], [1.0, 1.32, 0.88, -0.03], [1.08, 1.35, 0.9, -0.06]], p: [[0.30, -0.80, 0.50], [-0.40, -0.45, 0.80]] },
  ofrecer: { d: [[0.10, 0.22, 0.16, 0.10], [0.12, 0.24, 0.18, 0.02], [0.16, 0.28, 0.20, -0.07], [0.24, 0.34, 0.24, -0.18]], p: [[0.78, -0.30, 0.55], [0.55, -0.28, 0.80]] },
  relajada: { d: [[0.22, 0.38, 0.25, 0.08], [0.28, 0.42, 0.28, 0.01], [0.34, 0.46, 0.3, -0.05], [0.4, 0.5, 0.3, -0.13]], p: [[0.62, -0.38, 0.7], [0.3, -0.3, 0.92]] },
  abierta: { d: [[0.02, 0.1, 0.06, 0.2], [0.0, 0.08, 0.05, 0.04], [0.02, 0.1, 0.06, -0.12], [0.06, 0.14, 0.08, -0.32]], p: [[0.86, -0.12, 0.5], [0.72, -0.1, 0.7]] },
  copa: { d: [[0.26, 0.34, 0.24, 0.03], [0.24, 0.34, 0.24, 0.0], [0.26, 0.36, 0.24, -0.03], [0.32, 0.4, 0.26, -0.08]], p: [[0.5, -0.4, 0.78], [0.2, -0.32, 0.93]] },
  // pellizco de lado: el pulgar aprieta algo plano contra el costado del índice; `suelta` levanta el pulgar y deja salir lo que sujetaba
  pellizco: { d: [[0.80, 1.15, 0.55, 0.0], [0.92, 1.20, 0.55, 0.0], [0.98, 1.25, 0.6, -0.02], [1.10, 1.30, 0.6, -0.05]], p: [[0.85, -0.25, 0.46], [0.10, 0.06, 0.98]] },
  suelta: { d: [[0.42, 0.70, 0.35, 0.0], [0.62, 0.85, 0.42, 0.0], [0.78, 0.95, 0.45, -0.03], [0.90, 1.0, 0.5, -0.07]], p: [[0.93, -0.10, 0.36], [0.72, 0.10, 0.70]] },
  uno: { d: [[0.0, 0.05, 0.04, 0.02], REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  dos: { d: [[0.0, 0.05, 0.04, 0.2], [0.0, 0.05, 0.04, -0.17], REC, REC], p: [[-0.05, -0.86, 0.5], [-0.93, -0.28, 0.22]] },
  // índice estirado y los otros tres recogidos en escalera, como quien señala o aprieta con la yema: se leen nudillo, falange y doblez
  señala: { d: [[0.0, 0.05, 0.04, 0.02], [1.02, 1.45, 0.45, 0.0], [1.14, 1.48, 0.45, -0.01], [1.26, 1.45, 0.45, -0.03]], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  puño: { d: [REC, REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  // Sujeta un cilindro fino como un lápiz: pulgar, índice y corazón se juntan delante de la palma.
  lapiz: { d: [[0.72, 0.62, 0.3, 0.02], [0.92, 0.78, 0.36, 0.0], [1.2, 1.15, 0.6, -0.02], [1.3, 1.3, 0.7, -0.05]], p: [[0.3, -0.74, 0.6], [-0.05, -0.52, 0.85]] },
  // Rodea algo grueso (celular, billetera) entre el pulgar y los dedos.
  placa: { d: [[0.62, 0.42, 0.25, 0.08], [0.6, 0.45, 0.25, 0.02], [0.62, 0.48, 0.28, -0.05], [0.7, 0.5, 0.3, -0.12]], p: [[0.7, -0.62, 0.4], [0.2, -0.5, 0.85]] },
  agarre: { d: [[0.95, 1.05, 0.6, 0.03], [0.95, 1.1, 0.62, 0.0], [1.0, 1.15, 0.65, -0.03], [1.08, 1.2, 0.7, -0.07]], p: [[0.25, -0.85, 0.45], [-0.45, -0.62, 0.62]] },
};
const BASE = [[0.0370, 0.001, 0.096], [0.0123, 0.004, 0.103], [-0.0122, 0.003, 0.100], [-0.0355, -0.001, 0.090]];
const LARGO = [0.085, 0.095, 0.088, 0.068]; const RAD = [0.0138, 0.0142, 0.0136, 0.0119];
const curva = (q, u) => { let i = 1; while (i < q.length - 1 && q[i][0] < u) i += 1; const [a, va] = q[i - 1]; const [b, vb] = q[i]; return mez(va, vb, suave((u - a) / (b - a))); };
const GRUESO = [[-0.35, 1.0], [0, 1.08], [0.22, 0.97], [0.44, 1.0], [0.59, 0.90], [0.75, 0.88], [0.88, 0.82], [1, 0.76]]; // se afina de la palma a la yema
const GRUESO_P = [[-0.1, 0.0195], [0.22, 0.0205], [0.42, 0.0172], [0.57, 0.0164], [0.72, 0.0148], [0.88, 0.0146], [1, 0.0128]];

/* palma: secciones a lo largo de la mano [z, medio ancho, medio grueso]; empieza dentro de la muñeca */
const PALMA = [[-0.016, 0.0150, 0.0140], [0.004, 0.0245, 0.0215], [0.026, 0.0362, 0.0238], [0.052, 0.0450, 0.0215], [0.076, 0.0488, 0.0184], [0.090, 0.0478, 0.0150], [0.099, 0.0435, 0.0105], [0.104, 0.0360, 0.0055]];
const secPalma = (z) => { let i = 1; while (i < PALMA.length - 1 && PALMA[i][0] < z) i += 1; const a = PALMA[i - 1]; const b = PALMA[i]; const k = lim((z - a[0]) / (b[0] - a[0])); return [mez(a[1], b[1], k), mez(a[2], b[2], k)]; };
const EXP = 2.5;
const gP = [0, 0, 0];
const distPalma = (x, y, z, g) => { const [w, h] = secPalma(z); const a = Math.abs(x) / w; const b = Math.abs(y) / h; const k = Math.max(1e-4, (a ** EXP + b ** EXP) ** (1 / EXP)); const gx = Math.sign(x) * ((a / k) ** (EXP - 1)) / w; const gy = Math.sign(y) * ((b / k) ** (EXP - 1)) / h; const l = Math.hypot(gx, gy) || 1; g[0] = gx / l; g[1] = gy / l; g[2] = 0; return (k - 1) / l + Math.max(0, z - 0.104) + Math.max(0, -0.016 - z); };
const rejilla = (ni, nj, cierra) => { const g = new THREE.BufferGeometry(); const n = ni * nj; const I = []; for (let i = 0; i < ni - 1; i += 1) for (let j = 0; j < (cierra ? nj : nj - 1); j += 1) { const a = i * nj + j; const b = i * nj + ((j + 1) % nj); I.push(a, a + nj, b, b, a + nj, b + nj); } g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; };

export function crearMano(mat, { lado = 1, escala = 1, uñas = true, puño = null } = {}) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); g.scale.set(lado * escala, escala, escala); raiz.add(g);
  const nueva = (geo, m) => { const q = malla(geo, m); q.frustumCulled = false; g.add(q); return q; };
  const NP = 40; const NZ = 34; const gPalma = rejilla(NZ, NP, true); { const p = gPalma.attributes.position; for (let i = 0; i < NZ; i += 1) { const z = i === 0 ? -0.016 : i === NZ - 1 ? 0.104 : mez(-0.016, 0.104, (i / (NZ - 1)) ** 0.9); const [w, h] = secPalma(z); const c = i === 0 || i === NZ - 1 ? 0 : 1; for (let j = 0; j < NP; j += 1) { const a = (j / NP) * Math.PI * 2; const q = (v) => Math.sign(v) * Math.abs(v) ** (2 / EXP); p.setXYZ(i * NP + j, q(Math.sin(a)) * w * c, q(Math.cos(a)) * h * c, z); } } gPalma.computeVertexNormals(); }
  const mPalma = nueva(gPalma, mat); const pal0 = gPalma.attributes.position.array.slice(); const nor0 = gPalma.attributes.normal.array.slice();
  const matU = mate(new THREE.Color(mat.color).lerp(new THREE.Color('#f2a08c'), 0.42), { roughness: 0.62, specularIntensity: 0.25, envMapIntensity: 0.3 });
  /* dedo: un barrido con nudillos y yema; la uña es un trozo de su misma superficie, así nunca se despega */
  const NS = 62; const NA = 22; const UV = 12; const UH = 12;
  const crearDedo = () => { const geo = rejilla(NS, NA, true); const d = { geo, m: nueva(geo, mat), u: null, eje: [], radios: [] }; const gu = rejilla(UV, UH, false); d.u = nueva(gu, matU); d.u.castShadow = false; d.u.visible = uñas; return d; };
  /** centro(s) => [C, N, B]; radio(s, a); de s0 a fin; fundeHasta: hasta dónde se une a la palma */
  const ponerDedo = (d, { s0, L, rt, centro, radio, fundeHasta, k, real = false, uIni, uAng }) => {
    const fin = L + 0.75 * rt; const s1 = L - 0.35 * rt; const cierre = (s) => (s <= s1 ? 1 : Math.sqrt(Math.max(0, 1 - ((s - s1) / (fin - s1)) ** 2.3)));
    const sup = (s, a, extra = 0) => { const [C, N, B] = centro(Math.min(s, fin)); const r = radio(s, a) * cierre(s) + extra; return [C.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, C.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, C.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r]; };
    d.forma = { centro, s0, L, fin, radio: (s, a) => radio(s, a) * cierre(s) };
    const p = d.geo.attributes.position; const S = []; for (let i = 0; i < NS; i += 1) { const v = i / (NS - 1); const s = v < 0.78 ? mez(s0, s1, v / 0.78) : s1 + (fin - s1) * Math.sin(((v - 0.78) / 0.22) * Math.PI / 2); S.push(s); for (let j = 0; j < NA; j += 1) p.setXYZ(i * NA + j, ...sup(s, (j / NA) * Math.PI * 2)); }
    d.geo.computeVertexNormals(); d.eje = []; d.radios = []; for (let i = 0; i < NS && S[i] < fundeHasta; i += 2) { d.eje.push(centro(S[i])[0].clone()); d.radios.push(radio(S[i], 0.8)); }
    const propia = (x, y, z, h) => distCadena(d.eje, d.radios, x, y, z, h); const P0 = p.array.slice(); const n = d.geo.attributes.normal; const N0 = n.array.slice(); for (let i = 0; i < NS && S[i] < fundeHasta; i += 1) for (let j = 0; j < NA; j += 1) { const z = (i * NA + j) * 3; if (real) fundir(P0, N0, p.array, n.array, z, propia, distPalma, () => k); else { const e = distPalma(P0[z], P0[z + 1], P0[z + 2], gP); empalmarNormal(n.array, z, e, gP, k * suave((0.104 - P0[z + 2]) / 0.014) + 1e-6); } } if (real) alisarUnion(P0, p.array, n.array, NS, NA, { minimo: 0.0004 }); p.needsUpdate = n.needsUpdate = true;
    const q = d.u.geometry.attributes.position; const uFin = L + 0.52 * rt; for (let i = 0; i < UV; i += 1) for (let j = 0; j < UH; j += 1) { const v = i / (UV - 1); const h = (j / (UH - 1)) * 2 - 1; const an = uAng * Math.sqrt(Math.max(0.02, 1 - (1 - Math.min(1, v / 0.38)) ** 2)) * (1 - 0.10 * v); const s = mez(uIni, uFin - 0.16 * rt * h * h * v, v); const orilla = Math.min(1, (1 - Math.abs(h)) * 5, v * 6); q.setXYZ(i * UH + j, ...sup(s, h * an, mez(-0.0002, 0.0007, orilla) + 0.0005 * suave((v - 0.8) / 0.2))); } q.needsUpdate = true; d.u.geometry.computeVertexNormals();
  };
  const dedos = RAD.map(crearDedo); const pulgar = crearDedo();
  if (puño) g.add(crearTubo(puño, { seg: 12 }).poner([V3(0, 0, 0.02), V3(0, 0, -0.018)], [0.036, 0.033]));
  /** pose: nombre o { d, p }. Se puede mezclar hacia otra con (b, k). */
  let fina = null; let esFina = false; const gruesas = [mPalma, pulgar.m, ...dedos.map((d) => d.m)];
  raiz.poner = (a, b = null, k = 0) => {
    const A = typeof a === 'string' ? POSES_MANO[a] : a; const B = b ? (typeof b === 'string' ? POSES_MANO[b] : b) : A;
    dedos.forEach((d, i) => {
      const q = A.d[i].map((v, j) => mez(v, B.d[i][j], k)); const L = LARGO[i]; const R0 = RAD[i]; const s0 = -0.030; const sep = q[3]; const cerrado = (v) => (esFina ? mez(1, 0.62, suave(v / 1.4)) : 1); /* de cerca, la articulación doblada hace esquina: si no, el dedo parece una salchicha */ const dobla = (s, en, an) => suave((s - en) / an + 0.5); const ang = (s) => q[0] * dobla(s, 0, 0.022 * cerrado(q[0])) + q[1] * dobla(s, 0.44 * L, 0.019 * cerrado(q[1])) + q[2] * dobla(s, 0.75 * L, 0.015 * cerrado(q[2]));
      const NT = 90; const paso1 = (L * 1.2 - s0) / NT; const C = [V3()]; for (let n = 0; n < NT; n += 1) { const s = s0 + (n + 0.5) * paso1; const al = ang(s); C.push(C[n].clone().add(V3(Math.sin(sep) * Math.cos(al), -Math.sin(al), Math.cos(sep) * Math.cos(al)).multiplyScalar(paso1))); }
      const en = (s) => { const v = lim((s - s0) / paso1, 0, NT - 0.001); const n = Math.floor(v); return C[n].clone().lerp(C[n + 1], v - n); }; const corre = V3(...BASE[i]).sub(en(0)); const X = V3(Math.cos(sep), 0, -Math.sin(sep));
      const centro = (s) => { const al = ang(s); return [en(s).add(corre), V3(Math.sin(sep) * Math.sin(al), Math.cos(al), Math.cos(sep) * Math.sin(al)), X]; }; const h1 = 0.05 + 0.13 * Math.sin(Math.min(1.6, q[1]) / 2); const h2 = 0.03 + 0.12 * Math.sin(Math.min(1.6, q[2]) / 2); const h0 = 0.05 + 0.12 * Math.sin(Math.min(1.6, q[0]) / 2);
      const radio = (s, a) => { const u = s / L; const c = Math.cos(a); const r = R0 * curva(GRUESO, u) * (esFina ? 1 - 0.045 * gauss(u - 0.25, 0.10) - 0.05 * gauss(u - 0.60, 0.07) + 0.045 * gauss(u - 0.44, 0.06) + 0.03 * gauss(u - 0.75, 0.05) : 1); let e = 1; if (c > 0) e += c * (h0 * gauss(u, 0.11) + h1 * gauss(u - 0.44, 0.065) + h2 * gauss(u - 0.75, 0.05) - 0.05 * gauss(u - 0.92, 0.08) - 0.045 * (gauss(u - 0.415, 0.016) + gauss(u - 0.465, 0.016)) * (1 - 0.6 * lim(q[1])) - 0.035 * gauss(u - 0.75, 0.018)); /* arrugas del nudillo: se estiran al doblar */ else e -= c * (0.10 * gauss(u - 0.90, 0.08) + 0.05 * gauss(u - 0.60, 0.06) + 0.07 * gauss(u - 0.24, 0.10) - 0.05 * gauss(u - 0.44, 0.03) + 0.060 * gauss(u - 0.44, 0.016) + 0.055 * gauss(u - 0.75, 0.016) + 0.050 * gauss(u - 0.12, 0.018)); /* pliegues por dentro */ return r * e * (1 + 0.03 * Math.sin(a) ** 2 * (gauss(u - 0.44, 0.07) + gauss(u - 0.75, 0.06))); };
      d.u.visible = uñas && !(esFina && a === 'señala' && i > 0); ponerDedo(d, { s0, L, rt: R0 * 0.80, centro, radio, fundeHasta: 0.30 * L, k: 0.012, uIni: 0.845 * L, uAng: 0.98 });
    });
    const d = A.p.map((v, i) => V3(...v).lerp(V3(...B.p[i]), k).normalize()); const o = V3(0.029, -0.008, 0.026); const m = o.clone().addScaledVector(d[0], 0.046); const f = m.clone().addScaledVector(d[1], 0.045);
    const cv = new THREE.CatmullRomCurve3([V3(0.010, -0.005, 0.002), o, o.clone().lerp(m, 0.55), m, m.clone().lerp(f, 0.5), f, f.clone().addScaledVector(d[1], 0.02)], false, 'centripetal'); cv.arcLengthDivisions = 120; const total = cv.getLength(); const L = total - 0.02; const fuera = d[0].clone().sub(d[1]).add(V3(0, 0.3 * Math.max(0, d[1].z), 0)); // la uña va por fuera del doblez
    const centro = (s) => { const u = lim(s / total); const C = cv.getPointAt(u); const T = cv.getTangentAt(u); const N = fuera.clone().addScaledVector(T, -fuera.dot(T)).normalize(); return [C, N, N.clone().cross(T)]; };
    const radio = (s, a) => { const u = s / L; const c = Math.cos(a); return curva(GRUESO_P, u) * (1 + 0.07 * Math.sin(a) ** 2 * suave((u - 0.5) / 0.3) + Math.max(0, c) * (0.09 * gauss(u - 0.60, 0.06) - 0.10 * suave((u - 0.72) / 0.12)) + Math.max(0, -c) * 0.10 * gauss(u - 0.88, 0.09)); };
    pulgar.u.visible = uñas && !(esFina && a === 'señala'); /* va escondido bajo los dedos: su uña asomaba entre ellos */
    ponerDedo(pulgar, { s0: 0, L, rt: 0.0128, centro, radio, fundeHasta: 0.52 * L, k: 0.018, real: true, uIni: 0.845 * L, uAng: 1.02 });
    /* la palma sube hacia los nudillos y hacia la base del pulgar */
    const P = gPalma.attributes.position; const N = gPalma.attributes.normal; const g2 = [0, 0, 0]; const cerca = (x, y, z, gr) => distCadena(pulgar.eje, pulgar.radios, x, y, z, gr);
    for (let i = 0; i < NZ * NP; i += 1) { const z = i * 3; fundir(pal0, nor0, P.array, N.array, z, distPalma, cerca, () => 0.018); } alisarUnion(pal0, P.array, N.array, NZ, NP, { minimo: 0.0004 }); for (let i = 0; i < NZ * NP; i += 1) { const z = i * 3; if (pal0[z + 2] > 0.06) for (const q of dedos) { const e = distCadena(q.eje, q.radios, pal0[z], pal0[z + 1], pal0[z + 2], g2); empalmarNormal(N.array, z, e, g2, 0.007); } } P.needsUpdate = N.needsUpdate = true;
    return raiz;
  };
  /** Primer plano: cambia las mallas sueltas por una piel única (mano_fina.js). Se pide en `posar` con `fina: true`; llama antes de `poner`. */
  raiz.afinar = (v) => { esFina = v; if (v && !fina) { fina = crearPielFina(mat, PALMA, EXP); g.add(fina); } if (fina) fina.visible = v; for (const m of gruesas) m.visible = !v; return raiz; };
  const tejerFina = (carne) => {
    raiz.updateMatrix(); g.updateMatrix(); const inv = raiz.matrix.clone().multiply(g.matrix).invert(); const e = 1 / escala / raiz.scale.y; const eje = []; const rad = []; carne.eje.forEach((p, i) => { const v = p.clone().applyMatrix4(inv); if (v.length() < 0.24) { eje.push(v); rad.push(carne.radios[i] * e); } });
    fina.tejer(dedos.map((d) => d.forma), pulgar.forma, eje, rad, BASE);
    /* bajo la piel única, el tubo del brazo adelgaza: así no asoma */ const q = carne.geometry.attributes.position; const cols = 27; const v = V3(); const M = inv.clone().invert(); const c = V3(); for (let i = 0; i < q.count / cols; i += 1) { c.set(0, 0, 0); for (let j = 0; j < cols - 1; j += 1) c.add(v.fromBufferAttribute(q, i * cols + j)); c.divideScalar(cols - 1); const d = c.clone().applyMatrix4(inv).dot(fina.haciaBrazo); const k = 1 - 0.10 * suave((fina.CORTE - 0.003 - d) / 0.03) - 0.40 * suave((0.055 - d) / 0.045); if (k < 1) for (let j = 0; j < cols; j += 1) { v.fromBufferAttribute(q, i * cols + j).sub(c).multiplyScalar(k).add(c); q.setXYZ(i * cols + j, v.x, v.y, v.z); } } q.needsUpdate = true; return raiz;
  };
  /** Une la mano al antebrazo ya posado (tubo `carne`, hermano de la mano): los dos comparten la misma piel y la muñeca no deja escalón. */
  raiz.unir = (carne) => {
    if (esFina) return tejerFina(carne); raiz.updateMatrix(); g.updateMatrix(); const M = raiz.matrix.clone().multiply(g.matrix); const inv = M.clone().invert(); const v = V3(); const e = 1 / escala / raiz.scale.y; const eje = []; const rad = [];
    carne.eje.forEach((p, i) => { v.copy(p).applyMatrix4(inv); if (v.length() < 0.20) { eje.push(v.clone()); rad.push(carne.radios[i] * e); } }); if (eje.length < 2) return raiz;
    const brazo = (x, y, z, h) => distCadena(eje, rad, x, y, z, h); const h2 = [0, 0, 0]; const palma = (x, y, z, h) => { const a = distPalma(x, y, z, h); const b = distCadena(pulgar.eje, pulgar.radios, x, y, z, h2); if (b < a) { h[0] = h2[0]; h[1] = h2[1]; h[2] = h2[2]; return b; } return a; };
    const ancho = (x, y, z) => 0.042 * suave((0.080 - z) / 0.055) + 1e-5; // la unión se apaga antes de los nudillos
    { const p = gPalma.attributes.position; const n = gPalma.attributes.normal; const A = p.array.slice(); const B = n.array.slice(); for (let i = 0; i < NZ * NP; i += 1) if (A[i * 3 + 2] < 0.080) fundir(A, B, p.array, n.array, i * 3, distPalma, brazo, ancho); alisarUnion(A, p.array, n.array, NZ, NP, { minimo: 0.0003 }); }
    { const p = pulgar.geo.attributes.position; const n = pulgar.geo.attributes.normal; const A = p.array.slice(); const B = n.array.slice(); const propia = (x, y, z, h) => distCadena(pulgar.eje, pulgar.radios, x, y, z, h); for (let i = 0; i < NS * NA * 0.45; i += 1) fundir(A, B, p.array, n.array, i * 3, propia, brazo, ancho); }
    { const q = carne.geometry.attributes; const n = q.position.count; const cols = 27; const A = new Float32Array(n * 3); const B = new Float32Array(n * 3); for (let i = 0; i < n; i += 1) { v.fromBufferAttribute(q.position, i).applyMatrix4(inv); A.set([v.x, v.y, v.z], i * 3); v.fromBufferAttribute(q.normal, i).transformDirection(inv); B.set([v.x, v.y, v.z], i * 3); } const C = A.slice(); const D = B.slice();
      for (let i = 0; i < n; i += 1) if (Math.hypot(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]) < 0.10) fundir(A, B, C, D, i * 3, brazo, palma, ancho); alisarUnion(A, C, D, n / cols, cols, { doble: true, minimo: 0.0003 });
      for (let i = 0; i < n; i += 1) { const k = i * 3; if (C[k] === A[k] && C[k + 1] === A[k + 1] && D[k] === B[k]) continue; v.set(C[k], C[k + 1], C[k + 2]).applyMatrix4(M); q.position.setXYZ(i, v.x, v.y, v.z); v.set(D[k], D[k + 1], D[k + 2]).transformDirection(M); q.normal.setXYZ(i, v.x, v.y, v.z); } q.position.needsUpdate = q.normal.needsUpdate = true; }
    gPalma.attributes.position.needsUpdate = gPalma.attributes.normal.needsUpdate = true; return raiz;
  };
  /** Orienta la mano: hacia dónde apuntan los dedos y hacia dónde mira la palma. */
  raiz.orientar = (dedosHacia, palmaHacia) => { const Z = dedosHacia.clone().normalize(); const Y = palmaHacia.clone().multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); raiz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)); return raiz; };
  raiz.interior = g; raiz.palma = mPalma; raiz.poner('relajada');
  return raiz;
}
