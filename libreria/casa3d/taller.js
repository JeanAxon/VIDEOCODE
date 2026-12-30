// Taller de muebles y objetos: lo que recibe cada dibujo para hacerse. Lo usan la casa (casa.js) y los objetos sueltos (`@libreria/objetos3d`).
import * as THREE from 'three';
import { Obra } from './obra.js';

const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function pantallaTv() { // un paisaje al atardecer
  const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 230); f.addColorStop(0, '#24508f'); f.addColorStop(0.6, '#e88a5a'); f.addColorStop(1, '#ffd58a'); g.fillStyle = f; g.fillRect(0, 0, 640, 360); g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(420, 190, 30, 0, 7); g.fill();
  for (const [k, y, a] of [['#7a4a6a', 200, 40], ['#4a3358', 235, 30], ['#241d38', 275, 22]]) { g.fillStyle = k; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= 640; x += 8) g.lineTo(x, y - a * Math.abs(Math.sin(x * 0.011 + y)) - a * 0.4 * Math.sin(x * 0.043 + y)); g.lineTo(640, 360); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** moviles, agarres y vivos se llenan al dibujar. `suelto`: el objeto va sin la casa, así que no dibuja lo que cuelga de su pared. */
export function crearTaller({ id, G, c, M, mats = M, moviles, agarres, vivos, alPintar = () => {}, suelto = false }) {
  const K = {
    id, c, M: mats, G, suelto, vivos, O: new Obra(mats),
    movil(k, eje, dibujar, mover) { const g = new THREE.Group(), Q = new Obra(mats); g.position.set(...eje); dibujar(Q); g.add(Q.cerrar(k)); G.add(g); (moviles[k] ??= []).push({ g, mover }); return g; },
    libre(k, o, mover) { G.add(o); (moviles[k] ??= []).push({ g: o, mover: (_, v) => mover(v) }); mover(0); },
    agarre(k, punto, movil = null) { agarres[k] = { g: movil ? moviles[movil][0].g : G, punto }; },
    chorro(k, [x, y, z], hasta) { const g = new THREE.LatheGeometry([[0.0085, 0], [0.007, -0.3], [0.0062, -0.7], [0.0075, -0.97], [0.03, -1]].map(([r, h]) => new THREE.Vector2(r, h * (y - hasta))), 16), p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const a = 1 + 0.16 * Math.sin(p.getY(i) * 60 + Math.atan2(p.getZ(i), p.getX(i)) * 2); p.setX(i, p.getX(i) * a); p.setZ(i, p.getZ(i) * a); } g.computeVertexNormals(); const o = new THREE.Mesh(g, M.agua), s = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.06, 32).rotateX(-PI / 2), M.agua); o.position.set(x, y, z); s.position.set(x, hasta + 0.004, z); G.add(o, s); vivos.push((e, t) => { const v = lim(e[k] || 0); o.visible = s.visible = v > 0.02; o.scale.set(0.5 + 0.5 * v, 1, 0.5 + 0.5 * v); o.rotation.y = t * 9; const q = 0.75 + 0.5 * ((t * 3.1) % 1); s.scale.set(q, 1, q); }); },
    lluvia(k, [x, y, z], r) { const n = 130, o = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0016, 0.0022, 0.13, 6), new THREE.MeshPhysicalMaterial({ color: '#e6f5fb', transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#9fc4d4', emissiveIntensity: 0.22, depthWrite: false }), n), m = new THREE.Matrix4(); o.frustumCulled = false; G.add(o); vivos.push((e, t) => { const v = lim(e[k] || 0); o.visible = v > 0.02; if (!o.visible) return; for (let i = 0; i < n; i += 1) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / n) * r, f = (t * 1.9 + Math.abs(Math.sin(i * 127.1) * 43758.5453)) % 1, cae = y * (0.25 * f + 0.75 * f * f), ab = 1 + 0.55 * f; m.makeScale(v, 0.6 + f, v).setPosition(x + Math.cos(a) * q * ab, y - 0.06 - cae * 0.96, z + Math.sin(a) * q * ab); o.setMatrixAt(i, m); } o.instanceMatrix.needsUpdate = true; }); },
    llamas(k, centros, r) { const n = 14, g = new THREE.ConeGeometry(0.0065, 0.03, 8).translate(0, 0.015, 0), o = new THREE.InstancedMesh(g, M.llama, n * centros.length), m = new THREE.Matrix4(); o.frustumCulled = false; G.add(o); vivos.push((e, t) => { const v = lim(e[k] || 0); o.visible = v > 0.02; if (!o.visible) return; centros.forEach(([x, y, z], j) => { for (let i = 0; i < n; i += 1) { const a = i / n * PI * 2, h = v * (0.8 + 0.22 * Math.sin(t * 23 + i * 2.7) + 0.12 * Math.sin(t * 41 + i * 5.1)); m.makeScale(1, h, 1).setPosition(x + Math.cos(a) * r, y, z + Math.sin(a) * r); o.setMatrixAt(j * n + i, m); } }); o.instanceMatrix.needsUpdate = true; }); },
    pantalla(k, w, h, [x, y, z], rx = 0, { padre = G, mapa = null } = {}) { const t = mapa || pantallaTv(), m = new THREE.MeshStandardMaterial({ color: '#050607', roughness: 0.18, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 }), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.name = `pantalla_${k}`; o.position.set(x, y, z); o.rotation.x = rx; padre.add(o); alPintar(k, m); vivos.push((e, s) => { m.emissiveIntensity = (e[k] || 0) * (0.85 + 0.04 * Math.sin(s * 9)); }); },
  };
  return K;
}
