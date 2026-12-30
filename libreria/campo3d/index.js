// Campo agrícola 3D (@libreria/campo3d/index.js): tierra arada, lomas, piedras, río, canales de riego y ambiente. Lee solo GUIA.md.
import { crearAmbienteCiudad, HORAS as BASE } from '../ciudad3d/ambiente.js';
import { crearPiedra as piedra } from './piedras.js';
import { materialPiedra } from './materiales.js';

export { crearCampo, crearCompuerta } from './campo.js';
export { crearCultivo, CULTIVOS, sitiosDeSurco } from './cultivos.js';
export { ESTADOS } from './plano.js';
export { TIERRAS, materialAgua, materialPiedra, materialSuelo } from './materiales.js';
export { asentar } from './excava.js';
export { crearEstela } from '../ciudad3d/estela.js';
export const crearPiedra = (o) => piedra(o, materialPiedra);

/** Luz y aire del campo por hora y clima. */
export const HORAS_CAMPO = {
  amanecer: { ...BASE.dia, alto: '#5f86bd', bajo: '#f3cfa6', sol: [0.75, 0.24, -0.55], color: '#ffc288', fuerza: 3.3, cielo: '#b7c3e2', suelo: '#8a7350', relleno: 0.65, bruma: 0.0005, nube: '#f6cdb0', nubes: 0.38 },
  dia: { ...BASE.dia, alto: '#3473b8', bajo: '#bcd6ea', sol: [0.62, 0.62, 0.42], fuerza: 4.1, suelo: '#7d7a4a', bruma: 0.00042, nubes: 0.46 },
  atardecer: { ...BASE.atardecer, sol: [-0.78, 0.27, -0.35], fuerza: 3.3, cielo: '#b3b0c8', suelo: '#806240', bruma: 0.0004 },
  nublado: { ...BASE.dia, alto: '#8797a6', bajo: '#c3cbd0', color: '#e8edf0', fuerza: 1.3, cielo: '#cdd6dc', suelo: '#77735a', relleno: 1.5, entorno: 1.1, bruma: 0.0007, nube: '#aab3ba', nubes: 0.85 },
  noche: { ...BASE.noche, fuerza: 0.6, relleno: 0.75, entorno: 0.6, expo: 0.55, suelo: '#2c3324', bruma: 0.00035, luces: 0 },
};
export const crearAmbienteCampo = (escena, R, o = {}) => crearAmbienteCiudad(escena, R, { ...o, horas: HORAS_CAMPO, franja: false });
