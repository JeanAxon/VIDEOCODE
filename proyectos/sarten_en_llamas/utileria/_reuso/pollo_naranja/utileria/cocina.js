// Utilería de cocina: mesa, tabla, platos y cuchillo.
import * as THREE from 'three';
import { azar, ruido } from './ruido3d.js';
import { lienzo } from './estudio.js';

export const mate = (h, r = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color: h, roughness: r, ...extra });
export const metal = (h = '#d9dde2', r = 0.28) => new THREE.MeshStandardMaterial({ color: h, metalness: 0.9, roughness: r, envMapIntensity: 1.5 });
export const poner = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const sombras = (g) => { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

const maderas = new Map();
const maderaTex = (base, veta) => { const k = base + veta; if (!maderas.has(k)) maderas.set(k, lienzo(1024, 1024, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i += 1) { x.fillStyle = `rgba(${i % 2 ? '255,210,150' : '40,14,0'},${0.05 + azar(i + 2) * 0.07})`; x.fillRect(0, i * 256, w, 256); }
  for (let i = 0; i < 260; i += 1) { const y0 = azar(i) * h; x.strokeStyle = veta; x.globalAlpha = 0.05 + azar(i + 500) * 0.17; x.lineWidth = 0.6 + azar(i + 900) * 2.4; x.beginPath(); for (let u = 0; u <= w; u += 16) x.lineTo(u, y0 + Math.sin(u * 0.006 + azar(i + 30) * 6) * 7 + (ruido(u * 0.01, i * 0.35, 3) - 0.5) * 14); x.stroke(); }
  x.globalAlpha = 0.6; x.fillStyle = '#1c0a02'; for (let i = 1; i < 4; i += 1) x.fillRect(0, i * 256 - 1.5, w, 3);
})); return maderas.get(k).clone(); };
export function crearMesa(base = '#5a2c12', veta = '#1d0a02', largo = 40) { const t = maderaTex(base, veta); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(largo / 10, largo / 10); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(largo, largo), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, envMapIntensity: 0.5 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }
export function crearTabla(w = 7.4, d = 5.6) { const s = new THREE.Shape(), r = 0.35, a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const t = maderaTex('#9c6231', '#4f2508'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.14, 0.18); t.offset.set(0.5, 0.5); t.needsUpdate = true;
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 3, curveSegments: 10 }), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, envMapIntensity: 0.5 })); m.rotation.x = -Math.PI / 2; m.position.y = -0.28; m.castShadow = true; m.receiveShadow = true; return m; }
const lathe = (p, n = 110, pts = 70) => new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(pts), n);
export function crearPlato(tono, R = 3) { const m = new THREE.Mesh(lathe([[0, 0.06], [R * 0.62, 0.06], [R * 0.74, 0.14], [R * 0.95, 0.42], [R, 0.5], [R * 1.01, 0.46], [R * 0.78, 0.04], [R * 0.6, 0], [0, 0]]), new THREE.MeshPhysicalMaterial({ color: tono, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; return m; }
export { lathe };
/** Cuchillo de cocina: filo en y = 0, hoja a lo largo de Z, mango hacia −Z. */
export function crearCuchillo() {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-2.1, 0.02); s.lineTo(1.2, 0); s.quadraticCurveTo(2.2, 0.12, 2.75, 0.72); s.quadraticCurveTo(1.9, 1.02, 0.6, 1.05); s.lineTo(-2.1, 1.05); s.closePath();
  const hoja = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 }), new THREE.MeshStandardMaterial({ color: '#e8ecf0', metalness: 0.8, roughness: 0.3, envMapIntensity: 1.7 })); hoja.rotation.y = -Math.PI / 2; hoja.position.x = 0.01;
  const mango = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 1.7, 8, 20), mate('#2a130a', 0.45)); mango.rotation.x = Math.PI / 2; mango.scale.set(0.7, 1, 1.05); mango.position.set(0, 0.78, -3.05);
  const virola = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.22), metal('#b9a27a')); virola.position.set(0, 0.78, -2.15); g.add(hoja, mango, virola); return sombras(g);
}
