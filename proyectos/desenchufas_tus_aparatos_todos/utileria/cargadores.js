// Muchos cargadores iguales (parte 12) en pocas mallas. crearCargadores(100): 10 × 10, sobre su base, con el cable hacia +Z.
// .colocar(i, { x, y, z, ry, escala }) · .mostrar(n) · .listo() al final. ALTO_CARGADOR = altura del origen sobre el piso cuando están de pie sobre su base.
import * as THREE from 'three';
import { crearCargador } from './enchufe.js';

export const ALTO_CARGADOR = 0.0292;
export function crearCargadores(n = 100) {
  const g = new THREE.Group(); const molde = crearCargador(); molde.updateMatrixWorld(true); const mallas = []; molde.traverse((o) => { if (o.isMesh) { const m = new THREE.InstancedMesh(o.geometry, o.material, n); m.userData.base = o.matrixWorld.clone(); m.castShadow = o.castShadow; m.receiveShadow = true; m.frustumCulled = false; mallas.push(m); g.add(m); } }); const o = new THREE.Object3D(); const M = new THREE.Matrix4();
  g.colocar = (i, { x = 0, y = ALTO_CARGADOR, z = 0, ry = 0, escala = 1 } = {}) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(Math.max(1e-4, escala)); o.updateMatrix(); for (const m of mallas) m.setMatrixAt(i, M.multiplyMatrices(o.matrix, m.userData.base)); return g; };
  g.mostrar = (k) => { for (const m of mallas) m.count = Math.max(0, Math.min(n, Math.round(k))); return g; }; g.listo = () => { for (const m of mallas) m.instanceMatrix.needsUpdate = true; return g; };
  for (let i = 0; i < n; i += 1) g.colocar(i, { x: ((i % 10) - 4.5) * 0.085, z: (Math.floor(i / 10) - 4.5) * 0.085 }); return g.listo();
}
