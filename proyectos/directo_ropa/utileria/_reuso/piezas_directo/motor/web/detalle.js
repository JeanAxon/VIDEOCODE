// Materiales y formas con detalle para las piezas de piezas_directo. Al importarse no hace nada. `relieve` va en metros.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { cvt, mat, mesh } from './formas.js';
/** Azar que siempre da lo mismo. */
export const azar = (s = 1) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Pasa a metros (k por unidad de su video), centra y apoya en y = 0. */
export const enMetros = (dentro, k = 1) => { const g = new T.Group(); g.add(dentro); dentro.scale.setScalar(k); const c = new T.Box3().setFromObject(dentro); dentro.position.set(-(c.min.x + c.max.x) / 2, -c.min.y, -(c.min.z + c.max.z) / 2); return g; };
const css = (c, k = 1) => new T.Color(c).multiplyScalar(k).getStyle();
const repetir = (t, a, b) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(a, b); return t; };
/** Madera con veta a lo ancho; `alta`: veta vertical. */
export function madera(color, { alta = false, relieve = .001, semilla = 3, ...o } = {}) {
  const r = azar(semilla), t = cvt(512, 512, (x) => {
    x.fillStyle = css(color); x.fillRect(0, 0, 512, 512);
    if (alta) { x.translate(512, 0); x.rotate(Math.PI / 2); }
    for (let i = 0; i < 70; i++) {
      const y = r() * 512, a = 3 + r() * 9, f = r() * 6, w = 1 + r() * 5;
      x.strokeStyle = r() < .68 ? css(color, .45) : css(color, 1.6); x.globalAlpha = .1 + r() * .22; x.lineWidth = w; x.beginPath();
      for (let q = 0; q <= 512; q += 16) x.lineTo(q, y + a * Math.sin(q / 90 + f)); x.stroke();
    }
    for (let n = 0; n < 2; n++) { const cx = 90 + r() * 330, cy = 90 + r() * 330; for (let q = 6; q > 0; q--) { x.globalAlpha = .22; x.strokeStyle = css(color, .4); x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy, q * 7, q * 3, 0, 0, 7); x.stroke(); } }
  });
  return mat({ map: t, bumpMap: t, bumpScale: relieve, roughness: .62, ...o });
}
/** Tela con trama fina. */
export function tela(color, { rep = 14, relieve = .0006, rayas = null, ...o } = {}) {
  const trama = repetir(cvt(64, 64, (x) => { x.fillStyle = '#808080'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#a8a8a8' : '#5c5c5c'; x.fillRect(i * 8 + 1, j * 8 + 1, 6, 6); } }), rep, rep);
  const m = mat({ color, roughness: .92, bumpMap: trama, bumpScale: relieve, side: T.DoubleSide, ...o });
  if (rayas) { m.color.set(0xffffff); m.map = cvt(256, 16, (x) => { x.fillStyle = css(color); x.fillRect(0, 0, 256, 16); x.fillStyle = css(rayas); for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 12, 0, 5, 16); }); }
  return m;
}
/** Material brillante con capa de barniz: loza, esmalte, yema. */
export const barniz = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: 1, clearcoatRoughness: .12, ...o });
/** Caja de cantos redondeados. */
export const caja = (a, h, f, m, pos, padre, r = Math.min(a, h, f) * .16) => mesh(new RoundedBoxGeometry(a, h, f, 3, r), m, pos, padre);
export const bola = (r, m, pos, padre, esc) => { const o = mesh(new T.SphereGeometry(r, 28, 20), m, pos, padre); if (esc) o.scale.set(...esc); return o; };
export const cil = (r, l, m, pos, padre, r2 = r) => mesh(new T.CylinderGeometry(r2, r, l, 32), m, pos, padre);
export const tubo = (pts, r, m, padre, cerrado = false) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), cerrado), pts.length * 8, r, 10, cerrado), m, null, padre);
/** Torno con perfil suave: pasa una curva por los puntos [radio, y]. */
export function torno(pts, m, padre, { suave = true, seg = 72 } = {}) {
  const p = pts.map((q) => new T.Vector2(...q));
  return mesh(new T.LatheGeometry(suave ? new T.SplineCurve(p).getPoints(pts.length * 6).map((q) => new T.Vector2(Math.max(0, q.x), q.y)) : p, seg), m, null, padre);
}
/** Superficie de f(u, v) → [x, y, z], con u y v de 0 a 1. La cara es du × dv; `reves`, la contraria. `cerrada`: u = 1 se une con u = 0 sin costura. */
export function superficie(nu, nv, f, { cerrada = false, reves = false } = {}) {
  const g = new T.BufferGeometry(), uv = [], idx = [], n = nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * n + i; if (reves) idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); else idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } }
  g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * (nv + 1) * 3), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.poner = (h) => {
    const p = g.attributes.position; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.setXYZ(j * n + i, ...h(i / nu, j / nv));
    p.needsUpdate = true; g.computeVertexNormals();
    if (cerrada) { const q = g.attributes.normal, a = new T.Vector3(), b = new T.Vector3(); for (let j = 0; j <= nv; j++) { a.fromBufferAttribute(q, j * n); b.fromBufferAttribute(q, j * n + nu); a.add(b).normalize(); q.setXYZ(j * n, ...a); q.setXYZ(j * n + nu, ...a); } }
    g.computeBoundingSphere(); g.computeBoundingBox();
  };
  g.poner(f); return g;
}
/** Cuerpo continuo que recorre estaciones [x, y, radio alto, radio lateral] en el plano xy. */
export function cuerpo(est, m, padre) {
  const c = new T.CatmullRomCurve3(est.map((e) => new T.Vector3(e[0], e[1], 0))), r = new T.CatmullRomCurve3(est.map((e) => new T.Vector3(e[2], e[3], 0)));
  return mesh(superficie(40, 60, (u, v) => { const p = c.getPoint(v), t = c.getTangent(v), q = r.getPoint(v), a = u * 6.28318, h = Math.max(0, q.x) * Math.cos(a); return [p.x - t.y * h, p.y + t.x * h, Math.max(0, q.y) * Math.sin(a)]; }, { cerrada: true }), m, null, padre);
}
/** Almohada o cojín cosido: dos caras abombadas con arrugas y un cordón en la costura. Centro en 0. */
export function acolchado(ancho, alto, fondo, color, padre, { entra = .07, boton = 0, cordon = color, pliegue = 1 } = {}) {
  const g = new T.Group(), m = tela(color, { rep: 22, relieve: .0004 }); padre.add(g);
  const borde = (X, Z) => [X * ancho / 2 * (1 - entra * (1 - Z * Z)), Z * fondo / 2 * (1 - entra * (1 - X * X))];
  const cara = (s) => (u, v) => {
    const X = Math.sin((u - .5) * Math.PI), Z = Math.sin((v - .5) * Math.PI), [x, z] = borde(X, Z);
    const lleno = Math.sqrt(Math.max(0, (1 - X ** 4) * (1 - Z ** 4))), a = Math.atan2(Z, X), rad = Math.hypot(X, Z);
    const arruga = pliegue * .035 * lleno * rad * rad * (Math.sin(a * 13 + s) + .7 * Math.sin(a * 21 + 2 * s));
    const y = lleno * (1 + arruga) + pliegue * .025 * lleno * Math.sin(X * 4 + s) * Math.cos(Z * 3);
    return [x, s * alto / 2 * (y - boton * .55 * Math.exp(-(X * X + Z * Z) * 22)), z];
  };
  for (const s of [1, -1]) mesh(superficie(56, 44, cara(s), { reves: s > 0 }), m, null, g);
  const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.28318, k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), [x, z] = borde(Math.cos(a) * k * .995, Math.sin(a) * k * .995); pts.push([x, 0, z]); }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), true), 200, Math.min(alto * .035, .006), 8, true), tela(cordon), null, g);
  if (boton) bola(alto * .09, tela(cordon), [0, alto / 2 * .47, 0], g, [1, .5, 1]);
  return g;
}
/** Pared de sillares: color, juntas y relieve. a y b: cuántas veces se repite. */
export function sillares(color, a, b, { relieve = .03, semilla = 5 } = {}) {
  const r = azar(semilla), piezas = []; for (let j = 0; j < 8; j++) { let x = -r() * 60; while (x < 512) { const w = 62 + r() * 62; piezas.push([x, j * 64, w, .86 + r() * .26]); x += w; } }
  const dibuja = (altura) => repetir(cvt(512, 512, (x) => {
    x.fillStyle = altura ? '#000' : css(color, .5); x.fillRect(0, 0, 512, 512);
    for (const [px, py, w, k] of piezas) for (const d of [0, 512, -512]) { x.fillStyle = altura ? '#ddd' : css(color, k); x.beginPath(); x.roundRect(px + d + 2.5, py + 2.5, w - 5, 59, 9); x.fill(); }
    const q = azar(9); for (let i = 0; i < 900; i++) { x.globalAlpha = .12; x.fillStyle = q() < .5 ? '#000' : '#fff'; x.beginPath(); x.arc(q() * 512, q() * 512, 1 + q() * 3, 0, 7); x.fill(); }
  }), a, b);
  return mat({ map: dibuja(false), bumpMap: dibuja(true), bumpScale: relieve, roughness: .95 });
}
