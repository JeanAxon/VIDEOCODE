// Pelo de cine animado: casquete con su línea de nacimiento y mechones grandes, planos y con vetas que siguen el peinado.
// Peinados: corto · lado · melena · media · mono · cola · trenzas · rizos · nino. Lo usa cabeza_cine.js.
import * as THREE from 'three';
import { V3, mez, lim, suave, gauss, mate, malla, azar } from './malla.js';

const G = Math.PI / 180;
const tramos = (x, p) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i += 1) if (x <= p[i][0]) return mez(p[i - 1][1], p[i][1], suave((x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]))); return p[p.length - 1][1]; };
/** Altura (grados) a la que nace el pelo según el lado: 0 frente, 90 oreja, 180 nuca. */
const LINEA = { hombre: [[0, 47], [28, 45], [48, 37], [62, 14], [76, -8], [84, -10], [92, 14], [108, 14], [122, -24], [180, -54]], mujer: [[0, 50], [25, 47], [48, 36], [66, 12], [80, 0], [96, 4], [118, -20], [180, -38]], nino: [[0, 42], [30, 40], [50, 30], [66, 8], [80, -2], [94, 12], [110, 10], [125, -18], [180, -36]] };

export function crearPeloCine(cab, peinado, color, { canas = null } = {}) {
  if (!peinado) return null; const g = new THREE.Group(); const { radio, CENTRO: O } = cab; const base = new THREE.Color(color).lerp(new THREE.Color('#8a5a3c'), 0.10); const claro = canas ? new THREE.Color(canas) : base.clone().lerp(new THREE.Color('#c98a55'), 0.22);
  const mat = mate('#ffffff', { roughness: 0.66, specularIntensity: 0.55, vertexColors: true, sheen: 0.30, sheenRoughness: 0.5, sheenColor: base.clone().lerp(new THREE.Color('#ffd2a8'), 0.45) });
  const P = []; const C = []; const I = []; let nb = 0;
  /** Punto sobre el cráneo: x de -1 a 1 (izquierda +), a: grados alrededor de la cabeza (0 cara, 90 coronilla, 180 nuca), h: separación. */
  const D = (x, a, h = 0) => { const q = Math.sqrt(Math.max(0, 1 - x * x)); const dx = x; const dy = q * Math.sin(a * G); const dz = q * Math.cos(a * G); const r = radio(dx, dy, dz) + h; return V3(O.x + dx * r, O.y + dy * r, O.z + dz * r); };
  /** Un mechón: cinta gruesa que se afila en la punta, con surcos a lo largo. */
  const mechon = (pts, ancho, grueso, { raiz = 0.45, punta = 0.02, seg = 34, semilla = nb, tuerce = 0 } = {}) => {
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const LA = 30; const tono = 0.80 + 0.34 * azar(semilla + 3); const veta = azar(semilla + 7); const c = V3(0, 0.02, -0.03); const v = V3();
    for (let i = 0; i <= seg; i += 1) {
      const u = i / seg; const p = cv.getPoint(u); const t = cv.getTangent(u); const n = v.copy(p).sub(c).clone(); if (p.y < -0.10) n.y *= 0.2; n.addScaledVector(t, -n.dot(t)).normalize(); const b = t.clone().cross(n); if (tuerce) { const a = tuerce * u; const n2 = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); b.multiplyScalar(Math.cos(a)).addScaledVector(n, -Math.sin(a)); n.copy(n2); }
      const f = mez(raiz, 1, suave(u / 0.28)) * mez(1, punta, suave((u - 0.40) / 0.60) ** 1.15);
      for (let k = 0; k < LA; k += 1) { const a = (k / LA) * Math.PI * 2; const ca = Math.cos(a); const sa = Math.sin(a); const surco = 1 + (0.09 * Math.cos(ca * 8 + veta * 6 + u * 2) + 0.05 * Math.cos(ca * 21 + veta * 9 + u * 3)) * Math.max(0, sa); const w = ancho * f * Math.sign(ca) * Math.abs(ca) ** 0.85; const h = grueso * mez(0.6, 1, f) * f ** 0.5 * sa * surco * (1 - 0.30 * ca * ca);
        P.push(p.x + b.x * w + n.x * h, p.y + b.y * w + n.y * h, p.z + b.z * w + n.z * h); const l = tono * (0.74 + 0.26 * Math.max(0, sa)) * (0.84 + 0.10 * Math.cos(ca * 8 + veta * 6 + u * 2) + 0.09 * Math.cos(ca * 21 + veta * 9 + u * 3)); const q = lim((canas ? 0.25 + 0.30 * veta : 0.35) * (0.4 + 0.6 * Math.sin(Math.PI * u))); C.push(mez(base.r, claro.r, q) * l, mez(base.g, claro.g, q) * l, mez(base.b, claro.b, q) * l);
        if (i < seg) { const k2 = (k + 1) % LA; const A = nb + i * LA + k; const B = nb + i * LA + k2; I.push(A, A + LA, B, B, A + LA, B + LA); } }
    }
    nb += (seg + 1) * LA;
  };
  const cerrar = () => { const q = new THREE.BufferGeometry(); q.setIndex(I); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.computeVertexNormals(); const m = malla(q, mat); m.userData.pelo = true; m.frustumCulled = false; g.add(m); };
  /* casquete: cuero cabelludo peinado, con el borde fundido en la piel */
  const casquete = (linea, alto = 0.022, rayas = 60) => {
    const NA = 200; const NE = 110; const p = []; const c = []; const ix = []; for (let j = 0; j <= NE; j += 1) for (let i = 0; i <= NA; i += 1) { const az = (i / NA) * 360 - 180; const el = -66 + (j / NE) * 156; const d = el - tramos(Math.abs(az), linea); const h = mez(-0.045, alto, suave((d + 4) / 11)) + 0.004 * Math.sin(az * G * rayas) * suave(d / 14) * Math.cos(el * G); const dx = Math.cos(el * G) * Math.sin(az * G); const dy = Math.sin(el * G); const dz = Math.cos(el * G) * Math.cos(az * G); const r = radio(dx, dy, dz) + h; p.push(O.x + dx * r, O.y + dy * r, O.z + dz * r); const l = 0.72 + 0.12 * Math.sin(az * G * rayas); c.push(base.r * l, base.g * l, base.b * l); if (i < NA && j < NE && d > -7) { /* sin esto seguía por dentro de la cara y asomaba por la boca */ const a = j * (NA + 1) + i; ix.push(a, a + 1, a + NA + 1, a + 1, a + NA + 2, a + NA + 1); } }
    const q = new THREE.BufferGeometry(); q.setIndex(ix); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); q.computeVertexNormals(); const m = malla(q, mat); m.userData.pelo = true; g.add(m);
  };
  const z = (i, k = 0) => azar(i * 1.7 + k) - 0.5; // desorden fijo

  if (peinado === 'corto') casquete(LINEA.hombre, 0.012, 50); // al ras: también es lo que asoma bajo un gorro
  else if (peinado === 'lado') { // copete hacia un lado: la primera fila se levanta y cae hacia atrás
    casquete(LINEA.hombre, 0.020, 70);
    // de atrás hacia delante, tres capas que nacen en la frente, suben y corren hacia atrás y a un lado
    for (const [a0, n, alza, largo] of [[118, 8, 0.030, 58], [86, 9, 0.046, 58], [49, 9, 0.088, 60]]) for (let i = 0; i < n; i += 1) { const k = i / (n - 1); const x = mez(0.60, -0.66, k); const alto = alza * (0.62 + 0.38 * Math.sin(Math.PI * lim(k * 0.8 + 0.12))) * (1 + 0.25 * z(i, a0)); const va = -0.16 - 0.06 * z(i, 2); mechon([D(x, a0 + 3 * z(i, 4), 0.006), D(x + va * 0.15, a0 + 6, alto), D(x + va * 0.6, a0 + largo * 0.42, alto * 0.92), D(x + va * 1.1, a0 + largo * 0.80, alto * 0.42 + 0.012), D(x + va * 1.4, a0 + largo * 1.05, 0.010)], 0.082, 0.032, { raiz: 0.42, punta: 0.10, semilla: i + a0 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i += 1) { const a = 44 + i * 16; mechon([D(s * 0.62, a, 0.014), D(s * 0.80, a + 5, 0.026), D(s * 0.93, a + 16, 0.018), D(s * 0.975, a + 40, 0.006)], 0.052, 0.018, { semilla: i + 40 * (s + 2) }); }
  } else if (peinado === 'nino') {
    casquete(LINEA.nino, 0.026, 40);
    for (let i = 0; i < 11; i += 1) { const x = -0.72 + i * 0.144; mechon([D(x * 0.35, 96, 0.030), D(x * 0.72, 72 + 6 * z(i), 0.056), D(x * 0.92, 50, 0.046), D(x + 0.09 + 0.05 * z(i, 3), 34 + 9 * Math.abs(x) + 7 * z(i, 5), 0.018)], 0.092, 0.034, { punta: 0.22, semilla: i }); }
    for (let f = 0; f < 4; f += 1) for (let i = 0; i < 9; i += 1) { const x = -0.86 + i * 0.215 + 0.05 * z(i + f * 9); const a = 92 + f * 24; mechon([D(x * 0.8, a - 16, 0.022), D(x, a, 0.056 + 0.02 * z(i, f)), D(x * 1.05, a + 20, 0.040), D(lim(x * 1.10, -0.98, 0.98), a + 36, 0.030)], 0.076, 0.032, { semilla: 60 + i + f * 9 }); }
    for (const [x, q] of [[-0.02, 0.055], [0.07, 0.075]]) { const o = D(x, 104, 0.02); mechon([o, o.clone().add(V3(x * 0.2, q * 0.6, 0.01)), o.clone().add(V3(x * 0.6 + 0.02, q, 0.06))], 0.050, 0.026, { semilla: q * 100 }); }
  } else if (peinado === 'melena' || peinado === 'media') {
    const corta = peinado === 'media'; casquete(LINEA.mujer, 0.020, 60); const fin = corta ? -0.36 : -0.74; const raya = 0.16;
    for (const s of [-1, 1]) for (let capa = 0; capa < 2; capa += 1) for (let i = 0; i < 11; i += 1) {
      const u = i / 10; const a = mez(54, 176, u) + capa * 5; const az = mez(62, 178, u ** 0.9) * G; const ab = corta ? 1.02 : 1; const rx = 0.385 * ab; const rz = 0.375; const e = 0.030 + 0.028 * (1 - capa); const x = s * Math.sin(az) * rx; const zz = Math.cos(az) * rz - 0.02; const on = 0.022 * Math.sin(i * 2.1 + capa * 1.7); const largo = fin + 0.09 * z(i + capa * 20 + (s + 1) * 50) + (corta ? 0 : 0.10 * (1 - u));
      const pts = [D(raya * (1 - 0.7 * u) + s * 0.015, a, 0.018), D(raya * (1 - 0.7 * u) + s * 0.30, mez(a, 90, 0.10), 0.046 + 0.022 * (1 - capa) + 0.022 * (1 - u)), D(s * 0.80, mez(46, 150, u), 0.046 + e * 0.3), V3(s * (Math.abs(x) + 0.052), 0.005, zz), V3(x * 1.13 + s * on, mez(0, largo, 0.42), zz * 0.98 + on)];
      if (corta) pts.push(V3(x * 1.10, mez(0, largo, 0.80), zz * 1.02), V3(x * 0.88, largo, zz * 0.88 + 0.02)); else pts.push(V3(x * 1.16 - s * on, mez(0, largo, 0.72), zz * 0.92 + 0.02 - on), V3(x * 1.00 + s * 0.02, largo, zz * 0.80 + 0.055)); mechon(pts, corta ? 0.088 : 0.092, 0.038, { raiz: 0.40, punta: corta ? 0.20 : 0.05, seg: 46, semilla: i + capa * 11 + (s + 1) * 30 });
    }
    for (const s of [-1, 1]) mechon([D(raya + s * 0.01, 53, 0.020), D(raya + s * 0.24, 50, 0.066), D(s * 0.66, 35, 0.058), V3(s * 0.352, -0.02, 0.175), V3(s * 0.352, corta ? -0.20 : -0.26, 0.165), V3(s * 0.315, corta ? -0.33 : -0.50, 0.185)], 0.058, 0.030, { raiz: 0.35, seg: 40, semilla: 90 + s }); // mechón que enmarca la cara
  } else if (peinado === 'mono' || peinado === 'cola' || peinado === 'trenzas') {
    casquete(peinado === 'trenzas' ? LINEA.nino : LINEA.mujer, 0.022, 50); const alto = peinado === 'mono' ? V3(0, 0.47, -0.17) : V3(0, 0.36, -0.33);
    if (peinado !== 'trenzas') {
      for (let i = 0; i < 26; i += 1) { const az = (i / 26) * 360 - 180; const el = tramos(Math.abs(az), LINEA.mujer) + 1; const x = Math.cos(el * G) * Math.sin(az * G); const y = Math.sin(el * G); const zz = Math.cos(el * G) * Math.cos(az * G); const at = (k) => { const v = V3(mez(x, alto.x, k), mez(y, (alto.y - O.y) / 0.42, k), mez(zz, alto.z / 0.42, k)).normalize(); const r = radio(v.x, v.y, v.z) - 0.012 + 0.036 * suave(k / 0.16) + 0.022 * Math.sin(Math.PI * k); return V3(O.x + v.x * r, O.y + v.y * r, O.z + v.z * r); }; mechon([at(0), at(0.33), at(0.66), alto.clone()], 0.092, 0.026, { raiz: 0.80, punta: 0.40, semilla: i }); }
      if (peinado === 'mono') for (let i = 0; i < 9; i += 1) { const a0 = (i / 9) * Math.PI * 2; mechon(Array.from({ length: 7 }, (_, k) => { const a = a0 + k * 0.42; const e = -0.9 + k * 0.42; return V3(alto.x + Math.cos(a) * Math.cos(e) * 0.118, alto.y + 0.055 + Math.sin(e) * 0.105, alto.z + Math.sin(a) * Math.cos(e) * 0.118); }), 0.056, 0.030, { raiz: 0.6, punta: 0.3, semilla: 50 + i }); }
      else for (let i = 0; i < 9; i += 1) { const a = (i / 9) * Math.PI * 2; const c = Math.cos(a); const q = Math.sin(a); mechon([alto.clone().add(V3(c * 0.02, q * 0.02, 0)), alto.clone().add(V3(c * 0.07, 0.10 + q * 0.03, -0.11)), alto.clone().add(V3(c * 0.10, -0.08 + q * 0.03, -0.20 + q * 0.03)), alto.clone().add(V3(c * 0.09, -0.36, -0.15 + q * 0.05)), alto.clone().add(V3(c * 0.03 + 0.02, -0.62 + 0.05 * z(i), -0.10))], 0.062, 0.036, { raiz: 0.5, seg: 40, semilla: 70 + i }); }
      const lazo = malla(new THREE.TorusGeometry(peinado === 'mono' ? 0.092 : 0.052, 0.020, 12, 36), mate(peinado === 'mono' ? '#74409a' : '#e2573a', { roughness: 0.7 })); lazo.position.copy(alto); if (peinado === 'mono') lazo.rotation.x = 1.25; else { lazo.rotation.x = -0.5; lazo.position.z -= 0.02; } g.add(lazo);
    } else {
      for (const s of [-1, 1]) { for (let i = 0; i < 10; i += 1) { const a = 50 + i * 13; const nudo = V3(s * 0.385, -0.085, -0.045); mechon([D(s * 0.03, a, 0.018), D(s * 0.36, mez(a, 90, 0.05), 0.050), D(s * 0.80, mez(38, 152, i / 9), 0.040), nudo.clone().add(V3(0, 0.02, 0.02 * (4.5 - i) / 4))], 0.076, 0.030, { raiz: 0.5, punta: 0.35, semilla: i + (s + 1) * 20 }); }
        for (let j = 0; j < 3; j += 1) mechon(Array.from({ length: 30 }, (_, i) => { const k = i / 29; const q = -s * (k * 2.7 + j / 3) * Math.PI * 2; const f = mez(1.1, 0.70, k) * Math.min(1, 0.4 + k * 5); return V3(s * (0.392 + 0.055 * Math.sin(k * 2.2)) + 0.040 * f * Math.sin(q), -0.09 - 0.42 * k, -0.045 + 0.13 * k + 0.028 * f * Math.sin(2 * q)); }), 0.044, 0.036, { raiz: 0.9, punta: 0.6, seg: 110, semilla: 70 + j });
        const fin = V3(s * 0.437, -0.52, 0.088); for (let i = 0; i < 4; i += 1) mechon([fin, fin.clone().add(V3(s * 0.012 + 0.02 * z(i), -0.05, 0.02 * z(i, 2))), fin.clone().add(V3(0.05 * z(i, 4), -0.12, 0.03 * z(i, 6)))], 0.032, 0.026, { raiz: 0.8, semilla: 90 + i }); const li = malla(new THREE.TorusGeometry(0.036, 0.014, 10, 30), mate('#8a4bb5', { roughness: 0.7 })); li.rotation.x = Math.PI / 2; li.position.copy(fin); g.add(li); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i += 1) mechon([D(s * 0.03, 58, 0.022), D(s * (0.26 + 0.12 * i), 56 - 2 * i, 0.056), D(s * (0.56 + 0.12 * i), 36 - 5 * i, 0.028)], 0.060, 0.024, { semilla: 110 + i + s }); // flequillo abierto
    }
  } else if (peinado === 'rizos') { // rizos gordos: espirales que se leen de lejos, no granos
    casquete(LINEA.hombre, 0.030, 20); const TOT = 340; for (let i = 0; i < TOT; i += 1) { const y = 1 - 2 * (i + 0.5) / TOT; const a = i * 2.39996; const q = Math.sqrt(1 - y * y); const n = V3(Math.cos(a) * q, y, Math.sin(a) * q); const az = Math.abs(Math.atan2(n.x, n.z)) / G; const el = Math.asin(y) / G; const d = el - tramos(az, LINEA.hombre); if (d < 5) continue; const cima = suave((el - 10) / 45); const r = radio(n.x, n.y, n.z) + 0.018; const o = V3(O.x + n.x * r, O.y + n.y * r, O.z + n.z * r); const t = V3(z(i), 0.2 + z(i, 2), z(i, 4)); t.addScaledVector(n, -t.dot(n)).normalize(); const b = n.clone().cross(t); const R = mez(0.020, 0.041, cima) * (0.85 + 0.4 * azar(i)); const al = mez(0.022, 0.070, cima); const giro = azar(i + 9) > 0.5 ? 1 : -1; mechon(Array.from({ length: 8 }, (_, k) => { const u = k / 7; const w = giro * u * 6.2 + i; const f = R * (1 - 0.45 * u); return o.clone().addScaledVector(n, al * u).addScaledVector(t, Math.cos(w) * f).addScaledVector(b, Math.sin(w) * f); }), mez(0.015, 0.027, cima), mez(0.013, 0.024, cima), { raiz: 0.7, punta: 0.55, seg: 18, semilla: i }); }
  }
  cerrar(); return g;
}
