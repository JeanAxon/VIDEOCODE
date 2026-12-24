// Afuera de la fiesta, de noche: fachada con puerta encendida, focos colgados, carro apagado, llaves y botella sin marca.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { V3, malla, caja, bola, cilindro, tubo, mate, metal, grano, lienzo } from './malla.js';

const halo = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 2, 64, 64, 64); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.25, 'rgba(255,255,255,.35)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
const resplandor = (color, x, y, z, e, o = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, y, z); s.scale.setScalar(e); return s; };
const luzPlana = (w, h, color, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color })); m.position.set(x, y, z); return m; };

export function lugar() {
  const g = new THREE.Group(); const muro = mate('#33294a', { roughness: 0.95, bumpMap: grano('pared', 10, 6), bumpScale: 0.6 }); const oscuro = mate('#2b2438', { roughness: 0.8 });
  g.add(caja(24, 9, 0.2, muro, 0, 4.5, -6.2, 0.02), caja(24, 0.9, 0.3, oscuro, 0, 0.45, -6.1, 0.03));
  const piso = malla(new THREE.PlaneGeometry(40, 24), mate('#2c2a38', { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.5, bumpMap: grano('pared', 30, 18), bumpScale: 0.5 })); piso.rotation.x = -Math.PI / 2; g.add(piso);
  g.add(caja(24, 0.16, 1.9, mate('#4a4557', { roughness: 0.85 }), 0, 0.08, -5.3, 0.04));
  // puerta de la fiesta, a la izquierda; ventanas a la derecha
  g.add(luzPlana(1.9, 3.9, '#d9772a', -2.5, 2.0, -6.08), caja(0.16, 4.1, 0.3, oscuro, -3.52, 2.05, -6.0), caja(0.16, 4.1, 0.3, oscuro, -1.48, 2.05, -6.0), caja(2.2, 0.16, 0.3, oscuro, -2.5, 4.05, -6.0), resplandor('#ff8a30', -2.5, 2.4, -5.6, 7, 0.45));
  for (const [x, c] of [[1.3, '#9c2c5c'], [3.6, '#1c7791']]) { g.add(luzPlana(1.5, 1.9, c, x, 3.7, -6.08), caja(1.75, 0.13, 0.26, oscuro, x, 2.7, -6.0), caja(1.75, 0.13, 0.26, oscuro, x, 4.7, -6.0), caja(0.1, 2, 0.2, oscuro, x, 3.7, -6.0), resplandor(c, x, 3.7, -5.6, 4.6, 0.22)); for (const s of [-1, 1]) g.add(caja(0.13, 2.1, 0.26, oscuro, x + s * 0.8, 3.7, -6.0)); }
  // focos colgados
  const cable = (x) => 4.55 - 0.55 * (1 - ((x % 4 + 4) % 4 / 2 - 1) ** 2); const pts = []; for (let x = -8; x <= 8.01; x += 0.4) pts.push(V3(x, cable(x), -4.2)); g.add(tubo(pts, [0.014, 0.014], oscuro, 120, 6));
  for (let i = -7; i <= 7; i += 1) { const x = i * 1.0 + 0.4; const y = cable(x) - 0.12; const c = ['#ffd27a', '#ffb347', '#ffe3a8'][(i + 9) % 3]; const f = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), new THREE.MeshBasicMaterial({ color: c })); f.position.set(x, y, -4.2); g.add(f, resplandor(c, x, y, -4.15, 0.7, 0.55)); }
  return g;
}

/** Carro inventado y apagado: faros sin luz y vidrios oscuros. Mira hacia +X. */
export function carro(color = '#1f5d6b') {
  const g = new THREE.Group(); const pint = mate(color, { roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, metalness: 0.2 }); const vid = mate('#0b1018', { roughness: 0.06, clearcoat: 1 }); const goma = mate('#15151a', { roughness: 0.85 }); const me = metal();
  const silueta = (pts, fondo, bisel, mat, z = 0) => { const s = new THREE.Shape(); new THREE.CatmullRomCurve3(pts.map(([x, y]) => V3(x, y, 0)), true, 'catmullrom', 0.25).getPoints(140).forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y))); const geo = new THREE.ExtrudeGeometry(s, { depth: fondo, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel * 0.7, bevelSegments: 8 }); geo.translate(0, 0, -fondo / 2 + z); return malla(geo, mat); };
  g.add(silueta([[-3.3, 0.55], [-3.42, 1.0], [-3.25, 1.42], [-1.6, 1.52], [1.3, 1.5], [3.0, 1.34], [3.42, 1.05], [3.4, 0.55], [0, 0.46]], 2.3, 0.24, pint));
  g.add(silueta([[-2.35, 1.5], [-1.55, 2.34], [-0.2, 2.5], [0.75, 2.36], [1.75, 1.5]], 1.9, 0.2, pint), silueta([[-2.0, 1.56], [-1.4, 2.2], [-0.42, 2.32], [-0.42, 1.56]], 2.34, 0.01, vid), silueta([[-0.24, 1.56], [-0.24, 2.32], [0.6, 2.2], [1.34, 1.56]], 2.34, 0.01, vid));
  for (const x of [-2.1, 2.1]) for (const s of [-1, 1]) { const r = cilindro(0.56, 0.56, 0.36, goma, x, 0.56, s * 1.2); r.rotation.x = Math.PI / 2; const a = cilindro(0.33, 0.33, 0.38, me, x, 0.56, s * 1.2); a.rotation.x = Math.PI / 2; g.add(r, a); }
  for (const s of [-1, 1]) { g.add(bola(0.17, mate('#c9ced6', { roughness: 0.15, clearcoat: 1 }), 3.36, 1.08, s * 0.95, 0.6, 0.9, 1.4), bola(0.15, mate('#6a1418', { roughness: 0.2, clearcoat: 1 }), -3.36, 1.12, s * 0.98, 0.5, 1, 1.4)); }
  for (const x of [-1.25, 0.5]) g.add(caja(0.34, 0.06, 0.05, me, x, 1.36, 1.41, 0.02)); g.add(caja(0.02, 0.85, 0.02, mate('#0d2a31'), -0.33, 1.02, 1.395, 0.005));
  const re = malla(new RoundedBoxGeometry(0.22, 0.24, 0.36, 4, 0.08), pint, 1.35, 1.66, 1.42); g.add(re);
  const som = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4), new THREE.MeshBasicMaterial({ map: lienzo(128, 128, (c) => { const f = c.createRadialGradient(64, 64, 20, 64, 64, 64); f.addColorStop(0, 'rgba(5,4,10,.85)'); f.addColorStop(1, 'rgba(5,4,10,0)'); c.fillStyle = f; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false })); som.rotation.x = -Math.PI / 2; som.position.y = 0.012; g.add(som);
  return g;
}

/** Aro con dos llaves y un control sin marca. El origen es la parte alta del aro. */
export function llaves(e = 1) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); raiz.add(g); g.scale.setScalar(e); const me = new THREE.MeshStandardMaterial({ color: '#e6e9ee', roughness: 0.22, metalness: 0.85 }); const oro = new THREE.MeshStandardMaterial({ color: '#e2b04a', roughness: 0.28, metalness: 0.8 }); const negro = mate('#17171d', { roughness: 0.4, clearcoat: 0.5 });
  const aro = malla(new THREE.TorusGeometry(0.075, 0.0085, 14, 48), me, 0, -0.075, 0); g.add(aro);
  const una = (mat, cab, giro, z) => { const k = new THREE.Group(); k.position.set(0, -0.142, z); k.rotation.z = giro; k.add(caja(0.105, 0.13, 0.034, cab, 0, -0.06, 0, 0.016), caja(0.036, 0.22, 0.016, mat, 0, -0.22, 0, 0.005)); for (const [y, w] of [[-0.225, 0.022], [-0.262, 0.032], [-0.298, 0.018]]) k.add(caja(w, 0.022, 0.014, mat, 0.018 + w / 2, y, 0, 0.004)); return k; };
  g.add(una(me, negro, 0.30, 0.018), una(oro, oro, -0.24, -0.018)); raiz.interior = g; return raiz;
}

/** Botella ámbar sin etiqueta de marca. El origen es donde la agarra la mano. */
export function botella() {
  const g = new THREE.Group(); const v = new THREE.MeshPhysicalMaterial({ color: '#7a3b12', roughness: 0.12, clearcoat: 1, emissive: '#5a2406', emissiveIntensity: 0.35 });
  g.add(malla(new THREE.LatheGeometry([[0, -0.26], [0.082, -0.26], [0.09, -0.245], [0.09, 0.08], [0.078, 0.14], [0.040, 0.23], [0.034, 0.36], [0.041, 0.365], [0.041, 0.39], [0.03, 0.392], [0, 0.35]].map(([x, y]) => new THREE.Vector2(x, y)), 40), v), malla(new THREE.CylinderGeometry(0.0915, 0.0915, 0.15, 40, 1, true), mate('#f0e6cf', { roughness: 0.8 }), 0, -0.10, 0)); return g;
}
