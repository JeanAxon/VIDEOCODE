// Bolsa de papel con el pan asomando: origen en el centro de la base.
import * as THREE from 'three';
import { malla, mate, grano, lienzo, tubo, V3 } from './malla.js';
import { pan } from './comida.js';
export function bolsaPan() {
  const g = new THREE.Group(); const W = 0.40; const H = 0.50; const D = 0.24; const n = 40; const geo = new THREE.BoxGeometry(W, H, D, n, 30, 24); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const k = (y + H / 2) / H; const f = 1 + 0.05 * k + 0.014 * Math.sin(y * 34 + x * 21) + 0.012 * Math.sin(x * 30 - z * 26 + y * 11); const dien = k > 0.985 ? 0.012 * Math.sign(Math.sin(x * 120 + z * 120)) : 0; const fuelle = Math.abs(Math.abs(x) - W / 2) < 1e-4 ? -Math.sign(x) * 0.035 * (1 - Math.abs(z) / (D / 2)) : 0; p.setXYZ(i, x * f + fuelle, y + H / 2 + dien, z * f); }
  geo.computeVertexNormals(); const cara = (letra) => mate('#ffffff', { roughness: 0.95, map: lienzo(256, 320, (c) => { c.fillStyle = '#cf9d62'; c.fillRect(0, 0, 256, 320); for (let i = 0; i < 60; i += 1) { c.fillStyle = `rgba(110,66,26,${0.03 + 0.04 * ((i * 7) % 3)})`; c.fillRect((i * 53) % 256, 0, 2, 320); } if (letra) { c.fillStyle = '#7d3f14'; c.font = '800 92px SoraVideo, sans-serif'; c.textAlign = 'center'; c.fillText('PAN', 128, 205); } }), bumpMap: grano('pared', 2, 2), bumpScale: 0.5, side: THREE.DoubleSide });
  const lado = cara(false); const sin = new THREE.MeshBasicMaterial({ visible: false }); g.add(malla(geo, [lado, lado, sin, lado, cara(true), lado]));
  const oscuro = malla(new THREE.PlaneGeometry(W * 0.98, D * 0.98), mate('#6d4520'), 0, H * 0.80, 0); oscuro.rotation.x = -Math.PI / 2; g.add(oscuro);
  for (const [x, y, z, rz, rx] of [[-0.11, 0.52, 0.02, 1.36, 0.1], [0.02, 0.56, -0.03, 1.60, -0.1], [0.125, 0.51, 0.03, 1.86, 0.2], [-0.03, 0.48, 0.075, 1.48, 0.35]]) { const b = pan(); b.scale.setScalar(1.28); b.position.set(x, y, z); b.rotation.set(rx, 0.2, rz, 'YXZ'); g.add(b); }
  void tubo; void V3; return g;
}
