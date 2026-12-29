// Caras de este video sobre la cabeza esculpida de `mujeres_al_volante`. Cada una cambia los huesos, no solo el color. Ningún retrato de personas reales.
// Los ojos abiertos ocupan 1/5 del ancho de la cabeza (en la muestra eran gigantes).
import { CARAS, OJO } from './base3d.js';
Object.assign(OJO, { w: 0.066, arriba: 0.042, abajo: 0.031 });

const NINO = { craneo: [0.316, 0.350, 0.372], cara: [0.262, 0.300, 0.262], mandibula: [0.200, 0.132, 0.220], angulo: [0.162, -0.188, -0.030], hacia: [0.062, -0.330, 0.168], rAng: [0.048, 0.050], menton: [0.064, 0.050, 0.066], yMen: -0.340, zMen: 0.212, pomulo: 0.080, ceja: 0.020, puente: [0.019, 0.024], punta: 0.034, ala: 0.020, largo: -0.120, salto: 0.356, labio: 0.60, pestana: 0.0034, cejaG: 0.0120, barba: 0 };
const { el } = CARAS;
Object.assign(CARAS, {
  ella: { ...CARAS.ella, labio: 0.88, pestana: 0.0048 },
  nino: NINO,
  nino_fino: { ...NINO, cara: [0.250, 0.306, 0.262], mandibula: [0.184, 0.132, 0.220], angulo: [0.146, -0.194, -0.030], hacia: [0.054, -0.340, 0.170], yMen: -0.352, pomulo: 0.070, punta: 0.036, salto: 0.366, cejaG: 0.0135 },
  nino_redondo: { ...NINO, cara: [0.274, 0.296, 0.264], mandibula: [0.222, 0.140, 0.226], angulo: [0.182, -0.186, -0.030], hacia: [0.074, -0.324, 0.166], pomulo: 0.088, punta: 0.038, ala: 0.023, cejaG: 0.0145 },
  pequeno: { ...NINO, craneo: [0.322, 0.356, 0.374], cara: [0.268, 0.288, 0.262], mandibula: [0.206, 0.128, 0.220], angulo: [0.166, -0.180, -0.030], hacia: [0.058, -0.316, 0.166], yMen: -0.326, pomulo: 0.090, punta: 0.031, largo: -0.112, salto: 0.346, cejaG: 0.0105 },
  papa: { ...el, cara: [0.268, 0.324, 0.264], menton: [0.098, 0.064, 0.084], punta: 0.048, ala: 0.030, cejaG: 0.021, barba: 0.95 },
  medico: { ...el, craneo: [0.306, 0.348, 0.368], cara: [0.246, 0.330, 0.264], mandibula: [0.206, 0.145, 0.228], angulo: [0.172, -0.206, -0.040], hacia: [0.074, -0.376, 0.168], yMen: -0.386, punta: 0.044, largo: -0.150, salto: 0.408, cejaG: 0.018, barba: 0.18 },
});
