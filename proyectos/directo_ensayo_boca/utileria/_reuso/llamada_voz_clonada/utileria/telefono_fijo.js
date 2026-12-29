// Teléfono fijo de mesa: base con teclas, auricular de dos copas y cordón rizado. Origen de la base en su apoyo; mira a +Z.
import * as THREE from 'three';
import { V3, aV3, malla, caja, cilindro, mate, tubo, crearTubo } from './malla.js';

const CREMA = '#e8dcc0';
/** Auricular: eje largo +Y, copas hacia +Z (la cara), agarre en el centro. */
export function crearAuricular() {
  const g = new THREE.Group(); const m = mate(CREMA, { roughness: 0.42, clearcoat: 0.3 }); const o = mate('#4a4238', { roughness: 0.8 });
  g.add(tubo([V3(0, 0.205, 0.045), V3(0, 0.185, 0.008), V3(0, 0.09, -0.018), V3(0, 0, -0.024), V3(0, -0.09, -0.018), V3(0, -0.185, 0.008), V3(0, -0.205, 0.045)], [0.036, 0.036, 0.028, 0.026, 0.028, 0.036, 0.036], m, 60, 24));
  for (const s of [-1, 1]) { const c = cilindro(0.062, 0.052, 0.045, m, 0, s * 0.198, 0.055); c.rotation.x = Math.PI / 2; const r = cilindro(0.050, 0.050, 0.008, o, 0, s * 0.198, 0.079); r.rotation.x = Math.PI / 2; g.add(c, r); for (let i = 0; i < 6; i += 1) { const a = (i / 6) * Math.PI * 2; const h = malla(new THREE.CircleGeometry(0.005, 10), mate('#15110c'), Math.cos(a) * 0.024, s * 0.198 + Math.sin(a) * 0.024, 0.0835); g.add(h); } }
  g.enchufe = (v = V3()) => { g.updateWorldMatrix(true, false); return g.localToWorld(v.set(0, -0.238, 0.030)); }; return g;
}
export function telefonoFijo() {
  const g = new THREE.Group(); const m = mate(CREMA, { roughness: 0.42, clearcoat: 0.3 }); const base = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.19, 0); s.lineTo(0.19, 0); s.lineTo(0.19, 0.05); s.lineTo(-0.06, 0.155); s.lineTo(-0.19, 0.155); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4 }); geo.translate(0, 0, -0.18); const c = malla(geo, m); c.rotation.y = -Math.PI / 2; c.position.y = 0.012; base.add(c);
  const tablero = new THREE.Group(); tablero.position.set(0, 0.118, 0.066); tablero.rotation.x = Math.atan2(0.105, 0.25) - Math.PI / 2 + Math.PI / 2; for (let i = 0; i < 4; i += 1) for (let j = 0; j < 3; j += 1) tablero.add(caja(0.046, 0.016, 0.034, mate('#fbf7ec', { roughness: 0.5 }), (j - 1) * 0.062, 0.004, (i - 1.5) * 0.047, 0.006)); base.add(tablero);
  for (const x of [-0.125, 0.125]) base.add(caja(0.05, 0.05, 0.07, m, x, 0.185, -0.125, 0.015)); g.add(base);
  g.auricular = crearAuricular(); g.cordon = crearTubo(m, { seg: 900, lados: 8 }); g.entrada = (v = V3()) => { g.updateWorldMatrix(true, false); return g.localToWorld(v.set(-0.19, 0.05, 0.05)); };
  /** Auricular en su sitio. */
  g.colgar = () => { g.updateWorldMatrix(true, true); g.auricular.position.copy(g.localToWorld(V3(0, 0.262, -0.125))); g.auricular.quaternion.copy(g.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, Math.PI / 2, 'ZXY'))); };
  /** Cordón rizado de la base al auricular: el resorte cuelga entre los dos. `frente` lo saca hacia la cámara para que pase por delante del brazo. Auricular y cordón van en el mundo, no dentro de la base. */
  g.unir = (cuelga = 0.35, frente = 0) => { const a = g.entrada(); const b = g.auricular.enchufe(); const c = new THREE.CatmullRomCurve3([a, a.clone().add(V3(-0.07, 0.01, 0.05)), a.clone().lerp(b, 0.4).add(V3(-0.02, -cuelga, 0.06 + frente)), b.clone().add(V3(0, -0.14, frente * 0.75)), b]); const n = 700; const V = 58; const pts = []; let N = V3(0, 0, 1); for (let i = 0; i <= n; i += 1) { const k = i / n; const t = c.getTangentAt(k); N.addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N); const r = 0.019 * Math.min(1, k * 14, (1 - k) * 14); const q = k * V * Math.PI * 2; pts.push(c.getPointAt(k).addScaledVector(N, Math.cos(q) * r).addScaledVector(B, Math.sin(q) * r)); } g.cordon.poner(pts, [0.0058, 0.0058]); };
  return g;
}
void aV3;
