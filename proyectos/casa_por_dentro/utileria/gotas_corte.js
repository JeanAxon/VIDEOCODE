// Agua dentro del concreto, para la columna abierta (mismas medidas que `corte_columna.js`): gotas entre los granos e hilos de vapor.
import * as THREE from 'three';
import { mez, lim, suave, mate } from './malla.js';
import { azar, crearPolvo } from './obra.js';
import { XV } from './corte_columna.js';

const N = 190;
/** `.poner({ hay, sube, une, sale, t })`: hay 0..1 cuántas gotas; sube: se van hacia arriba en vapor; une: se estiran y pegan grano con grano; sale: arrancadas hacia el sol (arriba y a la izquierda). */
export function crearGotasCorte() {
  const g = new THREE.Group(); const mat = mate('#7cc4ee', { roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.88, emissive: new THREE.Color('#2a7fb5'), emissiveIntensity: 0.32 }); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 26, 18), mat, N); im.frustumCulled = false; im.castShadow = true; g.add(im); const o = new THREE.Object3D();
  const D = []; for (let i = 0; D.length < N; i += 1) { const x = mez(-1.12, 1.12, azar(i * 3 + 1)); const y = mez(-2.3, 3.0, azar(i * 5 + 2)); if (Math.min(Math.abs(x - XV), Math.abs(x + XV)) < 0.19) continue; const r = mez(0.022, 0.062, azar(i + 700) ** 1.7); if (D.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + r) * 1.5)) continue; D.push({ x, y, r, i }); }
  const vap = Array.from({ length: 34 }, (_, i) => { const s = crearPolvo(1, '#eaf4fa', () => ({ t0: 0, p: [0, 0, 0], v: [0, 0.9, 0.12], r: 0.34 + 0.3 * azar(i), dura: 1, op: 0.42 })); s.position.set(D[i * 5].x, D[i * 5].y, 0.10); g.add(s); return s; });
  g.poner = ({ hay = 1, sube = 0, une = 0, sale = 0, t = 0 } = {}) => {
    D.forEach((q, i) => { const f = azar(i + 40); const k = lim(sube * 1.7 - f * 0.7); const s = lim(sale * 1.6 - f * 0.6); const e = s * s; const vis = i / N < hay ? 1 : 0; const u = suave(lim(une * 1.5 - f * 0.5)); const tam = q.r * vis * (1 - 0.95 * suave(k)) * (1 - 0.35 * s); o.position.set(q.x + 0.05 * Math.sin(k * 9 + i) - e * (3.2 + 2 * f), q.y + 0.75 * k + e * (3.6 + 2 * f), 0.028 + 0.10 * k + e * (1.5 + 2.2 * azar(i + 8))); o.rotation.set(0, 0, i * 2.4 * (1 - s) + s * 0.72); o.scale.set(tam * (1 + 1.1 * u * (1 - s)), tam * (1 + 0.25 * k + 1.3 * Math.sin(Math.PI * Math.min(1, s * 1.2)) * (s > 0 ? 1 : 0)), tam * (0.62 + 0.38 * s)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true;
    vap.forEach((v, i) => { const k = lim(sube * 1.9 - azar(i + 77) * 0.9); v.poner(k); }); void t; return g;
  };
  return g;
}
