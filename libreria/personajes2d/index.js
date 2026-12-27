// Personajes 2D articulados y su puesta en escena (@libreria/personajes2d/index.js). Guía: GUIA.md.
import { crearPersona } from './persona.js';
import { crearAnimal } from './animal.js';
import { FICHAS } from './fichas.js';
export { caminar, gatear, sentar, mezclar, poseSubirEscalera, poseAbdominal, poseSentadilla, poseLagartija, poseAcostado, poseEstirar } from './esqueleto.js';
export { trotar, volar } from './animal.js';
export { DEFS_PERSONA } from './paleta.js';
export { FICHAS };
export function crear(ficha) {
  const pide = typeof ficha === 'string' ? { base: ficha } : ficha, base = FICHAS[pide.base];
  if (!base) throw new Error(`Ficha base desconocida: ${pide.base}. Disponibles: ${Object.keys(FICHAS).join(', ')}`);
  const f = { ...base, ...pide, colores: { ...(base.colores || {}), ...(pide.colores || {}) } };
  return f.tipo === 'persona' ? crearPersona(f) : crearAnimal(f);
}
// Puesta en escena: paleta y trazos, curvas de tiempo, objetos y tomas. La unión con el motor está en `escenas.js` (usa DOM).
export * from './trazos.js';
export * from './tiempo.js';
export * from './piezas.js';
export * from './tomas.js';
