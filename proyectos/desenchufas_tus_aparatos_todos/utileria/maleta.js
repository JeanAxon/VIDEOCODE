// Maleta rígida: 0,42 × 0,62 × 0,25 (con ruedas). Origen: centro en el piso; mira a +Z.
// .asa(k) 0 guardada .. 1 fuera (0,36 m más) · .agarre = ancla en el centro del asa extraíble (+X a lo largo del asa) · rueda: basta moverla en x/z.
import * as THREE from 'three';
import { MAT, cajaR, cil, pieza, grupo, ancla } from './materiales.js';
import { sombraContacto } from './sombra.js';

export function crearMaleta({ color = '#3D5C92' } = {}) {
  const g = grupo(); const c = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }); const osc = new THREE.MeshStandardMaterial({ color: '#2A3040', roughness: 0.55 }); const y0 = 0.058; const H = 0.555; const W = 0.42; const D = 0.235; const cy = y0 + H / 2;
  // Dos cascos con estrías verticales marcadas y la cremallera en medio
  for (const s of [-1, 1]) { const m = cajaR(W, H, D / 2 - 0.004, c, 0, cy, s * (D / 4 + 0.002), 0.045, 8); m.geometry = m.geometry.clone(); const lam = new THREE.PlaneGeometry(W - 0.095, H - 0.085, 220, 24); const p = lam.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const borde = Math.min(1, (W / 2 - 0.0475 - Math.abs(x)) / 0.012, (H / 2 - 0.0425 - Math.abs(y)) / 0.022); p.setZ(i, -0.003 + 0.0115 * Math.max(0, borde) ** 0.5 * Math.min(1, 1.35 * Math.abs(Math.cos(x * Math.PI / 0.0361)))); } lam.computeVertexNormals(); const q = pieza(lam, c, 0, cy, s * (D / 2 - 0.0005)); if (s < 0) q.rotation.y = Math.PI; g.add(m, q); }
  g.add(cajaR(W - 0.006, H - 0.006, 0.014, osc, 0, cy, 0, 0.0065, 4)); for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) g.add(cajaR(0.060, 0.060, 0.040, osc, x * (W / 2 - 0.0285), cy + y * (H / 2 - 0.0285), z * (D / 2 - 0.0185), 0.018, 5));
  // Asa de arriba, cierre y etiqueta
  g.add(cajaR(0.13, 0.013, 0.026, osc, 0, y0 + H + 0.020, 0.045, 0.006)); for (const s of [-1, 1]) g.add(cajaR(0.016, 0.026, 0.026, osc, s * 0.060, y0 + H + 0.009, 0.045, 0.005)); g.add(cajaR(0.010, 0.075, 0.042, osc, W / 2 + 0.001, cy + 0.05, 0, 0.004), cajaR(0.003, 0.030, 0.020, MAT.laton, W / 2 + 0.006, cy + 0.05, 0, 0.001));
  // Asa extraíble: dos tubos y travesaño
  const asa = grupo(); g.add(asa); for (const s of [-1, 1]) { asa.add(cil(0.0062, 0.0062, 0.42, MAT.metal, s * 0.085, -0.205, 0, 24)); g.add(cajaR(0.030, 0.008, 0.028, osc, s * 0.085, y0 + H + 0.003, -0.055, 0.003)); } asa.add(cajaR(0.205, 0.026, 0.027, osc, 0, 0, 0, 0.012, 6)); g.agarre = ancla(asa, 0, 0, 0); g.asa = (k = 0) => { asa.position.set(0, y0 + H + 0.022 + 0.36 * k, -0.055); return g; };
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const px = x * (W / 2 - 0.050); const pz = z * (D / 2 - 0.040); const r = cil(0.0225, 0.0225, 0.020, MAT.hueco, px, 0.0225, pz, 36); r.rotation.z = Math.PI / 2; const t = cil(0.010, 0.010, 0.0212, MAT.metal, px, 0.0225, pz, 24); t.rotation.z = Math.PI / 2; g.add(r, t, cajaR(0.034, 0.030, 0.032, osc, px, 0.052, pz, 0.008), sombraContacto(0.032, 0.036, { dx: px, dz: pz, fuerza: 0.65, y: 0.0016 })); }
  g.add(sombraContacto(0.25, 0.16, { fuerza: 0.45, y: 0.0012 })); return g.asa(0);
}
