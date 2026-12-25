// Boca por dentro: un saco liso que nace en el borde de los labios y se pierde en lo oscuro. Se recalcula con cada gesto.
import * as THREE from 'three';
import { BOCA, lineaBoca, corteBoca } from './anatomia_cabeza.js';
import { mueve } from './gestos.js';
import { mez, paso } from './escultor.js';

const NT = 72; const NR = 16;
export function sacoBoca() {
  const g = new THREE.BufferGeometry(); const pos = new Float32Array((NT + 1) * (NR + 1) * 3); const col = new Float32Array(pos.length); const ind = []; const A = new THREE.Color('#9c4a42'); const B = new THREE.Color('#4a1613'); const C = new THREE.Color();
  for (let j = 0; j <= NR; j += 1) for (let i = 0; i <= NT; i += 1) { const v = j * (NT + 1) + i; C.copy(A).lerp(B, paso(0.1, 0.75, j / NR)); col.set([C.r, C.g, C.b], v * 3); if (j < NR && i < NT) ind.push(v, v + NT + 1, v + 1, v + 1, v + NT + 1, v + NT + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ind);
  const o = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.8, specularIntensity: 0.12, emissive: '#2b0a08', side: THREE.DoubleSide })); o.receiveShadow = true; o.frustumCulled = false;
  o.pon = (M) => {
    const labio = []; let medio = 0;
    for (let i = 0; i <= NT; i += 1) { const a = (i / NT) * Math.PI * 2; const z = (BOCA.ancho - 0.01) * Math.cos(a); const s = Math.sin(a); const q = mueve([corteBoca(z) - 0.08, lineaBoca(z) + s * (BOCA.medio + 0.09), z], M); labio.push([q, Math.cos(a), s]); medio += q[1] / (NT + 1); }
    for (let j = 0; j <= NR; j += 1) { const s = j / NR; const fuera = paso(0, 0.35, s); const cierra = paso(0.6, 1, s); labio.forEach(([q, c, n], i) => { const y = q[1] + n * (n > 0 ? 1.5 : 1.9) * fuera; const z = q[2] + c * 0.8 * fuera; pos.set([mez(q[0] + 4.2 * s ** 1.3, -4.4, cierra), mez(y, medio, cierra), z * (1 - cierra)], (j * (NT + 1) + i) * 3); }); }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return o;
}
