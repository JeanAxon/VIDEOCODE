// Elenco de las muestras: cada persona con su silueta y su color, sin repetir a los del video del cajero.
import { crear } from '@libreria/personajes2d/index.js';
const canas = { pelo: '#C9CCD8', peloLuz: '#FFFFFF', ceja: '#8E93A6' };
const morena = { piel: '#C98A5E', pielOsc: '#97603C', pielMed: '#BD7E53', pielLuz: '#D99C70' };
const clara = { piel: '#E9B48F', pielOsc: '#B77E5C', pielMed: '#DDA57F', pielLuz: '#F5CBAC' };
/** «Tú»: persona de unos sesenta años, buena gente. */
export const tu = crear({ base: 'hombre', nombre: 'tu', lentes: false, arrugas: true, nariz: 1.2, barriga: 0.4, cintura: 1.05, peinado: 'corto', prenda: 'camiseta', colores: { ...morena, ...canas, ropa: '#E8743B', ropaOsc: '#B04E20', puno: '#D0632E', pantalon: '#4A5578', pantalonOsc: '#333C5A' } });
/** El hombre que llama. */
export const hombre = crear({ base: 'hombre', nombre: 'hombre', lentes: false, peinado: 'calvo', bigote: true, nariz: 1.1, hombros: 1.1, grosor: 1.06, prenda: 'chaqueta', colores: { ...clara, pelo: '#1B1420', ceja: '#1B1420', ropa: '#6B3F8F', ropaOsc: '#43245E', puno: '#59337A', pantalon: '#20243A', pantalonOsc: '#14172A' } });
/** La comerciante del beat 02 (caso real: sin nombre ni lugar). */
export const comerciante = crear({ base: 'mujer', nombre: 'comerciante', peinado: 'rizado', colores: { ...morena, pelo: '#2A1712', peloLuz: '#6B4030', ropa: '#1FA79A', ropaOsc: '#13766D', puno: '#199085' } });
/** Quien investiga. */
export const agente = crear({ base: 'mujer', nombre: 'agente', peinado: 'mono', lentes: true, hombros: 0.92, colores: { ...clara, pelo: '#4B4F63', peloLuz: '#7C829C', ceja: '#3A3D4E', ropa: '#2C3A66', ropaOsc: '#1B2546', puno: '#24305A' } });
