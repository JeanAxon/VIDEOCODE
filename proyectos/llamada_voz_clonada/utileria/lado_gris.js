// «El otro lado de la línea»: un vacío gris sin casa, sin puerta y sin sol, con una mesa y una pantalla. Ahí vive el que llama.
import * as THREE from 'three';
import { V3, malla, caja, cilindro, mate, tubo } from './malla.js';

export const MESA = { alto: 1.28 };
/** Fondo de estudio: el piso sube en curva y se vuelve pared, así no se lee ninguna habitación. */
export function ladoGris(color = '#7d838a') {
  const g = new THREE.Group(); const perfil = [[9, 0], [-1.6, 0], ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI / 2; return [-1.6 - Math.sin(a) * 2.2, 2.2 - Math.cos(a) * 2.2]; }), [-3.8, 9]]; const pos = []; const ind = [];
  perfil.forEach(([z, y]) => { for (const x of [-9, 9]) pos.push(x, y, z); }); for (let i = 0; i < perfil.length - 1; i += 1) { const a = i * 2; ind.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind); geo.computeVertexNormals(); const m = malla(geo, mate(color, { roughness: 1, specularIntensity: 0.05, side: THREE.DoubleSide })); m.castShadow = false; g.add(m); return g;
}
/** Mesa de tablero y dos caballetes grises. Origen en el piso, bajo el centro. */
export function mesaGris(ancho = 1.9, fondo = 0.8) { const g = new THREE.Group(); const a = mate('#5d636b', { roughness: 0.8 }); g.add(caja(ancho, 0.06, fondo, a, 0, MESA.alto - 0.03, 0, 0.015)); for (const x of [-ancho / 2 + 0.12, ancho / 2 - 0.12]) for (const z of [-fondo / 2 + 0.08, fondo / 2 - 0.08]) g.add(cilindro(0.028, 0.022, MESA.alto - 0.06, a, x, (MESA.alto - 0.06) / 2, z)); return g; }
/** Pantalla de computadora con pie. Origen en la base; mira a +Z. `.punto(u, v)`: sitio del cristal en el mundo (0 a 1 desde arriba a la izquierda). */
export function monitor(textura, ancho = 1.30, alto = 0.82) {
  const g = new THREE.Group(); const n = mate('#23262c', { roughness: 0.45 }); const y = 0.20 + alto / 2; g.add(caja(ancho + 0.06, alto + 0.06, 0.05, n, 0, y, 0, 0.02), caja(0.10, 0.30, 0.05, n, 0, 0.15, -0.04, 0.015), caja(0.42, 0.022, 0.26, n, 0, 0.011, -0.02, 0.01));
  const v = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: textura, toneMapped: false })); v.position.set(0, y, 0.027); g.add(v); g.cristal = v; g.punto = (a, b, d = 0) => { g.updateWorldMatrix(true, true); return g.localToWorld(V3((a - 0.5) * ancho, y + (0.5 - b) * alto, 0.028 + d)); }; return g;
}
/** Luz fría y pareja desde arriba, más el resplandor de la pantalla. */
export function lucesGris(g) {
  const l = (c, i, p, q, s) => { const o = new THREE.DirectionalLight(c, i); o.position.set(...p); o.target.position.set(...q); if (s) { o.castShadow = true; o.shadow.mapSize.set(2048, 2048); Object.assign(o.shadow.camera, { left: -3, right: 3, top: 3.6, bottom: -3, near: 0.3, far: 16 }); o.shadow.bias = -0.0006; o.shadow.normalBias = 0.018; o.shadow.radius = 6; } g.add(o, o.target); return o; };
  const r = { cenital: l('#eef2f7', 1.9, [-1.6, 6.5, 3.6], [0, 1.2, 0], true), borde: l('#cfdcec', 1.1, [3.2, 4.2, -3.6], [0, 1.6, 0]), pantalla: new THREE.PointLight('#bfe0ff', 0, 5, 1.6) }; g.add(r.pantalla, new THREE.HemisphereLight('#e4e9f0', '#6c7178', 0.75)); return r;
}
void tubo;
