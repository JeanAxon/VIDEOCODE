// Fachada, techo, jardín y patio de la casa.
import * as THREE from 'three';
import { ALTO } from './planta.js';
import { matriz, tono } from './obra.js';
import { planta } from './muebles.js';

const PI = Math.PI, azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const LOTE = { x: 7.3, frente: 9.8, atras: -11.8 }; // medio ancho y límites del terreno

let hojita = null;
const hoja = () => (hojita ??= (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.5, 0.45, 0.1, 0, 0.5, 0, 0.5, 0.45, 0.1, 0, 1, -0.12], 3)); g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 4]); g.computeVertexNormals(); return g; })());
/** Arbusto o copa: hojas de verdad sobre un bulto oscuro. */
export function follaje(O, [x, y, z], [a, b, c], semilla, color, n = 320, tam = 0.09) {
  const r = azar(semilla), q = new THREE.Quaternion(), e = new THREE.Euler(), d = new THREE.Vector3(); O.bola('mate', 1, [x, y, z], tono(color, 0.5), [a * 0.86, b * 0.86, c * 0.86]);
  for (let i = 0; i < n; i += 1) { const h = 1 - 2 * (i + 0.5) / n, g = i * 2.39996, s = Math.sqrt(1 - h * h), k = 0.84 + 0.24 * r() + 0.08 * Math.sin(g * 3); d.set(Math.cos(g) * s * a * k, h * b * k, Math.sin(g) * s * c * k); q.setFromEuler(e.set((r() - 0.3) * 1.6, r() * 6.28, (r() - 0.5) * 1.4)); const t = tam * (0.7 + 0.7 * r()); O.geo('hoja', hoja(), new THREE.Matrix4().compose(d.add(new THREE.Vector3(x, y, z)), q, new THREE.Vector3(t, t * 1.5, t)), tono(color, 0.62 + 0.3 * (h + 1) / 2 + 0.4 * r())); }
}
const arbol = (O, [x, z], alto, semilla, color) => { const r = azar(semilla); O.tubo('madera', [[x, 0, z], [x + 0.05, alto * 0.25, z], [x - 0.04, alto * 0.5, z + 0.05], [x, alto * 0.7, z]], alto * 0.028, '#7a5b42', { lados: 12 }); for (let i = 0; i < 3; i += 1) { const a = i * 2.1 + 0.5; O.tubo('madera', [[x, alto * 0.42, z], [x + Math.cos(a) * alto * 0.1, alto * 0.55, z + Math.sin(a) * alto * 0.1], [x + Math.cos(a) * alto * 0.2, alto * 0.7, z + Math.sin(a) * alto * 0.2]], alto * 0.014, '#7a5b42'); } for (let i = 0; i < 6; i += 1) { const a = i * 1.257, k = i ? alto * 0.2 : 0, s = alto * (0.17 + 0.05 * r()); follaje(O, [x + Math.cos(a) * k, alto * (i ? 0.74 + 0.08 * r() : 0.92), z + Math.sin(a) * k], [s * 1.15, s * 0.9, s * 1.15], semilla + i * 7, color, 1500, 0.1); } };

export function techo(O, c, tipo) {
  const w = 10.4 + 0.2, d = 12.2; O.losa('pared', [w - 0.2, 0.02, d - 0.2], [0, ALTO, 0], '#fbf9f3');
  if (tipo === 'tejas') {
    const alto = 1.7, m = d / 2 + 0.45, l = Math.hypot(m, alto * m / (d / 2)), an = Math.atan2(alto, d / 2), y0 = ALTO + 0.16; O.losa('estuco', [w, 0.14, d], [0, ALTO + 0.02, 0], c.moldura);
    for (const s of [-1, 1]) O.geo('teja', new THREE.BoxGeometry(w + 0.7, 0.07, l).translate(0, 0, l / 2), matriz(0, y0 + alto + 0.06, 0, an, s > 0 ? 0 : PI), c.teja, { veta: 0 }); O.geo('teja', new THREE.CylinderGeometry(0.12, 0.12, w + 0.72, 16).rotateZ(PI / 2), matriz(0, y0 + alto + 0.07, 0), c.teja, { veta: 0 });
    for (const s of [-1, 1]) { const f = new THREE.Shape([[-d / 2, 0], [d / 2, 0], [0, alto]].map(([a, b]) => new THREE.Vector2(a, b))); O.geo('estuco', new THREE.ExtrudeGeometry(f, { depth: 0.18, bevelEnabled: false }).rotateY(PI / 2), matriz(s * (w / 2 - 0.09) - 0.09, y0, 0), c.fachada, { corre: false }); O.torno('madera', [[0, 0], [0.28, 0], [0.28, 0.05], [0, 0.05]], [0, 0, 0], c.moldura, { lados: 24 }); }
    return;
  }
  O.losa('cemento', [w - 0.2, 0.2, d - 0.2], [0, ALTO + 0.02, 0], '#cfc8bb'); const y = ALTO + 0.02, h = 0.85; for (const [a, b, x, z] of [[w, 0.18, 0, d / 2 - 0.09], [w, 0.18, 0, -d / 2 + 0.09], [0.18, d - 0.36, w / 2 - 0.09, 0], [0.18, d - 0.36, -w / 2 + 0.09, 0]]) O.losa('estuco', [a, h, b], [x, y, z], c.fachada).caja('estuco', [a + 0.1, 0.07, b + 0.1], [x, y + h, z], c.moldura, { r: 0.012 }).caja('estuco', [a + 0.06, 0.09, b + 0.06], [x, y - 0.03, z], c.moldura, { r: 0.012 });
  O.torno('mate', [[0, 0], [0.55, 0], [0.57, 0.04], [0.57, 0.25], [0.55, 0.28], [0.57, 0.32], [0.57, 0.62], [0.55, 0.65], [0.57, 0.69], [0.57, 0.95], [0.45, 1.1], [0.22, 1.16], [0.22, 1.24], [0, 1.24]], [3.2, y + 0.75, -3.4], '#2f3236'); for (const a of [-1, 1]) for (const b of [-1, 1]) O.caja('estuco', [0.2, 0.6, 0.2], [3.2 + a * 0.38, y + 0.18, -3.4 + b * 0.38], c.fachada); O.caja('cemento', [1.2, 0.06, 1.2], [3.2, y + 0.72, -3.4], '#cfc8bb').tubo('cromo', [[3.2, y + 0.9, -2.85], [3.2, y + 0.4, -2.75], [3.2, y + 0.2, -2.7], [3.2, y + 0.2, 0]], 0.02, '#b5763f');
  O.caja('laca', [0.85, 0.6, 0.34], [-2.6, y + 0.24, -4.2], '#e6e7e4', { r: 0.02 }).geo('hierro', new THREE.TorusGeometry(0.22, 0.012, 8, 32), matriz(-2.75, y + 0.54, -4.02), '#55595c');
}
/** Jardín, reja, patio y barda. K: el mismo de los muebles. */
export function jardin(K) {
  const { O, c } = K, X = LOTE.x, F = LOTE.frente, B = LOTE.atras, r = azar(7); O.losa('pasto', [2 * X, 0.1, F - 6], [0, -0.103, (F + 6) / 2], c.pasto).losa('pasto', [2 * X, 0.1, -6 - B], [0, -0.103, (B - 6) / 2], c.pasto); for (const s of [-1, 1]) O.losa('cemento', [X - 5.2, 0.1, 12], [s * (X + 5.2) / 2, -0.102, 0], '#cbc4b6');
  O.losa('cemento', [1.5, 0.1, F - 6], [-1, -0.1, (F + 6) / 2], '#d6cfc0').losa('cemento', [6.4, 0.1, 3.2], [-1.6, -0.1, -7.6], '#d3ccbe'); for (const x of [-1.8, -0.2]) for (let z = 6.35; z < F - 0.3; z += 0.21) O.caja('piedra', [0.11, 0.075, 0.18], [x, -0.03, z], '#bdb5a5', { r: 0.02 });
  // pasto alto junto al camino y al muro
  for (let i = 0; i < 1500; i += 1) { const x = (r() * 2 - 1) * (X - 0.3), z = 6.15 + r() * (F - 6.5), k = 0.05 + r() * 0.06; if (Math.abs(x + 1) < 0.95) continue; O.geo('hoja', hoja(), new THREE.Matrix4().compose(new THREE.Vector3(x, -0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.9, r() * 6.28, (r() - 0.5) * 0.9)), new THREE.Vector3(0.014, k, 0.03)), tono(c.pasto, 0.75 + r() * 0.65)); }
  for (const [x, z, a, s] of [[-4.7, 6.55, 0.42, 1], [-3.6, 6.5, 0.36, 2], [-2.5, 6.5, 0.38, 3], [1.3, 6.5, 0.36, 4], [2.4, 6.5, 0.4, 5], [3.5, 6.5, 0.36, 6], [4.6, 6.55, 0.42, 7]]) { follaje(O, [x, a * 0.8, z], [a * 1.25, a, a], s * 13, s % 2 ? '#5f8a3f' : '#6d9a4a', 300, 0.075); if (s % 2 === 0) for (let i = 0; i < 16; i += 1) { const g = r() * 6.28, h = r() * 0.8; O.bola('mate', 0.028, [x + Math.cos(g) * a * 1.12, a * (0.75 + h * 0.8), z + Math.sin(g) * a * 0.75], i % 3 ? '#e86a7a' : '#fbe9ee', [1, 0.7, 1]); } }
  arbol(O, [4.9, 8.3], 3.9, 3, '#6a944a'); arbol(O, [-5.4, -9.8], 3.6, 41, '#7a9a4c');
  // entrada
  O.caja('madera', [2.3, 0.1, 1.25], [-1, 2.36, 6.72], c.maderaOscura, { r: 0.01 }).caja('estuco', [2.4, 0.05, 1.33], [-1, 2.46, 6.73], c.moldura, { r: 0.01 }); for (const s of [-1, 1]) O.caja('madera', [0.1, 2.36, 0.1], [-1 + s * 1.02, 0, 7.22], c.maderaOscura, { r: 0.012 }); O.caja('pelo', [0.75, 0.016, 0.46], [-1, 0, 6.42], '#8a6a45', { r: 0.004 }); for (const s of [-1, 1]) planta(O, [-1 + s * 0.8, 0, 6.42], 0.85, 71 + s, { maceta: c.acento, hojas: 18 });
  O.caja('hierro', [0.1, 0.24, 0.05], [-1.72, 1.75, 6.125], '#26282a', { r: 0.006 }).caja('hierro', [0.14, 0.02, 0.16], [-1.72, 1.99, 6.17], '#26282a').caja('foco', [0.09, 0.18, 0.09], [-1.72, 1.79, 6.18], '#fff', { r: 0.008 });
  // reja del frente
  const reja = (x0, x1) => { O.losa('estuco', [x1 - x0, 0.45, 0.16], [(x0 + x1) / 2, -0.03, F - 0.1], c.fachada).caja('estuco', [x1 - x0 + 0.02, 0.05, 0.22], [(x0 + x1) / 2, 0.42, F - 0.1], c.moldura, { r: 0.01 }); for (let x = x0 + 0.09; x < x1; x += 0.13) O.caja('hierro', [0.018, 0.78, 0.018], [x, 0.46, F - 0.1], '#26282a', { r: 0 }); for (const y of [0.56, 1.13]) O.caja('hierro', [x1 - x0, 0.03, 0.025], [(x0 + x1) / 2, y, F - 0.1], '#26282a', { r: 0 }); };
  reja(-X, -1.75); reja(-0.25, X); for (const x of [-1.85, -0.15]) O.caja('estuco', [0.26, 1.45, 0.26], [x, -0.03, F - 0.1], c.fachada, { r: 0.01 }).caja('estuco', [0.34, 0.07, 0.34], [x, 1.42, F - 0.1], c.moldura, { r: 0.012 });
  K.movil('puerta_reja', [-0.28, 0, F - 0.1], (Q) => { for (let i = 0; i <= 10; i += 1) Q.caja('hierro', [0.018, 1.12, 0.018], [-0.02 - i * 0.14, 0.06, 0], '#26282a', { r: 0 }); for (const y of [0.1, 0.62, 1.12]) Q.caja('hierro', [1.42, 0.035, 0.028], [-0.72, y, 0], '#26282a', { r: 0 }); Q.caja('hierro', [0.09, 0.02, 0.09], [-1.36, 0.85, 0], '#26282a'); }, (g, k) => { g.rotation.y = k * 1.5; }); K.agarre('puerta_reja', [-1.36, 0.86, 0.05], 'puerta_reja');
  O.caja('hierro', [0.06, 1.0, 0.06], [0.35, -0.03, F + 0.12], '#26282a').caja('laca', [0.2, 0.2, 0.36], [0.35, 0.95, F + 0.12], c.acento, { r: 0.03 });
  // bardas y patio de atrás
  for (const s of [-1, 1]) O.losa('estuco', [0.15, 2.1, F - B], [s * (X - 0.075), -0.05, (F + B) / 2 - 0.1], tono(c.fachada, 0.94)).caja('estuco', [0.22, 0.06, F - B], [s * (X - 0.075), 2.05, (F + B) / 2 - 0.1], c.moldura); O.losa('estuco', [2 * X, 2.1, 0.15], [0, -0.05, B + 0.075], tono(c.fachada, 0.94));
  for (const x of [1.4, 5.8]) O.caja('hierro', [0.05, 1.95, 0.05], [x, -0.03, -8.6], '#55595c').caja('hierro', [0.05, 0.05, 0.8], [x, 1.9, -8.6], '#55595c'); for (const z of [-8.95, -8.25]) O.tubo('mate', [[1.4, 1.95, z], [3.6, 1.89, z], [5.8, 1.95, z]], 0.005, '#efe9dc');
  const prenda = (x, z, w, h, k) => { const g = new THREE.PlaneGeometry(w, h, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const y = 0.5 - p.getY(i) / h; p.setZ(i, 0.05 * Math.sin(p.getX(i) * 11 + x) * y + 0.06 * y * y); } g.computeVertexNormals(); O.geo('visillo', g, matriz(x, 1.88 - h / 2, z), k); for (const s of [-1, 1]) O.caja('madera', [0.012, 0.07, 0.02], [x + s * w * 0.4, 1.85, z], '#d9b98a'); };
  prenda(2.2, -8.95, 1.1, 1.25, '#f2eee4'); prenda(3.6, -8.95, 0.55, 0.7, c.acento); prenda(4.5, -8.95, 0.5, 0.65, '#3f5f7a'); prenda(2.5, -8.25, 0.45, 0.6, c.acento2); prenda(3.4, -8.25, 0.8, 0.5, '#e7c84a'); prenda(4.7, -8.25, 0.9, 1.1, '#cfe0e6');
  for (const [x, z, h, s] of [[-4.6, -6.5, 0.9, 81], [-3.9, -6.45, 0.6, 83], [0.35, -6.45, 0.7, 85]]) planta(O, [x, 0, z], h, s, { maceta: s % 4 === 1 ? c.acento : '#c7643f', hojas: 18 });
}
