// Fibra de lavar trastes: esponja amarilla con poros y cara verde de tallar arriba. La cara verde mira a +Y.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { M, al, lienzo, sombra } from './base_objetos.js';
export const FIBRA = { w: 0.26, h: 0.085, d: 0.165 };
export function crearFibra() {
  const { w, d } = FIBRA; const cintura = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); p.setZ(i, p.getZ(i) * (1 - 0.13 * Math.exp(-((x / 0.055) ** 2)))); } g.computeVertexNormals(); return g; }; const poros = (rel) => lienzo(512, 512, (g) => { g.fillStyle = rel ? '#fff' : '#ffd23a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 520; i += 1) { const r = 2 + al(i, 6) ** 3 * 13; g.fillStyle = rel ? '#000' : 'rgba(190,120,10,.62)'; g.beginPath(); g.ellipse(al(i) * 512, al(i, 5) * 512, r, r * (0.6 + 0.4 * al(i, 7)), al(i) * 3, 0, 7); g.fill(); } });
  const esp = sombra(new THREE.Mesh(cintura(new RoundedBoxGeometry(w, 0.062, d, 14, 0.014)), M('#ffffff', 0.95, { map: poros(false), bumpMap: poros(true), bumpScale: 3 }))); esp.position.y = 0.031;
  const hilos = lienzo(512, 512, (g) => { g.fillStyle = '#1f7a3a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i += 1) { g.strokeStyle = ['#2f9a4c', '#156030', '#48b463', '#0f4c25'][i % 4]; g.globalAlpha = 0.7; g.lineWidth = 1.5 + al(i, 3) * 1.6; const x = al(i) * 512; const y = al(i, 8) * 512; const a = al(i, 9) * 6.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18 * Math.cos(a), y + 18 * Math.sin(a), x + 30 * Math.cos(a + 0.8), y + 30 * Math.sin(a + 0.8)); g.stroke(); } }); const ver = sombra(new THREE.Mesh(cintura(new RoundedBoxGeometry(w + 0.003, 0.026, d + 0.003, 14, 0.008)), M('#ffffff', 1, { map: hilos, bumpMap: hilos, bumpScale: 4 }))); ver.position.y = 0.072;
  const grupo = new THREE.Group(); grupo.add(esp, ver); return { grupo };
}
