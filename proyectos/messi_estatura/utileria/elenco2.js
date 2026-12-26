// ELENCO de los beats 6 en adelante. Se suma al de `persona.js` sin tocar a nadie de los beats 1 a 5. Ningún retrato de personas reales; camisetas lisas.
import { ELENCO, CEJAS, M } from './persona.js';
import { CARAS, peloEl } from './base3d.js';
import { peloLiso } from './pelo.js';
export { M };

const NINO = { ...ELENCO.companero_a, tacos: false, mediaDentro: true, piernaEntera: true }; /* al doblar la puntera los tacos quedaban sueltos en el aire */ const HOMBRE = { ...ELENCO.papa, trama: null };
const CAFE = NINO.iris; const MIEL = ELENCO.medico.iris; const GRIS = ELENCO.companero_b.iris;
Object.assign(CARAS, {
  /* Messi adulto: mandíbula cuadrada, mentón ancho y largo, pómulo plano, ceja gruesa y barba corta cerrada */
  messi_adulto: { ...CARAS.el, craneo: [0.300, 0.342, 0.368], cara: [0.250, 0.330, 0.264], mandibula: [0.226, 0.150, 0.232], angulo: [0.198, -0.222, -0.040], hacia: [0.096, -0.392, 0.168], rAng: [0.058, 0.060], menton: [0.100, 0.066, 0.086], yMen: -0.402, pomulo: 0.064, punta: 0.044, ala: 0.029, largo: -0.146, salto: 0.402, cejaG: 0.0245, barba: 1.45 },
  mayor: { ...CARAS.papa, craneo: [0.314, 0.346, 0.370], cara: [0.274, 0.326, 0.264], mandibula: [0.236, 0.150, 0.234], punta: 0.050, ala: 0.032, cejaG: 0.022, barba: 0.10 },
  recio: { ...CARAS.papa, cara: [0.272, 0.318, 0.264], mandibula: [0.236, 0.146, 0.234], barba: 0.45 },
});
/* pantalón corto de adulto: la rodilla y el gemelo piden siete grosores, y la manga corta, tres */
const FUTBOLISTA = { ...HOMBRE, ropa: 'corta', cabezas: 7.3, hombro: [0.304, 0.722, -0.005], rCuello: 0.084, rBrazo: [0.074, 0.062, 0.054, 0.037], rManga: [0.108, 0.114, 0.118], rMuslo: [0.134, 0.122, 0.086], rCorto: [0.128, 0.148, 0.142], rPierna: [0.086, 0.083, 0.071, 0.086, 0.076, 0.047, 0.036], media: '#f1efe9', tacos: false, mediaDentro: true, piernaEntera: true, torso: [[-0.125, 0.284, 0.202, 0], [-0.08, 0.282, 0.202, 0], [0.04, 0.266, 0.190, 0], [0.20, 0.248, 0.172, 0.006], [0.36, 0.266, 0.182, 0.012], [0.52, 0.304, 0.200, 0.018], [0.64, 0.318, 0.188, 0.008], [0.725, 0.302, 0.154, -0.006], [0.785, 0.236, 0.128, -0.014], [0.825, 0.160, 0.112, -0.014], [0.848, 0.120, 0.104, -0.012], [0.868, 0.100, 0.098, -0.006]] };
const corto = (color, o = {}) => (c) => peloLiso(c, color, { corte: 'corto', alto: 0.040, largo: 0.13, lado: 0.4, revuelo: 0.15, levanta: 0.004, varia: 0.6, n: 13000, ancho: 0.0048, seg: 5, lad: 3, ...o });
const RIVAL = { ...NINO, tela: '#7c62ad', pantalon: '#2b2838', media: '#7c62ad' };
const DEFENSA = { ...FUTBOLISTA, tela: '#efe9dc', pantalon: '#23262e', media: '#efe9dc', calzado: '#23262e', suela: '#d8d2c4' };

Object.assign(ELENCO, {
  /** Messi adulto (beats 10 a 23): 1,69 m, celeste liso como de niño. Se lee adulto por 7,3 cabezas de alto, mandíbula, barba corta y pelo peinado de lado sin flequillo. Continuidad por color de pelo, camiseta y pantalón; no es un retrato. */
  messi: { ...FUTBOLISTA, alto: 1.69 * M, cara: 'messi_adulto', parpado: 0.92, tela: '#7fbfe3', pantalon: '#26324f', calzado: '#20242e', suela: '#e8e4da', piel: '#dba07c', labio: '#b9705c', iris: CAFE, pelo: (c) => peloLiso(c, '#4b3020', { corte: 'entradas', bajo: 0.012, alto: 0.066, largo: 0.17, lado: 0.9, tupe: 1, revuelo: 0.32, levanta: 0.016, varia: 0.6, n: 17000, ancho: 0.0046, seg: 6, lad: 3 }) },
  rival_a: { ...RIVAL, alto: 1.63 * M, cabezas: 5.6, cara: 'nino_fino', calzado: '#2a2d36', piel: '#d9a27c', labio: '#b9705c', iris: CAFE, pelo: corto('#2a1a13') },
  rival_b: { ...RIVAL, alto: 1.59 * M, cabezas: 5.6, cara: 'nino_redondo', calzado: '#c4c9cf', piel: '#7d4d33', labio: '#74402f', iris: CAFE, pelo: (c) => peloEl(c, '#17100d') },
  rival_c: { ...RIVAL, alto: 1.66 * M, cabezas: 5.7, cara: 'nino', calzado: '#b8452e', piel: '#e6b594', labio: '#c27a66', iris: GRIS, pelo: corto('#7a5230', { varia: 0.4, lado: -0.6 }) },
  directivo_a: { ...HOMBRE, alto: 1.76 * M, cara: 'recio', ropa: 'camisa', tela: '#7d8a5a', pantalon: '#3a3d46', calzado: '#3a2a22', suela: '#1c1512', piel: '#cf9770', labio: '#a9604a', iris: CAFE, pelo: (c) => peloLiso(c, '#3a2a20', { corte: 'entradas', bajo: 0.010, alto: 0.030, largo: 0.11, lado: -0.6, revuelo: 0.10, levanta: 0.003, varia: 0.6, canas: 0.35, n: 17000, ancho: 0.0042, seg: 5, lad: 3 }) },
  directivo_b: { ...HOMBRE, alto: 1.71 * M, cara: 'papa', ropa: 'camisa', tela: '#b98a4e', pantalon: '#4a4038', calzado: '#5a3a2a', suela: '#241812', piel: '#b87a55', labio: '#96543f', iris: CAFE, pelo: (c) => peloLiso(c, '#1b1411', { corte: 'entradas', bajo: 0.009, alto: 0.026, largo: 0.09, lado: 0.3, revuelo: 0.08, levanta: 0.002, varia: 0.5, canas: 0.12, n: 17000, ancho: 0.0042, seg: 5, lad: 3 }) },
  /** El directivo mayor: pelo cano y chaqueta de punto azul marino. */
  rexach: { ...HOMBRE, alto: 1.74 * M, cara: 'mayor', ropa: 'camisa', tela: '#33466b', tapetaSigue: true, pantalon: '#5d5a55', calzado: '#3a2a22', suela: '#1c1512', piel: '#dba884', labio: '#b0705c', iris: MIEL, pelo: (c) => peloLiso(c, '#b9b4ac', { corte: 'entradas', bajo: 0.012, alto: 0.036, largo: 0.13, lado: 0.7, revuelo: 0.10, levanta: 0.004, varia: 0.3, n: 17000, ancho: 0.0042, seg: 5, lad: 3 }) },
  tratado_a: { ...NINO, alto: 1.36 * M, cabezas: 5.0, cara: 'nino_redondo', tela: '#cf4f3e', pantalon: '#f0ece4', media: '#f1efe9', calzado: '#2f5c86', piel: '#e6b08e', labio: '#c27a66', iris: MIEL, pelo: corto('#9c764c', { varia: 0.35, n: 9500, ancho: 0.0072, seg: 7, lad: 4 }) },
  tratado_b: { ...NINO, alto: 1.40 * M, cabezas: 5.1, cara: 'nino', tela: '#4f9a5b', pantalon: '#f0ece4', media: '#f1efe9', calzado: '#c9503a', piel: '#8a573a', labio: '#7f4335', iris: CAFE, pelo: (c) => peloEl(c, '#1d1310') },
  tratado_c: { ...NINO, alto: 1.33 * M, cabezas: 4.9, cara: 'pequeno', tela: '#e2a63a', pantalon: '#f0ece4', media: '#f1efe9', calzado: '#2a2d36', piel: '#d39a72', labio: '#b0705c', iris: CAFE, pelo: corto('#1f1512', { largo: 0.17, lado: 0 }) },
  defensa_a: { ...DEFENSA, alto: 1.88 * M, cara: 'recio', piel: '#7d4d33', labio: '#74402f', iris: CAFE, pelo: (c) => peloEl(c, '#17100d') },
  defensa_b: { ...DEFENSA, alto: 1.86 * M, cara: 'papa', piel: '#dfae8b', labio: '#b9705c', iris: GRIS, pelo: corto('#8a6236', { varia: 0.4 }) },
});
/* Messi de 13: sale por primera vez en el beat 6. El flequillo largo le tapaba los ojos al agachar la cabeza. */
ELENCO.messi_13 = { ...ELENCO.messi_13, mediaDentro: true, piernaEntera: true, pelo: (c) => peloLiso(c, '#4b3020', { corte: 'melena', alto: 0.054, largo: 0.215, lado: 0.80, revuelo: 0.18 }) };
Object.assign(CEJAS, { messi: '#3f281a', rival_a: '#241712', rival_b: '#130d0a', rival_c: '#5c3d22', directivo_a: '#2c2019', directivo_b: '#17110e', rexach: '#8d877f', tratado_a: '#7d5b36', tratado_b: '#1a110e', tratado_c: '#1a110e', defensa_a: '#130d0a', defensa_b: '#6b4b28' });
