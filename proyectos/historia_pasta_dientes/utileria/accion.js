// Actuación de los beats animados. Todo depende solo del segundo del beat: cualquier fotograma se puede pedir suelto.
// Uso típico dentro de `montar(e, camara, t)`:
//   const q = poses(t, [{ punto: […], cara: gesto('descaro') }, { t: 1.2, d: 0.3, punto: […] }]);  // hereda lo que no se escribe
//   posarEl(e.el, { ...q, llaves: e.ll }); mecerLlaves(e.ll, t, 1.1, (s) => punto(s));
import * as THREE from 'three';
import { CARA0 } from './cabeza.js';
import { curva, gesto as rebote, pulso, onda } from './animar.js';

/** Cara completa: sin esto, un gesto heredaría cejas o boca del anterior. */
const llena = (c = {}) => { const { abre, ...r } = { ...CARA0, ...c }; r.abreI ??= abre; r.abreD ??= abre; return r; };
const mezcla = (a, b, k, tope = false) => {
  if (b === undefined) return a; if (a === undefined) return b; if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * (tope ? Math.min(1, Math.max(0, k)) : k);
  if (Array.isArray(b)) return b.map((v, i) => mezcla(a[i], v, k, tope)); if (b && typeof b === 'object') { const r = { ...a }; for (const c of Object.keys(b)) r[c] = mezcla(a[c], b[c], k, tope || c === 'cara'); return r; } return k < 0.5 ? a : b;
};
const normal = (c) => (c.cara ? { ...c, cara: { cabeza: c.cara.cabeza, cara: llena(c.cara.cara) } } : c);

/** claves: [pose, { t, d, q, …cambios }]. q: cuánto se pasa antes de asentarse; q = 0 es suave. Las claves van en orden de tiempo. */
export function poses(t, claves) {
  let ult = normal(claves[0]); let r = ult;
  for (const { t: a, d = 0.35, q = 0, ...c } of claves.slice(1)) { if (t <= a) break; ult = { ...ult, ...normal(c) }; r = mezcla(r, ult, q ? rebote(t, a, d, q) : curva((t - a) / d)); }
  return r;
}
/** Parpadeo y respiración: vida, no acción. */
export const viva = (q, t, { ojos = [], fase = 0 } = {}) => {
  const p = ojos.reduce((m, a) => Math.max(m, pulso(t, a, 0.17)), 0); const s = onda(t, 3.1, fase); const c = q.cara.cara;
  return { ...q, inclina: (q.inclina || 0) + 0.007 * s, cara: { cabeza: [q.cara.cabeza[0] - 0.010 * s, q.cara.cabeza[1] + 0.010 * onda(t, 4.3, fase + 0.3), q.cara.cabeza[2]], cara: { ...c, abreI: c.abreI * (1 - p), abreD: c.abreD * (1 - p) } } };
};
/** Abre `cara` en cabeza y cara para `persona.posar`. */
export const abrir = ({ cara, ...q }) => ({ ...q, ...cara });

/** Peso que sigue a un punto con retraso. fn(s) => [números]. Devuelve cuánto va detrás en `t`. w: rapidez (rad/s); z: freno; x0: separación al empezar. */
export function retraso(t, desde, fn, { w = 10, z = 0.14, x0 = null } = {}) {
  const dt = 1 / 120; let p = fn(desde); const n = p.length; const x = p.map((v, i) => v + (x0?.[i] || 0)); const v = new Array(n).fill(0); let s = desde; let vp = new Array(n).fill(0);
  while (s < t - 1e-6) { const h = Math.min(dt, t - s); s += h; const q = fn(s); vp = q.map((a, i) => (a - p[i]) / h); for (let i = 0; i < n; i += 1) { v[i] += (w * w * (q[i] - x[i]) - 2 * z * w * (v[i] - vp[i])) * h; x[i] += v[i] * h; } p = q; }
  return x.map((a, i) => a - p[i]);
}
const LARGO = 0.16; const E = new THREE.Euler(); const Q = new THREE.Quaternion();
/** Péndulo de las llaves ya sujetas: cuelgan del aro y llegan tarde. fn(s): punto del agarre. x0: separación inicial [x, z] en metros. topeZ: cuánto vienen hacia la cámara (de frente, más de 0,35 las acorta). */
export function mecerLlaves(ll, t, desde, fn, { x0 = [0, 0], z = 0.10, tope = 0.75, topeZ = tope, escala = 1 } = {}) {
  const [lx, lz] = retraso(t, desde, (s) => { const p = fn(s); return [p[0], p[2]]; }, { w: 9.6 / Math.sqrt(escala), z, x0 }); const an = (l, m) => m * Math.tanh(l / (LARGO * escala) / m); const ax = -an(lz, topeZ); const az = an(lx, tope);
  ll.quaternion.premultiply(Q.setFromEuler(E.set(ax, 0, az))); ll.tintinear(0.35 * retraso(t, desde, (s) => [fn(s)[0]], { w: 15, z: 0.12, x0: [x0[0]] })[0] / LARGO); ll.updateMatrixWorld(true); return ll;
}
/** Melena con inercia; va después de `posar`. fn(s) => [giro total de la cabeza, x, z del cuerpo]. delante: adelanta las puntas si un mechón se hunde en el hombro. */
export function mecerPelo(p, t, desde, fn, { k = 1, delante = 0 } = {}) {
  const [g, x, z] = retraso(t, desde, fn, { w: 8.5, z: 0.32 }); const lim = (v, m) => m * Math.tanh((v * k) / m); const a = fn(t)[0]; const X = x * Math.cos(a) - z * Math.sin(a); const Z = x * Math.sin(a) + z * Math.cos(a);
  const cae = 0.85 * Math.sin(Math.max(0, p.cabeza.rotation.x - 0.05)); /* cabeza baja: la melena sigue colgando a plomo, no se mete en la blusa */
  p.pelo.mecer(lim(g * 0.8, 0.30), [lim(X * 1.6, 0.10), 0, cae + delante + Math.max(-0.02, lim(Z * 1.6, 0.10))]); return p;
}
/** Gira un vector alrededor de un eje. */
const vg = new THREE.Vector3(); const ve = new THREE.Vector3();
export const girar = (v, eje, a) => vg.set(...v).applyAxisAngle(ve.set(...eje).normalize(), a).toArray();
/** Golpe de cámara que se apaga en unas décimas. */
export const golpe = (t, a, fuerza = 0.02) => (t < a ? 0 : fuerza * Math.exp(-(t - a) * 11) * Math.cos((t - a) * 46));
export const camina = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
