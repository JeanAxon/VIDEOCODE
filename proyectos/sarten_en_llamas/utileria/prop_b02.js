// Beats 02 y 03: espátula de madera con la que Carmen remueve, y la tapa recostada en el borde del sartén.
import * as THREE from 'three';
import * as pz from '@libreria/piezas3d/index.js';
import { manoEn } from './agarres.js';

const HACIA = [0.75, 0.66], EMPUÑA = 0.215, ARRIBA = new THREE.Vector3(0, 1, 0);
/** Espátula de madera de 31 cm: punta en y = 0, mango hacia arriba. `poner({ en, ladea })`: punta en el mundo y dirección del mango. `mano(p)`: agarre de la derecha. */
export function crearEspatula() {
  const grupo = new THREE.Group(), m = pz.madera('#b07a45'), s = new THREE.Shape(); s.moveTo(-0.026, 0.004); s.quadraticCurveTo(0, -0.002, 0.024, 0.008); s.bezierCurveTo(0.033, 0.035, 0.026, 0.066, 0.008, 0.088); s.lineTo(-0.008, 0.088); s.bezierCurveTo(-0.026, 0.066, -0.034, 0.035, -0.026, 0.004);
  const pala = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelSize: 0.0016, bevelThickness: 0.0014, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -0.002), m);
  const palo = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.078], [0.0062, 0.080], [0.0066, 0.14], [0.0082, 0.22], [0.0088, 0.29], [0.006, 0.308], [0, 0.311]].map((q) => new THREE.Vector2(...q)), 24), m);
  for (const o of [pala, palo]) { o.castShadow = o.receiveShadow = true; grupo.add(o); }
  return { grupo, poner({ en, hacia = [0, 1, 0], gira = 0 }) { grupo.position.set(...en); grupo.quaternion.setFromUnitVectors(ARRIBA, new THREE.Vector3(...hacia).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, gira)); grupo.updateMatrixWorld(true); },
    mano(p, giro) { const q = new THREE.Quaternion().setFromUnitVectors(ARRIBA, new THREE.Vector3(0, 1, 0).applyQuaternion(grupo.quaternion)), v = (a) => new THREE.Vector3(...a).applyAxisAngle(ARRIBA, giro).applyQuaternion(q).toArray();
      return manoEn(p, 'D', grupo.localToWorld(new THREE.Vector3(0, EMPUÑA, 0)).toArray(), { dedos: v([0.42, 0.04, 1]), palma: v([1, 0, -0.42]), q: [0.006, -0.036, 0.082], pose: 'agarre', codo: [Math.cos(giro) * -0.7 - Math.sin(giro) * 0.3, -0.8, Math.sin(giro) * 0.7 - Math.cos(giro) * 0.3] }); } };
}
/** Remueve en la mitad que deja libre la tapa: punta cerca del fondo, mango inclinado hacia quien cocina. */
export function remueve(C, espatula, t, hacia = [0.30, 1, 0.02]) { const c = C.aceite(), a = t * 6.2, d = -0.076 + 0.008 * Math.sin(a), k = 0.024 * Math.cos(a); espatula.poner({ en: [c[0] + d * HACIA[0] + k * HACIA[1], c[1] - 0.004, c[2] + d * HACIA[1] - k * HACIA[0]], hacia: [hacia[0] - 0.10 * Math.cos(a), 1, hacia[2] - 0.07 * Math.sin(a)], gira: 1.35 + 0.12 * Math.sin(a) }); }
/** Tapa apartada a medias: plana y apoyada entera en la rejilla delantera, pegada al sartén sin tocarlo. Va en `preparar({ tapa })`. */
export const tapaRecostada = (C) => ({ en: C.W(-4.668, 0.9348, -4.022), giro: 0, ladea: [0, 0] });
