// Parte 18: rayitas naranjas de un celular que suena y cómo se coloca el celular frente a una persona girada.
import * as THREE from 'three';
import { CELULAR_EN_MANO, sujetarCelular } from './manos.js';
import { giraY } from './prop_b15.js';
import { conIndice, escalaDe } from './_reuso/estatura_hijos_pareja/utileria/agarres.js';
export function crearTimbre() {
  const grupo = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: '#ff7a1a' }); const l = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i += 1) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.056, 6, 12), mat); const a = s * (0.55 + 0.42 * i); m.userData = { a }; m.rotation.z = -a; grupo.add(m); l.push(m); }
  return { grupo, poner(k, t) { grupo.visible = k > 0.02; l.forEach((m, i) => { const r = 0.205 + 0.022 * Math.sin(t * 34 + i); m.position.set(Math.sin(m.userData.a) * r * 0.86, Math.cos(m.userData.a) * r, 0); m.scale.setScalar(Math.max(0.01, k)); }); } };
}
/** Celular en la mano derecha y dedo índice izquierdo sobre la pantalla. `loc`: dónde queda respecto al cuerpo; `toca` 0–1 pulsa. */
export function conCelular(p, cel, { pos, giro }, { loc = [-0.10, 0, 0.46], y = 1.92, toca = 0, vibra = 0 } = {}) {
  const q = giraY(loc, giro); cel.grupo.scale.setScalar(CELULAR_EN_MANO.escalaCel); cel.grupo.position.set(pos[0] + q[0] + vibra, y, pos[2] + q[2]); cel.grupo.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.32, Math.PI, 0.10, 'YXZ'))); cel.grupo.updateMatrixWorld(true);
  const N = new THREE.Vector3(0, 0, 1).transformDirection(cel.grupo.matrixWorld); const punta = cel.grupo.localToWorld(new THREE.Vector3(-0.020, -0.055, 0.014)).addScaledVector(N, 0.028 * (1 - toca)); const dedos = giraY([-0.62, 0.18, 0.76], giro); const palma = giraY([-0.45, -0.85, -0.20], giro);
  return { manoD: sujetarCelular(p, cel.grupo, { codo: giraY([-1, -0.5, 0.05], giro) }), manoI: { en: conIndice(punta.toArray(), dedos, palma, { escala: escalaDe(p), lado: -1 }).toArray(), dedos, palma, pose: 'uno', codo: giraY([0.8, -0.8, -0.1], giro) } };
}
