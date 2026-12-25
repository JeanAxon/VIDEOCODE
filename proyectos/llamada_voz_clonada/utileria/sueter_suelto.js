// Suéter tejido sin nadie dentro, colgado de un gancho: una voz guardada. Origen en el tubo del que cuelga; cae hacia abajo y mira a +Z.
import * as THREE from 'three';
import { V3, mez, suave, malla, tejido, tubo } from './malla.js';
import { bajo, puñoTejido, cuelloTejido } from './ropa.js';

export const ANCHO = 0.80; // de manga a manga, sin escala
const metal = () => new THREE.MeshStandardMaterial({ color: '#c9ced4', metalness: 0.85, roughness: 0.3 });
export function sueterSuelto(color = '#d2402f') {
  const g = new THREE.Group(); const lana = tejido(color, { rx: 11, ry: 6 }); lana.side = THREE.DoubleSide; const manga = tejido(color, { rx: 5, ry: 3, giro: true });
  // cuerpo: hombros caídos por el gancho, frente abombado y bajo apenas recogido
  const N = 96; const M = 40; const pos = []; const uv = []; const ind = []; const perfil = (v) => mez(0.115, 0.285, suave(v / 0.17)) * (1 - 0.05 * suave((v - 0.80) / 0.2));
  for (let j = 0; j <= M; j += 1) for (let i = 0; i <= N; i += 1) { const v = j / M; const a = (i / N) * Math.PI * 2; const c = Math.sin(a); const s = Math.cos(a); const w = perfil(v); const x = Math.sign(c) * Math.abs(c) ** 0.8 * w; const hondo = mez(0.055, 0.105, suave(v / 0.35)); const arruga = 0.006 * Math.sin(x * 34 + v * 5) * suave((v - 0.25) / 0.5); pos.push(x, -0.215 - 0.80 * v, Math.sign(s) * Math.abs(s) ** 0.8 * hondo + arruga); uv.push(i / N, 1 - v); if (i < N && j < M) { const p = j * (N + 1) + i; const q = p + N + 1; ind.push(p, q, p + 1, q, q + 1, p + 1); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind); geo.computeVertexNormals(); g.add(malla(geo, lana));
  { const b = bajo(true, color, () => 0.268, 1); b.position.y = -1.072; b.scale.z = 0.40; g.add(b); } // elástico de una pieza: suelto por cordones parecía un peine
  const cu = cuelloTejido(color, 0.105); cu.position.y = -0.205; cu.scale.z = 0.62; g.add(cu);
  for (const s of [-1, 1]) { const m = tubo([V3(s * 0.17, -0.315, 0), V3(s * 0.275, -0.37, 0.005), V3(s * 0.335, -0.56, 0.02), V3(s * 0.345, -0.80, 0.045), V3(s * 0.335, -1.00, 0.06)], [0.070, 0.086, 0.074, 0.062, 0.054], manga, 40, 28); const p = puñoTejido(color, 0.036); p.position.set(s * 0.334, -1.02, 0.062); p.rotation.x = -0.08; g.add(m, p); }
  const me = metal(); g.add(tubo([V3(0, -0.20, 0), V3(0, -0.075, 0), V3(0.030, -0.045, 0), V3(0.034, 0.005, 0), V3(0, 0.030, 0), V3(-0.032, 0.006, 0)], [0.0075, 0.0075], me, 40, 8)); return g;
}
