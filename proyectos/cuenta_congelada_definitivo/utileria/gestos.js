// Poses que se repiten, agarres y encuadres, para que cada persona sea la misma en todo el video.
import * as THREE from 'three';
import { V3, aV3 } from './malla.js';
import { AGARRE_PLUMA, AGARRE_TARJETA } from './mano.js';
/** Hombros arriba y palmas abiertas: «no sé». */
export const ENCOGE = (k = 1, ab = 0.30) => ({ alza: k, der: { loc: true, en: [-ab, 1.08, 0.24], dedos: [-0.62, 0.35, 0.62], palma: [0.1, 0.9, 0.35], pose: 'vacia', codo: [-0.6, -1, -0.5] }, izq: { loc: true, en: [ab, 1.08, 0.24], dedos: [0.62, 0.35, 0.62], palma: [-0.1, 0.9, 0.35], pose: 'vacia', codo: [0.6, -1, -0.5] } });
/** Mano apoyada en una superficie de altura y. `hacia` = dirección de los dedos en el mundo. */
export const apoya = (x, y, z, hacia = [0, 0, -1], extra = {}) => ({ en: [x, y + 0.038, z], dedos: hacia, palma: [0, -1, 0], pose: 'apoyada', ...extra });
/** Mete un objeto plano entre las yemas: el borde del objeto queda a `dentro` metros de la muñeca. */
export function agarrar(persona, lado, obj, { x = 0.030, y = -0.038, z = 0.15, rot = [0, 0, 0] } = {}) { const m = persona[lado]; const e = m.interior.scale.y; const s = lado === 'der' ? 1 : -1; m.add(obj); obj.visible = true; obj.position.set(x * s * e, y * e, z * e); obj.rotation.set(...rot); return obj; }
/** Devuelve el objeto al mundo. */
export function poner(grupo, obj, pos, rot = [0, 0, 0], escala = 1) { grupo.add(obj); obj.visible = true; obj.position.set(...pos); obj.rotation.set(...rot); obj.scale.setScalar(escala); return obj; }
/** Pluma entre las yemas, con la punta en `punta`; devuelve la pose de la mano que la sostiene (mundo). */
export function escribir(persona, lado, pluma, grupo, punta, { dedos = [-0.45, -0.15, -0.9], palma = [-0.9, -0.45, 0], largo = 0.062 } = {}) {
  const m = marcoMano(persona, lado, dedos, palma); const eje = m.dir(AGARRE_PLUMA.eje); const P = aV3(punta); grupo.add(pluma); pluma.visible = true; pluma.position.copy(P); pluma.up.set(0, 1, 0); pluma.lookAt(P.clone().add(eje));
  return { en: P.addScaledVector(eje, largo).sub(m.punto(AGARRE_PLUMA.c)).toArray(), dedos, palma, pose: 'pluma' };
}
/** Ejes de la mano en el mundo: pasan un punto o una dirección de la mano derecha tipo al mundo. */
function marcoMano(persona, lado, dedos, palma) { const s = lado === 'der' ? 1 : -1; const Z = aV3(dedos).normalize(); const Y = aV3(palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const X = Y.clone().cross(Z).multiplyScalar(s); const e = persona[lado].interior.scale.y; const dir = (v) => V3().addScaledVector(X, v[0]).addScaledVector(Y, v[1]).addScaledVector(Z, v[2]); return { X, Y, Z, e, dir, punto: (v) => dir(v).multiplyScalar(e) }; }
/** Mano que pellizca algo plano justo en `punto` (la normal de la lámina es la de la palma). */
export function pinzar(persona, lado, punto, dedos, palma, extra = {}) { return { en: aV3(punto).sub(marcoMano(persona, lado, dedos, palma).punto(AGARRE_TARJETA.c)).toArray(), dedos, palma, pose: 'tarjeta', ...extra }; }
const GIRO_CEL = 1.20;
/** Celular en la mano: recibe la pose «dedos hacia arriba» de siempre y cruza la mano por detrás, con las yemas en un canto y el pulgar en el otro. */
export function tomarCelular(persona, lado, cel, pose, escala = 1.25) {
  const s = lado === 'der' ? 1 : -1; const viejo = marcoMano(persona, lado, pose.dedos, pose.palma); const a = Math.sin(GIRO_CEL); const b = Math.cos(GIRO_CEL);
  const dedos = viejo.dir([-a, 0, b]).toArray(); const nuevo = marcoMano(persona, lado, dedos, pose.palma); const f = 0.034; const K = 0.128; const c = [-b * f + a * K, -0.0405, a * f + b * K];
  const mano = persona[lado]; mano.add(cel); cel.visible = true; cel.scale.setScalar(escala); cel.position.set(c[0] * s * nuevo.e, c[1] * nuevo.e, c[2] * nuevo.e); cel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(b, 0, -a * s), V3(a * s, 0, b), V3(0, -1, 0)));
  return { ...pose, en: aV3(pose.en).add(viejo.punto([-0.014, -0.046, 0.115])).sub(nuevo.punto(c)).toArray(), dedos, pose: 'celular' };
}
/** Tarjeta entrando al lector del cajero (plano vertical, de cara a la cámara), con la mano izquierda: así se ven el pulgar encima y los dedos recogidos. z: centro de la tarjeta. */
export function meterTarjeta(persona, tarjeta, grupo, [x, y, z], escala = 0.76) {
  grupo.add(tarjeta); tarjeta.visible = true; tarjeta.scale.setScalar(escala); tarjeta.position.set(x, y, z); tarjeta.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 0, -1), V3(1, 0, 0), V3(0, -1, 0)));
  const dedos = [0, 0, -1]; const palma = [1, 0, 0]; const m = marcoMano(persona, 'izq', dedos, palma); // centro de la tarjeta en la mano: x hacia el pulgar, y bajo el índice, z hacia las yemas
  return { en: aV3([x, y, z]).sub(m.punto([0.068, -0.0440, 0.170])).toArray(), dedos, palma, pose: 'billete', codo: [-0.5, -1, 0.3] };
}
/** Dónde va la muñeca para que la yema del índice estirado (pose 'uno') toque el punto. */
export function conIndice(persona, lado, punto, dedos, palma) { const s = lado === 'der' ? 1 : -1; const Z = aV3(dedos).normalize(); const Y = aV3(palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const X = Y.clone().cross(Z); const e = persona[lado].interior.scale.y; const en = aV3(punto).addScaledVector(X, -0.0385 * s * e).addScaledVector(Y, 0.008 * e).addScaledVector(Z, -0.178 * e); return { en: en.toArray(), dedos: Z.toArray(), palma: aV3(palma).toArray(), pose: 'uno' }; }
/**
 * Encuadre por alturas: `cima` queda en pxC y `base` en pxB (rótulo arriba, subtítulo abajo).
 * en: [x, z] del sujeto; ang: desde dónde mira la cámara (0 = +Z, π = −Z); sube: metros que se levanta la cámara.
 */
export function cuadrar(camara, en, ang, cima, base, { fov = 34, pxC = 262, pxB = 850, sube = 0, dx = 0, giro = 0 } = {}) { const s = (pxB - pxC) / (cima - base); const d = 1280 / s / (2 * Math.tan((fov * Math.PI) / 360)); const y = cima - (560 - pxC) / s; const lx = Math.cos(ang) * dx; const lz = -Math.sin(ang) * dx; return camara([en[0] + lx + Math.sin(ang) * d, y + sube, en[1] + lz + Math.cos(ang) * d], [en[0] + lx, y, en[1] + lz], fov, { giro }); }
export const PI = Math.PI;
