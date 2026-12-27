// Cama sencilla: 1,02 × 1,90, colchón a 0,46 y cabecera de 0,92. Origen: centro en el piso (SITIOS.cama); cabecera hacia −Z, contra la pared.
import * as THREE from 'three';
import { MAT, cajaR, pieza, grupo, azar } from './materiales.js';
import { sombraContacto } from './sombra.js';

export function crearCama() {
  const g = grupo(); const W = 1.02; const L = 1.88; const z0 = -L / 2; const tela = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide });
  g.add(cajaR(W, 0.70, 0.045, MAT.madera, 0, 0.57, z0 + 0.0225, 0.020, 6), cajaR(W - 0.12, 0.40, 0.012, MAT.maderaClara, 0, 0.66, z0 + 0.050, 0.005), cajaR(W, 0.17, 0.035, MAT.madera, 0, 0.235, L / 2 - 0.018, 0.012)); for (const s of [-1, 1]) { g.add(cajaR(0.032, 0.15, L - 0.05, MAT.madera, s * (W / 2 - 0.016), 0.235, 0, 0.008)); for (const z of [-1, 1]) g.add(cajaR(0.055, 0.22, 0.055, MAT.maderaOscura, s * (W / 2 - 0.0275), 0.11, z * (L / 2 - 0.0275), 0.008)); }
  g.add(cajaR(W - 0.07, 0.20, 1.72, tela('#F4EDE0'), 0, 0.36, -0.03, 0.045, 8));
  // Colcha: una sola tela que cubre el colchón y cae por los lados y los pies, con ondas en la caída
  const nx = 120; const nz = 130; const medio = W / 2 - 0.024; const r = 0.05;
  const dobla = (v, borde) => { const a = v - (borde - r); if (a <= 0) return [v, 0]; const arco = r * Math.PI / 2; if (a < arco) { const q = a / r; return [borde - r + r * Math.sin(q), -r * (1 - Math.cos(q))]; } return [borde, -r - (a - arco)]; };
  const manta = (zA, zB, caida, pies, alto, color) => {
    const geo = new THREE.PlaneGeometry(1, 1, nx, nz); const p = geo.attributes.position; const fin = zB - zA + pies;
    for (let i = 0; i < p.count; i += 1) { const u = p.getX(i) * 2 * (medio + caida); const v = (p.getY(i) + 0.5) * fin; const [x, dx] = dobla(Math.abs(u), medio); const [zr, dz] = pies ? dobla(v, zB - zA) : [v, 0]; const cae = Math.min(dx, dz); const h = Math.max(0, -cae - r) / caida; const on = 0.007 * h * (1 + Math.sin((-dx > -dz ? v : u) * 34)); const arr = 0.0040 * (Math.sin(u * 9 + v * 5) + Math.sin(u * 4 - v * 11 + 1)) * (1 - Math.min(1, h * 3)); const borde = pies ? 0 : 0.010 * Math.min(1, Math.min(v, fin - v) / 0.02) ** 0.5; p.setXYZ(i, Math.sign(u) * (x + (alto - 0.478) + (dx < 0 ? on + borde * 0.5 : 0)), alto + cae + arr + borde, zA + zr + (dz < 0 && dz <= dx ? on : 0)); }
    geo.computeVertexNormals(); g.add(pieza(geo, tela(color)));
  };
  manta(-0.44, L / 2 - 0.046, 0.155, 0.15, 0.478, '#8C9BC4'); manta(-0.47, -0.27, 0.125, 0, 0.484, '#F7F1E6');
  // Almohada: cojín con esquinas marcadas y una hendidura
  const al = new THREE.SphereGeometry(1, 72, 40); const q = al.attributes.position; const sp = (a, e) => Math.sign(a) * Math.abs(a) ** e; for (let i = 0; i < q.count; i += 1) { const x = sp(q.getX(i), 0.55); const z = sp(q.getZ(i), 0.55); const y = q.getY(i); const b = 1 - 0.55 * (Math.abs(x) * Math.abs(z)) ** 2; q.setXYZ(i, x * 0.34, y * 0.075 * b - 0.020 * Math.exp(-((x * 1.8) ** 2 + (z * 1.8) ** 2)) * (y > 0 ? 1 : 0) + 0.003 * Math.sin(x * 9 + z * 6) * (y > 0 ? 1 : 0), z * 0.20); } al.computeVertexNormals(); const alm = pieza(al, tela('#FBF7EE'), 0.01, 0.520, z0 + 0.275); alm.rotation.x = 0.16; g.add(alm);
  g.add(sombraContacto(0.60, 1.02, { fuerza: 0.45, y: 0.0014 })); return g;
}
