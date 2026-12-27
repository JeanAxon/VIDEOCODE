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
export const conIndice = (punto, dedos, palma, { escala = 1.42, lado = -1 } = {}) => aV3(punto).sub(V3(lado * 0.0365, -0.006, 0.187).multiplyScalar(escala).applyMatrix4(mano(dedos, palma)));

/** Punto local de la mano (en unidades de mano, pulgar en +X) puesto en `punto` del mundo: devuelve dónde va la muñeca. */
const muñecaPara = (punto, q, { dedos, palma, escala, lado }) => aV3(punto).sub(V3(q[0] * lado, q[1], q[2]).multiplyScalar(escala).applyMatrix4(mano(dedos, palma))).toArray();
export const escalaDe = (p) => p.ficha.mano * p.grupo.scale.y;
/** Pinza de papel: pulgar por un lado, índice por el otro y los demás recogidos. */
export const PINZA = { d: [[0.32, 0.18, 0.04, 0.10], [0.62, 0.62, 0.30, 0.0], [0.86, 0.86, 0.45, -0.04], [1.05, 1.0, 0.55, -0.08]], p: [[0.38, -0.58, 0.72], [0.08, -0.20, 0.98]] };
/** Sujeta un borde de papel en `punto`. `palma` mira a la cara del papel donde va el pulgar. */
export const pellizcar = (persona, s, punto, { dedos, palma, ...o }) => ({ en: muñecaPara(punto, [0.050, -0.0275, 0.128], { dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }), dedos, palma, pose: PINZA, ...o });
/** Agarrar una hoja por el canto: el pulgar por la cara de atrás y los cuatro dedos por delante (o al revés). `punto`: el canto; `dedos`: normal del papel, del pulgar hacia los dedos; `palma`: hacia dentro de la hoja; `hondo`: menor = papel más pegado al pulgar. */
export const CANTO = { d: [[0.85, 0.75, 0.40, 0.04], [0.85, 0.78, 0.40, 0], [0.88, 0.80, 0.42, -0.04], [0.95, 0.85, 0.45, -0.10]], p: [[0.70, -0.62, 0.40], [0.20, -0.50, 0.85]] };
export const agarrarCanto = (persona, s, punto, { dedos, palma, hondo = 0.094, ...o }) => ({ en: muñecaPara(punto, [0.045, -0.050, hondo], { dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }), dedos, palma, pose: CANTO, ...o });
/** Escribir: la pluma pasa por las yemas y descansa en la horquilla del pulgar; su punta cae justo en `punta`. s: -1 mano derecha. */
const YEMAS = [0.0300, -0.0660, 0.1180]; const COLA = [0.10, 0.78, -0.62];
/** Trípode visible de frente: la pluma pasa entre el índice (delante) y el pulgar (a su lado), sobre el corazón, y sale por la horquilla. Contactos calculados con `pielDe` para una pluma de 12,5 mm: no retocar a ojo. Se pide con `agarre: TRIPODE`. */
export const TRIPODE = { yemas: [0.0338, -0.0707, 0.0883], cola: [0.3567, 0.8294, -0.4299], pose: { d: [[0.479, 1.307, 0.604, 0.046], [1.048, 1.294, 0.058, 0.084], [1.248, 1.15, 0.6, -0.02], [1.3, 1.3, 0.7, -0.05]], p: [[0.165, -0.919, 0.438], [0.119, -0.307, 0.229]] } };
const LAPIZ = { yemas: YEMAS, cola: COLA, pose: 'lapiz' };
export function escribirCon(persona, s, pluma, punta, { dedos, palma, asoma = 0.040, agarre = LAPIZ, ...o }) {
  const lado = s < 0 ? 1 : -1; const escala = escalaDe(persona); const c = V3(...agarre.cola).normalize(); const q = [0, 1, 2].map((i) => agarre.yemas[i] - c.getComponent(i) * asoma); const cola = V3(c.x * lado, c.y, c.z).applyMatrix4(mano(dedos, palma)); pluma.visible = true; pluma.poner(punta, cola); return { en: muñecaPara(punta, q, { dedos, palma, escala, lado }), dedos, palma, pose: agarre.pose, ...o };
}
/** Ofrecer la pluma: igual que al escribir, pero al revés. El extremo del clip queda en `extremo`, del lado de quien la recibe, y la punta apunta a quien la da. `cola`: del extremo hacia la mano; `hacia`: a dónde miran los dedos. */
export function ofrecerPluma(persona, s, pluma, extremo, { cola, hacia, ...o }) {
  const c = aV3(cola).normalize(); const n = aV3(hacia).addScaledVector(c, -aV3(hacia).dot(c)).normalize(); const dedos = c.clone().multiplyScalar(-0.62).addScaledVector(n, 0.78).toArray(); const palma = c.clone().multiplyScalar(-0.78).addScaledVector(n, -0.62).toArray();
  const m = escribirCon(persona, s, pluma, extremo, { dedos, palma, ...o }); const d = V3(0, 0, 1).applyQuaternion(pluma.quaternion); pluma.poner(aV3(extremo).addScaledVector(d, pluma.largo), d.negate()); return m;
}
/** La yema del índice de la mano derecha (pose 'uno') en `punto`, con la escala de esa persona: tocar, contar o señalar algo de cerca. */
export const indiceEn = (persona, punto, { dedos, palma, ...o }) => ({ en: conIndice(punto, dedos, palma, { escala: escalaDe(persona), lado: 1 }).toArray(), dedos, palma, pose: 'uno', ...o });
