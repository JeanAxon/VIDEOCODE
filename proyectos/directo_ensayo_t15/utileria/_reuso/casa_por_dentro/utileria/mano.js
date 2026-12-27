// Mano articulada: palma + cuatro dedos + pulgar, cada dedo de una sola pieza continua.
// Reposo local: muñeca en el origen, dedos hacia +Z, palma mirando a −Y, pulgar en +X (mano derecha; la izquierda se espeja).
import * as THREE from 'three';
import { V3, crearTubo, malla, mate, mez } from './malla.js';

// Dedo: [flexión del nudillo, flexión media, flexión de la punta, separación lateral]
const REC = [1.45, 1.75, 0.95, 0];
export const POSES_MANO = {
  relajada: { d: [[0.22, 0.38, 0.25, 0.08], [0.28, 0.42, 0.28, 0.01], [0.34, 0.46, 0.3, -0.05], [0.4, 0.5, 0.3, -0.13]], p: [[0.62, -0.38, 0.7], [0.3, -0.3, 0.92]] },
  abierta: { d: [[0.02, 0.1, 0.06, 0.2], [0.0, 0.08, 0.05, 0.04], [0.02, 0.1, 0.06, -0.12], [0.06, 0.14, 0.08, -0.32]], p: [[0.86, -0.12, 0.5], [0.72, -0.1, 0.7]] },
  copa: { d: [[0.26, 0.34, 0.24, 0.03], [0.24, 0.34, 0.24, 0.0], [0.26, 0.36, 0.24, -0.03], [0.32, 0.4, 0.26, -0.08]], p: [[0.5, -0.4, 0.78], [0.2, -0.32, 0.93]] },
  uno: { d: [[0.0, 0.05, 0.04, 0.02], REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  dos: { d: [[0.0, 0.05, 0.04, 0.2], [0.0, 0.05, 0.04, -0.17], REC, REC], p: [[-0.05, -0.86, 0.5], [-0.93, -0.28, 0.22]] },
  puño: { d: [REC, REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  // Sujeta un cilindro fino como un lápiz: pulgar, índice y corazón se juntan delante de la palma.
  lapiz: { d: [[0.72, 0.62, 0.3, 0.02], [0.92, 0.78, 0.36, 0.0], [1.2, 1.15, 0.6, -0.02], [1.3, 1.3, 0.7, -0.05]], p: [[0.3, -0.74, 0.6], [-0.05, -0.52, 0.85]] },
  // Rodea algo grueso (celular, billetera) entre el pulgar y los dedos.
  placa: { d: [[0.62, 0.42, 0.25, 0.08], [0.6, 0.45, 0.25, 0.02], [0.62, 0.48, 0.28, -0.05], [0.7, 0.5, 0.3, -0.12]], p: [[0.7, -0.62, 0.4], [0.2, -0.5, 0.85]] },
  agarre: { d: [[0.95, 1.05, 0.6, 0.03], [0.95, 1.1, 0.62, 0.0], [1.0, 1.15, 0.65, -0.03], [1.08, 1.2, 0.7, -0.07]], p: [[0.25, -0.85, 0.45], [-0.45, -0.62, 0.62]] },
};
const BASE = [[0.0385, 0.001, 0.096], [0.0128, 0.004, 0.104], [-0.0128, 0.003, 0.101], [-0.0375, -0.001, 0.09]];
const LARGO = [0.079, 0.089, 0.081, 0.062]; const RAD = [0.0152, 0.0156, 0.0152, 0.0138];

export function crearMano(mat, { lado = 1, escala = 1, uñas = true, puño = null } = {}) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); g.scale.set(lado * escala, escala, escala); raiz.add(g);
  // palma: bloque blando, más grueso en la base del pulgar
  const geo = new THREE.SphereGeometry(1, 48, 36); const p = geo.attributes.position; const sup = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i += 1) {
    const x = sup(p.getX(i), 0.72); const y = sup(p.getY(i), 0.85); const z = sup(p.getZ(i), 0.75); const k = (z + 1) / 2;
    const w = mez(0.040, 0.054, Math.min(1, k * 1.5)); const h = mez(0.029, 0.0205, k) * (y < 0 ? 1.1 : 1);
    p.setXYZ(i, x * w, y * h - 0.004 * x * x, 0.052 + z * 0.056);
  }
  geo.computeVertexNormals(); g.add(malla(geo, mat));
  const monte = malla(new THREE.SphereGeometry(0.026, 24, 18), mat, 0.026, -0.010, 0.036); monte.scale.set(0.95, 0.75, 1.35); monte.rotation.y = 0.45; g.add(monte);
  const dedos = RAD.map(() => { const t = crearTubo(mat, { seg: 26, lados: 18 }); g.add(t); return t; }); const pulgar = crearTubo(mat, { seg: 22, lados: 18 }); g.add(pulgar);
  const matU = mate('#e39f80', { roughness: 0.4, clearcoat: 0.25 });
  const uña = (r) => { const m = malla(new THREE.SphereGeometry(1, 18, 12), matU); m.scale.set(r * 0.64, r * 0.2, r * 0.74); m.castShadow = false; m.visible = uñas; g.add(m); return m; };
  const us = RAD.map((r) => uña(r)); const uP = uña(0.0165);
  // guante: el borde queda metido en la manga; un reborde suelto se leía como un aro
  if (puño) g.add(crearTubo(puño, { seg: 12 }).poner([V3(0, 0, 0.02), V3(0, 0, -0.018)], [0.036, 0.033]));
  const ponerUña = (m, a, b, arriba, r) => { const f = b.clone().sub(a).normalize(); const n = arriba.clone().addScaledVector(f, -arriba.dot(f)).normalize(); const x = n.clone().cross(f); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, f)); m.position.copy(b).addScaledVector(n, r * 0.9).addScaledVector(f, -r * 0.55); };
  /** pose: nombre o { d, p }. Se puede mezclar hacia otra con (b, k). */
  raiz.poner = (a, b = null, k = 0) => {
    const A = typeof a === 'string' ? POSES_MANO[a] : a; const B = b ? (typeof b === 'string' ? POSES_MANO[b] : b) : A;
    dedos.forEach((t, i) => {
      const q = A.d[i].map((v, j) => mez(v, B.d[i][j], k)); let o = V3(...BASE[i]); const pts = [V3(o.x * 0.86, o.y - 0.002, o.z - 0.03), o.clone()]; let ang = 0; let ult = null; const s = q[3];
      [0.44, 0.31, 0.25].forEach((f, j) => { ang += q[j]; const dir = V3(Math.sin(s) * Math.cos(ang), -Math.sin(ang), Math.cos(s) * Math.cos(ang)); const n = o.clone().addScaledVector(dir, LARGO[i] * f); pts.push(o.clone().lerp(n, 0.5), n); ult = [o, n, V3(Math.sin(s) * Math.sin(ang), Math.cos(ang), Math.cos(s) * Math.sin(ang))]; o = n; });
      t.poner(pts, [RAD[i] * 0.95, RAD[i] * 1.05, RAD[i], RAD[i] * 1.02, RAD[i] * 0.97, RAD[i] * 0.99, RAD[i] * 0.93, RAD[i] * 0.86]); ponerUña(us[i], ult[0], ult[1], ult[2], RAD[i] * 0.9);
    });
    const d = A.p.map((v, i) => V3(...v).lerp(V3(...B.p[i]), k).normalize()); const o = V3(0.032, -0.008, 0.026); const m = o.clone().addScaledVector(d[0], 0.044); const f = m.clone().addScaledVector(d[1], 0.043);
    pulgar.poner([V3(0.022, -0.006, 0.012), o, o.clone().lerp(m, 0.55), m, m.clone().lerp(f, 0.5), f], [0.019, 0.0205, 0.0185, 0.0175, 0.0172, 0.0148]);
    // la uña va por fuera del doblez del pulgar
    ponerUña(uP, m, f, d[0].clone().sub(d[1]).add(V3(0, 0.3 * Math.max(0, d[1].z), 0)), 0.0155);
    return raiz;
  };
  /** Orienta la mano: hacia dónde apuntan los dedos y hacia dónde mira la palma. */
  raiz.orientar = (dedosHacia, palmaHacia) => { const Z = dedosHacia.clone().normalize(); const Y = palmaHacia.clone().multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); raiz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)); return raiz; };
  raiz.interior = g; raiz.poner('relajada');
  return raiz;
}
