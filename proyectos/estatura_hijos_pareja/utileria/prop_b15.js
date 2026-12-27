// Escena 15: cinta métrica de costura a la escala de las personas, el rollo en que termina y el sombrero del retrato antiguo.
import * as THREE from 'three';
import { V3, aV3, lienzo, mate, malla } from './malla.js';
const ANCHO = 0.060;
/** Cinta flexible: `tender(puntos, eje)` la pasa por esos puntos; `eje` es la dirección de su ancho, fija o en función de 0..1 a lo largo. */
export function crearCintaCostura() {
  const mapa = lienzo(128, 1024, (g, W, H) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a1a12'; g.fillRect(0, 0, 4, H); g.fillRect(W - 4, 0, 4, H); for (let i = 0; i < 40; i += 1) { const y = ((i + 0.5) * H) / 40; const l = i % 10 === 0 ? 74 : i % 5 === 0 ? 52 : 28; g.fillRect(0, y - 3, l, i % 5 ? 5 : 8); } }); mapa.wrapT = THREE.RepeatWrapping; mapa.anisotropy = 16;
  const N = 220; const geo = new THREE.PlaneGeometry(1, 1, 1, N); const m = malla(geo, mate('#ffffff', { map: mapa, roughness: 0.75, specularIntensity: 0.25, side: THREE.DoubleSide })); m.frustumCulled = false;
  m.tender = (puntos, eje = [1, 0, 0]) => { const c = new THREE.CatmullRomCurve3(puntos.map(aV3), false, 'centripetal'); c.arcLengthDivisions = 800; const L = c.getLength(); const ejeEn = typeof eje === 'function' ? eje : () => eje; const p = geo.attributes.position; const uv = geo.attributes.uv; for (let i = 0; i <= N; i += 1) { const q = c.getPointAt(i / N); const e = aV3(ejeEn(i / N)).normalize().multiplyScalar(ANCHO / 2); for (const s of [0, 1]) { const v = q.clone().addScaledVector(e, s ? 1 : -1); p.setXYZ(i * 2 + s, v.x, v.y, v.z); uv.setXY(i * 2 + s, s, ((i / N) * L) / 0.68); } } p.needsUpdate = uv.needsUpdate = true; geo.computeVertexNormals(); m.visible = true; return m; };
  /** Puntos de un rollo de `v` vueltas centrado en `c`, en el plano (u, w); termina por fuera. */
  m.rollo = (c, u, w, v = 3.5, r0 = 0.012, paso = 0.0085, fin = 0) => { const C = aV3(c); const U = aV3(u).normalize(); const W = aV3(w).normalize(); const n = Math.round(v * 14); return Array.from({ length: n + 1 }, (_, i) => { const a = fin - ((n - i) / 14) * Math.PI * 2; const r = r0 + (paso * i) / 14; return C.clone().addScaledVector(U, Math.cos(a) * r).addScaledVector(W, Math.sin(a) * r); }); };
  return m;
}
/** Sombrero de ala corta de principios del siglo XX, para el retrato en sepia. */
export function crearSombrero() { const g = new THREE.Group(); const m = mate('#4a3a2e', { roughness: 0.9, side: THREE.DoubleSide }); const T = (pts, q) => g.add(malla(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 56), q)); T([[0.0, 0.385], [0.22, 0.395], [0.335, 0.360], [0.380, 0.20], [0.400, 0.0], [0.48, -0.012], [0.555, 0.018], [0.560, 0.030], [0.48, 0.004], [0.400, 0.014]], m); T([[0.403, 0.012], [0.400, 0.030], [0.391, 0.110], [0.386, 0.112]], mate('#17110d', { roughness: 0.6, side: THREE.DoubleSide })); return g; }
/** Banda de luz entre las dos alturas que se comparan. */
export function crearBanda(color = '#ffb21e') { return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide })); }
