// Punto de entrada: crear('abuela') o crear({ base: 'nino', colores: { ropa: '#…' } }).
import { crearPersona } from './persona.js';
import { crearAnimal } from './animal.js';
import { FICHAS } from './fichas.js';
export { caminar, gatear, mezclar } from './esqueleto.js';
export { trotar, volar } from './animal.js';
export { DEFS_PERSONA } from './paleta.js';
export { FICHAS };
export function crear(ficha) {
  const pide = typeof ficha === 'string' ? { base: ficha } : ficha, base = FICHAS[pide.base];
  if (!base) throw new Error(`Ficha base desconocida: ${pide.base}. Disponibles: ${Object.keys(FICHAS).join(', ')}`);
  const f = { ...base, ...pide, colores: { ...(base.colores || {}), ...(pide.colores || {}) } };
  return f.tipo === 'persona' ? crearPersona(f) : crearAnimal(f);
}
