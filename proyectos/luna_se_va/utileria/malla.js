// Sólidos con contorno grueso, materiales, texturas pintadas y sombras de contacto.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TINTA } from './rasgos.js';

export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tinta = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide });
export const mat = (color, op = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...op });
export const plano = (color, op = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...op });

/** Malla con su contorno: el borde se empuja una sola vez, al construir. */
export function solido(geo, material, borde = 0.045) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, material));
  if (borde > 0) {
    let b = geo.clone(); for (const a of ['uv', 'normal']) b.deleteAttribute(a);
    b = mergeVertices(b, 1e-4); b.computeVertexNormals();
    const p = b.attributes.position, n = b.attributes.normal;
    geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new THREE.Vector3()), caja = geo.type === 'BoxGeometry';
    for (let i = 0; i < p.count; i += 1) {
      if (caja) p.setXYZ(i, p.getX(i) + Math.sign(p.getX(i) - c.x) * borde, p.getY(i) + Math.sign(p.getY(i) - c.y) * borde, p.getZ(i) + Math.sign(p.getZ(i) - c.z) * borde);
      else p.setXYZ(i, p.getX(i) + n.getX(i) * borde, p.getY(i) + n.getY(i) * borde, p.getZ(i) + n.getZ(i) * borde);
    }
    g.add(new THREE.Mesh(b, tinta));
  }
  return g;
}
export const en = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const caja = (a, b, c, m, borde) => solido(new THREE.BoxGeometry(a, b, c), m, borde);

/** Textura pintada en un lienzo: pinta(x, ancho, alto). */
export function textura(w, h, pinta) {
  const c = lienzo(w, h); pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const azar = (n) => { let k = n * 7919 + 13; return () => { k = (k * 16807) % 2147483647; return k / 2147483647; }; };
/** Manchas suaves de pintura para que ninguna superficie quede lisa. */
export const manchas = (base, colores, semilla = 1, n = 90, tam = 60) => textura(1024, 1024, (x, W, H) => {
  const z = azar(semilla); x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i += 1) { x.globalAlpha = 0.18 + z() * 0.3; x.fillStyle = colores[Math.floor(z() * colores.length)]; x.beginPath(); x.ellipse(z() * W, z() * H, tam * (0.4 + z()), tam * (0.2 + z() * 0.5), z() * 3, 0, 7); x.fill(); }
});

let difusa = null;
const redonda = () => (difusa ||= textura(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
export function sombra(ancho, fondo = ancho, op = 0.6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, fondo), new THREE.MeshBasicMaterial({ map: redonda(), color: 0x05030c, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m); return g;
}
export const resplandor = (color, tam, op = 0.6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: redonda(), color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(tam); return s; };

let anillo = null;
/** Halo que empieza donde acaba el contorno del planeta, para no lavar la línea negra. */
export const halo = (color, radio, op) => {
  anillo ||= textura(512, 512, (x, W) => { const g = x.createRadialGradient(256, 256, 0, 256, 256, 256), i = 0.62; g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(i, 'rgba(255,255,255,0)'); for (let k = 0; k <= 10; k += 1) g.addColorStop(i + 0.005 + (0.995 - i) * k / 10, `rgba(255,255,255,${((1 - k / 10) ** 2.4).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, W, W); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: anillo, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(radio * 1.06 * 2 / 0.62); return s;
};
/** Rayo entre dos puntos: núcleo sólido y halo. `poner(a, b)` lo estira. */
export function crearRayo(color, grosor = 0.045) {
  const g = new THREE.Group(), geo = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true); geo.translate(0, 0.5, 0);
  const n = new THREE.Mesh(geo, plano(0xeaffea)), m = new THREE.Mesh(geo, plano(color, { transparent: true, opacity: 0.75, depthWrite: false })), h = new THREE.Mesh(geo, plano(color, { transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(n, m, h); const Y = new THREE.Vector3(0, 1, 0);
  g.poner = (a, b) => { const d = b.clone().sub(a), l = d.length(); g.visible = l > 0.01; if (!g.visible) return; g.position.copy(a); g.quaternion.setFromUnitVectors(Y, d.normalize()); n.scale.set(grosor * 0.45, l, grosor * 0.45); m.scale.set(grosor, l, grosor); h.scale.set(grosor * 3, l, grosor * 3); };
  return g;
}
