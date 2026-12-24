// Afuera de la fiesta, de noche: la misma fachada, puerta encendida, ventanas y focos de la muestra elegida.
import * as THREE from 'three';
import { V3, malla, caja, tubo, mate, grano, lienzo } from './malla.js';
const halo = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 2, 64, 64, 64); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.25, 'rgba(255,255,255,.35)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
const resplandor = (color, x, y, z, e, o = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, y, z); s.scale.setScalar(e); return s; };
const luzPlana = (w, h, color, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color })); m.position.set(x, y, z); return m; };

/** Tramo de pared libre a la derecha, sin puerta ni ventanas: ahí se cuelga el tablero de llaves. */
export const SITIO_TABLERO = [7.6, 2.55, -5.97];
export function lugar() {
  const g = new THREE.Group(); const muro = mate('#33294a', { roughness: 0.95, bumpMap: grano('pared', 10, 6), bumpScale: 0.6 }); const oscuro = mate('#2b2438', { roughness: 0.8 });
  g.add(caja(24, 16, 0.2, muro, 0, 8, -6.2, 0.02), caja(24, 0.9, 0.3, oscuro, 0, 0.45, -6.1, 0.03));
  const piso = malla(new THREE.PlaneGeometry(40, 24), mate('#2c2a38', { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.5, bumpMap: grano('pared', 30, 18), bumpScale: 0.5 })); piso.rotation.x = -Math.PI / 2; g.add(piso);
  g.add(caja(24, 0.16, 1.9, mate('#4a4557', { roughness: 0.85 }), 0, 0.08, -5.3, 0.04));
  // puerta de la fiesta, a la izquierda; ventanas a la derecha
  g.add(luzPlana(1.9, 3.9, '#d9772a', -2.5, 2.0, -6.08), caja(0.16, 4.1, 0.3, oscuro, -3.52, 2.05, -6.0), caja(0.16, 4.1, 0.3, oscuro, -1.48, 2.05, -6.0), caja(2.2, 0.16, 0.3, oscuro, -2.5, 4.05, -6.0), resplandor('#ff8a30', -2.5, 2.4, -5.6, 7, 0.45));
  for (const [x, c] of [[1.3, '#9c2c5c'], [3.6, '#1c7791']]) { g.add(luzPlana(1.5, 1.9, c, x, 3.7, -6.08), caja(1.75, 0.13, 0.26, oscuro, x, 2.7, -6.0), caja(1.75, 0.13, 0.26, oscuro, x, 4.7, -6.0), caja(0.1, 2, 0.2, oscuro, x, 3.7, -6.0), resplandor(c, x, 3.7, -5.6, 4.6, 0.22)); for (const s of [-1, 1]) g.add(caja(0.13, 2.1, 0.26, oscuro, x + s * 0.8, 3.7, -6.0)); }
  // piso de arriba: solo se ve en las tomas desde abajo
  g.add(caja(24, 0.34, 0.5, oscuro, 0, 5.75, -6.0, 0.05)); for (const [x, c] of [[-4.9, '#1c7791'], [-2.3, '#3a2c4e'], [0.3, '#d9772a'], [2.9, '#9c2c5c'], [5.5, '#3a2c4e']]) for (const y of [7.6, 11.2]) { const q = y > 9 && c !== '#3a2c4e' ? '#3a2c4e' : c; g.add(luzPlana(1.5, 1.9, q, x, y, -6.08), caja(1.75, 0.13, 0.26, oscuro, x, y - 1.0, -6.0), caja(1.75, 0.13, 0.26, oscuro, x, y + 1.0, -6.0), caja(0.1, 2, 0.2, oscuro, x, y, -6.0)); for (const s of [-1, 1]) g.add(caja(0.13, 2.1, 0.26, oscuro, x + s * 0.8, y, -6.0)); }
  // focos colgados
  const cable = (x) => 4.55 - 0.55 * (1 - ((x % 4 + 4) % 4 / 2 - 1) ** 2); const pts = []; for (let x = -8; x <= 8.01; x += 0.4) pts.push(V3(x, cable(x), -4.2)); g.add(tubo(pts, [0.014, 0.014], oscuro, 120, 6)); for (const x of [-8, -4, 0, 4, 8]) g.add(tubo([V3(x, cable(x) - 0.03, -4.2), V3(x, 9, -4.2)], [0.010, 0.010], oscuro, 4, 6)); // de aquí cuelga el cable
  for (let i = -7; i <= 7; i += 1) { const x = i * 1.0 + 0.4; const y = cable(x) - 0.12; const c = ['#ffd27a', '#ffb347', '#ffe3a8'][(i + 9) % 3]; const f = new THREE.Mesh(new THREE.SphereGeometry(0.080, 18, 14), new THREE.MeshBasicMaterial({ color: c })); f.position.set(x, y, -4.2); f.scale.y = 1.25; const cas = caja(0.062, 0.085, 0.062, oscuro, x, y + 0.118, -4.2, 0.02); g.add(f, cas, resplandor(c, x, y, -4.15, 0.7, 0.55)); }
  g.children.forEach((o) => { if (o.position.z === -4.2 || o.geometry?.type === 'BufferGeometry') o.castShadow = false; }); // cable y focos no rayan la pared con su sombra
  return g;
}

/** Luces de la muestra: principal cálida con sombra, contra naranja del lado de él y azul del lado de ella. */
export function lucesNoche(grupo, { clave = 2.5, naranja = 2.6, azul = 2.6, relleno = 0.75, en = [0, 0, 0] } = {}) {
  const luz = (color, i, desde, hacia, sombra) => { const l = new THREE.DirectionalLight(color, i); l.position.set(...desde.map((v, i) => v + en[i])); l.target.position.set(...hacia.map((v, i) => v + en[i])); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3, near: 0.3, far: 18 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012; l.shadow.radius = 4; } grupo.add(l, l.target); return l; };
  return { clave: luz('#ffd9a8', clave, [1.2, 5.6, 5.4], [0, 1.6, 0], true), naranja: luz('#ff7a2e', naranja, [-4.5, 3.4, -3.2], [0, 2, 0]), azul: luz('#3fc4e8', azul, [4.5, 3.2, -3.0], [0, 2, 0]), relleno: (() => { const h = new THREE.HemisphereLight('#a99ad8', '#4a3550', relleno); grupo.add(h); return h; })() };
}

/** Calle nocturna simple a lo largo de Z. avance (m) corre el suelo y las fachadas sin mover el carro. `cielo`: 'noche' o 'tarde'. */
export function calle({ cielo = 'noche', largo = 60 } = {}) {
  const g = new THREE.Group(); const n = cielo === 'noche'; const TR = 12;
  const c = lienzo(16, 256, (q) => { const f = q.createLinearGradient(0, 0, 0, 256); for (const [k, v] of n ? [[0, '#120d24'], [0.55, '#33204a'], [1, '#6b3350']] : [[0, '#4f86b8'], [0.5, '#f0a765'], [1, '#ffd08a']]) f.addColorStop(k, v); q.fillStyle = f; q.fillRect(0, 0, 16, 256); });
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(43, 43, 34, 40, 1, true), new THREE.MeshBasicMaterial({ map: c, side: THREE.BackSide, fog: false })); cu.position.y = 13; g.add(cu);
  const pi = malla(new THREE.PlaneGeometry(9, 96), mate(n ? '#2c2a38' : '#5a5560', { roughness: 0.95, specularIntensity: 0, bumpMap: grano('pared', 14, 60), bumpScale: 0.5 })); pi.rotation.x = -Math.PI / 2; g.add(pi); const movil = new THREE.Group(); g.add(movil); const bl = mate('#e9dfc4', { roughness: 0.8 }); const acera = mate(n ? '#4a4557' : '#a3958c', { roughness: 0.9 }); const tonos = n ? ['#3a2c4e', '#2c3a55', '#4b2d45', '#2f2947'] : ['#c98f6b', '#b9786a', '#d6b07c', '#a88a86'];
  for (const s of [-1, 1]) g.add(caja(2.6, 0.16, 96, acera, s * 5.8, 0.08, 0, 0.04));
  for (let i = -3; i <= 3; i += 1) { const z = i * TR; for (const d of [0, 4, 8]) { const r = malla(new THREE.PlaneGeometry(0.14, 1.9), bl, 0, 0.012, z + d); r.rotation.x = -Math.PI / 2; movil.add(r); }
    for (const s of [-1, 1]) { [0, 1].forEach((k) => { const j = k + (s > 0 ? 2 : 0); const h = [5.2, 7.4, 6.2, 4.6][j]; const x = s * 8.6; const zz = z + k * 6; movil.add(caja(3, h, 5.7, mate(tonos[j], { roughness: 0.95 }), x, h / 2, zz, 0.05)); for (let a = 0; a < 2; a += 1) for (let f = 0; f < Math.floor(h / 2.3); f += 1) { const on = (j * 3 + a + f * 2) % 3 !== 0; const v = luzPlana(1.15, 1.15, on && n ? ['#e08a34', '#9c2c5c', '#1c7791'][(j + a + f) % 3] : n ? '#1a1526' : '#5d7585', x - s * 1.52, 1.7 + f * 2.1, zz - 1.4 + a * 2.8); v.rotation.y = -s * Math.PI / 2; movil.add(v); } });
      movil.add(tubo([V3(s * 4.9, 0.1, z + 3), V3(s * 4.9, 4.4, z + 3), V3(s * 4.5, 4.9, z + 3), V3(s * 3.7, 4.95, z + 3)], [0.06, 0.045, 0.04], mate('#1c1824'), 24, 10)); if (n) movil.add(resplandor('#ffd08a', s * 3.7, 4.85, z + 3, 2.4, 0.8)); const fo = malla(new THREE.SphereGeometry(0.13, 16, 12), n ? new THREE.MeshBasicMaterial({ color: '#ffe3a8' }) : acera, s * 3.7, 4.88, z + 3); movil.add(fo); } }
  g.avanzar = (m) => { movil.position.z = -(((m % TR) + TR) % TR); return g; }; return g;
}
/** Muro del laboratorio: franjas verticales claras y oscuras que se desplazan. fase en franjas. */
export function muroFranjas(w = 4.4, h = 3.0, n = 7) {
  const t = lienzo(512, 16, (c) => { for (let x = 0; x < 512; x += 1) { const v = Math.round(135 + 95 * Math.sin((x / 512) * Math.PI * 2)); c.fillStyle = `rgb(${v},${Math.round(v * 0.96)},${Math.round(v * 0.88)})`; c.fillRect(x, 0, 1, 16); } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(n, 1);
  const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); p.position.z = 0.07; g.add(caja(w + 0.16, h + 0.16, 0.10, mate('#17131f', { roughness: 0.7 }), 0, 0, 0, 0.03), p); g.fase = (f) => { t.offset.x = -f; return g; }; return g;
}
