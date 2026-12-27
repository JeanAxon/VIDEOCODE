// El lote en obra: tierra, firme de concreto, montones, sacos, andamio con barandal y el sol grande. Todo a ras: el piso es y = 0.
import * as THREE from 'three';
import { V3, lim, mez, suave, malla, caja, cilindro, tubo, mate, madera, paño, lienzo } from './malla.js';
import { azar, fbm, concreto, geoCanto } from './obra.js';
import { crearVarilla } from './varilla.js';

export const TABLADO = 3.9; // altura del andamio
export function crearTerreno() {
  const g = new THREE.Group(); const C = (h) => new THREE.Color(h); const tex = lienzo(768, 768, (c) => { const im = c.createImageData(768, 768); const a = C('#a88460'); const b = C('#c9a77c'); const h = C('#7c5c40'); const m = new THREE.Color(); for (let i = 0; i < 768 * 768; i += 1) { const x = i % 768; const y = Math.floor(i / 768); const n = fbm(x / 110, y / 110, 3, 5); m.copy(a).lerp(b, lim((n - 0.32) * 2.4)).lerp(h, 0.5 * suave((fbm(x / 50, y / 24, 8, 3) - 0.56) / 0.1) + 0.12 * (azar(i) - 0.5)).convertLinearToSRGB(); im.data.set([m.r * 255, m.g * 255, m.b * 255, 255], i * 4); } c.putImageData(im, 0, 0); });
  const geo = new THREE.PlaneGeometry(16.9, 16.9, 150, 150).rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const z = p.getZ(i) + 1.3; const cerca = suave((Math.max(Math.abs(x) - 3.9, Math.abs(z) - 3.4)) / 0.5); p.setY(i, 0.09 * cerca * (fbm(x * 0.9, z * 0.9, 2, 4) - 0.35)); } geo.computeVertexNormals(); g.add(malla(geo, mate('#ffffff', { map: tex, roughness: 1, bumpMap: tex, bumpScale: 1.4 }), 0, 0, 1.3));
  g.add(caja(7.7, 0.34, 6.5, concreto('#bdb5a6', { rep: [1.6, 1.4] }), 0, -0.15, 0, 0.03)); // firme: queda 2 cm arriba
  // arranques de las otras columnas
  for (const [x, z] of [[-3.4, 2.8], [-3.4, -2.8], [3.4, -2.8]]) for (const a of [-1, 1]) for (const b of [-1, 1]) { const v = crearVarilla({ r: 0.031, largo: 1.7, nU: 200, nV: 14, comida: () => 0 }).oxido(0); v.position.set(x + a * 0.165, 0.85, z + b * 0.165); g.add(v); }
  // montones de arena y grava
  const monton = (x, z, r, h, color, sem) => { const q = new THREE.CircleGeometry(r, 80, 0, Math.PI * 2).toNonIndexed(); q.dispose(); const s = new THREE.PlaneGeometry(2 * r, 2 * r, 90, 90).rotateX(-Math.PI / 2); const w = s.attributes.position; for (let i = 0; i < w.count; i += 1) { const X = w.getX(i); const Z = w.getZ(i); const d = Math.hypot(X, Z) / r * (1 + 0.22 * (fbm(X * 1.4 + sem, Z * 1.4, 1, 3) - 0.5)); w.setY(i, h * suave(1.02 - d) ** 0.85 * (0.92 + 0.22 * fbm(X * 3, Z * 3, sem, 3)) - 0.05); } s.computeVertexNormals(); const m = malla(s, concreto(color, { rep: [2, 2], bumpScale: 2 }), x, 0, z); g.add(m); return (X, Z) => { const d = Math.hypot(X, Z) / r * (1 + 0.22 * (fbm(X * 1.4 + sem, Z * 1.4, 1, 3) - 0.5)); return h * suave(1.02 - d) ** 0.85 * (0.92 + 0.22 * fbm(X * 3, Z * 3, sem, 3)) - 0.05; }; };
  monton(5.9, -2.6, 1.7, 1.35, '#e0bd84', 2); const hg = monton(0.6, -4.7, 1.7, 1.15, '#8f8a82', 7); const N = 900; const im = new THREE.InstancedMesh(geoCanto(3), mate('#ffffff', { roughness: 0.85 }), N); const o = new THREE.Object3D(); const tg = ['#8b8174', '#a79d8d', '#6f6a63', '#b8ad9b'].map(C); for (let i = 0; i < N; i += 1) { const a = azar(i) * 6.283; const d = 1.75 * Math.sqrt(azar(i + 9)); const X = Math.cos(a) * d; const Z = Math.sin(a) * d; const e = mez(0.04, 0.10, azar(i + 5) ** 2); o.position.set(0.6 + X, Math.max(0.02, hg(X, Z)) + e * 0.2, -4.7 + Z); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, tg[i % 4]); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im);
  // sacos de cemento apilados (sin marca) y tablas sobrantes
  const pap = paño('#cdb798', { rx: 5, ry: 5 }); [[0, 0, 0], [0.02, 1, 0.06], [-0.03, 2, -0.05], [0.98, 0, 0.05], [0.95, 1, -0.06]].forEach(([x, n, a], i) => { const s = caja(0.92, 0.25, 0.60, pap, 5.0 + x, 0.15 + n * 0.235, 0.5, 0.115); s.rotation.y = a; const f = caja(0.50, 0.012, 0.34, mate(i % 2 ? '#5f7f8d' : '#b5634a', { roughness: 0.9 }), 5.0 + x, 0.281 + n * 0.235, 0.5, 0.005); f.rotation.y = a; g.add(s, f); });
  for (let i = 0; i < 5; i += 1) { const t = caja(3.0, 0.06, 0.22, madera(i % 2 ? '#c4935a' : '#d2a56a'), -1.4 + 0.1 * azar(i), 0.05 + 0.062 * i, -1.6 + 0.12 * (azar(i + 4) - 0.5), 0.01); t.rotation.y = 0.12 * (azar(i) - 0.5); g.add(t); }
  return g;
}
/** Andamio de tubo con tablones y barandal atrás. Tablado en y = TABLADO, x de -0.35 a 2.95, z de 1.10 a 3.45. */
export function crearAndamio() {
  const g = new THREE.Group(); const f = mate('#d9843a', { roughness: 0.45, metalness: 0.3 }); const T = (a, b, r = 0.035) => g.add(tubo([V3(...a), V3(...a).lerp(V3(...b), 0.5), V3(...b)], [r, r, r], f, 10, 14)); const X = [-0.30, 2.88]; const Z = [1.05, 3.50];
  for (const x of X) { T([x, 0, Z[0]], [x, TABLADO + 1.62, Z[0]], 0.04); T([x, 0, Z[1]], [x, TABLADO - 0.06, Z[1]], 0.04); for (const y of [1.3, 2.6, TABLADO - 0.08]) T([x, y, Z[0]], [x, y, Z[1]]); g.add(cilindro(0.10, 0.10, 0.03, f, x, 0.035, Z[0]), cilindro(0.10, 0.10, 0.03, f, x, 0.035, Z[1])); }
  for (const z of Z) { T([X[0], TABLADO - 0.10, z], [X[1], TABLADO - 0.10, z]); T([X[0], 0.35, z], [X[1], 3.2, z], 0.024); T([X[1], 0.35, z], [X[0], 3.2, z], 0.024); } for (const y of [0.82, 1.55]) T([X[0], TABLADO + y, Z[0]], [X[1], TABLADO + y, Z[0]]); g.add(caja(3.3, 0.22, 0.04, madera('#c4935a'), 1.29, TABLADO + 0.11, Z[0] + 0.05, 0.01));
  for (let i = 0; i < 8; i += 1) g.add(caja(3.36 + 0.10 * (azar(i) - 0.5), 0.06, 0.288, madera(['#c99a5f', '#b98a50', '#d2a56a'][i % 3]), 1.30 + 0.05 * (azar(i + 3) - 0.5), TABLADO - 0.03, 1.21 + i * 0.301, 0.012)); return g;
}
/** Sol visible en el cielo, con halo. `.poner([x, y, z], tamaño, color)` */
export function crearSolGrande() {
  const g = new THREE.Group(); const tx = (par) => lienzo(256, 256, (c) => { const f = c.createRadialGradient(128, 128, 0, 128, 128, 128); par.forEach(([k, s]) => f.addColorStop(k, s)); c.fillStyle = f; c.fillRect(0, 0, 256, 256); }); const s = (map, op) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); g.add(q); return q; };
  const halo = s(tx([[0, 'rgba(255,226,150,.95)'], [0.25, 'rgba(255,214,120,.55)'], [0.6, 'rgba(255,205,110,.16)'], [1, 'rgba(255,200,100,0)']]), 1); const disco = s(tx([[0, '#fffdf2'], [0.84, '#fff3c4'], [0.95, 'rgba(255,226,130,.9)'], [1, 'rgba(255,220,120,0)']]), 1);
  g.poner = (p, r, k = 1) => { g.position.set(...p); disco.scale.setScalar(2 * r); halo.scale.setScalar(6.4 * r * k); return g; }; return g;
}
