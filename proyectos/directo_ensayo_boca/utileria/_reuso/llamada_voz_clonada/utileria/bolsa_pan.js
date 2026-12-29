// Bolsa de papel con el pan asomando: origen en el centro de la base.
// Es papel porque está arrugada (dobleces en todas direcciones, nunca rayas paralelas), tiene fuelle a los lados y boca dentada.
import * as THREE from 'three';
import { malla, mate, lienzo, gauss, lim } from './malla.js';
import { barra } from './comida.js';
const W = 0.40; const H = 0.50; const D = 0.24;
/** Dobleces: [x, y, ángulo, largo, hondo]. */
const DOBLECES = [[-0.12, 0.40, 0.5, 0.12, 1], [0.07, 0.43, -0.7, 0.11, -0.9], [0.14, 0.33, 0.9, 0.10, 0.8], [-0.15, 0.27, -0.6, 0.09, -0.8], [-0.02, 0.35, 0.12, 0.13, 0.7], [0.12, 0.20, -0.35, 0.10, -0.7], [-0.13, 0.12, 0.8, 0.10, 0.8], [0.03, 0.08, -0.25, 0.14, 0.7], [0.15, 0.09, 1.1, 0.08, -0.7], [-0.05, 0.20, -1.1, 0.07, 0.5]];
const pliegue = (x, y) => DOBLECES.reduce((s, [a, b, g, l, h]) => { const u = (x - a) * Math.cos(g) + (y - b) * Math.sin(g); const v = -(x - a) * Math.sin(g) + (y - b) * Math.cos(g); return s + h * 0.0075 * Math.exp(-Math.abs(v) / 0.022) * gauss(u, l); }, 0);
const diente = (s, n) => Math.abs((((s * n) % 1) + 1) % 1 - 0.5) * 2;
export function bolsaPan() {
  const g = new THREE.Group(); const geo = new THREE.BoxGeometry(W, H, D, 128, 90, 80); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const y = p.getY(i) + H / 2; const z = p.getZ(i); const k = y / H; const a = Math.abs(z) / (D / 2); const lado = Math.abs(Math.abs(x) - W / 2) < 1e-4; const f = 1 + 0.05 * k; const panza = 0.012 * gauss(k - 0.45, 0.3) * lim(1 - (x / (W / 2)) ** 2);
    const dz = Math.sign(z) * a * (pliegue(z > 0 ? x : -x, y) * lim(k / 0.06) + panza + 0.006 * k * Math.sin(x * 26 + 1)); const fuelle = lado ? -Math.sign(x) * (0.012 + 0.036 * k) * (1 - a) : 0; const dx = 0.006 * Math.sin(y * 19 + (x > 0 ? 1 : 3)) * k * (x / (W / 2));
    const dy = k > 0.9999 ? -0.011 * (lado ? diente(z / D + 0.5, 10) : diente(x / W + 0.5, 16)) : 0; p.setXYZ(i, x * f + fuelle + dx, y + dy + 0.008 * k * Math.sin(x * 9 + 1), z * f + dz);
  }
  geo.computeVertexNormals();
  const cara = (letra) => mate('#ffffff', { roughness: 1, specularIntensity: 0.15, side: THREE.DoubleSide, map: lienzo(768, 960, (c, A, B) => {
    c.fillStyle = '#c8996a'; c.fillRect(0, 0, A, B); for (let i = 0; i < 900; i += 1) { c.fillStyle = i % 2 ? 'rgba(255,238,210,.10)' : 'rgba(90,52,20,.09)'; c.fillRect((i * 397) % A, (i * 733) % B, 3, 3); }
    if (letra) for (const [x, y, q, l] of DOBLECES) { const cx = (x / W + 0.5) * A; const cy = (1 - y / H) * B; const L = l * 1.1 * (A / W); const dx = Math.cos(q) * L; const dy = -Math.sin(q) * L; for (const [d, col] of [[0, 'rgba(92,56,26,.30)'], [4, 'rgba(255,236,205,.35)']]) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - dx, cy - dy + d); c.lineTo(cx + dx, cy + dy + d); c.stroke(); } }
    if (letra) { c.fillStyle = '#7d3f14'; c.font = '800 276px SoraVideo, sans-serif'; c.textAlign = 'center'; c.fillText('PAN', A / 2, B * 0.64); } }) });
  const lado = cara(false); const sin = new THREE.MeshBasicMaterial({ visible: false }); g.add(malla(geo, [lado, lado, sin, lado, cara(true), lado]));
  const oscuro = malla(new THREE.PlaneGeometry(W * 0.90, D * 0.94), mate('#6d4520'), 0, H * 0.78, 0); oscuro.rotation.x = -Math.PI / 2; g.add(oscuro);
  // los panes caben enteros entre las dos caras: ninguno la atraviesa
  // [x, y del centro, z, ladeo, inclinación, giro sobre sí misma]
  for (const [x, y, z, rz, rx, ry] of [[-0.112, 0.520, 0.022, 0.10, 0.02, 0.15], [0.004, 0.545, -0.018, -0.03, -0.03, -0.25], [0.116, 0.500, 0.020, -0.12, 0.02, 0.05]]) { const b = barra(); b.position.set(x, y, z); b.rotation.set(rx, ry, rz, 'ZXY'); g.add(b); }
  return g;
}
