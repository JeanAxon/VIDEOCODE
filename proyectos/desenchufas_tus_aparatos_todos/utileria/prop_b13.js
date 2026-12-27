// Solo parte 13: mano que sostiene el celular de pie (el pulgar llega a «enviar») y cable del cargador al celular.
import { POSES_MANO } from '@libreria/piezas3d/index.js';
import { ruta, RADIO } from './cable.js';
import { enMundo } from './materiales.js';

const A = Math.atan(0.24); const ESC = 0.88; const E0 = POSES_MANO.escribir || POSES_MANO.celular;
const ARRIBA = { d: E0.d, p: [[0.52, -0.66, 0.54], [0.10, -0.20, 0.97]] };
/** C: centro del celular (de pie, pantalla a +Z). toca 0..1: el pulgar baja a la pantalla. */
export function sostener(mano, C, toca, codo) {
  const x = [Math.cos(A), Math.sin(A), 0]; const z = [-Math.sin(A), Math.cos(A), 0]; const en = [0, 1, 2].map((i) => C[i] - ESC * (x[i] * 0.002 + (i === 2 ? -1 : 0) * -0.0275 + z[i] * 0.145));
  return mano.poner({ en, dedos: z, palma: [0, 0, 1], pose: ARRIBA, hacia: E0, k: toca, codo });
}
export function rutaCelular(salida, punta) {
  const a = enMundo(salida); const p = enMundo(punta); const y = RADIO.fino;
  return ruta([a, [a.x - 0.020, a.y + 0.004, a.z + 0.012], [a.x - 0.058, a.y - 0.004, a.z + 0.036], [a.x - 0.086, a.y - 0.05, a.z + 0.056], [a.x - 0.088, a.y * 0.55, a.z + 0.070], [a.x - 0.070, y + 0.02, a.z + 0.095], [a.x - 0.04, y, a.z + 0.16], [a.x + 0.02, y, a.z + 0.30], [p.x - 0.075, y + 0.03, p.z - 0.10], [p.x - 0.062, p.y * 0.5, p.z + 0.010], [p.x - 0.028, p.y - 0.075, p.z + 0.022], [p.x - 0.003, p.y - 0.026, p.z + 0.004], p], { suelo: 0, radio: y, n: 150 });
}
