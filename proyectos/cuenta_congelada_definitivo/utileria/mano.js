// Mano articulada (parte de la de policoria_dos_pupilas, con poses propias para papeles, tarjeta y pluma).
// Reposo local: muñeca en el origen, dedos hacia +Z, palma mirando a −Y, pulgar en +X (mano derecha; la izquierda se espeja).
import * as THREE from 'three';
import { V3, malla, mate, mez } from './malla.js';

// Dedo: [flexión del nudillo, flexión media, flexión de la punta, separación lateral]
const REC = [1.45, 1.75, 0.95, 0];
export const POSES_MANO = {
  // Pinza suave para algo plano (tarjeta, hoja): yemas arriba, pulgar por debajo, meñique suelto.
  pinza: { d: [[0.10, 0.28, 0.18, 0.02], [0.12, 0.28, 0.18, 0.0], [0.14, 0.28, 0.20, -0.04], [0.20, 0.34, 0.24, -0.12]], p: [[0.30, -0.85, 0.45], [-0.05, -0.28, 1]] },
  // Palma vacía que se ofrece: dedos curvados y separados, pulgar suelto.
  vacia: { d: [[0.14, 0.26, 0.2, 0.17], [0.20, 0.32, 0.24, 0.04], [0.26, 0.38, 0.28, -0.09], [0.32, 0.44, 0.3, -0.24]], p: [[0.80, -0.30, 0.52], [0.52, -0.34, 0.78]] },
  // Sostiene un celular: dedos planos por detrás y el pulgar rodea el canto.
  telefono: { d: [[0.12, 0.20, 0.12, 0.06], [0.12, 0.20, 0.12, 0.01], [0.12, 0.20, 0.12, -0.05], [0.14, 0.22, 0.14, -0.14]], p: [[0.80, -0.52, 0.30], [-0.22, -0.82, 0.52]] },
  apoyada: { d: [[0.10, 0.16, 0.10, 0.12], [0.10, 0.18, 0.12, 0.03], [0.12, 0.2, 0.12, -0.06], [0.16, 0.24, 0.14, -0.18]], p: [[0.78, -0.16, 0.6], [0.5, -0.14, 0.86]] },
  relajada: { d: [[0.22, 0.38, 0.25, 0.08], [0.28, 0.42, 0.28, 0.01], [0.34, 0.46, 0.3, -0.05], [0.4, 0.5, 0.3, -0.13]], p: [[0.62, -0.38, 0.7], [0.3, -0.3, 0.92]] },
  abierta: { d: [[0.02, 0.1, 0.06, 0.2], [0.0, 0.08, 0.05, 0.04], [0.02, 0.1, 0.06, -0.12], [0.06, 0.14, 0.08, -0.32]], p: [[0.86, -0.12, 0.5], [0.72, -0.1, 0.7]] },
  copa: { d: [[0.26, 0.34, 0.24, 0.03], [0.24, 0.34, 0.24, 0.0], [0.26, 0.36, 0.24, -0.03], [0.32, 0.4, 0.26, -0.08]], p: [[0.5, -0.4, 0.78], [0.2, -0.32, 0.93]] },
  uno: { d: [[0.0, 0.05, 0.04, 0.02], REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  dos: { d: [[0.0, 0.05, 0.04, 0.2], [0.0, 0.05, 0.04, -0.17], REC, REC], p: [[-0.05, -0.86, 0.5], [-0.93, -0.28, 0.22]] },
  puño: { d: [REC, REC, REC, REC], p: [[0.1, -0.86, 0.5], [-0.9, -0.3, 0.32]] },
  // Sujeta un cilindro fino como un lápiz: pulgar, índice y corazón se juntan delante de la palma.
  lapiz: { d: [[0.72, 0.62, 0.3, 0.02], [0.92, 0.78, 0.36, 0.0], [1.2, 1.15, 0.6, -0.02], [1.3, 1.3, 0.7, -0.05]], p: [[0.3, -0.74, 0.6], [-0.05, -0.52, 0.85]] },
  // Trípode: yemas de índice y pulgar a los lados de la pluma y el corazón por debajo (resuelto con el punto AGARRE_PLUMA).
  pluma: { d: [[0.46, 0.64, 0.29, -0.14], [0.78, 1.0, 0.45, 0.34], [1.12, 1.32, 0.78, 0.14], [1.24, 1.40, 0.8, 0.04]], p: [[0.298, -0.522, 0.799], [0.052, -0.621, 0.782]], l: [0.057, 0.056] },
  // Pinza de una tarjeta: índice y corazón por una cara, pulgar por la otra (AGARRE_TARJETA).
  tarjeta: { d: [[0.34, 0.80, 0.36, -0.18], [0.22, 1.06, 0.48, -0.10], [0.42, 1.0, 0.5, -0.05], [0.58, 1.05, 0.55, -0.1]], p: [[0.056, -0.667, 0.743], [-0.156, -0.53, 0.834]], l: [0.058, 0.060] },
  // Pinza a la vista (lección 6 de vc-piezas3d): el pulgar pisa la tarjeta, el índice va justo detrás y los otros tres se recogen. f alarga los dedos.
  billete: { d: [[0.20, 0.10, 0.06, 0.78], [1.18, 1.42, 0.80, -0.04], [1.26, 1.50, 0.84, -0.05], [1.34, 1.56, 0.88, -0.08]], p: [[0.20, -0.66, 0.72], [0.02, -0.20, 0.98]], l: [0.062, 0.058], f: 1.38 },
  // Celular: la palma detrás; los dedos, largos, dan la vuelta a un canto y se posan sobre el marco, y el pulgar viene por el otro (resuelto contra la caja del celular).
  celular: { d: [[0.517, 0.912, 1.254, -0.275], [0.861, 1.2, 1.226, -0.241], [0.968, 1.041, 1.245, -0.179], [1, 0.657, 1.168, -0.38]], p: [[0.398, -0.138, -0.907], [0.447, -0.764, 0.466]], l: [0.0730, 0.0604], f: 1.32 },
  // Rodea algo grueso (celular, billetera) entre el pulgar y los dedos.
  placa: { d: [[0.62, 0.42, 0.25, 0.08], [0.6, 0.45, 0.25, 0.02], [0.62, 0.48, 0.28, -0.05], [0.7, 0.5, 0.3, -0.12]], p: [[0.7, -0.62, 0.4], [0.2, -0.5, 0.85]] },
  agarre: { d: [[0.95, 1.05, 0.6, 0.03], [0.95, 1.1, 0.62, 0.0], [1.0, 1.15, 0.65, -0.03], [1.08, 1.2, 0.7, -0.07]], p: [[0.25, -0.85, 0.45], [-0.45, -0.62, 0.62]] },
};
/** Punto donde se toma cada cosa, en la mano derecha a escala 1. eje: de la punta de la pluma hacia atrás. */
export const AGARRE_PLUMA = { c: [0.034, -0.067, 0.124], eje: [0.5402, 0.7403, -0.4002] }; export const AGARRE_TARJETA = { c: [0.028, -0.066, 0.138] };
const BASE = [[0.0385, 0.001, 0.096], [0.0128, 0.004, 0.104], [-0.0128, 0.003, 0.101], [-0.0375, -0.001, 0.09]];
const LARGO = [0.079, 0.089, 0.081, 0.062]; const RAD = [0.0152, 0.0156, 0.0152, 0.0138];

/* ---------- una sola piel: palma, nudillos, dedos y pulgar se funden en un campo de distancias y se mallan juntos ---------- */
/** Cono redondeado entre a y b (radios r1 y r2) como lista de números. */
const cono = (a, b, r1, r2) => { const x = b.x - a.x; const y = b.y - a.y; const z = b.z - a.z; const l2 = Math.max(1e-9, x * x + y * y + z * z); return [a.x, a.y, a.z, x, y, z, l2, r1, r2]; };
const dCono = (c, x, y, z) => { const px = x - c[0]; const py = y - c[1]; const pz = z - c[2]; const t = Math.max(0, Math.min(1, (px * c[3] + py * c[4] + pz * c[5]) / c[6])); return Math.hypot(px - c[3] * t, py - c[4] * t, pz - c[5] * t) - (c[7] + (c[8] - c[7]) * t); };
const funde = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function campoMano(q, d, l, fl = 1) {
  const palma = []; const cerca = []; const lejos = []; const yemas = [];
  BASE.forEach((b, i) => {
    const r = RAD[i]; let o = V3(...b); palma.push(cono(V3(b[0] * 0.62, -0.004, 0.012), o, 0.0225, r * 1.07)); let ang = 0; const s = q[i][3]; const rs = [r * 1.05, r * 0.99, r * 0.95, r * 0.87]; const tramos = [];
    [0.44, 0.31, 0.25].forEach((f, j) => { ang += q[i][j]; const n = o.clone().addScaledVector(V3(Math.sin(s) * Math.cos(ang), -Math.sin(ang), Math.cos(s) * Math.cos(ang)), LARGO[i] * fl * f); tramos.push(cono(o, n, rs[j], rs[j + 1])); if (j === 2) yemas.push({ a: o, b: n, n: V3(Math.sin(s) * Math.sin(ang), Math.cos(ang), Math.cos(s) * Math.sin(ang)), r: r * 0.90 }); o = n; });
    cerca.push(tramos[0]); lejos.push([tramos[0], tramos[1], tramos[2]]);
  });
  palma.push(cono(V3(0, -0.003, 0.004), V3(0, -0.004, 0.060), 0.0285, 0.0205), cono(V3(-0.026, -0.009, 0.026), V3(-0.034, -0.007, 0.072), 0.0195, 0.0165), cono(V3(0.020, -0.009, 0.022), V3(0.032, -0.009, 0.062), 0.0215, 0.0150));
  const o = V3(0.032, -0.008, 0.026); const m = o.clone().addScaledVector(d[0], l[0]); const f = m.clone().addScaledVector(d[1], l[1]); const p0 = cono(o, m, 0.0200, 0.0168); const p1 = cono(m, f, 0.0168, 0.0142);
  yemas.push({ a: m, b: f, n: d[0].clone().sub(d[1]).add(V3(0, 0.3 * Math.max(0, d[1].z), 0)), r: 0.0150 });
  const campo = (x, y, z) => {
    let p = 9; for (const c of palma) p = funde(p, dCono(c, x, y, z), 0.013); let t = p;
    for (let i = 0; i < 4; i += 1) { const a = dCono(cerca[i], x, y, z); const v = funde(p, a, 0.007); const c = funde(funde(a, dCono(lejos[i][1], x, y, z), 0.0014), dCono(lejos[i][2], x, y, z), 0.0014); t = funde(t, Math.min(v, c), 0.0028); }
    const a = dCono(p0, x, y, z); return Math.min(t, funde(p, a, 0.018), funde(a, dCono(p1, x, y, z), 0.002));
  };
  return { campo, yemas, conos: [...palma, ...lejos.flat(), p0, p1] };
}
const gradiente = (F, x, y, z) => { const e = 0.0009; const a = F(x + e, y, z) - F(x - e, y, z); const b = F(x, y + e, z) - F(x, y - e, z); const c = F(x, y, z + e) - F(x, y, z - e); const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
/** Malla el campo con redes de superficie: solo calcula los bloques que toca la piel. */
function mallarCampo({ campo, conos }, paso = 0.0019) {
  const lo = [9, 9, 9]; const hi = [-9, -9, -9]; for (const c of conos) for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], c[k] - c[7], c[k] + c[k + 3] - c[8]); hi[k] = Math.max(hi[k], c[k] + c[7], c[k] + c[k + 3] + c[8]); }
  const B = 6; const n = [0, 1, 2].map((k) => { lo[k] -= 0.008; return Math.ceil((hi[k] + 0.008 - lo[k]) / paso / B) * B + 1; }); const [nx, ny, nz] = n; const val = new Float32Array(nx * ny * nz).fill(NaN); const id = (i, j, k) => i + nx * (j + ny * k);
  const X = (i) => lo[0] + i * paso; const Y = (j) => lo[1] + j * paso; const Z = (k) => lo[2] + k * paso; const v = (i, j, k) => { const q = id(i, j, k); let x = val[q]; if (x !== x) { x = campo(X(i), Y(j), Z(k)); val[q] = x; } return x; };
  const pos = []; const nor = []; const ind = []; const vert = new Int32Array(nx * ny * nz).fill(-1); const celdas = []; const radio = (B * paso * Math.sqrt(3)) / 2 + 0.004;
  for (let bk = 0; bk < nz - 1; bk += B) for (let bj = 0; bj < ny - 1; bj += B) for (let bi = 0; bi < nx - 1; bi += B) {
    if (Math.abs(campo(X(bi + B / 2), Y(bj + B / 2), Z(bk + B / 2))) > radio) continue;
    for (let k = bk; k < bk + B; k += 1) for (let j = bj; j < bj + B; j += 1) for (let i = bi; i < bi + B; i += 1) {
      const e = [v(i, j, k), v(i + 1, j, k), v(i, j + 1, k), v(i + 1, j + 1, k), v(i, j, k + 1), v(i + 1, j, k + 1), v(i, j + 1, k + 1), v(i + 1, j + 1, k + 1)]; let den = 0; for (const x of e) if (x < 0) den += 1; if (!den || den === 8) continue;
      let sx = 0; let sy = 0; let sz = 0; let c = 0; const cruce = (a, b, ax, ay, az, eje) => { if ((e[a] < 0) === (e[b] < 0)) return; const t = e[a] / (e[a] - e[b]); sx += ax + (eje === 0 ? t : 0); sy += ay + (eje === 1 ? t : 0); sz += az + (eje === 2 ? t : 0); c += 1; };
      cruce(0, 1, 0, 0, 0, 0); cruce(2, 3, 0, 1, 0, 0); cruce(4, 5, 0, 0, 1, 0); cruce(6, 7, 0, 1, 1, 0); cruce(0, 2, 0, 0, 0, 1); cruce(1, 3, 1, 0, 0, 1); cruce(4, 6, 0, 0, 1, 1); cruce(5, 7, 1, 0, 1, 1); cruce(0, 4, 0, 0, 0, 2); cruce(1, 5, 1, 0, 0, 2); cruce(2, 6, 0, 1, 0, 2); cruce(3, 7, 1, 1, 0, 2);
      let x = X(i + sx / c); let y = Y(j + sy / c); let z = Z(k + sz / c); let g = gradiente(campo, x, y, z); const D = Math.max(-paso, Math.min(paso, campo(x, y, z))); x -= g[0] * D; y -= g[1] * D; z -= g[2] * D; g = gradiente(campo, x, y, z); vert[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(...g); celdas.push([i, j, k]);
    }
  }
  const cuad = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) ind.push(a, c, b, a, d, c); else ind.push(a, b, c, a, c, d); };
  for (const [i, j, k] of celdas) { const o = v(i, j, k) < 0; const a = vert[id(i, j, k)];
    if (j && k && o !== v(i + 1, j, k) < 0) cuad(a, vert[id(i, j - 1, k)], vert[id(i, j - 1, k - 1)], vert[id(i, j, k - 1)], o !== true ? true : false);
    if (i && k && o !== v(i, j + 1, k) < 0) cuad(a, vert[id(i, j, k - 1)], vert[id(i - 1, j, k - 1)], vert[id(i - 1, j, k)], !o);
    if (i && j && o !== v(i, j, k + 1) < 0) cuad(a, vert[id(i - 1, j, k)], vert[id(i - 1, j - 1, k)], vert[id(i, j - 1, k)], !o); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); geo.setIndex(ind); geo.computeBoundingSphere(); return geo;
}
/** Uña moldeada sobre la piel: contorno limpio, apenas levantada y con el canto metido. */
function geoUñas({ campo, yemas }) {
  const pos = []; const nor = []; const ind = []; const A = 40; const R = 9;
  for (const { a, b, n, r } of yemas) {
    const f = b.clone().sub(a).normalize(); const N = n.clone().addScaledVector(f, -n.dot(f)).normalize(); const X = N.clone().cross(f); const c = b.clone().addScaledVector(f, r * 0.12); const ini = pos.length / 3;
    for (let i = 0; i <= R; i += 1) for (let j = 0; j < A; j += 1) { const u = i / R; const t = (j / A) * Math.PI * 2; const p = (v) => Math.sign(v) * Math.abs(v) ** 0.80; const x = p(Math.cos(t)) * u * r * 0.60; const z = p(Math.sin(t)) * u * r * 0.70; const q = c.clone().addScaledVector(X, x).addScaledVector(f, z).addScaledVector(N, r * 1.7);
      for (let k = 0; k < 14; k += 1) { const D = campo(q.x, q.y, q.z); q.addScaledVector(N, -D * 0.9); } const g = V3(...gradiente(campo, q.x, q.y, q.z)); q.addScaledVector(g, 0.0011 * (1 - u ** 6) - 0.0004); pos.push(q.x, q.y, q.z); const h = g.addScaledVector(X, (x / r) * 0.25 + (u > 0.95 ? Math.cos(t) * 0.5 : 0)).normalize(); nor.push(h.x, h.y, h.z);
      if (i < R) { const o = ini + i * A + j; const s = ini + i * A + ((j + 1) % A); ind.push(o, s, o + A, s, s + A, o + A); } }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(ind); geo.computeBoundingSphere(); return geo;
}
/** Memoria de manos ya malladas: la misma pose sirve para todas las personas. */
const HECHAS = new Map();
function manoHecha(q, d, l, fl) {
  const clave = [...q.flat(), ...d.flatMap((v) => v.toArray()), ...l, fl].map((x) => x.toFixed(3)).join(); let h = HECHAS.get(clave); if (h) return h;
  const c = campoMano(q, d, l, fl); h = { piel: mallarCampo(c), uñas: geoUñas(c) }; HECHAS.set(clave, h); if (HECHAS.size > 80) { const [k, v] = HECHAS.entries().next().value; v.piel.dispose(); v.uñas.dispose(); HECHAS.delete(k); } return h;
}

export function crearMano(mat, { lado = 1, escala = 1, uñas = true } = {}) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); g.scale.set(lado * escala, escala, escala); raiz.add(g); const vacia = new THREE.BufferGeometry();
  const piel = malla(vacia, mat); const us = malla(vacia, mate('#e8ab8c', { roughness: 0.4, clearcoat: 0.25})); us.castShadow = false; us.visible = uñas; piel.frustumCulled = us.frustumCulled = false; g.add(piel, us);
  /** pose: nombre o { d, p }. Se puede mezclar hacia otra con (b, k). */
  raiz.poner = (a, b = null, k = 0) => {
    const A = typeof a === 'string' ? POSES_MANO[a] : a; const B = b ? (typeof b === 'string' ? POSES_MANO[b] : b) : A; const la = A.l || [0.046, 0.044]; const lb = B.l || [0.046, 0.044];
    const h = manoHecha(A.d.map((q, i) => q.map((v, j) => mez(v, B.d[i][j], k))), A.p.map((v, i) => V3(...v).lerp(V3(...B.p[i]), k).normalize()), la.map((v, i) => mez(v, lb[i], k)), mez(A.f || 1, B.f || 1, k)); piel.geometry = h.piel; us.geometry = h.uñas; return raiz;
  };
  /** Orienta la mano: hacia dónde apuntan los dedos y hacia dónde mira la palma. */
  raiz.orientar = (dedosHacia, palmaHacia) => { const Z = dedosHacia.clone().normalize(); const Y = palmaHacia.clone().multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); raiz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)); return raiz; };
  raiz.interior = g; raiz.poner('relajada');
  return raiz;
}
