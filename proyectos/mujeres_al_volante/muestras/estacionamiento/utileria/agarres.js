// Cómo se sujeta cada cosa: devuelve la pose de la mano y coloca el objeto entre los dedos.
import * as THREE from 'three';
import { V3, aV3 } from './malla.js';
const mano = (dedos, palma) => { const Z = aV3(dedos).normalize(); const Y = aV3(palma).multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); return new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z); };
/** Linterna como un lápiz: pasa entre las yemas del pulgar, el índice y el corazón y mira a `hacia`. */
export function sujetarLapiz(obj, { en, hacia, dedos, palma, escala = 1.42, yema = [0.030, -0.066, 0.118] }) {
  const m = mano(dedos, palma); const p = V3(...yema).multiplyScalar(escala).applyMatrix4(m).add(aV3(en)); obj.position.copy(p); obj.up.set(0, 1, 0); obj.lookAt(aV3(hacia)); obj.updateMatrixWorld(true); return { en, dedos, palma, pose: 'lapiz' };
}
/** Punto del agarre de la palma cerrada, en el mundo (para apoyar ahí un objeto). */
export const centroPuño = ({ en, dedos, palma, escala = 1, lado = 1 }, q = [0, -0.045, 0.085]) => V3(q[0] * lado, q[1], q[2]).multiplyScalar(escala).applyMatrix4(mano(dedos, palma)).add(aV3(en));
/** Dónde va la muñeca para que la yema del índice estirado (pose 'uno') toque `punto`. lado: 1 derecha, -1 izquierda. */
export const conIndice = (punto, dedos, palma, { escala = 1.42, lado = -1 } = {}) => aV3(punto).sub(V3(lado * 0.0385, -0.008, 0.176).multiplyScalar(escala).applyMatrix4(mano(dedos, palma)));
