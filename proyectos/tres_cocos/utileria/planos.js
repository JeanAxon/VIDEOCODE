// Planos de todo el video. Cada tanda añade su archivo aquí; un beat sin planos lo dibuja el director de Laboratorio 2D con sus rótulos.
import { PLANOS_B01_B04 } from './planos_b01_b04.js';
import { PLANOS_B05_B08 } from './planos_b05_b08.js';
import { PLANOS_B09_B11 } from './planos_b09_b11.js';
export const PLANOS = { ...PLANOS_B01_B04, ...PLANOS_B05_B08, ...PLANOS_B09_B11 };
