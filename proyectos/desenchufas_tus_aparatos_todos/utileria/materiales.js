// Materiales, paleta y formas comunes. 1 unidad = 1 metro. Todo se crea una vez y se comparte: no cambies el color de
// uno compartido; usa `propio(material)` si una pieza debe teñirse sola.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { lienzo, azar, grano } from '@libreria/piezas3d/index.js';

export const PALETA = { pared: '#E9C9A0', madera: '#A8683C', noche: '#2F4A7A', lampara: '#FFC777', claro: '#F6EFE3', oscuro: '#3A3F4B', tinta: '#2B2420', papel: '#FFF8EA', centavos: '#4FB286', gasto: '#E8553A', ambar: '#FFB454', frio: '#8FC4F2', billete: '#F3E9D2', billeteTinta: '#5D7391' };
const est = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const fis = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, ...o });

// Madera pintada: vetas largas y suaves a lo largo de la u.
const vetas = (color) => lienzo(1024, 256, (c, W, H) => {
  c.fillStyle = color; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i += 1) { c.strokeStyle = i % 3 ? 'rgba(62,28,8,.13)' : 'rgba(255,214,160,.13)'; c.lineWidth = 1 + 5 * azar(i); const y0 = H * azar(i + 60); c.beginPath(); for (let x = 0; x <= W; x += 32) c.lineTo(x, y0 + 7 * Math.sin(x / 130 + i) + 3 * Math.sin(x / 47 + i * 2)); c.stroke(); }
});
export const maderaPintada = (color, o = {}) => est('#ffffff', { map: vetas(color), roughness: 0.52, ...o });

export const MAT = {
  pared: est(PALETA.pared, { roughness: 0.93, bumpMap: grano('tela', 14, 14), bumpScale: 0.25 }),
  madera: maderaPintada(PALETA.madera), maderaClara: maderaPintada('#BD7D4C'), maderaOscura: maderaPintada('#8A5230'),
  claro: fis(PALETA.claro, { roughness: 0.36, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  claroMate: est('#EDE4D4', { roughness: 0.6 }),
  oscuro: fis(PALETA.oscuro, { roughness: 0.38, clearcoat: 0.3 }), hueco: est('#1D1B1E', { roughness: 0.95 }),
  metal: est('#D3D7DC', { roughness: 0.26, metalness: 0.85 }), laton: est('#D9A24E', { roughness: 0.3, metalness: 0.75 }),
  oro: est('#F2BD4B', { roughness: 0.3, metalness: 0.55 }), cobre: est('#D98A5B', { roughness: 0.28, metalness: 0.75 }),
  cableClaro: fis('#FBF5E9', { roughness: 0.42 }), cableOscuro: fis('#454B59', { roughness: 0.45 }),
  vidrio: est('#05070A', { roughness: 0.07, transparent: true, blending: THREE.AdditiveBlending, envMapIntensity: 1.5, depthWrite: false }),
  piloto: new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }),
};
export const propio = (m) => m.clone();

const cache = new Map();
/** Caja con bisel. Comparte la geometría entre medidas iguales. */
export function cajaR(w, h, d, mat, x = 0, y = 0, z = 0, r = 0.01, seg = 4) {
  const q = Math.min(r, w / 2.02, h / 2.02, d / 2.02); const k = [w, h, d, q, seg].join();
  if (!cache.has(k)) cache.set(k, new RoundedBoxGeometry(w, h, d, seg, q));
  return pieza(cache.get(k), mat, x, y, z);
}
export function pieza(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
/** Placa de esquinas redondas en el plano XY (radio r) y canto biselado. Va de z = 0 a z = d. */
export function placaR(w, h, d, r, mat, x = 0, y = 0, z = 0) { const k = ['p', w, h, d, r].join(); if (!cache.has(k)) { const b = Math.min(d * 0.3, 0.004); const a = w / 2 - b; const c = h / 2 - b; const q = r - b; const s = new THREE.Shape(); s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.absarc(a - q, -c + q, q, -Math.PI / 2, 0); s.lineTo(a, c - q); s.absarc(a - q, c - q, q, 0, Math.PI / 2); s.lineTo(-a + q, c); s.absarc(-a + q, c - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -c + q); s.absarc(-a + q, -c + q, q, Math.PI, Math.PI * 1.5); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 12 }); g.translate(0, 0, b); cache.set(k, g); } return pieza(cache.get(k), mat, x, y, z); }
export const cil = (r1, r2, h, mat, x = 0, y = 0, z = 0, seg = 48) => pieza(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
/** Torno: perfil [[radio, alto], ...]. */
/** El perfil va de abajo hacia arriba (al revés sale volteado). Con `curvaPerfil(perfil)` queda redondo. */
export const curvaPerfil = (perfil, n = 48) => new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(n).map((q) => [Math.max(0.0001, q.x), q.y]);
export const torno = (perfil, mat, seg = 56) => pieza(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
export const grupo = (...hijos) => { const g = new THREE.Group(); if (hijos.length) g.add(...hijos); return g; };
/** Punto de anclaje invisible (Object3D) para leer su posición de mundo con `enMundo`. */
export const ancla = (padre, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); padre.add(o); return o; };
export const enMundo = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
/** Dirección local llevada al mundo (sin traslación). */
export const dirMundo = (o, x, y, z) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).transformDirection(o.matrixWorld); };
export { lienzo, azar };
