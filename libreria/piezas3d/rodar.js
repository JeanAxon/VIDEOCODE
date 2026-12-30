// Rodar por terreno irregular: cada rueda sube y baja con lo que pisa, y el cuerpo cabecea, se ladea y rebota según su suspensión.
// Sin estado: el rebote sale de repasar el segundo y medio anterior del recorrido, así que el mismo segundo da la misma imagen.
import { lim, mez } from './malla.js';

/** f: rebotes por segundo; z: cuánto se frenan (1 = no rebota); recorrido: metros que cede la suspensión; pivote: el eje delantero bascula solo, como en los tractores; llanta: 0 dura … 1 se traga los bordes. */
const SUSPENSION = { f: 1.5, z: 0.28, recorrido: 0.09, pivote: false, llanta: 0.35 };
const PASO = 0.05; const N = 30;

/** Altura a la que queda la parte baja de una rueda redonda puesta en (x, z): la goma no cabe en un hueco más estrecho que ella. */
function pisaRueda(altura, x, z, [c, s], R, ancho, llanta) {
  let cima = -Infinity; let suma = 0; for (const j of [-0.35, 0, 0.35]) { let m = -Infinity; for (let i = -4; i <= 4; i += 1) { const d = (i / 4) * R * 0.80; m = Math.max(m, altura(x + c * d + s * j * ancho, z - s * d + c * j * ancho) + Math.sqrt(R * R - d * d) - R); } suma += m / 3; cima = Math.max(cima, m); }
  const bajo = altura(x, z); return mez(mez(suma, cima, 0.4), Math.max(bajo, suma - 0.05), llanta * 0.5); // la goma y la tierra blanda ceden un poco en los picos
}

/** Lo que pisa cada rueda con la máquina en `e` = { x, z, rumbo }. */
export function apoyosDe(altura, maquina, e) {
  const D = [Math.cos(e.rumbo), Math.sin(e.rumbo)]; const { llanta } = { ...SUSPENSION, ...maquina.suspension };
  return maquina.ruedas.map((w) => pisaRueda(altura, e.x + w.x * D[0] + w.z * D[1], e.z - w.x * D[1] + w.z * D[0], D, w.R, w.ancho, llanta));
}
/** Postura en reposo sobre esos apoyos: altura en el origen, cuesta (+ el frente sube) y ladeo (+ sube su derecha). */
function postura(maquina, H) {
  const R = maquina.ruedas; const S = { ...SUSPENSION, ...maquina.suspension }; const am = R.reduce((t, w) => t + w.x, 0) / R.length; const eje = (f) => { const l = R.map((w, i) => [w, H[i]]).filter(([w]) => f(w)); const h = l.reduce((t, q) => t + q[1], 0) / l.length; const x = l.reduce((t, q) => t + q[0].x, 0) / l.length; const n = l.reduce((t, q) => t + q[0].z ** 2, 0); return { h, x, ladeo: n > 1e-6 ? l.reduce((t, q) => t + q[1] * q[0].z, 0) / n : 0 }; };
  const [d, a] = [eje((w) => w.x > am), eje((w) => w.x <= am)]; const cuesta = (d.h - a.h) / (d.x - a.x); return [a.h - cuesta * a.x, cuesta, S.pivote ? a.ladeo : (d.ladeo + a.ladeo) / 2];
}
/** Pesos de un golpe que se apaga rebotando; suman 1. */
const PESOS = new Map(); function pesos(f, z) {
  const k = `${f}_${z}`; if (!PESOS.has(k)) { const w = 2 * Math.PI * f; const wd = w * Math.sqrt(1 - z * z); const l = Array.from({ length: N }, (_, i) => { const t = (i + 0.5) * PASO; return Math.exp(-z * w * t) * Math.sin(wd * t); }); const s = l.reduce((a, b) => a + b, 0); PESOS.set(k, l.map((q) => q / s)); } return PESOS.get(k);
}
function colocar(maquina, e, H, P, hunde) {
  const [y, cuesta, ladeo] = P; const o = maquina.grupo; o.rotation.order = 'YZX'; o.position.set(e.x, y - hunde, e.z); o.rotation.set(-Math.atan(ladeo), e.rumbo, Math.atan(cuesta)); maquina.suspender?.(maquina.ruedas.map((w, i) => H[i] - (y + cuesta * w.x + ladeo * w.z))); return maquina;
}

/** Máquina quieta sobre el terreno, con cada rueda en su sitio. */
export function apoyar(altura, maquina, e, { hunde = 0.035 } = {}) { const H = apoyosDe(altura, maquina, e); return { P: postura(maquina, H), maquina: colocar(maquina, e, H, postura(maquina, H), hunde) }; }

/**
 * Máquina que rueda. en(m) → { x, z, rumbo }; metros: función segundo → metros andados (lo mejor: así el rebote sigue los frenazos), o un número, con `velocidad` en m/s.
 * Devuelve { salto, cabeceo, ladeo }: lo que se mueve el cuerpo; se lo pasas a poner() como `mece` y lo notan el brazo, los faros y quien conduce.
 * apoyo(m): opcional, los apoyos ya medidos.
 */
export function rodar(altura, maquina, en, metros, { t = 0, velocidad = 1.2, hunde = 0.035, apoyo = null } = {}) {
  const S = { ...SUSPENSION, ...maquina.suspension }; const de = typeof metros === 'function' ? metros : (q) => Math.max(0, metros - velocidad * (t - q)); const pisa = apoyo || ((m) => apoyosDe(altura, maquina, en(m))); const m0 = de(t); const H = pisa(m0); const Q = postura(maquina, H);
  const l = Array.from({ length: N }, (_, i) => { const m = de(t - (i + 0.5) * PASO); return Math.abs(m - m0) < 1e-6 ? Q : postura(maquina, pisa(m)); }); const W = pesos(S.f, S.z); const V = Q.map((_, j) => l.reduce((a, q, i) => a + q[j] * W[i], 0));
  // ninguna rueda se aparta de su apoyo más de lo que cede la suspensión
  const d = Q.map((q, j) => V[j] - q); const M = Math.max(1e-6, ...maquina.ruedas.map((w) => Math.abs(d[0] + d[1] * w.x + d[2] * w.z))); const k = (S.recorrido * Math.tanh(M / S.recorrido)) / M; const P = Q.map((q, j) => q + d[j] * k);
  colocar(maquina, en(m0), H, P, hunde); return { salto: lim((P[0] - Q[0]) / S.recorrido, -1, 1), cabeceo: Math.atan(P[1]), ladeo: Math.atan(P[2]), golpe: lim((V[1] - Q[1]) * 4, -1, 1), vaiven: lim((V[2] - Q[2]) * 5, -1, 1) };
}
