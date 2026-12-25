// Mano izquierda de Julián que toma el lóbulo: el índice por fuera, el pulgar por detrás y los otros tres recogidos.
// Mismo marco que la oreja (z = 0 en la piel de la cabeza). Un solo volumen con nudillos, pliegues, tendones y uñas metidas en la piel.
import * as THREE from 'three';
import { une, funde, resta, capsula, curva, cordon, elipsoide, ruido, ocluye, lim, mez, paso } from './escultor.js';

/** Dónde aprietan las yemas: la cara de fuera y la de dentro del lóbulo ya pellizcado. */
export const PINZA = { fuera: 0.95, dentro: 0.64 };
// Cada dedo: nudillo de la mano, nudillo medio, último nudillo y centro de la yema [x, y, z, radio]; `uso` = cuánto gira la uña.
export const DEDOS = {
  indice: { p: [[-3.0, -11.3, 1.75, 1.08], [-2.2, -8.1, 3.85, 0.95], [-1.2, -6.25, 2.6, 0.87], [-0.42, -4.65, 1.62, 0.76]] },
  medio: { p: [[-4.95, -11.0, 1.9, 1.1], [-4.5, -7.6, 3.75, 1.0], [-4.4, -5.15, 3.2, 0.89], [-4.25, -3.55, 2.25, 0.77]] },
  anular: { p: [[-6.75, -11.6, 1.6, 1.03], [-7.15, -8.5, 3.6, 0.94], [-6.95, -6.2, 2.95, 0.84], [-6.7, -4.75, 1.95, 0.72]] },
  menique: { p: [[-8.25, -12.7, 1.0, 0.92], [-9.2, -10.2, 2.7, 0.82], [-9.05, -8.45, 2.25, 0.73], [-8.85, -7.3, 1.4, 0.62]] },
  pulgar: { p: [[0.2, -13.6, 0.9, 1.45], [1.28, -9.1, 0.72, 1.24], [1.14, -6.5, 0.15, 1.13], [0.62, -4.6, -0.28, 1.0]], dorso: [0.6, 0.1, -0.8] },
};
/** Todo lo de arriba está medido con la mano más abajo; así sube hasta que las yemas toman el lóbulo. */
export const SUBE = 1.6;
/** Y cuánto se aparta de la cabeza: tira del lóbulo hacia afuera para que quepa el pulgar detrás. */
export const TIRA = 0.9;
const MUNECA = [-3.4, -20.0, 0.9]; const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const MARCOS = Object.entries(DEDOS).map(([id, d]) => {
  const P = d.p.map(V); const eje = [0, 1, 2].map((i) => P[i + 1].clone().sub(P[i]).normalize()); const dorsal = (i) => { let n = d.dorso ? V(d.dorso) : P[1].clone().multiplyScalar(2).sub(P[0]).sub(P[2]).add(P[2].clone().multiplyScalar(2).sub(P[1]).sub(P[3])); const f = eje[i]; n.addScaledVector(f, -n.dot(f)); return n.normalize(); };
  const m = [0, 1, 2].map((i) => ({ o: P[i], f: eje[i], n: dorsal(i), b: null })); m.forEach((q) => { q.b = q.n.clone().cross(q.f); }); const junta = [1, 2].map((i) => { const f = eje[i - 1].clone().add(eje[i]).normalize(); const n = m[i].n.clone().add(m[i - 1].n); n.addScaledVector(f, -n.dot(f)).normalize(); return { o: P[i], f, n, r: d.p[i][3] }; });
  return { id, p: d.p, m, junta, punta: { pulgar: id === 'pulgar', o: P[3], ...{ f: eje[2], n: m[2].n, b: m[2].b }, r: d.p[3][3] } };
});
const local = (x, y, z, q) => { const a = x - q.o.x; const b = y - q.o.y; const c = z - q.o.z; return [a * q.f.x + b * q.f.y + c * q.f.z, a * q.n.x + b * q.n.y + c * q.n.z, q.b ? a * q.b.x + b * q.b.y + c * q.b.z : 0]; };
/** Lámina de la uña: curva a lo ancho, nace bajo la piel y asoma apenas en la punta. */
function unaF(x, y, z, q) {
  const [t, h, b] = local(x, y, z, q.punta); const r = q.punta.r; if (Math.abs(t) > r * 2 || h < -r) return 1; const T = q.punta.pulgar ? t / r + 0.3 : t / r; const Bn = b / r; const ancho = 0.66 * (T > 0.62 ? Math.sqrt(Math.max(0, 1 - ((T - 0.62) / 0.42) ** 2)) : T < -0.6 ? Math.sqrt(Math.max(0, 1 - ((T + 0.6) / 0.35) ** 2)) : 1);
  const alto = r * (0.985 - 0.5 * Bn * Bn - 0.02 * T - 0.1 * Math.max(0, T) ** 2 - 0.7 * Math.max(0, -T - 0.3) ** 2); return Math.max(h - alto - 0.028, -0.2 - h, (Math.abs(Bn) - ancho) * r * 0.8, (T - 1.02) * r, (-0.95 - T) * r);
}
function dedoF(x, y, z, q) {
  const p = q.p; const tramo = (i) => { const m = q.m[i]; const [t, h] = local(x, y, z, m); const k = lim(t / m.o.distanceTo(q.m[i + 1].o)); return capsula(x, y, z, p[i], p[i + 1]) - 0.095 * Math.sin(Math.PI * k) * mez(1, 0.45, paso(-0.6, 0.6, h)); }; // carne entre nudillos: el dedo no se estrecha
  const kj = q.id === 'pulgar' ? 0.6 : 0.22; let d = une(tramo(0), tramo(1), kj);
  // La falange de la punta es más ancha que alta, con la yema llena; se ensancha poco a poco, sin esquina en la articulación.
  const [t, h, b] = local(x, y, z, { ...q.m[2] }); const L = q.m[2].o.distanceTo(q.punta.o); const k = lim(t / L); const r = mez(p[2][3], p[3][3], k) + 0.03 * Math.sin(Math.PI * k); const kp = paso(0, 0.8, k); const e = Math.hypot(b / (q.id === 'pulgar' ? mez(1, 1.12, kp) : 1.08), h < 0 ? h / 1.02 : h / (q.id === 'pulgar' ? mez(1, 0.88, kp) : 0.95)); const s = t < 0 ? -t : t > L ? t - L : 0; d = une(d, (Math.hypot(e, s) - r) * 0.95, kj);
  if (d > 1.2) return d;
  for (let i = 0; i < 2; i += 1) { // nudillos: apenas marcados, con dos o tres arrugas suaves arriba y un pliegue abajo
    const j = q.junta[i]; const [jt, jh] = local(x, y, z, j); if (Math.abs(jt) > 0.8) continue; const lado = Math.sqrt(Math.max(0, (x - j.o.x) ** 2 + (y - j.o.y) ** 2 + (z - j.o.z) ** 2 - jt * jt - jh * jh)); const N = 1; const sep = i ? 0.17 : 0.24; let g = 0;
    for (let m = -N; m <= N; m += 1) g += Math.exp(-(((jt - m * sep - m * 0.14 * lado * lado + 0.05 * ruido(lado * 2.5 + m * 7, jh * 3, i * 9)) / 0.065) ** 2)) * (m ? 0.6 : 1); d += (i ? 0.014 : 0.022) * g * paso(0.2, 0.7, jh / j.r) * paso(0.85, 0.3, lado / j.r); d += (q.id === 'pulgar' && i ? 0.034 : 0.024) * Math.exp(-(((jt + 0.03 * jh) / 0.12) ** 2)) * paso(-0.1, -0.5, jh / j.r);
  }
  const u = unaF(x, y, z, q); if (u < 0.5) { const [T, H, Bz] = local(x, y, z, q.punta); const R = q.punta.r; if (q.id !== 'pulgar') d = une(d, Math.hypot((Math.abs(Bz) - 0.73 * R), H - 0.64 * R) + 0.32 * paso(0.25, 0.95, T / R) - 0.13 + 0.2 * paso(-0.6, -1.3, T / R), 0.18); d = funde(d, u, 0.09); }
  return d;
}
const D4 = MARCOS.slice(0, 4);
const TENDONES = D4.map((q) => curva([[q.p[0][0], q.p[0][1] - 0.6, q.p[0][2] + 0.62, 0.3], [mez(q.p[0][0], MUNECA[0], 0.45), -15.6, 1.62, 0.27], [mez(q.p[0][0], MUNECA[0], 0.8), -18.8, 1.45, 0.24]], 8));
const VENAS = [[[-4.0, -11.6, 2.55, 0.1], [-4.1, -13.4, 2.45, 0.14], [-3.3, -15.2, 2.3, 0.15], [-3.7, -17.6, 2.1, 0.15], [-2.9, -20.5, 2.2, 0.16]], [[-5.9, -12.0, 2.4, 0.1], [-5.7, -13.8, 2.3, 0.14], [-4.9, -15.4, 2.2, 0.14], [-3.6, -16.6, 2.2, 0.13]], [[-7.4, -13.2, 1.9, 0.09], [-6.6, -15.2, 1.95, 0.13], [-5.6, -17.0, 1.95, 0.13]]].map((v) => curva(v, 12));
function palmaF(x, y, z) {
  let d = 1e9; for (const q of D4) d = une(d, capsula(x, y, z, [q.p[0][0], q.p[0][1], q.p[0][2] - 0.1, 1.05], [mez(q.p[0][0], MUNECA[0], 0.78), -18.8, 0.75, 1.15]), 0.9);
  d = une(d, elipsoide(x, y, z, [MUNECA[0], -20.5, 0.8], [2.75, 3.2, 1.75]), 1.2); d = une(d, capsula(x, y, z, [-3.5, -20, 0.8, 1.75], [-9.2, -30, 2.4, 2.5]), 1.4);
  d = une(d, capsula(x, y, z, [-2.4, -18.2, 0.4, 1.25], [0.2, -12.6, 0.8, 1.45]), 1.1);
  for (const c of TENDONES) d = funde(d, cordon(x, y, z, c), 0.9); for (const c of VENAS) d = funde(d, cordon(x, y, z, c) + 0.06, 0.4);
  return d;
}
export function manoF(x, y0, z) {
  const y = y0 - SUBE;   const palma = palmaF(x, y, z); let d = palma; const red = 0.6 * paso(-7.4, -9.4, y); // la piel entre dedos es blanda: sin ella la grieta sale dentada
  for (const q of MARCOS) { const lejos = Math.min(capsula(x, y, z, q.p[0], q.p[1]), capsula(x, y, z, q.p[1], q.p[2]), capsula(x, y, z, q.p[2], q.p[3])); const n = lejos > 1.4 ? Math.min(une(palma, lejos, 1.0), lejos) : une(palma, dedoF(x, y, z, q), q.id === 'pulgar' ? 1.6 : 0.95); d = red > 0.01 ? une(d, n, red) : Math.min(d, n); }
  for (const q of D4) d = une(d, Math.hypot(x - q.p[0][0], y - q.p[0][1], z - q.p[0][2] - 0.05) - 0.97, 0.7);
  // Las yemas se aplanan contra el lóbulo.
  if (y > -7.5 && y < -2.4 && x > -2.6 && x < 2.9) { const fuga = 0.9 * Math.max(0, -5.1 - y); if (z > 0.8) d = resta(d, z - PINZA.fuera + fuga, 0.22); else d = resta(d, PINZA.dentro + fuga - z, 0.22); }
  return d + 0.014 * ruido(x * 1.3, y * 1.3, z * 1.3);
}
const T = Object.fromEntries(Object.entries({ base: '#ba8d77', rojo: '#b0584d', claro: '#cda68e', hueco: '#5e2116', una: '#cf9482', luna: '#e3bfae', filo: '#e8d8c4', mancha: '#8a5638', vena: '#7c7468' }).map(([k, v]) => [k, new THREE.Color(v)]));
const MANCHAS = [[-4.6, -13.1, 0.2, 0.4], [-6.2, -14.6, 0.14, 0.35], [-2.7, -14.0, 0.12, 0.4], [-5.0, -16.6, 0.22, 0.3], [-7.0, -13.9, 0.1, 0.4], [-3.4, -12.4, 0.09, 0.4], [-2.4, -9.3, 0.08, 0.35]];
/** Coordenadas de la uña más cercana [largo, ancho]; el material la dibuja con borde limpio. */
export function enUna(x, y0, z) { const y = y0 - SUBE; for (const q of MARCOS) { const [t, h, b] = local(x, y, z, q.punta); const R = q.punta.r; if (h > -0.05 * R && Math.abs(t) < 1.7 * R && Math.abs(b) < 1.5 * R) return [t / R, b / R]; } return [9, 9]; }
export function colorMano(C, [x, y0, z], n, s) {
  const y = y0 - SUBE; C.copy(T.base); let nudo = 0; let yema = 0; for (const q of MARCOS) { for (const j of q.junta) nudo = Math.max(nudo, 0.2 * Math.exp(-((Math.hypot(x - j.o.x, y - j.o.y, z - j.o.z) / 1.15) ** 4))); yema = Math.max(yema, Math.exp(-((Math.hypot(x - q.punta.o.x, y - q.punta.o.y, z - q.punta.o.z) / 1.05) ** 4))); nudo = Math.max(nudo, 0.18 * Math.exp(-((Math.hypot(x - q.p[0][0], y - q.p[0][1], z - q.p[0][2] - 0.7) / 1.2) ** 4))); }
  C.lerp(T.rojo, Math.max(nudo, 0.42 * yema) + 0.12 * (0.5 + 0.5 * ruido(x * 0.8, y * 0.8, z * 0.8))); C.lerp(T.claro, 0.18 * (0.5 + 0.5 * ruido(x * 1.9 + 4, y * 1.9, z * 1.9)));
  let v = 9; if (y < -11) for (const c of VENAS) v = Math.min(v, cordon(x, y, z, c)); C.lerp(T.vena, 0.28 * paso(0.12, -0.02, v)); for (const [a, b, r, f] of MANCHAS) if (n[2] > 0.2) C.lerp(T.mancha, f * paso(r, r * 0.4, Math.hypot(x - a, y - b)));
  ocluye(C, mez(0.32, 1, s)); return 0.08 + 0.1 * yema;
}
/** Piel de la mano, igual que `zonaPiel`: casi sin poro y con muchas arrugas finas, sobre todo en los nudillos. */
export function zonaMano(x, y0, z) { const y = y0 - SUBE; let nudo = 0; for (const q of MARCOS) for (const j of q.junta) nudo = Math.max(nudo, Math.exp(-((Math.hypot(x - j.o.x, y - j.o.y, z - j.o.z) / 1.2) ** 4))); return [0.12, 0, 0.1, 0.22 + 0.6 * nudo]; }
