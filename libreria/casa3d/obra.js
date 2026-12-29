// Junta muchas piezas en pocas mallas: una por material. Medidas en metros; `y` es siempre la base de la pieza.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MIDE } from './materiales.js';

const v = new THREE.Vector3(), n = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), UNO = new THREE.Vector3(1, 1, 1), colores = new Map();
const tinte = (c) => { if (!colores.has(c)) colores.set(c, new THREE.Color(c)); return colores.get(c); };
const cajas = new Map(), llave = (...a) => a.map((x) => +x.toFixed(4)).join();
const cajaDe = (w, h, d, r) => { const k = llave(w, h, d, r); if (!cajas.has(k)) cajas.set(k, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d)); return cajas.get(k); };
export const tono = (c, k) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;
export const matriz = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), UNO);

/** Bulto mullido: caja muy redondeada que se infla en el centro (cojines, colchones, almohadas). */
export function mullido(w, h, d, { infla = 0.2, forma = 5, partes = 14 } = {}) {
  const g = new THREE.BoxGeometry(2, 2, 2, partes, Math.max(4, partes >> 1), partes), p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) { v.fromBufferAttribute(p, i); const s = (Math.abs(v.x) ** forma + Math.abs(v.y) ** forma + Math.abs(v.z) ** forma) ** (-1 / forma); v.multiplyScalar(s); const k = 1 + infla * (1 - v.x * v.x) * (1 - v.z * v.z); p.setXYZ(i, v.x * w / 2, v.y * h / 2 * k, v.z * d / 2); }
  g.computeVertexNormals(); // el cubo repite vértices en las aristas: se promedian para que no se note la costura
  const N = g.attributes.normal, igual = new Map(); for (let i = 0; i < p.count; i += 1) { const k = llave(p.getX(i), p.getY(i), p.getZ(i)); if (!igual.has(k)) igual.set(k, []); igual.get(k).push(i); }
  for (const l of igual.values()) if (l.length > 1) { n.set(0, 0, 0); for (const i of l) n.add(v.fromBufferAttribute(N, i)); n.normalize(); for (const i of l) N.setXYZ(i, n.x, n.y, n.z); }
  return g;
}

export class Obra {
  constructor(materiales) { this.M = materiales; this.partes = new Map(); this.m = new THREE.Matrix4(); this.azar = 0; }
  /** Todo lo que se dibuje dentro de `fn` queda en (x, y, z), girado. */
  en(x, y, z, giro, fn) { const antes = this.m; this.m = antes.clone().multiply(matriz(x, y, z, 0, giro)); fn(this); this.m = antes; return this; }
  /** Geometría ya hecha. Textura en metros, proyectada por la cara que mira; la veta corre por el lado más largo. */
  geo(mat, g, M, color = '#ffffff', { veta = null, corre = true } = {}) {
    let q = this.partes.get(mat); if (!q) this.partes.set(mat, q = { p: [], n: [], u: [], c: [], i: [] });
    const m = this.m.clone().multiply(M), nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, base = q.p.length / 3, k = tinte(color), mide = MIDE[mat] || 1; this.azar += 1; const s = corre ? (this.azar * 0.37) % 1 : 0;
    if (!g.boundingBox) g.computeBoundingBox(); const t = g.boundingBox.getSize(v).toArray(), largo = veta ?? t.indexOf(Math.max(...t));
    for (let i = 0; i < P.count; i += 1) {
      const a = [P.getX(i), P.getY(i), P.getZ(i)], b = [N.getX(i), N.getY(i), N.getZ(i)], e = Math.abs(b[0]) > Math.abs(b[1]) && Math.abs(b[0]) >= Math.abs(b[2]) ? 0 : Math.abs(b[1]) >= Math.abs(b[2]) ? 1 : 2, r = [0, 1, 2].filter((x) => x !== e); if (mat === 'azulejo' ? r[0] === 1 : r[1] === largo) r.reverse(); // los azulejos, siempre acostados
      q.u.push(a[r[0]] / mide + s, a[r[1]] / mide + s * 1.7); v.set(...a).applyMatrix4(m); q.p.push(v.x, v.y, v.z); n.set(...b).applyMatrix3(nm).normalize(); q.n.push(n.x, n.y, n.z); q.c.push(k.r, k.g, k.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i += 1) q.i.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i += 1) q.i.push(base + i);
    return this;
  }
  /** Caja con cantos suaves. r: radio del canto (0 = vivo). */
  caja(mat, [w, h, d], [x, y, z], color, { r = 0.006, giro = 0, rx = 0, rz = 0, ...o } = {}) { return this.geo(mat, cajaDe(w, h, d, r), matriz(x, y + h / 2, z, rx, giro, rz), color, o); }
  /** Losa con la textura alineada al mundo (suelos y paredes): las piezas contiguas casan. */
  losa(mat, [w, h, d], [x, y, z], color, veta = null) { return this.geo(mat, new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), new THREE.Matrix4(), color, { corre: false, veta }); }
  cilindro(mat, r0, r1, h, [x, y, z], color, { lados = 24, rx = 0, rz = 0, centro = false, ...o } = {}) { const g = new THREE.CylinderGeometry(r1, r0, h, lados); if (!centro) g.translate(0, h / 2, 0); return this.geo(mat, g, matriz(x, y, z, rx, 0, rz), color, o); }
  /** Perfil [[radio, altura], …] girado sobre su eje. */
  torno(mat, perfil, [x, y, z], color, { lados = 36, ...o } = {}) { return this.geo(mat, new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), lados), matriz(x, y, z), color, o); }
  tubo(mat, puntos, r, color, { curva = true, lados = 10, seg = 24 } = {}) { const l = puntos.map((p) => new THREE.Vector3(...p)); let c; if (curva) c = new THREE.CatmullRomCurve3(l, false, 'centripetal'); else { c = new THREE.CurvePath(); for (let i = 1; i < l.length; i += 1) c.add(new THREE.LineCurve3(l[i - 1], l[i])); } return this.geo(mat, new THREE.TubeGeometry(c, seg, r, lados), new THREE.Matrix4(), color); }
  bola(mat, r, [x, y, z], color, [a, b, c] = [1, 1, 1]) { return this.geo(mat, new THREE.SphereGeometry(r, 24, 16).scale(a, b, c), matriz(x, y, z), color); }
  mullido(mat, [w, h, d], [x, y, z], color, { giro = 0, rx = 0, rz = 0, vivo = null, ...o } = {}) {
    this.geo(mat, mullido(w, h, d, o), matriz(x, y + h / 2, z, rx, giro, rz), color, { veta: 0 });
    if (vivo) { const f = o.forma || 5, l = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** f + Math.abs(s) ** f) ** (-1 / f); return new THREE.Vector3(c * k * w / 2, 0, s * k * d / 2); }); this.geo('tela', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, true), 96, 0.006, 6, true), matriz(x, y + h / 2, z, rx, giro, rz), vivo); }
    return this;
  }
  /** Mallas listas, dentro de un grupo. */
  cerrar(nombre, sombra = true) {
    const G = new THREE.Group(); G.name = nombre;
    for (const [k, q] of this.partes) {
      const g = new THREE.BufferGeometry(); for (const [a, l, t] of [['position', q.p, 3], ['normal', q.n, 3], ['uv', q.u, 2], ['color', q.c, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(l, t)); g.setIndex(q.i);
      const mat = this.M[k]; if (!mat) throw new Error(`[casa3d] No existe el material «${k}»`);
      const o = new THREE.Mesh(g, mat); o.name = `${nombre}_${k}`; o.castShadow = sombra && !mat.transparent; o.receiveShadow = !mat.isMeshBasicMaterial; G.add(o);
    }
    this.partes.clear(); return G;
  }
}
