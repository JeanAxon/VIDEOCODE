// Agarres de los beats 6 en adelante. Ejes de la mano: dedos +Z, palma −Y, pulgar +X.
import * as THREE from 'three';
import { AGARRE, POSES_MANO, V3, aV3, manoCon } from './base3d.js';
import './agarres_propios.js';

Object.assign(POSES_MANO, {
  // disco grueso contra la palma: los dedos dan la vuelta al canto de abajo y el pulgar sube al botón
  // ángulos medidos contra el radio del reloj (0,073): las yemas pisan solo el aro y ninguna lo atraviesa
  crono: { nudillo: 1.9, d: [[0.52, 1.17, 0.78, 0.03], [0.53, 1.12, 0.97, 0], [0.47, 1.09, 0.8, -0.03], [0.45, 1.18, 0.16, -0.06]], p: [[0.99, 0.03, 0.12], [0.36, -0.52, 0.77]] },
  // pinza: solo índice y pulgar tocan el papel; los otros tres, recogidos en la palma
  pellizco: { d: [[0.95, 0.60, 0.30, 0.0], [1.18, 1.42, 0.80, 0.0], [1.28, 1.52, 0.86, -0.02], [1.34, 1.56, 0.90, -0.05]], p: [[0.25, -0.80, 0.55], [-0.08, -0.40, 0.91]] },
  // puño sobre un cilindro fino (radio 0,014) cruzado en la palma: ángulos medidos dedo a dedo contra él; el pulgar cierra por debajo
  empuna: { nudillo: 1.5, d: [[0.70, 1.20, 0.90, 0.02], [1.00, 1.15, 1.05, 0.0], [0.90, 1.10, 1.00, -0.02], [0.50, 0.90, 0.90, -0.04]], p: [[0.55, -0.65, 0.50], [0.40, -0.42, 0.82]] },
  // esquina de un papel: índice y corazón por detrás, pulgar por delante, los otros dos recogidos
  esquina: { d: [[0.25, 0.30, 0.15, 0.04], [0.28, 0.30, 0.12, -0.04], [0.32, 0.40, 0.22, -0.11], [0.34, 0.50, 0.30, -0.20]], p: [[0.35, -0.75, 0.55], [-0.10, -0.02, 1.0]] },
  // un lado de la pelota: palma y dedos curvos sobre ella
  balon: { d: [[0.10, 0.28, 0.22, 0.16], [0.10, 0.28, 0.22, 0.04], [0.12, 0.30, 0.22, -0.09], [0.16, 0.34, 0.24, -0.22]], p: [[0.88, -0.30, 0.36], [0.70, -0.30, 0.65]] },
  // sobre la rodilla: la palma la cubre y los dedos caen por delante
  rodilla: { d: [[0.30, 0.45, 0.25, 0.10], [0.32, 0.45, 0.25, 0.02], [0.34, 0.45, 0.25, -0.05], [0.38, 0.48, 0.25, -0.13]], p: [[0.80, -0.42, 0.42], [0.55, -0.50, 0.65]] },
});
Object.assign(AGARRE, {
  crono: { pose: 'crono', en: [0.002, -0.031, 0.068], arriba: [1, 0, 0], frente: [0, -1, 0] },
  /** Bolígrafo o tapa dentro del puño, con el eje a lo ancho de la mano. */
  empuna: { pose: 'empuna', en: [0, -0.031, 0.095], arriba: [-1, 0, 0], frente: [0, 0, 1] },
  /** Esquina de un papel: el punto es donde se cierra la pinza, sobre el papel. */
  esquina: { pose: 'esquina', en: [0.036, -0.029, 0.108] },
  boli: { pose: 'lapiz', en: [0.032, -0.067, 0.114], arriba: [0.38, 0.82, -0.43], frente: [0, 0.46, 0.88] /* perpendicular a `arriba`: si no, el eje se tuerce y atraviesa la mano */ },
  // papel doblado que cuelga de la pinza de índice y pulgar
  // la mano va horizontal, con la palma abajo: el papel cuelga y la muñeca no se fuerza
  papelito: { pose: 'pellizco', en: [0.037, -0.066, 0.104], arriba: [0, 0.96, 0.276], frente: [0, -0.276, 0.96] },
});
const ejes = (dedos, palma) => { const Z = aV3(dedos).normalize(); const Y = aV3(palma).multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); return new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z); };
/** Mano que escribe, colocada por la punta del bolígrafo. largo: del punto de agarre a la punta. */
export function escribeEn(p, lado, punta, dedos, palma, codo, largo = 0.062) { const e = aV3(AGARRE.boli.arriba).normalize(); if (lado === 'I') e.x *= -1; e.transformDirection(ejes(dedos, palma)); return manoCon(p, lado, 'boli', aV3(punta).addScaledVector(e, largo).toArray(), dedos, palma, codo); }
/** Las dos manos a los lados de una pelota. c: centro en el mundo; giro del cuerpo; cae: cuánto apuntan los dedos hacia abajo. */
export function conDosManos(p, c, giro, R, { cae = 0.55, sube = 0 } = {}) { const q = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), giro); const g = (v) => aV3(v).applyQuaternion(q).toArray(); return [-1, 1].map((s) => { const e = p.ficha.mano; const pal = [-s * 0.97, sube, 0.16]; const ded = [-s * 0.10, -cae, 0.84]; const d = aV3(ded).normalize(); const en = V3(s * (R + 0.022 * e), 0.02, 0).addScaledVector(d, -0.082 * e).toArray(); return { en: g(en).map((v, i) => v + c[i]), dedos: g(ded), palma: g(pal), codo: g([s * 0.9, -0.5, -0.5]), pose: 'balon' }; }); }
/** Las dos manos por los bordes laterales de algo plano (carpeta, sobre), como en el beat 5: cuatro dedos detrás y el pulgar tumbado sobre la cara. c: centro; giro: hacia dónde mira la persona; x: inclinación; medio: medio ancho; baja: a qué altura del centro agarra. La cara que se ve (+Z de `giro`) queda del lado opuesto a la persona. */
export function porLados(p, c, giro, { x = 0, medio = 0.22, baja = -0.065 } = {}) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, giro, 0, 'YXZ')); const R = (a, b, z) => V3(a, b, z).applyQuaternion(q).toArray(); return [-1, 1].map((s) => manoCon(p, s < 0 ? 'D' : 'I', 'ladoSobre', R(s * medio, baja, 0).map((v, i) => v + c[i]), R(-s * 0.84, 0.48, 0.26), R(s * 0.22, -0.12, 0.96), R(s * 0.75, -1, -0.15))); }
