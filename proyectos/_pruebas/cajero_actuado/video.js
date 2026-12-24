// Línea de tiempo completa: los 43 planos en orden. `cuadro(t)` devuelve el SVG de cualquier instante.
import { PLANOS as PRIMEROS, marco } from './animacion.js';
import { PLANOS2 } from './animacion2.js';
export const FPS = 30, DURA = 114.3;
export const PLANOS = [...PRIMEROS.map((p, i) => ({ id: i + 1, ...p, fin: i === PRIMEROS.length - 1 ? PLANOS2[0].ini : p.fin })), ...PLANOS2];
export const cuadro = (t) => marco((PLANOS.find((p) => t < p.fin) || PLANOS.at(-1)).svg(t), t);
