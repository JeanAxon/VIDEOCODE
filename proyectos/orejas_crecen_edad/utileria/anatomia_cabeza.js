// Cabeza de Julián, inventado, unos 55 años. Mira hacia −X; el oído izquierdo está en x = 0, y = 0, z = Z0. En cm.
// Se esculpe con la boca y los párpados entreabiertos: los gestos (gestos.js) los cierran o los abren.
import * as THREE from 'three';
import { azar, une, funde, resta, elipsoide, capsula, curva, cordon, ruido, ocluye, lim, mez, paso } from './escultor.js';
import { pabellonF, conOreja, conductoF } from './anatomia_oreja.js';

export const OJO = [-7.3, 2.15, 3.2]; export const R_OJO = 1.42; export const R_PARPADO = 1.57; export const MEDIO_OJO = 1.42;
/** Ángulo del borde de cada párpado según lo lejos del centro (u de −1, junto a la nariz, a 1). */
export const bordeArriba = (u) => 0.33 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.1 * u) - 0.05 * u; export const bordeAbajo = (u) => -0.25 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + 0.14 * u) - 0.05 * u;
export const BOCA = { y: -4.55, ancho: 2.4, medio: 0.25 };
/** Hasta dónde entra la piel por la boca: más adentro sigue el saco (boca.js). */
export const xLabio = (z) => -9.5 + 0.184 * z * z; export const corteBoca = (z) => xLabio(z) + 0.5;
export const lineaBoca = (z) => BOCA.y + 0.1 * (z / BOCA.ancho) ** 2; const perfilBoca = (z) => Math.sqrt(Math.max(0, 1 - (z / BOCA.ancho) ** 2)); export { perfilBoca };

/** Cara desenrollada: `a` son los cm que separan de la nariz siguiendo la piel. */
export const desenrolla = (x, z) => Math.atan2(Math.abs(z), -(x + 1)) * 8;
const lejosDe = (a, y, L) => { let d = 1e9; for (let i = 0; i < L.length - 1; i += 1) { const [ax, ay] = L[i]; const bx = L[i + 1][0] - ax; const by = L[i + 1][1] - ay; const h = lim(((a - ax) * bx + (y - ay) * by) / (bx * bx + by * by)); d = Math.min(d, Math.hypot(a - ax - bx * h, y - ay - by * h)); } return d; };
export const PLIEGUES = {
  mejilla: curva([[2.0, -1.0], [2.75, -2.3], [3.3, -3.8], [3.45, -5.0]], 10), ojera: curva([[1.75, 1.35], [2.6, 0.5], [3.7, 0.35], [4.7, 0.95]], 10), menton: curva([[0, -6.15], [1.0, -6.3], [1.9, -6.7]], 6),
  patas: [curva([[5.3, 2.5], [6.0, 2.95], [6.6, 3.45]], 6), curva([[5.45, 2.1], [6.2, 2.2], [6.95, 2.1]], 6), curva([[5.3, 1.7], [6.0, 1.3], [6.5, 0.75]], 6)], frente: [5.75, 6.75, 7.7],
};
export const surco = (a, y, L, ancho) => Math.exp(-((lejosDe(a, y, L) / ancho) ** 2));
const LABIO_ARRIBA = curva([[-8.35, -4.44, -2.45, 0.14], [-9.05, -4.2, -1.5, 0.2], [-9.52, -3.98, -0.45, 0.3], [-9.5, -4.03, 0, 0.27], [-9.52, -3.98, 0.45, 0.3], [-9.05, -4.2, 1.5, 0.2], [-8.35, -4.44, 2.45, 0.14]], 24);
const LABIO_ABAJO = curva([[-8.38, -4.52, -2.45, 0.19], [-8.97, -4.99, -1.5, 0.3], [-9.3, -5.16, -0.5, 0.36], [-9.32, -5.18, 0, 0.36], [-9.3, -5.16, 0.5, 0.36], [-8.97, -4.99, 1.5, 0.3], [-8.38, -4.52, 2.45, 0.19]], 24);

/** Cráneo solo, para plantar y peinar el pelo sin gastar de más. */
export function craneoF(x, y, z0) {
  const z = Math.abs(z0); let d = elipsoide(x, y, z, [0.6, 5.0, 0], [9.7, 7.9, 7.25]); d = une(d, elipsoide(x, y, z, [-3.7, 4.9, 0], [5.5, 5.4, 5.9]), 1.6); d = une(d, capsula(x, y, z, [1.7, -3, 0, 4.05], [3.6, -20, 0, 5.85]), 3.0); return d;
}
const TENDON = curva([[2.0, -2, 4.7, 0.75], [-0.1, -9.5, 3.45, 0.7], [-2.1, -17.5, 1.5, 0.7]], 8); // del hueso tras la oreja al esternón
export function cabezaF(x, y, z0) {
  const z = Math.sqrt(z0 * z0 + 0.5 * paso(-8.8, -11, y)); // en el cuello la simetría se redondea: sin arista al centro
  let d = craneoF(x, y, z);
  d = funde(d, elipsoide(x, y, z, [-4.0, -1.4, 0], [4.7, 8.0, 5.4]), 2.4);
  d = funde(d, capsula(x, y, z, [-0.9, -4.9, 4.55, 0.95], [-6.9, -7.9, 1.6, 1.0]), 3.0); // mandíbula
  d = funde(d, elipsoide(x, y, z, [-7.75, -7.75, 0], [1.25, 1.25, 1.75]), 1.9); // mentón
  d = funde(d, elipsoide(x, y, z, [-5.9, -0.35, 4.2], [1.9, 1.3, 1.5]), 2.4); d = funde(d, capsula(x, y, z, [-5.0, -0.1, 5.1, 0.5], [-1.8, 0.4, 6.1, 0.4]), 2.4); // pómulo
  d = funde(d, elipsoide(x, y, z, [-2.7, -3.7, 4.5], [2.1, 3.3, 1.5]), 1.8); // masetero: rellena el hueco delante de la oreja
  d = funde(d, elipsoide(x, y, z, [-6.2, -2.8, 3.0], [2.1, 2.2, 1.9]), 2.4);
  d = funde(d, elipsoide(x, y, z, [-5.3, -6.7, 3.3], [1.2, 1.2, 0.9]), 2.4); // la mejilla ya cede un poco sobre la mandíbula
  d = funde(d, elipsoide(x, y, z, [-7.3, -4.4, 0], [1.75, 2.5, 2.8]), 2.0); // relieve de la dentadura
  if (y < 1) d = funde(d, cordon(x, y, z, TENDON), 0.9); d = funde(d, elipsoide(x, y, z, [-2.2, -12.4, 0], [0.95, 1.2, 0.9]), 1.3); // cuello y nuez
  if (y < -9 && y > -17) d += 0.035 * Math.exp(-(((y + 11.4 + 0.05 * z * z) / 0.28) ** 2)) + 0.028 * Math.exp(-(((y + 13.7 + 0.035 * z * z + 0.2 * ruido(z0 * 0.5, 3, x * 0.4)) / 0.22) ** 2)) * paso(6, 3, x);
  if (x > -3.2) { return d + 0.03 * ruido(x * 0.7, y * 0.7, z0 * 0.7); }
  d = funde(d, capsula(x, y, z, [-8.6, 3.6, 1.0, 0.5], [-6.9, 3.95, 4.6, 0.5]), 1.9); // hueso de la ceja
  d = resta(d, elipsoide(x, y, z, [-9.8, 2.0, 3.2], [1.95, 1.2, 1.85]), 1.6);
  // Nariz de caballete algo alto y punta redonda.
  d = funde(d, une(elipsoide(x, y, z, [-9.0, -0.1, 0], [1.75, 2.1, 0.98]), capsula(x, y, z, [-8.7, 2.6, 0, 0.75], [-9.6, -0.6, 0, 0.95]), 0.8), 1.1); // costados: la nariz nace de la cara
  d = funde(d, cordon(x, y, z, NARIZ), 1.1); d = funde(d, elipsoide(x, y, z, [-11.0, -0.95, 0], [0.62, 0.56, 0.62]), 0.55);
  d = funde(d, elipsoide(x, y, z, [-9.6, -1.25, 1.06], [0.86, 0.6, 0.42]), 0.95); // aleta: nace de la punta, no es una bola
  if (z > 0.6 && y > -1.7) d += 0.04 * Math.exp(-(((Math.hypot((x + 9.72) / 0.86, (y + 1.28) / 0.74) - 1.12) / 0.2) ** 2)) * paso(-1.65, -1.2, y) * paso(0.6, 0.95, z);
  d = funde(d, capsula(x, y, z, [-10.8, -1.45, 0, 0.26], [-9.2, -1.9, 0, 0.3]), 0.6);
  d = funde(d, elipsoide(x, y, z, [-7.35, 0.35, 3.5], [0.95, 1.0, 1.7]), 1.1); // la mejilla llega hasta el párpado: sin bolsa colgante
  // Párpados: una funda sobre el globo, con su abertura, su pliegue y la bolsa de abajo.
  const ex = x - OJO[0]; const ey = y - OJO[1]; const ez = z - OJO[2]; const r = Math.hypot(ex, ey, ez);
  if (r < 3.4) {
    d = funde(d, r - R_PARPADO, 0.75); d = funde(d, elipsoide(x, y, z, [-8.05, 3.25, 3.6], [0.55, 0.42, 1.5]), 1.1); d = funde(d, elipsoide(x, y, z, [-8.15, 0.95, 3.2], [0.26, 0.34, 1.2]), 0.8);
    const el = Math.atan2(ey, -ex); const u = lim(ez / MEDIO_OJO, -1, 1); d += 0.1 * Math.exp(-(((el - 0.66 + 0.16 * u * u) / 0.07) ** 2)) * paso(1.2, 0.75, Math.abs(ez / 1.5)) * (ex < 0 ? 1 : 0);
    d = resta(d, Math.max(el - bordeArriba(u), bordeAbajo(u) - el, (Math.abs(ez) - MEDIO_OJO) * 0.7, (ex + 0.4) / R_PARPADO, r / R_PARPADO - 1.6) * R_PARPADO, 0.07);
    d = funde(d, elipsoide(x, y, z, [-8.3, 2.06, 1.93], [0.16, 0.12, 0.2]), 0.2); // lagrimal
  }
  if (y > -9 && y < -2.4 && Math.abs(z) < 4.2) {
    d += 0.09 * Math.exp(-((z / 0.3) ** 2)) * paso(-3.75, -3.2, y) * paso(-2.0, -2.6, y);
    d = funde(d, cordon(x, y, z0, LABIO_ARRIBA), 0.4); d = funde(d, cordon(x, y, z0, LABIO_ABAJO), 0.45);
    const hueco = Math.max(Math.abs(y - lineaBoca(z)) - BOCA.medio * perfilBoca(z), z - BOCA.ancho, x + 7.0); d = resta(d, hueco, 0.12);
  }
  d = resta(d, fosaF(x, y, z), 0.14); // fosas
  const a = desenrolla(x, z); const P = PLIEGUES;
  if (y < 0) { d += 0.13 * surco(a, y, P.mejilla, 0.36) - 0.1 * surco(a - 0.75, y, P.mejilla, 0.6) + 0.12 * surco(a, y, P.menton, 0.5); d += 0.06 * Math.exp(-(((z - 1.55) / 0.22) ** 2 + ((y + 1.1) / 0.7) ** 2)); }
  else { d += 0.035 * surco(a, y, P.ojera, 0.3); for (const l of P.patas) d += 0.02 * surco(a, y, l, 0.1); for (const h of P.frente) d += 0.024 * Math.exp(-(((y - h - 0.12 * Math.sin(a * 0.9 + h) - 0.08 * ruido(a * 1.3, h * 3, 2)) / 0.13) ** 2)) * paso(5.4, 3.2, a) * (0.7 + 0.5 * ruido(a * 0.8 + h, h, z0 > 0 ? 1 : 5)); d += 0.02 * Math.exp(-(((z - 0.45 - 0.05 * (y - 4)) / 0.13) ** 2 + ((y - 4.1) / 0.6) ** 2)); }
  return d + 0.03 * ruido(x * 0.7, y * 0.7, z0 * 0.7);
}
const fosaF = (x, y, z) => Math.min(elipsoide(x, y, z, [-10.12, -1.78, 0.6], [0.6, 0.42, 0.3]), capsula(x, y, z, [-10.05, -1.7, 0.58, 0.26], [-9.6, -0.6, 0.5, 0.2]));
const NARIZ = curva([[-8.75, 3.1, 0, 0.62], [-9.5, 1.9, 0, 0.55], [-10.35, 0.6, 0, 0.62], [-10.95, -0.75, 0, 0.62]], 12);
/** Altura de la piel bajo la oreja. */
export const Z0 = (() => { let z = 9; while (cabezaF(0, 0, z) > 0.005) z -= 0.005; return z; })();
export const conjuntoF = (x, y, z) => conOreja(cabezaF(x, y, z), x, y, z - Z0);
/** La cabeza se hunde bajo la zona fina de la oreja: ahí manda la otra malla. */
export function bajoOrejaF(x, y, z) {
  const d = cabezaF(x, y, z); if (x < -2.6 || x > 3.4 || y > 4.4 || y < -5.2) return d; const lz = Math.abs(z) - Z0; const k = paso(-2.35, -1.75, x) * paso(3.25, 2.65, x) * paso(-4.95, -4.35, y) * paso(4.15, 3.55, y); return resta(d + k * 0.2 + 0.07 * paso(-3.62, -3.95, x), conductoF(x, y, lz) - 0.35, 0.3);
}

/* -------------------------------------------------------------- color */
const TONO = { base: '#b98f7b', rojo: '#ad594e', amarillo: '#c3a388', hueco: '#5e2116', barba: '#8d7a70', mucosa: '#6e2620', fosa: '#1c0705', ojera: '#8f5a4c', labio: '#9d5f56', mancha: '#8a5638', cuero: '#7a5f52' }; const K = Object.fromEntries(Object.entries(TONO).map(([k, v]) => [k, new THREE.Color(v)]));
/** Línea del pelo: positivo = con pelo. Entradas suaves, patilla corta y contorno de la oreja despejado. */
export function pelada(x, y, z0) {
  const z = Math.abs(z0); let borde = mez(mez(8.9, 5.0, paso(-8.6, -3.9, x)), mez(4.3, -5.6, paso(2.2, 4.6, x)), paso(-3.6, 1.2, x)); borde += 1.0 * Math.exp(-(((z - 4.4) / 1.3) ** 2)) * paso(-3.2, -5.2, x);
  const patilla = Math.max(paso(-3.6, -2.4, x) * paso(-1.35, -1.8, x) * paso(0.2, 1.6, y), paso(-3.35, -2.75, x) * paso(3.0, 4.2, y) * paso(0.6, -1, x)); return Math.max(y - borde, patilla * 1.6 - 0.8);
}
const LUNARES = Array.from({ length: 26 }, (_, i) => { const q = (n) => { const s = Math.sin(i * 91.7 + n * 47.3) * 9631.7; return s - Math.floor(s); }; return [mez(-9, 5, q(1)), mez(-7, 8.5, q(2)), q(3) > 0.4 ? 1 : -1, 0.06 + 0.1 * q(4) ** 2, 0.2 + 0.25 * q(5)]; });
export function colorPiel(C, [x, y, z], n, s) {
  const az = Math.abs(z); const lz = az - Z0; const a = desenrolla(x, z); C.copy(K.base); C.lerp(K.amarillo, 0.45 * paso(4.5, 7, y) * paso(-3, -6, x));
  const enOreja = x > -2 && x < 3 && y < 4 && y > -4.6 && lz > -0.3 ? paso(0.22, 0.02, pabellonF(x, y, lz)) : 0;
  const rubor = 0.42 * Math.exp(-(((a - 4.9) / 1.7) ** 2 + ((y + 1.2) / 1.5) ** 2)) + 0.5 * paso(-10.0, -11.4, x) + 0.3 * Math.exp(-(((x + 9.8) / 0.8) ** 2 + ((y + 1.3) / 0.7) ** 2)) * paso(0.7, 1.4, az); C.lerp(K.rojo, lim(Math.max(enOreja * 0.8 * (0.24 + 0.28 * paso(0.9, 2.0, x) + 0.3 * paso(-1.6, -2.6, y)), rubor)));
  const manchado = 0.5 + 0.5 * ruido(x * 0.8 + 5, y * 0.8, z * 0.8); C.lerp(K.rojo, 0.14 * manchado); C.lerp(K.amarillo, 0.16 * (0.5 + 0.5 * ruido(x * 1.7, y * 1.7 + 9, z * 1.7)));
  if (x < -1.5) { const barba = paso(-1.5, -4.2, x) * paso(-2.3, -3.6, y + 0.5 * paso(3.4, 5, a) * (a - 3.4) * 0.6) * paso(-11.5, -9.2, y) * paso(0.1, 0.5, lejosBoca(x, y, z)); C.lerp(K.barba, 0.36 * barba * (0.8 + 0.2 * ruido(x * 6, y * 6, z * 6))); }
  const ojo = Math.hypot(x - OJO[0], y - OJO[1], az - OJO[2]); if (x < -6) C.lerp(K.ojera, 0.5 * Math.exp(-(((y - 1.1) / 0.75) ** 2 + ((az - 3.1) / 1.5) ** 2))); if (x < -6 && ojo < R_PARPADO + 0.03) C.lerp(K.rojo, 0.3);
  for (const [mx, my, l, r, f] of LUNARES) if (z * l > 0) { const q = Math.hypot(x - mx, y - my); if (q < r * 2) C.lerp(K.mancha, f * paso(r, r * 0.4, q)); }
  let brillo = 0.12 * paso(-9.4, -10.6, x) + 0.1 * paso(5, 7, y) * paso(-6, -8, x);
  if (x < -7.8 && az < 2.7 && y < -3.4 && y > -5.8) { const comisura = Math.hypot(Math.max(0, Math.abs(y - lineaBoca(az)) - BOCA.medio * perfilBoca(az)), Math.max(0, az - BOCA.ancho)); const l = Math.max(paso(0.22, 0.07, Math.min(cordon(x, y, z, LABIO_ARRIBA), cordon(x, y, z, LABIO_ABAJO))) * paso(-3.72, -3.92, y) * paso(-5.55, -5.32, y), paso(0.3, 0.14, comisura) * paso(1.0, 1.8, az)); C.lerp(K.labio, 0.85 * l); brillo = Math.max(brillo, 0.4 * l); }
  if (x > -9.8 && x < -6.6 && az < 2.6 && y < -3.9 && y > -5.2) { const h = Math.max(Math.abs(y - lineaBoca(az)) - BOCA.medio * perfilBoca(az), az - BOCA.ancho); const q = paso(0.12, 0.03, h) * paso(-0.05, 0.4, x - xLabio(az)); C.lerp(K.mucosa, q); s = mez(s, 0.8, q); brillo = Math.max(brillo, 0.5 * q); }
  if (x < -9 && y < 0) { const q = paso(0.14, -0.02, fosaF(x, y, az)); C.lerp(K.fosa, 0.95 * q); }
  if (x > -2.4 && x < 1.5 && lz < 0.75 && lz > -3) { const q = conductoF(x, y, lz); if (q < 0.25) { C.lerp(K.hueco, 0.75 * paso(0.16, 0, q)); C.multiplyScalar(mez(1, mez(0.55, 0.015, paso(0.45, -0.55, lz)), paso(0.2, 0.02, q))); } }
  C.lerp(K.cuero, mez(0.35, 0.85, paso(-2.6, 1.5, x + 1.2 * Math.max(0, y - 4))) * (1 - enOreja) * paso(0.35, 1.5, pelada(x, y, z) + 0.3 * ruido(x * 1.8, y * 1.8, z * 1.8))); ocluye(C, mez(0.32, 1, s)); return brillo;
}
/** Qué piel es cada punto: [poro (negativo en el labio), barba, delgadez que deja pasar la luz, arruga fina]. */
export function zonaPiel(x, y, z) {
  const az = Math.abs(z); const lz = az - Z0; const a = desenrolla(x, z); const G2 = (u, v) => Math.exp(-u * u - v * v);
  if (x > -2 && x < 3 && y < 4 && y > -4.6 && lz > -0.3) { const o = paso(0.22, 0.02, pabellonF(x, y, lz)); if (o > 0) { const orilla = paso(0.85, 1.25, Math.hypot((x - 0.35) / 1.45, (y + 0.1) / 2.45)); const lobulo = paso(-1.4, -2.2, y); return [mez(0.3, mez(0.34, 0.1, lobulo), o), 0, o * paso(0.0, 0.5, lz) * Math.max(0.75 * orilla, 0.6 * lobulo), mez(0.2, 0.06, o)]; } }
  const ojo = Math.hypot(x - OJO[0], y - OJO[1], az - OJO[2]); const parpado = x < -5.5 ? paso(2.7, 1.9, ojo) : 0; const labio = x < -7.8 && az < 2.8 ? paso(0.2, 0.05, lejosBoca(x, y, z)) * paso(-3.72, -3.92, y) * paso(-5.55, -5.32, y) : 0;
  const nariz = paso(-9.0, -10.0, x) * paso(2.6, 0.8, y) * paso(-2.6, -1.9, y); let poro = 0.3 + 0.7 * nariz + 0.45 * G2((a - 3.0) / 1.7, (y + 0.9) / 1.7) + 0.25 * paso(4.4, 5.4, y) * paso(-3, -6, x) + 0.35 * G2(a / 2.2, (y + 7.3) / 1.4); poro = Math.min(1, poro) * (1 - parpado) * (1 - labio) - labio;
  const barba = x < -1.5 ? paso(-1.5, -4.2, x) * paso(-2.3, -3.6, y + 0.5 * paso(3.4, 5, a) * (a - 3.4) * 0.6) * paso(-11.5, -9.2, y) * paso(0.1, 0.45, lejosBoca(x, y, z)) : 0;
  const arruga = 0.14 + 0.45 * paso(4.2, 5.4, y) * paso(-2, -5, x) + 0.5 * paso(-8.5, -10.5, y) + 0.7 * parpado + 0.7 * G2((a - 6.0) / 1.2, (y - 1.9) / 1.6) + 0.35 * G2((a - 3.2) / 1.8, (y - 0.4) / 0.8); return [poro, barba, 0.25 * nariz * paso(0.7, 1.2, az), Math.min(1, arruga) * (1 - labio) * (1 - 0.7 * nariz)];
}
const lejosBoca = (x, y, z) => (x < -7.8 && Math.abs(z) < 2.8 ? Math.min(cordon(x, y, z, LABIO_ARRIBA), cordon(x, y, z, LABIO_ABAJO)) : 1);

/* -------------------------------------------------------------- dientes y lengua */
// La dentadura es una sola pieza que sigue el arco: los dientes se tocan y solo los separa un surco fino.
const ANCHOS = [0.86, 0.66, 0.76, 0.7, 0.7, 0.95]; const ALTOS = { a: [0.84, 0.75, 0.83, 0.7, 0.66, 0.6], b: [0.8, 0.82, 0.9, 0.82, 0.75, 0.7] }; const ARCO = 0.15; const FILO = { a: -4.52, b: -4.92 };
const filo = (k, z) => FILO[k] + (k === 'a' ? 0.045 : 0.02) * z * z; // la línea de los dientes sube hacia las muelas
const largoArco = (t) => { const a = 2 * ARCO * t; return (t / 2) * Math.sqrt(1 + a * a) + Math.asinh(a) / (4 * ARCO); };
function diente(z, k) { // → [índice, posición dentro del diente de −1 a 1, sobrante tras la última muela]
  const S = largoArco(Math.abs(z)); let ini = 0; for (let i = 0; i < 6; i += 1) { const n = i + (z < 0 ? 10 : 0) + (k === 'a' ? 0 : 40); const w = ANCHOS[i] * (k === 'a' ? 1 : [0.66, 0.85, 0.9, 1, 1, 1][i]) * (0.97 + 0.06 * azar(n + 0.3)); if (S < ini + w || i === 5) return [i, lim((S - ini - w / 2) / (w / 2), -1, 1), S - ini - w, (azar(n + 0.6) - 0.5) * 0.45, (azar(n + 0.8) - 0.5) * 0.45]; ini += w; } return null;
}
export function dientesF(arriba) {
  const k = arriba ? 'a' : 'b'; const x0 = arriba ? -8.6 : -8.35; const signo = arriba ? 1 : -1; const r = 0.06;
  return (x, y, z) => {
    const [i, l, fin, q1, q2] = diente(z, k); // q1 y q2: cada diente un poco más largo, más metido o girado que su vecino
    const al = Math.abs(l); const h = (y - filo(k, z)) * signo; const f = (x - x0 - ARCO * z * z) / Math.sqrt(1 + (2 * ARCO * z) ** 2); const encia = paso(-0.03, 0.05, h - ALTOS[k][i] + 0.16 * al * al);
    const hundido = mez(0.075 * al ** 5, 0.02 * al * al - 0.045, encia) + 0.09 * paso(0.5, 0, h) + 0.03 * (h - 0.5) ** 2 + (0.07 * q2 + 0.07 * q1 * l) * (1 - encia); const muerde = 0.03 + 0.07 * q1 + (i === 2 ? 0.1 * al : i > 2 ? (arriba ? 0.07 : 0.03) * (1 - Math.abs(al - 0.5) * 2) : 0.05 * al ** 4) + (i === 1 ? 0.05 : 0);
    const e = Math.max(-f - 0.2 + hundido, f - 0.25) + r; const b = Math.max(muerde - h, h - 1.85, fin) + r; return (Math.hypot(Math.max(e, 0), Math.max(b, 0)) + Math.min(Math.max(e, b), 0) - r) * 0.85;
  };
}
const MARFIL = ['#d8c8aa', '#bfa57c', '#98463f'].map((c) => new THREE.Color(c));
export const colorDiente = (arriba) => (C, [x, y, z], n, s) => { const k = arriba ? 'a' : 'b'; const [i, l] = diente(z, k); const al = Math.abs(l); const h = (y - filo(k, z)) * (arriba ? 1 : -1); const g = paso(-0.03, 0.05, h - ALTOS[k][i] + 0.16 * al * al); C.copy(MARFIL[0]).lerp(MARFIL[1], 0.55 * paso(0.35, 1.0, h) + (i === 2 ? 0.2 : 0)).multiplyScalar(1 - 0.5 * al ** 14).lerp(MARFIL[2], g); C.multiplyScalar(mez(0.45, 1, s) * mez(1, 0.35, paso(1.6, 3.6, Math.abs(z)))); return 0.6; };
