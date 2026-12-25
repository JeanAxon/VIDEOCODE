// Mano izquierda que toma el lóbulo: el índice por fuera y el pulgar por detrás. Un solo volumen continuo, uñas aparte.
import * as THREE from 'three';
import { une, capsula, malla, piel, lim, mez, paso } from './escultor.js';
import { Z0 } from './cabeza.js';

export const DEDOS = {
  indice: [[-1.7, -10.2, 2.9, 1.02], [-1.75, -6.3, 3.5, 0.86], [-0.95, -4.55, 2.5, 0.74], [-0.2, -3.25, 1.45, 0.62]],
  medio: [[-3.6, -9.9, 3.1, 1.04], [-4.35, -5.9, 3.7, 0.88], [-4.5, -3.8, 2.6, 0.76], [-4.2, -2.5, 1.3, 0.64]],
  anular: [[-5.4, -10.4, 2.9, 0.98], [-6.4, -6.9, 3.4, 0.83], [-6.7, -5.1, 2.3, 0.72], [-6.5, -4.0, 0.95, 0.61]],
  meñique: [[-6.9, -11.4, 2.4, 0.88], [-8.0, -8.7, 2.7, 0.72], [-8.4, -7.3, 1.8, 0.62], [-8.2, -6.4, 0.7, 0.53]],
  pulgar: [[-0.4, -13.4, 1.9, 1.35], [1.0, -9.4, 1.5, 1.05], [1.45, -6.3, 0.75, 0.92], [0.75, -3.85, 0.05, 0.74]],
};
const MUÑECA = [-3.0, -18.5, 1.4, 1.9];
function manoF(x, y, z) {
  let d = 1e9; const D = Object.values(DEDOS);
  let palma = 1e9; for (const p of D.slice(0, 4)) palma = une(palma, capsula(x, y, z, [p[0][0], p[0][1], p[0][2] - 0.35, 1.12], [mez(p[0][0], MUÑECA[0], 0.85), -17.6, 1.4, 1.35]), 0.9);
  palma = une(palma, capsula(x, y, z, MUÑECA, [-3.2, -27, 1.0, 2.35]), 1.6);
  for (const p of D) { let f = 1e9; for (let i = 0; i < 3; i += 1) f = une(f, capsula(x, y, z, p[i], p[i + 1]), 0.12); for (const i of [1, 2]) f = une(f, Math.hypot(x - p[i][0], y - p[i][1], z - p[i][2]) - p[i][3] * 1.0, 0.25); d = Math.min(d, une(palma, f, 0.9)); }
  return d;
}
export function crearMano({ base = '#c58e70', rojo = '#bd5f4a', hueco = '#6e2c1e' } = {}) {
  const B = new THREE.Color(base); const R = new THREE.Color(rojo); const H = new THREE.Color(hueco); const D = Object.values(DEDOS); const g = new THREE.Group();
  const nudo = (p) => Math.max(...D.flatMap((d) => [0, 1, 2, 3].map((i) => (i === 3 ? 0.8 : 0.5) * Math.exp(-((Math.hypot(p[0] - d[i][0], p[1] - d[i][1], p[2] - d[i][2]) / 1.25) ** 4)))));
  const m = new THREE.Mesh(malla(manoF, [-10, -27, -2.4], [3.4, -1.4, 5.6], 0.17, (C, p, n, s) => { C.copy(B).lerp(R, 0.6 * nudo(p)).lerp(H, 0.8 * (1 - s)); C.multiplyScalar(mez(0.55, 1, s)); }, { hueco: 1.2 }), piel({ poro: 0.02 })); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const mu = new THREE.MeshPhysicalMaterial({ color: '#cf9079', roughness: 0.32, clearcoat: 0.35 });
  for (const [k, d] of Object.entries(DEDOS)) {
    const a = new THREE.Vector3(...d[2].slice(0, 3)); const b = new THREE.Vector3(...d[3].slice(0, 3)); const f = b.clone().sub(a).normalize(); const p = new THREE.Vector3(...d[1].slice(0, 3)); // el dorso queda del lado contrario al que se dobla
    const n = a.clone().sub(p.clone().add(b).multiplyScalar(0.5)); n.addScaledVector(f, -n.dot(f)).normalize(); if (k === 'pulgar') n.set(0.75, 0, 0.65).addScaledVector(f, -new THREE.Vector3(0.75, 0, 0.65).dot(f)).normalize(); const x = n.clone().cross(f); const r = d[3][3];
    const u = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mu); u.scale.set(r * 0.6, r * 0.13, r * 0.78); u.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, f)); u.position.copy(b).addScaledVector(n, r * 0.9).addScaledVector(f, r * 0.02); u.receiveShadow = true; g.add(u);
  }
  g.position.z = Z0; return g;
}
void lim; void paso;
