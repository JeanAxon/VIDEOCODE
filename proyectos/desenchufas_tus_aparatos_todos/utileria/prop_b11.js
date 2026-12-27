// Solo parte 11: sitio de la regleta y rutas de sus cables (de la pared a la regleta; de la regleta por detrás del mueble a cada aparato).
import { ruta, RADIO } from './cable.js';
import { enMundo } from './materiales.js';

export const SITIO_REGLETA = [-1.0, 0, 0.36];
export function rutaRegleta(salida, entrada) {
  const a = enMundo(salida); const b = enMundo(entrada); const y = RADIO.normal;
  return ruta([a, [a.x - 0.010, a.y - 0.004, a.z + 0.026], [a.x - 0.050, a.y - 0.07, a.z + 0.075], [a.x - 0.10, 0.10, a.z + 0.115], [a.x - 0.17, y, a.z + 0.135], [-1.17, y, 0.215], [-1.27, y, 0.255], [-1.305, y, 0.315], [b.x - 0.065, y, b.z - 0.006], [b.x - 0.022, b.y - 0.003, b.z], b], { suelo: 0, pared: 0, radio: RADIO.normal, n: 130 });
}
/** Sale hacia arriba, hace un arco bajo y amplio hacia el mueble, toca el piso y se mete detrás del mueble. `fondo`: carril de cada cable. */
export function rutaAparato(salida, entrada, { fondo = 0.028, entra = 0.10, suelto = 0 } = {}) {
  const a = enMundo(salida); const b = enMundo(entrada); const y = RADIO.normal; const f = fondo; const X = -0.735; const Z = entra + 0.02 + 0.03 * suelto; // va derecho al mueble mientras baja: sin horquillas
  const baja = [[0.03, 1.15], [0.13, 1.20], [0.28, 1.08], [0.46, 0.80], [0.66, 0.45], [0.85, 0.15]].map(([k, alto]) => [a.x + (X - a.x) * k, y + alto * (a.y - y), a.z + (Z - a.z) * k]);
  return ruta([a, ...baja, [X, y, Z], [-0.675, y, f + 0.014], [-0.59, y, f], [b.x - 0.16, y, f], [b.x - 0.10, y + 0.012, f], [b.x - 0.05, y + 0.10, f], [b.x - 0.008, b.y - 0.045, f], [b.x, b.y - 0.006, Math.max(f + 0.012, b.z - 0.035)], b], { suelo: 0, pared: 0, radio: RADIO.normal, n: 170 });
}
