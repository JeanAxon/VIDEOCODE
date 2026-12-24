// Piezas compartidas de la muestra: materiales, tubos y texturas pintadas.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const mate = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, ...o });
export const gauss = (d, s) => Math.exp(-((d / s) ** 2));
const suave = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
export const paso = (t, a, b) => suave((t - a) / (b - a));
export const mez = (a, b, k) => a + (b - a) * k;

export function malla(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
export const caja = (w, h, d, mat, x, y, z, r = 0.02) => malla(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z);

/** Geometría de tubo con radio variable a lo largo de los puntos. */
export function geoTubo(puntos, radios, seg = 32) {
  const c = new THREE.CatmullRomCurve3(puntos);
  const geo = new THREE.TubeGeometry(c, seg, 1, 16, false);
  const p = geo.attributes.position; const n = geo.attributes.normal;
  for (let i = 0; i <= seg; i += 1) {
    const k = (i / seg) * (radios.length - 1); const a = Math.min(radios.length - 2, Math.floor(k));
    const r = radios[a] + (radios[a + 1] - radios[a]) * (k - a);
    for (let j = 0; j <= 16; j += 1) { const q = i * 17 + j; p.setXYZ(q, p.getX(q) + n.getX(q) * (r - 1), p.getY(q) + n.getY(q) * (r - 1), p.getZ(q) + n.getZ(q) * (r - 1)); }
  }
  geo.computeVertexNormals();
  return geo;
}
export function tubo(puntos, radios, mat, seg = 32) {
  const g = new THREE.Group(); g.add(malla(geoTubo(puntos, radios, seg), mat));
  g.add(malla(new THREE.SphereGeometry(radios[0], 18, 14), mat, ...puntos[0].toArray()), malla(new THREE.SphereGeometry(radios[radios.length - 1], 18, 14), mat, ...puntos[puntos.length - 1].toArray()));
  return g;
}
export function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
