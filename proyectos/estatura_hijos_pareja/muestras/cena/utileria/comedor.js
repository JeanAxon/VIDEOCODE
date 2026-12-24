// Comedor familiar de domingo: ventana con sol, fotos, lámpara y mesa servida. Tablero en y = MESA.
import * as THREE from 'three';
import { V3, malla, caja, bola, cilindro, tubo, mate, metal, madera, grano, lienzo, paño } from './malla.js';
export const MESA = 1.13;
const torno = (pts, mat, x, y, z) => malla(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 48), mat, x, y, z);

export function comedor() {
  const g = new THREE.Group(); const papel = lienzo(256, 256, (c) => { c.fillStyle = '#5f9187'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#6b9d92'; for (let i = 0; i < 4; i += 1) c.fillRect(i * 64, 0, 30, 256); }); papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(5, 2);
  const m = madera('#7a4a2a'); const blanco = mate('#f3ead9', { roughness: 0.7 });
  g.add(caja(14, 7, 0.2, mate('#ffffff', { map: papel, roughness: 0.95 }), 0, 3.5, -2.9, 0.02), caja(14, 1.5, 0.16, blanco, 0, 0.75, -2.78, 0.03), caja(14, 0.1, 0.24, blanco, 0, 1.54, -2.76, 0.03));
  const piso = malla(new THREE.PlaneGeometry(16, 12), madera('#8a5a36', 6, 6)); piso.rotation.x = -Math.PI / 2; g.add(piso);
  // ventana a la derecha
  const cielo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ map: lienzo(64, 128, (c) => { const f = c.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, '#a9d8ea'); f.addColorStop(0.65, '#f6ecc4'); f.addColorStop(0.68, '#8fb26a'); f.addColorStop(1, '#6d9450'); c.fillStyle = f; c.fillRect(0, 0, 64, 128); }) })); cielo.position.set(1.75, 3.2, -2.76); g.add(cielo);
  for (const [w, h, x, y] of [[1.74, 0.12, 1.75, 4.18], [1.84, 0.14, 1.75, 2.22], [0.12, 2, 0.95, 3.2], [0.12, 2, 2.55, 3.2], [0.06, 1.9, 1.75, 3.2], [1.5, 0.06, 1.75, 3.2]]) g.add(caja(w, h, 0.14, blanco, x, y, -2.7, 0.02));
  // fotos de familia: siluetas de distinta altura
  const foto = (x, y, w, h, tono, altos) => g.add(caja(w + 0.12, h + 0.12, 0.07, m, x, y, -2.74, 0.02), (() => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mate('#ffffff', { map: lienzo(256, Math.round((256 * h) / w), (c, W, H) => { c.fillStyle = tono; c.fillRect(0, 0, W, H); altos.forEach((a, i) => { const X = (W * (i + 0.7)) / (altos.length + 0.4); const r = W * 0.075; const Y = H * (1 - a); c.fillStyle = ['#5b3a52', '#a0452f', '#2f6d66', '#c98a2c'][i % 4]; c.beginPath(); c.roundRect(X - r * 1.35, Y + r * 1.1, r * 2.7, H, r); c.fill(); c.fillStyle = '#c48a63'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.fillStyle = '#33201a'; c.beginPath(); c.arc(X, Y - r * 0.15, r, Math.PI, 0); c.fill(); }); }) })); p.position.set(x, y, -2.70); return p; })());
  foto(-1.75, 3.55, 0.95, 0.72, '#ead9b5', [0.55, 0.5, 0.78, 0.48]); foto(-0.62, 3.78, 0.6, 0.78, '#d9e2d0', [0.55, 0.52]); foto(-1.75, 2.55, 0.62, 0.78, '#f0dcc8', [0.5]);
  // lámpara de techo
  g.add(tubo([V3(0, 6, -0.25), V3(0, 4.35, -0.25)], [0.012, 0.012], mate('#2b1d18'), 6, 8), torno([[0.06, 0.38], [0.12, 0.36], [0.30, 0.16], [0.40, 0.0], [0.38, 0.0], [0.28, 0.15], [0.05, 0.34]], mate('#e8b23a', { roughness: 0.4, side: THREE.DoubleSide, clearcoat: 0.4 }), 0, 3.98, -0.25), (() => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), new THREE.MeshBasicMaterial({ color: '#fff0c2' })); b.position.set(0, 4.03, -0.25); return b; })());
  g.add(mesa()); return g;
}

function mesa() {
  const g = new THREE.Group(); const cuadro = lienzo(256, 256, (c) => { c.fillStyle = '#fbf5ea'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(205,62,48,.55)'; for (let i = 0; i < 2; i += 1) { c.fillRect(i * 128, 0, 64, 256); c.fillRect(0, i * 128, 256, 64); } }); cuadro.wrapS = cuadro.wrapT = THREE.RepeatWrapping;
  const tela = (rx, ry) => { const t = cuadro.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return paño('#ffffff', { map: t, sheen: 0 }); };
  const CX = 0.17; const W = 2.36; const D = 1.5; const tapa = malla(new THREE.PlaneGeometry(W, D), tela(W * 2.4, D * 2.4), CX, MESA, 0); tapa.rotation.x = -Math.PI / 2; g.add(tapa, caja(W - 0.03, 0.06, D - 0.03, madera('#7a4a2a'), CX, MESA - 0.035, 0));
  const falda = (w, giro, x, z) => { const geo = new THREE.PlaneGeometry(w, 0.62, 90, 8); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const k = (0.31 - p.getY(i)) / 0.62; p.setZ(i, 0.045 * k * Math.sin(p.getX(i) * 13) + 0.05 * k); } geo.computeVertexNormals(); const f = malla(geo, tela(w * 2.4, 1.5), x, MESA - 0.31, z); f.rotation.y = giro; f.material.side = THREE.DoubleSide; g.add(f); };
  falda(W, 0, CX, D / 2); falda(W, Math.PI, CX, -D / 2); falda(D, Math.PI / 2, CX + W / 2, 0); falda(D, -Math.PI / 2, CX - W / 2, 0);
  const loza = mate('#fdfbf6', { roughness: 0.2, clearcoat: 0.8 }); const borde = mate('#2d6fa3', { roughness: 0.25, clearcoat: 0.8 }); const arroz = mate('#f7e7bd', { roughness: 0.8, bumpMap: grano('pared', 3, 3), bumpScale: 2 }); const pollo = mate('#b8632c', { roughness: 0.4, clearcoat: 0.4 }); const verde = mate('#5c9a3c', { roughness: 0.6 }); const me = metal();
  const plato = (x, z, giro = 0) => { const p = new THREE.Group(); p.position.set(x, MESA, z); p.rotation.y = giro; p.add(torno([[0, 0.012], [0.15, 0.012], [0.235, 0.036], [0.24, 0.042], [0.232, 0.044], [0.15, 0.022], [0, 0.02]], loza, 0, 0, 0)); const a = malla(new THREE.TorusGeometry(0.222, 0.006, 8, 60), borde, 0, 0.042, 0); a.rotation.x = Math.PI / 2; p.add(a, bola(0.085, arroz, -0.055, 0.03, -0.03, 1, 0.55, 0.9), bola(0.07, pollo, 0.06, 0.045, 0.02, 1.25, 0.6, 0.85), tubo([V3(0.12, 0.05, 0.04), V3(0.165, 0.055, 0.07)], [0.014, 0.018], mate('#f0e2c8'), 8, 8)); for (let i = 0; i < 4; i += 1) p.add(bola(0.024, verde, -0.05 + 0.04 * i, 0.034, 0.09 - 0.012 * i, 1.2, 0.7, 1)); g.add(p); return p; };
  plato(-0.70, -0.42); plato(0.02, -0.42, 0.4); plato(0.74, -0.42, -0.4); plato(-0.70, 0.42, 1.2);
  const agua = new THREE.MeshPhysicalMaterial({ color: '#f0a02c', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.86 }); const vidrio = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.26, side: THREE.DoubleSide });
  for (const [x, z] of [[-0.36, -0.30], [0.38, -0.30], [1.08, -0.30], [-0.36, 0.30]]) g.add(torno([[0, 0.01], [0.052, 0.01], [0.062, 0.15], [0, 0.15]], agua, x, MESA, z), torno([[0, 0.002], [0.057, 0.002], [0.074, 0.21]], vidrio, x, MESA, z));
  // fuente al centro y servilletas dobladas
  g.add(torno([[0, 0.02], [0.18, 0.02], [0.31, 0.10], [0.32, 0.12], [0.30, 0.12], [0.18, 0.05], [0, 0.05]], borde, 0.22, MESA, 0.22)); for (let i = 0; i < 6; i += 1) { const a = i * 1.05; g.add(bola(0.09, i % 2 ? pollo : mate('#c97a35', { roughness: 0.4, clearcoat: 0.4 }), 0.22 + 0.14 * Math.cos(a), MESA + 0.11, 0.22 + 0.14 * Math.sin(a), 1.2, 0.75, 0.9)); } g.add(bola(0.085, pollo, 0.22, MESA + 0.16, 0.22, 1.1, 0.8, 1));
  for (const [x, z, r] of [[0.36, 0.0, 0.25], [-0.42, 0.04, -0.2]]) { const s = caja(0.24, 0.014, 0.24, paño('#ffffff'), x, MESA + 0.008, z, 0.006); s.rotation.y = r; g.add(s); }
  for (const [x, z] of [[0.27, -0.42], [0.99, -0.42]]) { g.add(tubo([V3(x, MESA + 0.012, z + 0.14), V3(x, MESA + 0.012, z - 0.02)], [0.008, 0.006], me, 10, 8), caja(0.036, 0.008, 0.09, me, x, MESA + 0.012, z - 0.06, 0.004)); }
  return g;
}

/** Silla con respaldo de barrotes; el asiento queda bajo quien se sienta. */
export function silla(x, z, giro = 0) { const g = new THREE.Group(); const m = madera('#8b5430'); g.position.set(x, 0, z); g.rotation.y = giro; g.add(caja(0.62, 0.07, 0.56, m, 0, 0.66, 0)); for (const s of [-1, 1]) g.add(tubo([V3(s * 0.29, 0, -0.27), V3(s * 0.29, 0.7, -0.27), V3(s * 0.31, 1.72, -0.36)], [0.032, 0.034, 0.028], m, 20, 12), cilindro(0.028, 0.026, 0.66, m, s * 0.27, 0.33, 0.24)); g.add(caja(0.70, 0.15, 0.05, m, 0, 1.68, -0.355, 0.03)); for (const s of [-1, 0, 1]) g.add(tubo([V3(s * 0.15, 0.7, -0.28), V3(s * 0.155, 1.64, -0.35)], [0.018, 0.018], m, 10, 10)); return g; }

/** Tenedor: el origen es donde lo sujetan los dedos; los dientes van hacia +Z. */
export function tenedor() { const g = new THREE.Group(); const me = metal(); g.add(tubo([V3(0, 0, -0.17), V3(0, 0, 0.09)], [0.010, 0.006], me, 14, 10), caja(0.044, 0.009, 0.05, me, 0, 0, 0.115, 0.004)); for (const x of [-0.017, -0.0057, 0.0057, 0.017]) g.add(tubo([V3(x, 0, 0.13), V3(x, 0.004, 0.20)], [0.0036, 0.002], me, 6, 6)); return g; }
