// Ranura de la servilleta (beat 06): un corte recto y fino en el papel plano. El borde de delante, del mismo blanco, tapa la base del hijo.
import * as THREE from 'three';
import { malla, mate } from './malla.js';

const N = 48; const lim = (v) => Math.min(1, Math.max(0, v)); const punta = (u, a) => { const k = lim(Math.min(u, 1 - u) / a); return k * k * (3 - 2 * k); };
const tira = (mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); const i = []; for (let k = 0; k < N; k += 1) { const a = 2 * k; i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } g.setIndex(i); const m = malla(g, mat); m.frustumCulled = false; m.castShadow = false; return m; };
/** Reescribe una tira entre dos curvas (u de 0 a 1). */
const poner = (m, abajo, arriba) => { const p = m.geometry.attributes.position; for (let k = 0; k <= N; k += 1) { p.setXYZ(2 * k, ...abajo(k / N)); p.setXYZ(2 * k + 1, ...arriba(k / N)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); };

/** `.abrir(k)`: 0 = papel entero (no se ve), 1 = abierta. Se coloca con `position` en la superficie de la hoja. */
export function crearRanura({ ancho = 0.236, delante = 0.021, alto = 0.0065, linea = 0.0024 } = {}) {
  const g = new THREE.Group(); const borde = tira(mate('#ffffff', { roughness: 0.9, side: THREE.DoubleSide })); const corte = tira(new THREE.MeshBasicMaterial({ color: '#85756a', side: THREE.DoubleSide })); g.add(borde, corte);
  g.abrir = (k) => {
    g.visible = k > 0.01; if (!g.visible) return g; const w = ancho * (0.35 + 0.65 * k); const x = (u) => (u - 0.5) * w; const h = (u) => alto * k * punta(u, 0.10);
    poner(borde, (u) => [x(u), -0.004, delante + 0.016], (u) => [x(u), h(u), delante]);
    poner(corte, (u) => [x(u), -0.004, delante - 0.001], (u) => [x(u), h(u) + linea * k * punta(u, 0.05), delante - 0.001]);
    return g;
  };
  return g.abrir(0);
}
