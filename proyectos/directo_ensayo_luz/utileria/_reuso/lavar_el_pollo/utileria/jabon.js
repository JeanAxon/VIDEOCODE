// Barra de jabón rosa con flor grabada, y espuma que crece (sirve también para manos, fibra y fregadero).
import * as THREE from 'three';
import { M, V, al, lienzo, sombra, suave } from './base_objetos.js';
export const JABON = { w: 0.23, h: 0.075, d: 0.145 };
export function crearJabon({ color = '#f58fa6' } = {}) {
  const { w, h, d } = JABON; const N = 260; const geo = new THREE.SphereGeometry(1, N, 190); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { let q = V(p.getX(i), p.getY(i), p.getZ(i)); const n = 3.4; const k = (Math.abs(q.x) ** n + Math.abs(q.y) ** n + Math.abs(q.z) ** n) ** (-1 / n); q = q.multiplyScalar(k); let y = q.y * (h / 2) * (1 + 0.12 * (1 - Math.min(1, q.x * q.x + q.z * q.z))); const x = q.x * w / 2; const z = q.z * d / 2; if (q.y > 0.5) { const e = Math.hypot(x / (w * 0.37), z / (d * 0.35)); y -= 0.007 * Math.exp(-(((e - 1) / 0.055) ** 2)); const a = Math.atan2(z, x); const r = Math.hypot(x, z); const flor = 0.020 + 0.016 * Math.abs(Math.cos(a * 2.5)); y -= 0.006 * suave((flor - r) / 0.010) * suave((r - 0.005) / 0.006); } p.setXYZ(i, x, y, z); } geo.computeVertexNormals();
  const grupo = new THREE.Group(); grupo.add(sombra(new THREE.Mesh(geo, M(color, 0.30, { clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#ffd9e0') })))); return { grupo };
}
let pompa = null; const matEspuma = () => pompa || (pompa = M('#ffffff', 0.16, { clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#dff1fa', emissiveIntensity: 0.22 }));
/** Montón de espuma: burbujas blancas de varios tamaños sobre una elipse (rx, rz) de alto `alto`. `crecer(k, t)` k 0..1. */
export function crearEspuma({ rx = 0.10, rz = 0.07, alto = 0.05, n = 260, talla = 0.016, semilla = 0 } = {}) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), matEspuma(), n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; const grupo = new THREE.Group(); grupo.add(im); const o = new THREE.Object3D(); const api = { grupo, crecer(k, t = 0) { for (let i = 0; i < n; i += 1) { const j = i + semilla * 97; const a = i * 2.39996; const q = Math.sqrt((i + 0.5) / n); const nace = suave(k * 1.6 - q * 0.6); const y = alto * Math.sqrt(Math.max(0, 1 - q * q)) * (0.55 + 0.6 * al(j, 3)); const s = talla * (0.35 + 1.0 * al(j, 4) ** 2.2) * nace * (1 + 0.06 * Math.sin(t * 5 + i)); o.position.set(Math.cos(a) * q * rx * (0.5 + 0.5 * k), y * k, Math.sin(a) * q * rz * (0.5 + 0.5 * k)); o.scale.setScalar(Math.max(s, 1e-5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; return api; } }; return api.crecer(1);
}
export { lienzo };
