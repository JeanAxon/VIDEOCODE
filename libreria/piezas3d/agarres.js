// Cómo se sujeta cada objeto con la mano articulada: coloca el objeto entre los dedos o calcula la muñeca exacta.
import * as THREE from 'three';
import { V3, aV3 } from './malla.js';

const mano = (dedos, palma) => {
  const Z = aV3(dedos).normalize();
  const Y = aV3(palma).multiplyScalar(-1);
  Y.addScaledVector(Z, -Y.dot(Z)).normalize();
  return new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z);
};
const base = (Y, Z) => {
  const z = Z.clone().normalize();
  const y = Y.clone().addScaledVector(z, -Y.dot(z)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
};

/** en: punto del objeto dentro de la mano (unidades de la mano). arriba y frente: hacia dónde miran +Y y +Z del objeto, en la mano. */
export const AGARRE = {
  llaves: { pose: 'pinza', en: [0.036, -0.0675, 0.0865], cuelga: true },
  botella: { pose: 'botella', en: [0.0, -0.0605, 0.080], arriba: [1, 0, 0], frente: [0, -1, 0] },
  vaso: { pose: 'vaso', en: [0.0, -0.0675, 0.080], arriba: [1, 0, 0], frente: [0, -1, 0] },
  celular: { pose: 'celular', en: [0.010, -0.0315, 0.078], arriba: [1, 0, 0], frente: [0, -1, 0] },
  escribir: { pose: 'escribir', en: [0.002, -0.0275, 0.145], arriba: [0.24, 0, 1], frente: [0, -1, 0] },
  volante: { pose: 'volante', en: [0.0, -0.038, 0.092] },
  palma: { pose: 'ofrecer', en: [0.004, -0.029, 0.016], cuelga: false, arriba: [0, 0, -1], frente: [0, -1, 0] },
};

/** Lleva `obj` a la mano ya posada. bam: balanceo en radianes de lo que cuelga; mira: hacia dónde da la cara lo que cuelga. */
export function sujetar(persona, lado, obj, tipo, { bam = 0, mira = null } = {}) {
  const A = AGARRE[tipo]; const m = persona.brazos[lado === 'I' ? 1 : 0].mano; m.updateWorldMatrix(true, true); const g = m.interior; const w = (v) => aV3(v).transformDirection(g.matrixWorld);
  obj.position.copy(g.localToWorld(aV3(A.en)));
  if (A.cuelga) { const f = mira ? aV3(mira) : w([0, 0, 1]); f.y = 0; if (f.z < 0) f.negate(); obj.quaternion.copy(base(V3(0, 1, 0), f)); obj.rotateZ(bam); } else obj.quaternion.copy(base(w(A.arriba), w(A.frente)));
  obj.updateMatrixWorld(true); return obj;
}

/** Muñeca necesaria para que el punto de agarre caiga en `punto`. lado: 'D' o 'I'; escala: ficha.mano. */
export function muñecaPara(tipo, punto, { dedos, palma, lado, escala }) {
  const M = mano(dedos, palma); const q = AGARRE[tipo].en;
  return aV3(punto).sub(V3(q[0] * (lado === 'D' ? 1 : -1), q[1], q[2]).multiplyScalar(escala).applyMatrix4(M)).toArray();
}

/** Mano completa lista para `posar`, colocada por el objeto y no por la muñeca. */
export const manoCon = (persona, lado, tipo, punto, dedos, palma, codo) => ({ en: muñecaPara(tipo, punto, { dedos, palma, lado, escala: persona.ficha.mano }), dedos, palma, codo, pose: AGARRE[tipo].pose });

/** Punto local de la mano (en unidades de mano, pulgar en +X) puesto en `punto` del mundo: devuelve dónde va la muñeca. */
const muñecaEn = (punto, q, { dedos, palma, escala, lado }) => aV3(punto).sub(V3(q[0] * lado, q[1], q[2]).multiplyScalar(escala).applyMatrix4(mano(dedos, palma))).toArray();

/** Cilindro fino como un lápiz: pasa entre las yemas del pulgar, el índice y el corazón y mira a `hacia`. */
export function sujetarLapiz(obj, { en, hacia, dedos, palma, escala = 1.42, yema = [0.030, -0.066, 0.118] }) {
  const m = mano(dedos, palma); const p = V3(...yema).multiplyScalar(escala).applyMatrix4(m).add(aV3(en)); obj.position.copy(p); obj.up.set(0, 1, 0); obj.lookAt(aV3(hacia)); obj.updateMatrixWorld(true); return { en, dedos, palma, pose: 'lapiz' };
}

/** Punto del agarre de la palma cerrada, en el mundo (para apoyar ahí un objeto). */
export const centroPuño = ({ en, dedos, palma, escala = 1, lado = 1 }, q = [0, -0.045, 0.085]) => V3(q[0] * lado, q[1], q[2]).multiplyScalar(escala).applyMatrix4(mano(dedos, palma)).add(aV3(en));

/** Dónde va la muñeca para que la yema del índice estirado (pose 'uno') toque `punto`. lado: 1 derecha, -1 izquierda. */
export const conIndice = (punto, dedos, palma, { escala = 1.42, lado = -1 } = {}) => aV3(punto).sub(V3(lado * 0.0365, -0.006, 0.187).multiplyScalar(escala).applyMatrix4(mano(dedos, palma)));

export const escalaDe = (p) => p.ficha.mano * p.grupo.scale.y;

/** Pinza de papel: pulgar por un lado, índice por el otro y los demás recogidos. */
export const PINZA = { d: [[0.32, 0.18, 0.04, 0.10], [0.62, 0.62, 0.30, 0.0], [0.86, 0.86, 0.45, -0.04], [1.05, 1.0, 0.55, -0.08]], p: [[0.38, -0.58, 0.72], [0.08, -0.20, 0.98]] };
/** La misma pinza con corazón, anular y meñique cerrados en la palma (para tarjetas). */
export const PINZA_CERRADA = { d: [PINZA.d[0], [1.12, 1.30, 0.70, 0.0], [1.35, 1.60, 0.90, -0.01], [1.42, 1.70, 0.92, -0.02]], p: PINZA.p };
/** Sujeta un borde de papel en `punto`. `palma` mira a la cara del papel donde va el pulgar. */
export const pellizcar = (persona, s, punto, { dedos, palma, ...o }) => ({ en: muñecaEn(punto, [0.050, -0.0275, 0.128], { dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }), dedos, palma, pose: PINZA, ...o });

/** Agarrar una hoja por el canto: pulgar por una cara y cuatro dedos por la otra. */
export const CANTO = { d: [[0.85, 0.75, 0.40, 0.04], [0.85, 0.78, 0.40, 0], [0.88, 0.80, 0.42, -0.04], [0.95, 0.85, 0.45, -0.10]], p: [[0.70, -0.62, 0.40], [0.20, -0.50, 0.85]] };
export const agarrarCanto = (persona, s, punto, { dedos, palma, hondo = 0.094, ...o }) => ({ en: muñecaEn(punto, [0.045, -0.050, hondo], { dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }), dedos, palma, pose: CANTO, ...o });

/** Escribir: la pluma pasa por las yemas y descansa en la horquilla del pulgar; su punta cae justo en `punta`. s: -1 mano derecha. */
const YEMAS = [0.0300, -0.0660, 0.1180]; const COLA = [0.10, 0.78, -0.62];
export function escribirCon(persona, s, pluma, punta, { dedos, palma, asoma = 0.040, ...o }) {
  const lado = s < 0 ? 1 : -1; const escala = escalaDe(persona); const c = V3(...COLA).normalize(); const q = [0, 1, 2].map((i) => YEMAS[i] - c.getComponent(i) * asoma); const cola = V3(c.x * lado, c.y, c.z).applyMatrix4(mano(dedos, palma)); pluma.visible = true; pluma.poner(punta, cola); return { en: muñecaEn(punta, q, { dedos, palma, escala, lado }), dedos, palma, pose: 'lapiz', ...o };
}
/** Ofrecer la pluma: el extremo del clip queda en `extremo` y la punta apunta a quien la da. */
export function ofrecerPluma(persona, s, pluma, extremo, { cola, hacia, ...o }) {
  const c = aV3(cola).normalize(); const n = aV3(hacia).addScaledVector(c, -aV3(hacia).dot(c)).normalize(); const dedos = c.clone().multiplyScalar(-0.62).addScaledVector(n, 0.78).toArray(); const palma = c.clone().multiplyScalar(-0.78).addScaledVector(n, -0.62).toArray();
  const m = escribirCon(persona, s, pluma, extremo, { dedos, palma, ...o }); const d = V3(0, 0, 1).applyQuaternion(pluma.quaternion); pluma.poner(aV3(extremo).addScaledVector(d, pluma.largo), d.negate()); return m;
}
/** La yema del índice de la mano derecha (pose 'uno') en `punto`, con la escala de esa persona. */
export const indiceEn = (persona, punto, { dedos, palma, ...o }) => ({ en: conIndice(punto, dedos, palma, { escala: escalaDe(persona), lado: 1 }).toArray(), dedos, palma, pose: 'uno', ...o });

/** Tarjeta sacada desde arriba (mano hacia abajo, dorso al frente). */
export const TARJETA = { d: [[-0.72, 1.87, 0.05, 0.0], PINZA_CERRADA.d[1], PINZA_CERRADA.d[2], PINZA_CERRADA.d[3]], p: [[0.30, -0.72, 0.62], [0.02, 0.04, 1]] };
/** Tarjeta enseñada de frente: pulgar por la cara y cuatro dedos por detrás. */
export const TARJETA_FRENTE = { d: [[0.08, 0.28, 0.22, 0.03], [0.07, 0.25, 0.20, 0.0], [0.10, 0.28, 0.22, -0.03], [0.18, 0.34, 0.26, -0.08]], p: [[0.10, -0.76, 0.62], [-0.22, -0.03, 0.97]] };
/** Sujetar una tarjeta (s: 1 mano izquierda). La mano sigue el plano de `obj`, así ninguna yema lo atraviesa. */
export function sujetarTarjeta(persona, s, obj, { media = [0.075, 0.04725], desde = 'abajo', ladea = 0.30, muerde = [0.034, 0.028], ...o } = {}) {
  obj.updateMatrixWorld(true); const q = obj.getWorldQuaternion(new THREE.Quaternion()); const lado = s < 0 ? 1 : -1; const escala = escalaDe(persona); const eje = (...v) => V3(...v).applyQuaternion(q).toArray();
  if (desde === 'arriba') { const dedos = eje(0, -1, 0); const palma = eje(0, 0, -1); return { en: muñecaEn(obj.localToWorld(V3(media[0] * s, media[1], 0)), [0.027, -0.0295, 0.075], { dedos, palma, escala, lado }), dedos, palma, pose: TARJETA, ...o }; }
  const dedos = eje(-s * Math.sin(ladea), Math.cos(ladea), 0); const palma = eje(0, 0, 1);
  return { en: muñecaEn(obj.localToWorld(V3(s * (media[0] - muerde[0]), muerde[1] - media[1], 0)), [0.028, -0.0338, 0.088], { dedos, palma, escala, lado }), dedos, palma, pose: TARJETA_FRENTE, ...o };
}
