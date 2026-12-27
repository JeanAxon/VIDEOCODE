// Parte 03: lo que solo existe en la cocina imaginada: lámpara, reloj y bacterias que brincan como palomitas.
import * as THREE from 'three';
import { crearBacteria } from './bacteria.js';
import { M, lienzo } from './cocina_casa.js';
import { bola, torno } from './base_objetos.js';
import { sube } from './tiempos.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LAMPARA = [-0.62, 3.55, -0.75]; export const RELOJ = [0.04, 4.02, -2.26];
export function crearSalon() {
  const g = new THREE.Group(); const l = new THREE.Group(); l.add(torno([[0.05, 0.30], [0.09, 0.27], [0.20, 0.14], [0.36, 0], [0.345, 0], [0.18, 0.12], [0.05, 0.25]], M('#d8452c', 0.35, { clearcoat: 0.7, side: THREE.DoubleSide })), bola(0.10, M('#fff3cf', 0.4, { emissive: '#ffdf95', emissiveIntensity: 0.9 }), 0, 0.03, 0)); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 12), M('#4a3225')); c.position.y = 1.48; l.add(c); l.position.set(...LAMPARA); g.add(l);
  const r = new THREE.Group(); const aro = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.040, 20, 64), M('#2f8f8a', 0.35, { clearcoat: 0.7 })); const cara = new THREE.Mesh(new THREE.CircleGeometry(0.27, 64), M('#ffffff', 0.5, { map: lienzo(512, 512, (q) => { q.fillStyle = '#fff8e8'; q.fillRect(0, 0, 512, 512); q.translate(256, 256); q.fillStyle = '#4a3225'; for (let i = 0; i < 12; i += 1) { q.save(); q.rotate((i / 12) * 6.2832); q.fillRect(-9, -216, 18, i % 3 ? 26 : 50); q.restore(); } q.lineCap = 'round'; q.strokeStyle = '#4a3225'; q.lineWidth = 24; q.beginPath(); q.moveTo(-70, -80); q.lineTo(0, 0); q.stroke(); q.lineWidth = 16; q.beginPath(); q.moveTo(0, 0); q.lineTo(110, -130); q.stroke(); }) })); r.add(aro, cara); r.position.set(...RELOJ); g.add(r); return g;
}
/** Cada una sale del pollo, da un salto y se queda donde cae. `destinos`: [x, y, z, inicio]. */
export function crearPalomitas(origen, destinos) {
  const grupo = new THREE.Group(); const bs = destinos.map((d, i) => { const b = crearBacteria({ largo: d[4] || 0.27, semilla: 50 + i }); grupo.add(b.grupo); return b; });
  return { grupo, /** `bis`: segundo en que, ya colocadas, brincan otra vez en su sitio. */ mover(t, t0, bis = 1e9) { bs.forEach((b, i) => { const [x, y, z, a] = destinos[i]; const k = Math.min(1, Math.max(0, (t - t0 - a) / 0.62)); const fin = V(x, y, z); const p = V(...origen).lerp(fin, k); p.y += Math.sin(Math.PI * k) * (x < 0.05 && z > -0.5 ? 1.15 : 0.60 + 0.10 * (i % 3)); const cae = Math.max(0, t - t0 - a - 0.62); p.y += 0.10 * Math.abs(Math.sin(cae * 9)) * Math.exp(-cae * 4); const w = t - bis - 0.05 * i; if (k === 1 && w > 0) p.y += (0.10 + 0.05 * (i % 2)) * Math.abs(Math.sin(w * 7)) * Math.exp(-w * 0.9); b.apoyar(p, V(Math.sin(k * 9) * (1 - k) * 0.7, 1, 0.12), V(0.25 * Math.sin(i * 2), 0, 1)); b.grupo.scale.setScalar(Math.max(1e-3, sube(t, t0 + a - 0.05, 0.12))); b.mover(t); }); } };
}
