// Canela, la perra de la familia: sentada, color canela, orejas caídas y collar turquesa con su plaquita. Origen en el piso, mira a +Z.
import * as THREE from 'three';
import { V3, mez, lim, suave, gauss, malla, bola, mate, tubo, lienzo } from './malla.js';

const PELO = '#b8743c'; const CLARO = '#f0dcbc'; const OSCURO = '#7f4a22';
const pelaje = (o = {}) => mate('#ffffff', { roughness: 0.95, specularIntensity: 0.12, vertexColors: true, sheen: 0.3, sheenColor: new THREE.Color('#ffd9a8'), ...o });
/** Bola deformada y pintada: fn(x, y, z) → [x, y, z, k] con k de 0 (canela) a 1 (crema). */
function masa(fn, seg = 90) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); const p = g.attributes.position; const c = new Float32Array(p.count * 3); const a = new THREE.Color(PELO); const b = new THREE.Color(CLARO); const q = new THREE.Color(); for (let i = 0; i < p.count; i += 1) { const [x, y, z, k = 0] = fn(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, x, y, z); q.copy(a).lerp(b, lim(k)); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return malla(g, pelaje()); }
export function plaquita() { const g = new THREE.Group(); const oro = new THREE.MeshStandardMaterial({ color: '#e2b84f', metalness: 0.55, roughness: 0.4 }); const d = malla(new THREE.CylinderGeometry(0.105, 0.105, 0.014, 60), oro); d.rotation.x = Math.PI / 2; const t = lienzo(512, 512, (c) => { c.fillStyle = '#f0c75e'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.strokeStyle = '#a87a1f'; c.lineWidth = 18; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.stroke(); c.fillStyle = '#3a2408'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 98px SoraVideo, sans-serif'; c.fillText('CANELA', 256, 266); }); const f = malla(new THREE.CircleGeometry(0.102, 60), mate('#ffffff', { map: t, roughness: 0.5 }), 0, 0, 0.0085); f.castShadow = false; const aro = malla(new THREE.TorusGeometry(0.024, 0.006, 10, 30), oro, 0, 0.118, 0); g.add(d, f, aro); return g; }
export function perra() {
  const g = new THREE.Group(); const canela = mate(PELO, { roughness: 0.95, specularIntensity: 0.12 }); const crema = mate(CLARO, { roughness: 0.95, specularIntensity: 0.12 });
  // tronco sentado: ancho abajo, pecho adelantado y claro
  g.add(masa((x, y, z) => { const v = (y + 1) / 2; const w = mez(0.27, 0.165, suave(v)); const f = Math.max(0, z); return [x * w, 0.05 + v * 0.74, z * mez(0.30, 0.17, suave(v)) + mez(-0.10, 0.045, suave(v)) + 0.045 * f * gauss(v - 0.62, 0.22), f * 1.5 * gauss(x, 0.55) * suave((v - 0.25) / 0.25)]; }));
  for (const s of [-1, 1]) {
    g.add(masa((x, y, z) => [s * 0.215 + x * 0.105, 0.165 + y * 0.165, -0.02 + z * 0.215 + 0.03 * y], 48)); // muslo
    g.add(tubo([V3(s * 0.225, 0.045, 0.08), V3(s * 0.235, 0.042, 0.20), V3(s * 0.235, 0.042, 0.27)], [0.045, 0.052, 0.050], crema, 20, 20)); // pata de atrás
    g.add(tubo([V3(s * 0.115, 0.56, 0.13), V3(s * 0.118, 0.34, 0.185), V3(s * 0.112, 0.10, 0.195), V3(s * 0.112, 0.055, 0.205)], [0.078, 0.062, 0.050, 0.052], canela, 40, 22), bola(0.062, crema, s * 0.112, 0.048, 0.235, 0.95, 0.74, 1.25)); for (const d of [-0.021, 0.021]) g.add(tubo([V3(s * 0.112 + d, 0.070, 0.296), V3(s * 0.112 + d, 0.040, 0.311)], [0.0035, 0.0035], mate(OSCURO), 6, 8));
  }
  g.add(tubo([V3(0.06, 0.09, -0.32), V3(0.24, 0.08, -0.37), V3(0.40, 0.16, -0.30), V3(0.44, 0.27, -0.24)], [0.052, 0.050, 0.042, 0.018], canela, 40, 18));
  // cabeza: cráneo ancho, frente marcada y hocico corto de una sola masa
  const c = new THREE.Group(); c.position.set(0, 0.985, 0.10); g.add(c); g.cabeza = c;
  c.add(masa((x, y, z) => { const f = Math.max(0, z); const h = f ** 2.4 * gauss(x, 0.62) * gauss(y + 0.34, 0.50); const X = x * mez(0.245, 0.235, f); const Y = y * 0.215 - 0.045 * h; const Z = z * 0.205 + 0.165 * h; const k = suave((h - 0.12) / 0.25) + 0.95 * f * gauss(x, 0.13) * suave((y + 0.1) / 0.3); return [X, Y, Z, k]; }, 130));
  const negro = mate('#241512', { roughness: 0.25, clearcoat: 0.7 }); c.add(bola(0.046, negro, 0, -0.045, 0.358, 1.25, 0.86, 0.75));
  const linea = mate('#4a2a1a', { roughness: 0.9 }); for (const s of [-1, 1]) c.add(tubo([V3(0, -0.098, 0.352), V3(s * 0.030, -0.128, 0.335), V3(s * 0.082, -0.128, 0.285), V3(s * 0.118, -0.098, 0.225)], [0.0055, 0.0065, 0.0065, 0.003], linea, 26, 10)); c.add(tubo([V3(0, -0.075, 0.368), V3(0, -0.100, 0.352)], [0.005, 0.005], linea, 6, 8));
  const lengua = bola(0.036, mate('#e58a8f', { roughness: 0.55 }), 0, -0.150, 0.318, 0.95, 1.25, 0.42); lengua.rotation.x = -0.25; c.add(lengua);
  for (const s of [-1, 1]) {
    c.add(bola(0.041, mate('#1d0f0a', { roughness: 0.08, clearcoat: 1 }), s * 0.100, 0.040, 0.176, 1, 1.08, 0.62), bola(0.0115, new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 0.100 - 0.013, 0.058, 0.202)); c.add(tubo([V3(s * 0.066, 0.108, 0.180), V3(s * 0.098, 0.122, 0.172), V3(s * 0.130, 0.108, 0.150)], [0.008, 0.012, 0.006], crema, 14, 10));
    // oreja: hoja gruesa de borde curvo, con la base hundida en el cráneo
    const o = masa((x, y, z) => { const v = (1 - y) / 2; const w = 0.105 * Math.sin(Math.PI * lim(0.20 + 0.72 * v)) ** 0.8; const cae = v * 0.36; return [s * (0.020 + 0.085 * Math.sin(v * 2.0)) + z * 0.026 * s, -cae, x * w + 0.02 * v]; }, 60); o.material = mate(OSCURO, { roughness: 0.95, specularIntensity: 0.12 }); o.position.set(s * 0.180, 0.150, 0.005); o.rotation.z = s * 0.12; c.add(o);
  }
  g.add(tubo(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return V3(Math.sin(a) * 0.178, 0.775 - 0.035 * Math.cos(a), 0.075 + Math.cos(a) * 0.180); }), [0.024, 0.024], mate('#1fa3a0', { roughness: 0.6 }), 90, 14)); const pl = plaquita(); pl.position.set(0, 0.590, 0.292); pl.rotation.x = -0.10; g.add(pl); g.plaquita = pl; return g;
}
