// Tomas del video, una por corte. Cada archivo lleva un grupo de beats para corregirlo por separado.
import b01 from './planos_b01_b02.js';
import b03 from './planos_b03_b04.js';
import b05 from './planos_b05_b06.js';
import b07 from './planos_b07_b08.js';
import b09 from './planos_b09_b10.js';
import b11 from './planos_b11_b13.js';

export const PLANOS = { ...b01, ...b03, ...b05, ...b07, ...b09, ...b11 };
