// Cabeza, oreja izquierda y pelo. Mira hacia −X; el oído está en el origen, +Y arriba y +Z hacia afuera.
import * as THREE from 'three';
import { une, resta, elipsoide, capsula, curva, cordon, malla, repintar, piel, lim, mez, paso } from './escultor.js';

/* -------------------------------------------------------------- volumen de la cabeza */
export const OJO = [-7.35, 2.25, 3.1];
// Líneas de una cara vivida: patas de gallo, frente y ojera. Finas, sin caricatura.
const LINEAS = [[-6.55, 2.35, 4.7, -5.3, 3.2, 5.6], [-6.5, 2.0, 4.75, -5.1, 2.1, 5.8], [-6.6, 1.65, 4.7, -5.3, 1.0, 5.7], [-9.0, 6.3, 0, -7.0, 6.5, 4.4], [-8.9, 7.5, 0, -7.2, 7.5, 3.8], [-8.6, 0.85, 2.3, -7.2, 0.75, 4.3]];
export function cabezaF(x, y, z0) {
  const z = Math.abs(z0);
  let d = elipsoide(x, y, z, [0.6, 5.2, 0], [9.9, 8.0, 7.3]);
  d = une(d, elipsoide(x, y, z, [-4.2, -1.2, 0], [5.0, 8.4, 5.7]), 3.2);
  d = une(d, capsula(x, y, z, [-0.4, -4.4, 4.2, 1.4], [-7.4, -7.9, 0.9, 1.3]), 3.0);
  d = une(d, elipsoide(x, y, z, [-8.2, -8.0, 0], [1.3, 1.2, 1.4]), 1.8);
  d = une(d, elipsoide(x, y, z, [-5.8, -1.0, 3.9], [2.3, 2.1, 1.9]), 2.2);
  d = une(d, capsula(x, y, z, [-8.2, 3.9, 1.0, 0.8], [-6.4, 4.2, 4.6, 0.7]), 1.6);
  d = une(d, capsula(x, y, z, [1.6, -3, 0, 5.0], [3.6, -20, 0, 5.4]), 3.0);
  d = une(d, capsula(x, y, z, [2.2, -1.6, 4.9, 1.0], [-1.2, -17, 2.0, 0.9]), 2.2); // músculo del cuello
  d = resta(d, elipsoide(x, y, z, [-9.6, 2.2, 3.1], [1.9, 1.15, 1.75]), 1.0);
  if (x < -4 && y > -0.5 && y < 5) { // párpados con su abertura; el globo va aparte
    const ex = x - OJO[0]; const ey = y - OJO[1]; const ez = z - OJO[2]; const R = Math.sqrt(ex * ex + ey * ey + ez * ez);
    d = une(d, R - 1.52, 0.3); const a = 0.34 * Math.sqrt(Math.max(0, 1 - (ez / 1.32) ** 2)); d = resta(d, Math.max(Math.abs(ey - 0.02 * ez) - a, Math.abs(ez) - 1.3, ex + 0.5, R - 2.4), 0.1);
    if (Math.abs(ez) < 1.6) d = resta(d, Math.max(Math.abs(R - 1.6) - 0.05, Math.abs(ey - 0.92 + 0.22 * ez * ez) - 0.05), 0.18);
  }
  if (x < -4.6) for (const l of LINEAS) d = resta(d, capsula(x, y, z, [l[0], l[1], l[2], -0.05], [l[3], l[4], l[5], -0.1]), 0.2);
  d = une(d, capsula(x, y, z, [-8.7, 3.2, 0, 0.62], [-11.3, -0.9, 0, 0.78]), 0.9);
  d = une(d, elipsoide(x, y, z, [-9.9, -1.2, 0.72], [1.0, 0.6, 0.6]), 0.8);
  d = une(d, elipsoide(x, y, z, [-8.45, -4.0, 0], [1.2, 0.55, 2.0]), 0.6);
  d = une(d, elipsoide(x, y, z, [-8.3, -4.95, 0], [1.2, 0.6, 1.7]), 0.5);
  d = resta(d, capsula(x, y, z, [-9.65, -4.5, 0, 0.0], [-8.0, -4.05, 2.5, -0.02]), 0.4);
  d = resta(d, capsula(x, y, z, [-8.9, -1.7, 2.3, 0.0], [-7.9, -4.4, 3.4, -0.1]), 0.7); // pliegue de la mejilla
  return d;
}
/** Altura de la piel bajo la oreja. */
export const Z0 = (() => { let z = 9; while (cabezaF(0, 0, z) > 0.005) z -= 0.005; return z; })();

/* -------------------------------------------------------------- volumen de la oreja */
const plano = (x) => 0.35 + 0.42 * (x + 0.95);
const helix = curva([[0.45, -0.02, -0.5, 0.05], [-0.1, 0.1, -0.12, 0.14], [-0.55, 0.36, 0.12, 0.19], [-0.98, 0.95, 0.3, 0.23], [-0.86, 2.0, 0.42, 0.26], [-0.1, 2.95, 0.5, 0.29], [0.9, 3.12, 0.5, 0.31], [1.72, 2.5, 0.42, 0.31], [2.08, 1.4, 0.32, 0.28], [2.0, 0.2, 0.24, 0.25], [1.7, -0.9, 0.16, 0.22], [1.3, -1.75, 0.08, 0.2], [0.98, -2.4, 0.03, 0.16], [0.6, -2.95, -0.02, 0.1]], 44).map(([x, y, h, r]) => [x, y, plano(x) + h, r]);
const antihelix = curva([[0.42, -1.3, 0.22, 0.2], [0.98, -0.8, 0.2, 0.25], [1.24, 0.1, 0.2, 0.27], [1.1, 0.95, 0.2, 0.27], [0.75, 1.55, 0.17, 0.27], [0.3, 2.25, 0.08, 0.22]], 20).map(([x, y, h, r]) => [x, y, plano(x) + h, r]);
const rama = curva([[0.95, 1.2, 0.18, 0.24], [0.3, 1.45, 0.12, 0.19], [-0.5, 1.5, 0.02, 0.14]], 8).map(([x, y, h, r]) => [x, y, plano(x) + h, r]);
const borde = curva([[-1.0, 1.0], [-0.86, 2.0], [-0.1, 2.95], [0.9, 3.12], [1.72, 2.5], [2.08, 1.4], [2.0, 0.2], [1.68, -0.9], [1.15, -1.9], [0.7, -2.5], [0, -2.6], [-0.6, -2.2], [-0.95, -1.4], [-1.1, -0.3], [-1.0, 1.0]], 56);
function dentro2D(x, y) { // distancia a la silueta de la oreja, negativa por dentro
  let d = 1e9; let s = 1;
  for (let i = 0, j = borde.length - 2; i < borde.length - 1; j = i, i += 1) {
    const a = borde[i]; const b = borde[j]; const ex = b[0] - a[0]; const ey = b[1] - a[1]; const wx = x - a[0]; const wy = y - a[1]; const h = lim((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)); d = Math.min(d, (wx - ex * h) ** 2 + (wy - ey * h) ** 2);
    const c1 = y >= a[1]; const c2 = y < b[1]; const c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}
/** Estira el lóbulo: `largo` en cm de más. Devuelve la altura del dibujo original para una altura real. */
const Y0 = -1.35;
export const bajar = (y, largo) => (y < Y0 ? y - largo * paso(0, 1.5, Y0 - y) : y);
const subir = (y, largo) => { if (y >= Y0 || !largo) return y; let u = y; for (let i = 0; i < 6; i += 1) u = y + largo * paso(0, 1.5, Y0 - u); return u; };
function orejaF(x, yReal, z, largo) {
  const y = subir(yReal, largo); const p = plano(x); const lejos = elipsoide(x, y, z, [0.45, 0, 0.6], [2.2, 3.9, 1.9]); if (lejos > 0.6) return lejos;
  const cx = (x - 0.12) / 1.0; const cy = (y + 0.25) / 1.12; const hondo = Math.exp(-((cx * cx + cy * cy) ** 1.6));
  let d = Math.max(dentro2D(x, y) + 0.1, (Math.abs(z - (p - 0.75 * hondo)) - 0.13) * 0.75);
  d = une(d, cordon(x, y, z, helix), 0.2);
  d = une(d, cordon(x, y, z, antihelix), 0.3); d = une(d, cordon(x, y, z, rama), 0.3);
  d = une(d, elipsoide(x, y, z, [0.38, -1.42, p + 0.12], [0.42, 0.3, 0.3]), 0.3);
  d = une(d, elipsoide(x, y, z, [0.12, -2.42, plano(0.12) + 0.08], [0.95, 0.92, 0.36]), 0.45);
  d = une(d, elipsoide(x, y, z, [0.05, 0.2, 0.0], [0.75, 1.8, 0.5]), 0.4); // raíz, por detrás
  return d;
}
export function conjuntoF(largo) {
  return (x, y, z) => {
    let d = cabezaF(x, y, z); const lz = z - Z0; if (x < -2.6 || x > 3.4 || y > 4.4 || y < -5.2 || lz < -1.5) return d;
    d = une(d, orejaF(x, y, lz, largo), 0.45);
    const canal = une(capsula(x, y, lz, [-0.5, -0.32, 0.25, 0.3], [-0.75, -0.2, -1.2, 0.3]), elipsoide(x, y, lz, [-0.2, -0.35, 0.18], [0.45, 0.5, 0.4]), 0.3);
    d = resta(d, canal, 0.28);
    d = une(d, elipsoide(x, y, lz, [-1.0, -0.38, 0.24], [0.36, 0.55, 0.34]), 0.6); // trago
    return d;
  };
}

/* -------------------------------------------------------------- color */
const PIELES = { mayor: { base: '#c58e70', rojo: '#bd5f4a', hueco: '#6e2c1e' }, joven: { base: '#d39a76', rojo: '#cf7257', hueco: '#7a3323' } };
/** Línea del pelo: positivo = cuero cabelludo. */
export function pelada(x, y) { return y - mez(mez(9.2, 5.0, paso(-9, -4.6, x)), mez(4.2, -5.0, paso(2.0, 5.0, x)), paso(-4.4, 1.2, x)); }
function pintar(edad, pelo) {
  const K = Object.fromEntries(Object.entries(PIELES[edad]).map(([k, v]) => [k, new THREE.Color(v)])); const P = new THREE.Color(pelo); const L = new THREE.Color('#a8453f');
  return (C, [x, y, z], n, s) => {
    const lz = Math.abs(z) - Z0; const enOreja = x > -2 && x < 3 && y < 4 && y > -4.6 && lz > -0.3 ? paso(0.22, 0.02, orejaF(x, y, lz, 0)) : 0;
    C.copy(K.base); const r = Math.max(enOreja * (0.28 + 0.3 * paso(0.9, 2.0, x) + 0.3 * paso(-1.6, -2.6, y)), 0.45 * Math.exp(-(((x + 6.6) / 2) ** 2 + ((y + 0.7) / 1.7) ** 2)), 0.5 * paso(-10.2, -11.6, x)); C.lerp(K.rojo, r);
    if (x < -8.6 && Math.abs(z) < 2.3 && y < -3.5 && y > -5.5) C.lerp(L, 0.6 * paso(2.3, 1.7, Math.abs(z)) * paso(0.95, 0.75, Math.abs(y + 4.47)));
    if (Math.hypot((x + 8.4) / 1.6, (y - 5.0 + 0.16 * (Math.abs(z) - 3.2) ** 2) / 0.3) < 1.4 && Math.abs(z) > 1.4 && Math.abs(z) < 5 && x < -6) C.lerp(P, 0.7);
    if (lz > -1.4 && lz < 0.6) C.lerp(K.hueco, 0.9 * Math.exp(-((((x + 0.52) / 0.42) ** 2 + ((y + 0.3) / 0.45) ** 2) ** 2))); C.lerp(K.hueco, 0.95 * (1 - s) ** 1.1); C.multiplyScalar(mez(0.45, 1, s)); C.lerp(P, (1 - enOreja) * paso(-0.15, 0.35, pelada(x, y)));
  };
}

/* -------------------------------------------------------------- pelo peinado hacia atrás, por detrás de la oreja */
const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function mechones(tonos, moño, cuantos = 1700) {
  const pos = []; const nor = []; const col = []; const ind = []; const C = new THREE.Color(); const T = tonos.map((c) => new THREE.Color(c)); const LADOS = 5; const SEG = 22;
  const LINEA = curva([[-8.6, 9.6, 0.4], [-7.4, 7.6, 4.0], [-5.4, 5.4, 6.0], [-3.4, 4.5, 6.6], [-1.6, 4.3, 6.6], [0.8, 4.1, 6.2], [2.9, 2.2, 5.8], [3.7, -0.4, 5.4], [5.0, -4.2, 3.6], [6.4, -5.4, 1.0]], 60);
  const empuja = (p, h) => { for (let k = 0; k < 5; k += 1) { const f = cabezaF(...p) - h; const e = 0.05; const g = [cabezaF(p[0] + e, p[1], p[2]) - f - h, cabezaF(p[0], p[1] + e, p[2]) - f - h, cabezaF(p[0], p[1], p[2] + e) - f - h]; const l = Math.hypot(...g) || 1; for (let i = 0; i < 3; i += 1) p[i] -= (f * g[i]) / l; } return p; };
  for (let m = 0; m < cuantos; m += 1) {
    const lado = m % 3 === 2 ? -1 : 1; const u = azar(m) ** 0.9; const q = LINEA[Math.min(60, Math.floor(u * 61))]; const atras = azar(m + 900) ** 1.5 * 0.55; const h0 = 0.06 + 0.42 * azar(m + 50); const r0 = 0.045 + 0.06 * azar(m + 70);
    const fin = [moño[0] - 1.2, moño[1] + (azar(m + 5) - 0.5) * 2.6, (azar(m + 8) - 0.2) * 1.6]; const c = [];
    for (let i = 0; i <= SEG; i += 1) { const k = mez(atras, 1, i / SEG); const p = [mez(q[0], fin[0], k) + 0.12 * Math.sin(m + k * 5), mez(q[1] + (azar(m + 3) - 0.5) * 0.5, fin[1], k) + Math.sin(k * Math.PI) * (0.9 * (q[1] > 0 ? 1 : 0.2)) + 0.1 * Math.cos(m * 2 + k * 6), mez(q[2] + 0.2, Math.max(0.1, fin[2]), k) + 2 * Math.min(1, q[2] / 4) * Math.sin(k * Math.PI)]; empuja(p, h0 * paso(0, 0.3, i / SEG + atras) + 0.0); c.push(p); }
    C.copy(T[Math.floor(azar(m + 20) * T.length)]); const b0 = pos.length / 3; let N = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i <= SEG; i += 1) {
      const a = new THREE.Vector3(...c[Math.max(0, i - 1)]); const t = new THREE.Vector3(...c[Math.min(SEG, i + 1)]).sub(a).normalize(); N = N.clone().addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N); const r = r0 * Math.min(1, 0.25 + (i / SEG) * 5);
      for (let j = 0; j < LADOS; j += 1) { const g = (j / LADOS) * Math.PI * 2; const d = N.clone().multiplyScalar(Math.cos(g)).addScaledVector(B, Math.sin(g)); pos.push(c[i][0] + d.x * r, c[i][1] + d.y * r, (c[i][2] + d.z * r) * lado); nor.push(d.x, d.y, d.z * lado); col.push(C.r, C.g, C.b); }
      if (i) for (let j = 0; j < LADOS; j += 1) { const a0 = b0 + (i - 1) * LADOS + j; const a1 = b0 + (i - 1) * LADOS + ((j + 1) % LADOS); if (lado > 0) ind.push(a0, a1, a0 + LADOS, a1, a1 + LADOS, a0 + LADOS); else ind.push(a0, a0 + LADOS, a1, a1, a0 + LADOS, a1 + LADOS); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ind); return g;
}

const sombreada = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
const TONOS = { mayor: ['#aaa7a6', '#c9c5c0', '#8d8988', '#b9b5b0', '#767272'], joven: ['#2b1710', '#3b2116', '#1f100b', '#4a2b1c'] }; const CUERO = { mayor: '#8f8b8a', joven: '#24130d' };
const MOÑO = [11.2, 3.4, 0]; let molde = null;
/** Las formas se esculpen una sola vez; cada edad solo cambia de color y de largo del lóbulo. */
function moldes() {
  if (molde) return molde; const color = pintar('mayor', CUERO.mayor); const MIN = [-2.4, -5.0, Z0 - 1.6]; const MAX = [3.3, 4.2, Z0 + 2.6];
  // La cabeza se hunde un poco bajo la zona fina de la oreja: ahí manda la otra malla.
  const bajo = (x, y, z) => { const k = paso(-2.3, -1.7, x) * paso(3.2, 2.6, x) * paso(-4.9, -4.3, y) * paso(4.1, 3.5, y); return cabezaF(x, y, z) + k * (0.16 + 2.2 * Math.exp(-((x + 0.5) ** 2 + (y + 0.25) ** 2) / 0.8)); };
  molde = { cara: malla(cabezaF, [-13, -11.5, -7.2], [-4.6, 13.2, 7.2], 0.15, color, { hueco: 1.2 }), nuca: malla(bajo, [-4.95, -21, -8.4], [11.4, 14, 8.4], 0.3, color, { hueco: 1.4 }), oreja: malla(conjuntoF(0), MIN, MAX, 0.062, color) };
  return molde;
}
/** Mujer inventada. `edad`: 'mayor' | 'joven'. `.lobulo(k)` 0 = como a los veinte, 1 = hoy. */
export function crearCabeza({ edad = 'mayor', largo = 0.7 } = {}) {
  const tonos = TONOS[edad]; const M = moldes(); const g = new THREE.Group(); const color = pintar(edad, CUERO[edad]); const mat = piel({ poro: edad === 'mayor' ? 0.02 : 0.01 });
  const geoDe = (k) => (edad === 'mayor' ? M[k] : repintar(M[k], color));
  g.add(sombreada(new THREE.Mesh(geoDe('cara'), mat)), sombreada(new THREE.Mesh(geoDe('nuca'), mat)));
  const geo = geoDe('oreja'); const matO = mat; g.add(sombreada(new THREE.Mesh(geo, matO))); const otra = sombreada(new THREE.Mesh(geo, matO)); otra.scale.z = -1; g.add(otra);
  const p0 = geo.attributes.position.array.slice(); const p1 = p0.slice(); for (let i = 0; i < p1.length; i += 3) { if (p1[i + 1] > Y0) continue; const k = paso(0.45, 0.05, orejaF(p1[i], p1[i + 1], p1[i + 2] - Z0, 0)) * paso(-0.35, 0.15, p1[i + 2] - Z0); p1[i + 1] = mez(p1[i + 1], bajar(p1[i + 1], largo), k); }
  g.lobulo = (k) => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 1) a[i] = p0[i] + (p1[i] - p0[i]) * k; geo.attributes.position.needsUpdate = true; };
  const matP = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, sheen: 0.4, sheenRoughness: 0.4, sheenColor: new THREE.Color(edad === 'mayor' ? '#ffffff' : '#8a5236') });
  g.add(sombreada(new THREE.Mesh(mechones(tonos, MOÑO), matP)));
  const nudo = new THREE.Group(); nudo.position.set(...MOÑO); for (let i = 0; i < 9; i += 1) { const t = sombreada(new THREE.Mesh(new THREE.TorusGeometry(1.55 - 0.1 * (i % 4), 0.62, 14, 40), new THREE.MeshPhysicalMaterial({ color: tonos[i % tonos.length], roughness: 0.45 }))); t.rotation.set(i * 0.7, i * 1.1, i * 0.5); nudo.add(t); } g.add(nudo);
  for (const s of [-1, 1]) { // globo, iris y pupila
    const o = new THREE.Group(); o.position.set(OJO[0], OJO[1], OJO[2] * s); const brillo = { roughness: 0.12, clearcoat: 1 }; o.add(new THREE.Mesh(new THREE.SphereGeometry(1.4, 40, 30), new THREE.MeshPhysicalMaterial({ color: '#e9dfd6', ...brillo })));
    for (const [a, r, c] of [[0.44, 1.412, '#3f2415'], [0.2, 1.42, '#080504']]) { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, a), new THREE.MeshPhysicalMaterial({ color: c, ...brillo })); d.rotation.z = Math.PI / 2; const mira = new THREE.Group(); mira.rotation.y = 0.2; mira.add(d); o.add(mira); }
    g.add(o);
  }
  return g;
}
