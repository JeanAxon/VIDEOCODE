// CRISTIANO ADULTO (beats 15 a 23): 1,84 m, 15 cm más que Messi. Personaje estilizado, no un retrato. Camiseta roja lisa y pantalón blanco.
// Uso: import { cristiano } from '../utileria/cristiano.js';  const cris = cristiano();  y luego cris.posar({...}), igual que con persona('messi').
// Con otra copia: cristiano('_2'). Su sombra joven (dibujo de tiza clara): cristianoJoven(). También sirve persona('cristiano') tras importar este archivo.
import './elenco2.js';
import { ELENCO, CEJAS, M, persona } from './persona.js';
import { CARAS } from './base3d.js';
import { peloLiso } from './pelo.js';

/* mandíbula en ángulo, mentón largo, pómulo alto y sin barba: la de Messi es más redonda y lleva barba corta */
CARAS.cristiano_adulto = { ...CARAS.messi_adulto, craneo: [0.292, 0.350, 0.366], cara: [0.244, 0.345, 0.264], mandibula: [0.230, 0.156, 0.236], angulo: [0.206, -0.246, -0.030], hacia: [0.088, -0.424, 0.176], rAng: [0.052, 0.054], menton: [0.090, 0.070, 0.090], yMen: -0.434, pomulo: 0.084, punta: 0.040, ala: 0.026, largo: -0.150, cejaG: 0.0215, barba: 0 };
const B = ELENCO.messi; const mas = (l, k) => l.map((v) => v * k);
ELENCO.cristiano = {
  ...B, alto: 1.84 * M, cabezas: 7.5, cara: 'cristiano_adulto', parpado: 0.90, tela: '#c93a34', pantalon: '#f1eee6', media: '#c93a34', calzado: '#f0ede6', suela: '#2a2d36', piel: '#c98d62', labio: '#a8604a',
  hombro: [0.318, 0.722, -0.005], rBrazo: mas(B.rBrazo, 1.08), rMuslo: mas(B.rMuslo, 1.05), rPierna: mas(B.rPierna, 1.04), torso: B.torso.map(([y, a, b, z]) => [y, y > 0.4 && y < 0.8 ? a * 1.06 : a, y > 0.4 && y < 0.7 ? b * 1.05 : b, z]),
  /* lados cortos y tupé alto peinado hacia arriba y hacia atrás */
  pelo: (c) => peloLiso(c, '#17100d', { corte: 'corto', bajo: 0.007, alto: 0.105, largo: 0.13, lado: 0.12, tupe: 1, revuelo: 0.14, levanta: 0.020, varia: 0.6, n: 17000, ancho: 0.0046, seg: 6, lad: 3 }),
};
ELENCO.cristiano_joven = { ...ELENCO.cristiano, sinCara: '#f0a79a' };
Object.assign(CEJAS, { cristiano: '#17100d', cristiano_joven: '#17100d' });
export const cristiano = (copia = '') => persona('cristiano', copia);
export const cristianoJoven = () => persona('cristiano_joven');
