// El protagonista y sus camisetas: colores y corte, siempre con el 7, sin escudos, marcas ni patrocinadores.
import { crearPersona } from './cuerpo.js';
export const DEFS_ROPA = '<defs><pattern id="rJuve" patternUnits="userSpaceOnUse" width="34" height="40" x="-8.5"><rect width="34" height="40" fill="#F7F5EF"/><rect width="17" height="40" fill="#14151C"/></pattern></defs><style>[data-vc-personajes2d] rect[fill="url(#p2Pie)"]{opacity:.22}[data-vc-personajes2d] rect[fill="url(#p2Vineta)"]{opacity:.5}</style>';
const media = (a, b) => ({ media: a, mediaOsc: b }), corto = (a, b) => ({ pantalon: a, pantalonOsc: b });
const BLANCO = ['#F7F5EF', '#CFCDC8'];
export const CAMISETAS = {
  portugal: { ropa: '#C8202F', ropaOsc: '#8E1424', puno: '#1E8A4C', numero: '#F5C64A', ...corto('#1E8A4C', '#136035'), ...media('#C8202F', '#8E1424') },
  madrid: { ropa: '#FBFAF6', ropaOsc: '#CFD0DA', puno: '#D9B458', numero: '#23264A', ...corto(...BLANCO), ...media(...BLANCO) },
  juventus: { ropa: 'url(#rJuve)', ropaOsc: '#A9A9B0', puno: '#14151C', numero: '#F7F5EF', ...corto('#23242E', '#14151C'), ...media('#23242E', '#14151C') },
  united: { ropa: '#D81E2C', ropaOsc: '#9C1220', puno: '#14151C', numero: '#FBFAF6', ...corto(...BLANCO), ...media('#23242E', '#14151C') },
  city: { ropa: '#83C6EE', ropaOsc: '#5399C8', puno: '#FBFAF6', numero: '#FBFAF6', ...corto(...BLANCO), ...media('#83C6EE', '#5399C8') },
};
// Un solo tono de sombra: `pielMed` y `pielLuz` son la piel misma para que manos y cuello queden planos.
const PIEL = { piel: '#F6C79C', pielOsc: '#E5AA78', pielMed: '#F6C79C', pielLuz: '#F6C79C', pielSom: '#B9713F', labio: '#E08F68', pelo: '#15141B', peloLuz: '#8D909C', rapado: '#8C5A3A', zapato: '#FBFAF6', zapatoOsc: '#C9CDE0', suela: '#F5BE45' };
/** `variante` ('marcado' | 'sobrio') solo cambia la cara: el cuerpo atlético es el mismo. */
export const jugador = (equipo, variante, conNumero = true) => crearPersona({ nombre: 'cristiano', variante, cabeza: 0.6, hombros: 1.2, cintura: 0.98, grosor: 1.02, piernas: 1.12, tronco: 1.02, brazos: 1.06, mano: 0.96, prenda: 'equipo', colores: { ...PIEL, ...CAMISETAS[equipo], ...(conNumero ? {} : { numero: 'none' }) } });
