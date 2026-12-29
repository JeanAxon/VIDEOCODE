// Gorros a la medida de cualquier cabeza de cine: siguen su cráneo, así que ni flotan ni la atraviesan.
//   crearCabezaCine({ gorro: { tipo: 'gorra' | 'casco' | 'sombrero', color, acento } })
import * as THREE from 'three';
import { V3, mez, suave, lim, mate, malla, crearTubo } from './malla.js';

const PI = Math.PI;
const rejilla = (na, nv, fn, mat, cerrada = true) => {
  const P = []; const U = []; const I = [];
  for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= na; i += 1) { const q = fn(i / na, j / nv); P.push(q.x, q.y, q.z); U.push(i / na, j / nv); if (j < nv && i < na) { const a = j * (na + 1) + i; I.push(a, a + na + 1, a + 1, a + 1, a + na + 1, a + na + 2); } }
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  if (cerrada) { const n = g.attributes.normal; for (let j = 0; j <= nv; j += 1) { const a = j * (na + 1); const b = a + na; const s = V3().fromBufferAttribute(n, a).add(V3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, s.x, s.y, s.z); n.setXYZ(b, s.x, s.y, s.z); } }
  const m = malla(g, mat); m.frustumCulled = false; return m;
};

export function crearGorroCine(cab, { tipo = 'gorra', color = '#c8402f', acento = '#f2c14e' } = {}) {
  const g = new THREE.Group(); const { radio, CENTRO: C } = cab; const duro = tipo === 'casco';
  const tela = mate(color, duro ? { roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.25, side: THREE.DoubleSide } : { roughness: 0.88, sheen: 0.35, sheenRoughness: 0.6, side: THREE.DoubleSide });
  const cinta = mate(acento, { roughness: 0.75 }); const costura = mate(new THREE.Color(color).multiplyScalar(0.62), { roughness: 0.95 });
  const holgura = { gorra: 0.062, casco: 0.082, sombrero: 0.062 }[tipo] ?? 0.062;
  const borde = (az) => { const f = Math.cos(az); return f > 0 ? mez(0.33, 0.62, f ** 1.5) : mez(0.33, 0.10, (-f) ** 0.9); };
  const memo = new Map(); const R = (dx, dy, dz) => { const k = `${dx.toFixed(4)},${dy.toFixed(4)},${dz.toFixed(4)}`; if (!memo.has(k)) memo.set(k, radio(dx, dy, dz)); return memo.get(k); };
  const en = (az, el, o) => { const d = V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); return d.multiplyScalar(R(d.x, d.y, d.z) + o).add(C); };
  const alto = tipo === 'sombrero' ? 0.13 : 0;
  const copa = (az, v, o = 0) => { const el = mez(PI / 2, borde(az), v); const p = en(az, el, holgura + o - 0.012 * suave((v - 0.9) / 0.1)); if (alto) { const k = suave((1 - v) / 0.45); p.y += alto * k; const r = Math.hypot(p.x, p.z) || 1; p.x *= 1 + 0.10 * k * lim(r / 0.2); p.z *= 1 + 0.10 * k * lim(r / 0.2); p.y -= 0.050 * suave((0.16 - Math.abs(p.x)) / 0.16) * suave((0.42 - v) / 0.3); } return p; };
  g.add(rejilla(96, 36, (u, v) => copa(u * 2 * PI, v), tela));
  const anillo = (v, o, r, mat, n = 60) => { const t = crearTubo(mat, { seg: n * 2, lados: 10 }); t.poner(Array.from({ length: n + 1 }, (_, i) => copa((i / n) * 2 * PI, v, o)), [r, r]); g.add(t); return t; };
  // visera o ala: lámina con grosor que nace del borde de la copa
  const ala = (largo, ancho, cae) => { const n = 72; const punto = (u, v, cara) => { const az = ancho >= PI ? u * 2 * PI : (u * 2 - 1) * ancho; const b = copa(az, 0.97); const l = largo(az) * v; const f = V3(Math.sin(az), 0, Math.cos(az)); if (ancho < PI) f.set(Math.sin(az) * 0.55, 0, 1).normalize(); return b.addScaledVector(f, l).add(V3(0, -cae(az, v) - (cara ? 0.012 : 0), 0)); };
    const V = 10; g.add(rejilla(n, V * 2, (u, v) => { const k = v * 2; return k <= 1 ? punto(u, k, 0) : punto(u, 2 - k, 1); }, tela, ancho >= PI)); };
  if (tipo === 'gorra') {
    ala((az) => 0.215 * Math.sqrt(Math.max(0, 1 - (az / 1.02) ** 2)) + 0.004, 1.02, (az, v) => 0.030 * v * v + 0.055 * az * az * v);
    anillo(0.95, 0.001, 0.0055, costura); for (let i = 0; i < 6; i += 1) { const az = (i / 6) * 2 * PI + PI / 6; const t = crearTubo(costura, { seg: 40, lados: 6 }); t.poner(Array.from({ length: 13 }, (_, j) => copa(az, mez(0.03, 0.94, j / 12), 0.0005)), [0.0032, 0.0032]); g.add(t); }
    const b = malla(new THREE.SphereGeometry(0.020, 20, 14), tela); b.scale.y = 0.6; b.position.copy(copa(0, 0, 0.004)); g.add(b);
  } else if (tipo === 'casco') {
    ala((az) => 0.030 + 0.075 * Math.max(0, Math.cos(az)) ** 2, PI, (az, v) => 0.018 * v); anillo(0.80, 0.003, 0.010, cinta);
    for (const x of [-0.55, 0, 0.55]) { const t = crearTubo(tela, { seg: 60, lados: 14 }); t.poner(Array.from({ length: 17 }, (_, i) => { const a = mez(-0.95, 0.95, i / 16); const d = V3(x * 0.42, Math.cos(a), Math.sin(a)).normalize(); return d.multiplyScalar(R(d.x, d.y, d.z) + holgura + 0.002).add(C); }), [0.004, 0.017, 0.019, 0.017, 0.004]); g.add(t); }
  } else {
    ala((az) => 0.185 + 0.015 * Math.cos(az * 2), PI, (az, v) => 0.020 * Math.sin(PI * v) - 0.045 * Math.sin(az) ** 2 * v * v); for (const v of [0.80, 0.84, 0.88, 0.92]) anillo(v, 0.003, 0.012, cinta);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
