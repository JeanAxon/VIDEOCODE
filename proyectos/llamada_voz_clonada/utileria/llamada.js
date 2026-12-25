// Actuación que se repite en los beats con los dos lados de la llamada (06 a 10): él en su cuarto gris, el auricular y el encuadre partido.
import * as THREE from 'three';
import { V3, aV3, mez, lim } from './malla.js';
import { posarConTelefono, enLaOreja, OREJA_CAPUCHA } from './elenco.js';
import { sostener } from './telefono.js';

export const ABAJO_I = { loc: true, en: [0.40, 0.02, 0.10], dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] };
/** El desconocido con su teléfono en la oreja derecha. Por defecto quieto y con la boca cerrada. */
export function posarEl(e, t, pose, o = {}) { return posarConTelefono(e.otro, t, { cabeza: [0.02, 0.06, 0.02], manoI: ABAJO_I, ...pose, cara: { boca: 0.2, ancho: 0.060, linea: 1, ...pose.cara } }, { oreja: e.suyo, ajuste: OREJA_CAPUCHA, fase: 0.6, ...o }); }
/** Apertura de la boca al hablar entre dos momentos: irregular, sin ciclo visible. */
export const habla = (t, de, a, max = 0.040) => { const k = lim((t - de) / 0.08) * lim((a - t) / 0.10); return k <= 0 ? 0 : k * max * (0.30 + 0.70 * Math.abs(Math.sin(t * 13.1 + 1.3 * Math.sin(t * 4.7)))); };
/** Boca que habla o calla: con menos de 6 mm se ve la raya entre los labios. */
export const boca = (ab, o = {}) => ({ abreBoca: ab, linea: ab < 0.006 ? 1 : 0, dientes: 0.7, arriba: 0.4, ...o });
/** Levanta el auricular de su base (k = 0) y lo lleva a la oreja derecha (k = 1). Devuelve la mano para `manos`. */
export function auricularEnMano(p, fijo, k) {
  const a = fijo.auricular; if (k >= 1) return enLaOreja(p, a, { centro: [-0.50, -0.13, 0.07], pose: 'agarre' });
  fijo.colgar(); const c0 = a.position.clone(); const q0 = a.quaternion.clone(); const m1 = enLaOreja(p, a, { centro: [-0.50, -0.13, 0.07], pose: 'agarre' }); const c1 = a.position.clone(); const q1 = a.quaternion.clone(); const u = lim(k); const q = q0.clone().slerp(q1, u); const c = c0.lerp(c1, u).add(V3(-0.20, 0.02, 0.46).multiplyScalar(Math.sin(Math.PI * u)));
  const eje = (v) => V3(...v).applyQuaternion(q).toArray(); return sostener(p, -1, a, { centro: c, mira: eje([0, 0, 1]), arriba: eje([0, 1, 0]), angulo: mez(1.35, 0.62, u), pose: 'agarre', codo: [mez(-0.1, m1.codo[0], u), mez(-1, m1.codo[1], u), mez(-0.4, m1.codo[2], u)] /* codo abajo: abierto, la manga tapaba la mano */ });
}
/** Mano izquierda desde un punto de la cabeza, en el mundo. */
export const manoEnCara = (p, q, { dedos, palma, ...o }) => ({ en: p.punto(q).toArray(), dedos: p.direccion(dedos).toArray(), palma: p.direccion(palma).toArray(), pose: 'relajada', codo: V3(0.6, -1, 0.1).applyAxisAngle(V3(0, 1, 0), p.grupo.rotation.y).toArray(), ...o });
/** Reparto habitual del cuadro partido: ella a la izquierda, el celular enorme a la derecha. */
export const PARTIDO = { x: 494, y: 722, alto: 880 };
void THREE; void aV3;
