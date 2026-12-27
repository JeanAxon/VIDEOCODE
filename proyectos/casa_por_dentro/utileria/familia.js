// Papá e hijo: el abrazo de la sala y los dos de espaldas en la banqueta. Una sola tabla de poses para que no cambien entre beats.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { actuar } from './animar.js';

/* El niño queda dentro del hueco que forman el pecho y los dos antebrazos de papá. Todo se mide desde la cadera de papá, girando con él. */
export const GIRO = 0.62; const PP = [-0.80, 0.74, -1.32]; const G = Math.cos(GIRO); const S = Math.sin(GIRO); const NL = [0.13, -0.10, 0.455];
const deLocal = ([x, y, z]) => [PP[0] + x * G + z * S, PP[1] + y, PP[2] - x * S + z * G]; const pie = (x, z, y, yaw, punta = 0) => { const p = deLocal([x, 0, z]); return [p[0], y, p[2], GIRO + yaw, punta]; };
export const NINO_ABRAZADO = { pos: deLocal(NL), giro: GIRO, inclina: 0.05, lado: -0.05, tuerce: 0, cabeza: [0.02, -0.16, -0.10], pies: [pie(NL[0] - 0.13, 0.52, 0.075, -0.15), pie(NL[0] + 0.14, 0.50, 0.075, 0.2)], rodillas: [[S - 0.1, 0.2, G], [S + 0.2, 0.2, G]], cara: { ceja: 1.0, pena: 1, abre: 1.12, abajo: 0.2, mira: [0.30, -0.02], abreBoca: 0.04, ancho: 0.055, boca: -0.8, dientes: 0 },
  manoI: { loc: true, en: [-0.03, 0.40, 0.33], dedos: [-0.95, 0.10, 0.05], palma: [0.0, -0.45, -1], pose: 'agarre', codo: [0.8, -0.9, 0.1] }, manoD: { loc: true, en: [-0.23, 0.34, 0.27], dedos: [0.75, 0.45, 0.30], palma: [0.3, -0.35, -1], pose: 'agarre', codo: [-0.5, -1, 0.1] } };
export const PAPA_ABRAZA = { pos: PP, giro: GIRO, inclina: 0.13, lado: 0.17, tuerce: 0.0, cabeza: [0.10, 0.02, -0.24], pies: [pie(-0.40, 0.44, 0.095, -0.12), pie(0.20, -0.62, 0.11, 0.05, 0.95)], rodillas: [[S - 0.25, 0.55, G], [S * 0.3, -1, G * 0.3]], cara: { ceja: 0.5, pena: 1.0, enojo: 0, abre: 0.96, mira: [0.36, 0.0], abreBoca: 0.03, ancho: 0.07, boca: -0.55, dientes: 0.6 },
  manoD: { loc: true, en: [0.21, 0.27, 0.745], dedos: [1, 0.10, -0.32], palma: [-0.25, 0, -1], pose: 'copa', codo: [-0.75, -0.55, 0.55], estira: 1.36 }, manoI: { loc: true, en: [0.03, 0.045, 0.735], dedos: [-1, 0.05, -0.22], palma: [0.2, 0, -1], pose: 'copa', codo: [1, -0.25, 0.35], estira: 1.5 } };

/** Los dos en la banqueta, de espaldas a la cámara, mirando su casa. */
export function crearFamilia() {
  const g = new THREE.Group(); const papa = crearPersona('papa', { ropa: 'camisa' }); const nino = crearPersona('nino', { ropa: 'casa' }); g.add(papa.grupo, nino.grupo); const Y = -0.19; const X = 0.30; const Z = 10.55; const VP = Math.PI + 0.10; const VN = Math.PI - 0.12;
  g.poner = (t) => {
    actuar(papa, t, [{ pos: [X, Y + 1.31, Z], giro: VP, inclina: 0.02, lado: 0.05, cabeza: [-0.06, 0.10, 0.10], piso: Y + 0.004, pies: [[X + 0.16, Y + 0.09, Z, VP - 0.1], [X - 0.16, Y + 0.09, Z + 0.02, VP + 0.1]], cara: {}, manoD: { en: [X + 0.62, Y + 1.24, Z + 0.33], dedos: [0.75, -0.62, -0.1], palma: [0, 0, -1], pose: 'copa', codo: [0.3, -0.5, 1], estira: 1.1 }, manoI: { loc: true, en: [0.44, 0.02, 0.05], dedos: [0.05, -1, 0.1], palma: [-1, 0, 0], pose: 'relajada' } }, { t: 0.95, d: 0.4, cabeza: [-0.20, 0.10, 0.06], inclina: -0.04 }], { fase: 0.4 });
    actuar(nino, t, [{ pos: [X + 0.56, Y + 0.925, Z - 0.02], giro: VN, lado: 0.05, cabeza: [-0.08, -0.05, 0.16], piso: Y + 0.004, pies: [[X + 0.68, Y + 0.075, Z - 0.02, VN - 0.1], [X + 0.44, Y + 0.075, Z, VN + 0.1]], cara: {}, manoI: { en: [X + 0.16, Y + 1.12, Z + 0.24], dedos: [-1, 0.1, -0.1], palma: [0, 0, -1], pose: 'copa', codo: [0, -0.4, 1] }, manoD: { loc: true, en: [-0.32, 0.03, 0.05], dedos: [0, -1, 0.1], palma: [1, 0, 0], pose: 'relajada' } }, { t: 1.0, d: 0.4, cabeza: [-0.24, -0.05, 0.12] }], { fase: 0.1 }); return g;
  };
  return g;
}
