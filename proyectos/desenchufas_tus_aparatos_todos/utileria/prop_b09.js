// Solo parte 9: dirección del tirón, ruta del cable con la mano sujetándolo y orientación de la guía del puño.
import * as THREE from 'three';
import { PISO2 } from './casa.js';
import { ruta, RADIO } from './cable.js';

export const TIRA = new THREE.Vector3(0.55, 0.10, 0.83).normalize();
/** Tenso del enchufe a la mano; pasado el puño, cuelga hasta el piso y entra en el calefactor. */
export function rutaTirada(a, G, b, tenso) {
  const y = PISO2 + RADIO.normal; const medio = a.clone().lerp(G, 0.5); medio.y -= 0.012 * (1 - tenso); const s = a.clone().addScaledVector(TIRA, 0.012); const tras = G.clone().addScaledVector(TIRA, 0.045); tras.y -= 0.004;
  return ruta([a, s, medio, G, tras, [G.x + 0.075, G.y - 0.09, G.z + 0.10], [G.x + 0.080, (G.y + y) / 2 - 0.02, G.z + 0.115], [-0.80, y + 0.03, 0.315], [-0.775, y, 0.33], [-0.735, y + 0.02, 0.305], [b.x - 0.045, b.y - 0.012, b.z + 0.004], b], { suelo: PISO2, pared: 0, radio: RADIO.normal, n: 150 });
}
const X = new THREE.Vector3(); const Y = new THREE.Vector3(); const Z = new THREE.Vector3(); const M = new THREE.Matrix4();
/** Puño: +Y local a lo largo del cable, con el pulgar hacia el enchufe; los dedos bajan sobre él. */
export function orientarGuia(guia, p, d, arriba = [0.35, 0.85, 0.15]) { Y.copy(d).negate(); Z.set(...arriba); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); guia.position.copy(p); guia.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); return guia; }
