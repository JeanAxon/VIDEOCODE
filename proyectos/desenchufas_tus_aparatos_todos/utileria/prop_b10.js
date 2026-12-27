// Solo parte 10: cable del decodificador cuando su clavija sale y cae al piso, y recorrido del pulso por la pared.
import { ruta, RADIO } from './cable.js';
import { enMundo } from './materiales.js';

export const PISO_DECO = [-0.775, 0.0127, 0.215];
/** lado −1: se riza a la izquierda, lejos de la palma; +1: a la derecha, ya en el piso. */
export function rutaDeco(salida, entrada, lado = -1) {
  const a = enMundo(salida); const b = enMundo(entrada); const y = RADIO.normal; const f = 0.028; const alto = Math.min(1, Math.max(0, (a.y - 0.02) / 0.3)); const L = lado;
  return ruta([a, [a.x + 0.018 * L, a.y + 0.003 * alto, a.z + 0.014], [a.x + 0.052 * L, Math.max(y, a.y - 0.004), a.z + 0.030], [a.x + 0.074 * L, Math.max(y, a.y - 0.05 * alto), a.z + 0.030 + 0.02 * alto], [a.x + 0.078 * L, y + 0.05 * alto, a.z + 0.010 + 0.05 * alto], [a.x + (L < 0 ? -0.05 : 0.080), y, a.z - 0.030 + 0.12 * alto], [-0.695, y + 0.004, 0.115], [-0.68, y + 0.004, f + 0.020], [-0.59, y, f], [b.x - 0.16, y, f], [b.x - 0.10, y + 0.012, f], [b.x - 0.05, y + 0.10, f], [b.x - 0.008, b.y - 0.045, f], [b.x, b.y - 0.006, Math.max(f + 0.012, b.z - 0.035)], b], { suelo: 0, pared: 0, radio: RADIO.normal, n: 160 });
}
/** Por dentro de la pared, de arriba al enchufe B. */
export const rutaPulso = (x, y0, y1) => ruta([[x, y0, 0.012], [x, (y0 * 2 + y1) / 3, 0.012], [x, (y0 + 2 * y1) / 3, 0.012], [x, y1, 0.012]], { suelo: null, radio: RADIO.fino, n: 60 });
