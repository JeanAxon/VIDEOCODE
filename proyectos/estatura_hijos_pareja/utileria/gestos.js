// Caras y manos de reposo de los cuatro en las escenas 01 a 05. La actuación de la suegra está en EMOCION (familia.js).
import { MESA } from './comedor.js';

export const GESTO = {
  // novio: de la vergüenza a la dignidad
  tragaSaliva: { cabeza: [0.10, -0.10, 0.03], cara: { pena: 1.0, ceja: 0.30, boca: -0.65, ancho: 0.050, abre: 0.80, mira: [0.30, -0.20] } },
  digno: { cabeza: [-0.04, 0, 0], cara: { ceja: 0.20, enojo: 0.04, boca: 0.20, ancho: 0.060, abre: 0.86, abajo: 0.15, mira: [0, 0] } },
  calma: { cabeza: [0.10, -0.34, 0.05], cara: { ceja: 0.25, pena: 0.15, boca: 0.60, ancho: 0.062, abre: 0.86, abajo: 0.30, mira: [-0.28, 0.02] } },
  invita: { cabeza: [0.02, 0.10, 0.10], cara: { ceja: 0.65, pena: 0.25, boca: 0.95, ancho: 0.082, abre: 0.90, abajo: 0.55, abreBoca: 0.028, arriba: 0.3, dientes: 1, mira: [0, 0.02] } },
  // hija
  incredula: { cabeza: [-0.04, 0, 0.06], cara: { ceja: 1.0, pena: 0.35, abre: 1.08, boca: -0.25, ancho: 0.044, abreBoca: 0.082, dientes: 0, mira: [0, 0] } },
  asombro: { cabeza: [0.10, 0, 0.04], cara: { ceja: 1.05, pena: 0.05, abre: 1.08, boca: 0.45, ancho: 0.052, abreBoca: 0.066, arriba: 0.4, dientes: 1, mira: [0, -0.22] } },
  complice: { cabeza: [0.02, 0, 0.12], cara: { ceja: 0.35, cejaI: 0.40, boca: 0.85, ladeo: 0.9, ancho: 0.066, abre: 0.72, abajo: 0.55, mira: [0, 0] } },
  // hermano
  penaAjena: { cabeza: [0.14, -0.40, -0.03], cara: { ceja: 0.5, pena: 0.6, boca: -0.55, ancho: 0.060, abre: 0.85, mira: [-0.25, -0.12] } },
  ayuda: { cabeza: [0.10, -0.42, -0.06], cara: { ceja: 0.40, pena: 0.35, boca: 0.65, ancho: 0.062, abre: 0.85, abajo: 0.35, mira: [-0.24, -0.10] } },
  cuenta: { cabeza: [0.16, 0.10, 0.05], cara: { ceja: 0.10, enojo: 0.25, boca: -0.15, ancho: 0.040, abre: 0.72, mira: [0.10, -0.40] } },
  sorpresa: { cabeza: [-0.05, 0, -0.05], cara: { ceja: 1.15, abre: 1.12, boca: 0.10, ancho: 0.042, abreBoca: 0.080, dientes: 0, mira: [0, 0] } },
};
/** La suegra sentada, sin señalar: las dos manos en el borde de la mesa. */
export const SUEGRA_QUIETA = { giro: 1.95, inclina: 0.08, manoD: { en: [-0.90, MESA + 0.05, 0.02], dedos: [0.8, -0.1, -0.5], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, 0.6] } };
