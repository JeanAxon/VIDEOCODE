// El pulgar sobre la pantalla: dos huesos que buscan un punto del cristal. La mano sigue sosteniendo el celular por detrás.
import * as THREE from 'three';
import { V3, aV3, lim } from './malla.js';
import { escalaDe } from './agarres.js';
import { sostener, MOSTRAR } from './telefono.js';

const O = [0.031, -0.009, 0.028]; const L = [0.046, 0.037]; const YEMA = 0.0118;
/** Punto del cristal de un celular (u, v de −0,5 a 0,5; v hacia arriba), en el mundo. El botón rojo está en BOTON. */
export const BOTON = [0, 0.5 - 910 / 1040];
export const enPantalla = (celular, u, v, sale = 0) => celular.localToWorld(V3(u * 0.133, v * 0.283, 0.0115 + sale));
/** Pose de la mano `m` con la yema del pulgar en `punto`. s: −1 derecha. `codo`: hacia dónde se dobla, en ejes de la mano. */
export function conPulgar(persona, s, m, punto, { normal, polo = [0.9, -0.4, 0.1], pose = MOSTRAR } = {}) {
  const Z = aV3(m.dedos).normalize(); const Y = aV3(m.palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const B = new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z).invert(); const k = escalaDe(persona); const lado = s < 0 ? 1 : -1;
  const q = aV3(punto).addScaledVector(aV3(normal).normalize(), YEMA * k).sub(aV3(m.en)).applyMatrix4(B).divideScalar(k); q.x *= lado; const d = q.sub(V3(...O)); const D = lim(d.length(), 0.012, (L[0] + L[1]) * 0.998); d.normalize(); const p = V3(...polo); p.addScaledVector(d, -p.dot(d)).normalize(); const x = (L[0] ** 2 - L[1] ** 2 + D * D) / (2 * D); const h = Math.sqrt(Math.max(0, L[0] ** 2 - x * x)); const M = d.clone().multiplyScalar(x).addScaledVector(p, h); const F = d.clone().multiplyScalar(D);
  return { ...m, pose: { d: pose.d, p: [M.toArray(), F.sub(M).toArray()] } };
}
/** Sostiene el celular con la pantalla a la vista y el pulgar en (u, v); `alza`: metros que la yema queda sin tocar. */
export function sostenerConPulgar(persona, s, celular, o, [u, v] = BOTON, alza = 0) { const m = sostener(persona, s, celular, { angulo: 1.15, baja: 0.095, q: [0.010, -0.052, 0.098], pose: MOSTRAR, ...o }); return conPulgar(persona, s, m, enPantalla(celular, u, v, alza), { normal: V3(0, 0, 1).transformDirection(celular.matrixWorld) }); }
