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
/** La misma pinza con corazón, anular y meñique cerrados en la palma: para una tarjeta, detrás de la cual los dedos sueltos se veían abiertos. */
export const PINZA_CERRADA = { d: [PINZA.d[0], [1.12, 1.30, 0.70, 0.0], [1.35, 1.60, 0.90, -0.01], [1.42, 1.70, 0.92, -0.02]], p: PINZA.p };
/** Sujeta un borde de papel en `punto`. `palma` mira a la cara del papel donde va el pulgar. */
export const pellizcar = (persona, s, punto, { dedos, palma, ...o }) => ({ en: muñecaPara(punto, [0.050, -0.0275, 0.128], { dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }), dedos, palma, pose: PINZA, ...o });
/** Agarrar una hoja por el canto: el pulgar por la cara de atrás y los cuatro dedos por delante (o al revés). `punto`: el canto; `dedos`: normal del papel, del pulgar hacia los dedos; `palma`: hacia dentro de la hoja; `hondo`: menor = papel más pegado al pulgar. */
export const CANTO = { d: [[0.85, 0.75, 0.40, 0.04], [0.85, 0.78, 0.40, 0], [0.88, 0.80, 0.42, -0.04], [0.95, 0.85, 0.45, -0.10]], p: [[0.70, -0.62, 0.40], [0.20, -0.50, 0.85]] };
export const agarrarCanto = (persona, s, punto, { dedos, palma, hondo = 0.094, ...o }) => ({ en: muñecaPara(punto, [0.045, -0.050, hondo], { dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }), dedos, palma, pose: CANTO, ...o });
/** Escribir: la pluma pasa por las yemas y descansa en la horquilla del pulgar; su punta cae justo en `punta`. s: -1 mano derecha. */
const YEMAS = [0.0300, -0.0660, 0.1180]; const COLA = [0.10, 0.78, -0.62];
export function escribirCon(persona, s, pluma, punta, { dedos, palma, asoma = 0.040, ...o }) {
  const lado = s < 0 ? 1 : -1; const escala = escalaDe(persona); const c = V3(...COLA).normalize(); const q = [0, 1, 2].map((i) => YEMAS[i] - c.getComponent(i) * asoma); const cola = V3(c.x * lado, c.y, c.z).applyMatrix4(mano(dedos, palma)); pluma.visible = true; pluma.poner(punta, cola); return { en: muñecaPara(punta, q, { dedos, palma, escala, lado }), dedos, palma, pose: 'lapiz', ...o };
}
/** Ofrecer la pluma: igual que al escribir, pero al revés. El extremo del clip queda en `extremo`, del lado de quien la recibe, y la punta apunta a quien la da. `cola`: del extremo hacia la mano; `hacia`: a dónde miran los dedos. */
export function ofrecerPluma(persona, s, pluma, extremo, { cola, hacia, ...o }) {
  const c = aV3(cola).normalize(); const n = aV3(hacia).addScaledVector(c, -aV3(hacia).dot(c)).normalize(); const dedos = c.clone().multiplyScalar(-0.62).addScaledVector(n, 0.78).toArray(); const palma = c.clone().multiplyScalar(-0.78).addScaledVector(n, -0.62).toArray();
  const m = escribirCon(persona, s, pluma, extremo, { dedos, palma, ...o }); const d = V3(0, 0, 1).applyQuaternion(pluma.quaternion); pluma.poner(aV3(extremo).addScaledVector(d, pluma.largo), d.negate()); return m;
}
/** La yema del índice de la mano derecha (pose 'uno') en `punto`, con la escala de esa persona: tocar, contar o señalar algo de cerca. */
export const indiceEn = (persona, punto, { dedos, palma, ...o }) => ({ en: conIndice(punto, dedos, palma, { escala: escalaDe(persona), lado: 1 }).toArray(), dedos, palma, pose: 'uno', ...o });
/** Tarjeta sacada desde arriba (mano hacia abajo, dorso al frente): el índice va por la cara y el pulgar detrás. */
export const TARJETA = { d: [[-0.72, 1.87, 0.05, 0.0], PINZA_CERRADA.d[1], PINZA_CERRADA.d[2], PINZA_CERRADA.d[3]], p: [[0.30, -0.72, 0.62], [0.02, 0.04, 1]] };
/** Tarjeta enseñada de frente: el pulgar cruza por la cara y los cuatro dedos, casi rectos, la respaldan por detrás; entre ambos queda justo su canto. */
export const TARJETA_FRENTE = { d: [[0.08, 0.28, 0.22, 0.03], [0.07, 0.25, 0.20, 0.0], [0.10, 0.28, 0.22, -0.03], [0.18, 0.34, 0.26, -0.08]], p: [[0.10, -0.76, 0.62], [-0.22, -0.03, 0.97]] };
/** Sujetar una tarjeta (s: 1 mano izquierda). La mano sigue el plano de `obj`, así ninguna yema lo atraviesa. `media`: medio ancho y medio alto. `ladea`: cuánto se inclinan los dedos hacia el centro de la tarjeta; `muerde`: cuánto entra el pulgar desde el borde de ese lado y desde el de abajo. */
export function sujetarTarjeta(persona, s, obj, { media = [0.075, 0.04725], desde = 'abajo', ladea = 0.30, muerde = [0.034, 0.028], ...o } = {}) {
  obj.updateMatrixWorld(true); const q = obj.getWorldQuaternion(new THREE.Quaternion()); const lado = s < 0 ? 1 : -1; const escala = escalaDe(persona); const eje = (...v) => V3(...v).applyQuaternion(q).toArray();
  if (desde === 'arriba') { const dedos = eje(0, -1, 0); const palma = eje(0, 0, -1); return { en: muñecaPara(obj.localToWorld(V3(media[0] * s, media[1], 0)), [0.027, -0.0295, 0.075], { dedos, palma, escala, lado }), dedos, palma, pose: TARJETA, ...o }; }
  const dedos = eje(-s * Math.sin(ladea), Math.cos(ladea), 0); const palma = eje(0, 0, 1);
  return { en: muñecaPara(obj.localToWorld(V3(s * (media[0] - muerde[0]), muerde[1] - media[1], 0)), [0.028, -0.0338, 0.088], { dedos, palma, escala, lado }), dedos, palma, pose: TARJETA_FRENTE, ...o };
}
