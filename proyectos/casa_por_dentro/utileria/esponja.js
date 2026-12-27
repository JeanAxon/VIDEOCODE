// La esponja del albañil y el charco que se encoge. La mancha sube por la esponja igual que por la columna.
import * as THREE from 'three';
import { lim, suave, malla, mate } from './malla.js';
import { azar, ruido } from './obra.js';
import { mojable } from './columna_nueva.js';

/** Esponja de pie, de 0.40 × 0.52 × 0.24, con huecos reales. `.agua(altura en metros)` */
export function crearEsponja() {
  const W = 0.40; const H = 0.52; const D = 0.24; const geo = new THREE.BoxGeometry(W, H, D, 110, 140, 66); const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const claro = new THREE.Color('#f2c14e'); const hondo = new THREE.Color('#8f5a17'); const c = new THREE.Color(); const poros = Array.from({ length: 420 }, (_, i) => { const cara = i % 6; const u = azar(i + 1) - 0.5; const v = azar(i + 500) - 0.5; const r = 0.007 + 0.021 * azar(i + 900) ** 2.4; const q = cara < 3 ? [u * W, v * H, D / 2] : cara === 3 ? [W / 2, v * H, u * D] : cara === 4 ? [-W / 2, v * H, u * D] : [u * W, H / 2, v * D]; return [...q, r]; });
  const cel = new Map(); const K = 0.04; poros.forEach((q) => { for (let a = -1; a < 2; a += 1) for (let b = -1; b < 2; b += 1) for (let d = -1; d < 2; d += 1) { const k = `${Math.round(q[0] / K) + a},${Math.round(q[1] / K) + b},${Math.round(q[2] / K) + d}`; if (!cel.has(k)) cel.set(k, []); cel.get(k).push(q); } });
  for (let i = 0; i < p.count; i += 1) {
    let x = p.getX(i); let y = p.getY(i); let z = p.getZ(i); let h = 0; for (const q of cel.get(`${Math.round(x / K)},${Math.round(y / K)},${Math.round(z / K)}`) || []) { const d = Math.hypot(x - q[0], (y - q[1]) * 1.15, z - q[2]) / q[3]; h = Math.max(h, suave((1.15 - d) / 0.45)); }
    const e = 0.045; const cx = lim(x, -W / 2 + e, W / 2 - e); const cy = lim(y, -H / 2 + e, H / 2 - e); const cz = lim(z, -D / 2 + e, D / 2 - e); const dx = x - cx; const dy = y - cy; const dz = z - cz; const L = Math.hypot(dx, dy, dz) || 1; const r = e * (1 + 0.16 * (ruido(x * 14, y * 14, z * 14) - 0.5)) - 0.030 * h; x = cx + (dx / L) * r; y = cy + (dy / L) * r; z = cz + (dz / L) * r; p.setXYZ(i, x, y, z); c.copy(claro).lerp(hondo, 0.85 * h).multiplyScalar(0.94 + 0.12 * ruido(x * 30, y * 30, z * 30)); c.toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = mojable(mate('#ffffff', { vertexColors: true, roughness: 0.95 }), { pie: H / 2, oscuro: [0.62, 0.50, 0.36], liso: 0.45 }); const g = new THREE.Group(); g.add(malla(geo, m, 0, H / 2, 0)); g.agua = (y) => m.agua({ sube: y }); return g;
}
/** Charco de orilla irregular. `.poner(k)`: 1 lleno, 0 seco. */
export function crearCharco() {
  const g = new THREE.Group(); const forma = (e, sem) => { const s = new THREE.Shape(); for (let i = 0; i <= 90; i += 1) { const a = (i / 90) * Math.PI * 2; const r = e * (0.80 + 0.40 * ruido(Math.cos(a) * 1.5 + sem, Math.sin(a) * 1.5 + 4)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.62); } return new THREE.ShapeGeometry(s, 4).rotateX(-Math.PI / 2); };
  const halo = new THREE.Mesh(forma(1.09, 3), mate('#6d5b48', { transparent: true, opacity: 0.55, roughness: 0.5, depthWrite: false })); const agua = new THREE.Mesh(forma(1, 3), mate('#7fa6b8', { roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.78, metalness: 0.15 })); halo.receiveShadow = agua.receiveShadow = true; halo.position.y = 0.003; agua.position.y = 0.007; g.add(halo, agua); g.poner = (k) => { agua.visible = k > 0.02; agua.scale.set(0.25 + 0.75 * k, 1, 0.25 + 0.75 * k); return g; }; return g;
}
