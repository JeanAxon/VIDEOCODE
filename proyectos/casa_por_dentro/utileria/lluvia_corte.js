// Lo que rodea a la columna abierta en el beat 3: lluvia, gotas que resbalan por la piel, la sombra con cubeta y el hilo que entra.
import * as THREE from 'three';
import { V3, lim, mez } from './malla.js';
import { crearLluvia, crearGotas, crearHilo, crearEscurre } from './agua.js';
import { LADO, HILO, XV } from './corte_columna.js';

/** Silueta de una persona que levanta una cubeta con las dos manos; solo se ve su sombra. */
function siluetaCubeta() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); const pieza = (geo) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; g.add(q); return q; };
  const forma = (pts, curvo = true) => { const s = new THREE.Shape(); if (curvo) s.setFromPoints(new THREE.CatmullRomCurve3(pts.map(([x, y]) => V3(x, y, 0)), true, 'catmullrom', 0.5).getPoints(90).map((p) => new THREE.Vector2(p.x, p.y))); else { pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); } return new THREE.ShapeGeometry(s, 24); };
  pieza(forma([[-0.36, -1.9], [-0.34, -0.6], [-0.42, 0.25], [-0.36, 0.56], [-0.12, 0.68], [0.12, 0.68], [0.34, 0.54], [0.38, 0.2], [0.33, -0.6], [0.36, -1.9]])); pieza(new THREE.CircleGeometry(0.25, 40)).position.set(0.02, 0.93, 0); pieza(new THREE.PlaneGeometry(0.2, 0.3)).position.set(0.01, 0.7, 0); pieza(forma([[-0.33, 0.98], [-0.26, 1.10], [-0.18, 1.24], [0.02, 1.30], [0.22, 1.24], [0.30, 1.10], [0.46, 1.03], [0.42, 0.98]]));
  const brazo = (P, r) => { const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => V3(x, y, 0))); pieza(new THREE.TubeGeometry(c, 30, r, 8)); }; brazo([[0.26, 0.48], [0.62, 0.62], [0.98, 0.98]], 0.085); brazo([[0.20, 0.32], [0.66, 0.36], [1.12, 0.64]], 0.08);
  const cu = new THREE.Group(); cu.add(new THREE.Mesh(forma([[-0.27, 0.32], [0.27, 0.32], [0.19, -0.30], [-0.19, -0.30]], false), m)); const asa = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.018, 8, 40, Math.PI), m); asa.position.y = 0.32; cu.add(asa); cu.traverse((q) => { if (q.isMesh) q.castShadow = true; }); cu.position.set(1.16, 0.98, 0); cu.rotation.z = -0.62; g.add(cu); return g;
}
export function crearLluviaCorte() {
  const g = new THREE.Group(); const der = crearLluvia(260, [1.28, 4.6, -3.4, 4.2, -3, 2.4]); const izq = crearLluvia(170, [-4.8, -1.3, -3.4, 4.2, -4, 0.6]); const gotas = crearGotas(34, (u, w) => ({ p: V3(LADO / 2, mez(3.1, -3.1, w), mez(-0.06, -1.12, u)), n: V3(1, 0, 0) }), { r: 0.045 }); const hilo = crearHilo(HILO.map(([x, y], i) => [x, y, i === 6 ? 0.03 : 0.002]), 0.021);
  /* al tocar el acero se reparte: tres escurrimientos que rodean la varilla y bajan entre sus costillas */
  const RA = 0.166; const enAcero = (gr, y) => V3(XV + RA * Math.cos(gr * Math.PI / 180), y, 0.02 + RA * Math.sin(gr * Math.PI / 180)).toArray(); const radial = (p) => V3(p.x - XV, 0, p.z - 0.02).normalize();
  const acero = [[[[8, 0.215], [22, 0.17], [38, 0.10], [44, -0.02], [40, -0.14], [47, -0.30], [44, -0.46]], 0.019, 1, 0], [[[14, 0.19], [40, 0.165], [66, 0.13], [80, 0.05], [84, -0.06], [79, -0.20]], 0.014, 0.9, 0.12], [[[6, 0.20], [10, 0.12], [17, 0.0], [14, -0.16], [19, -0.34]], 0.015, 0.95, 0.05]].map(([P, r, v, t0], i) => { const e = crearEscurre(P.map(([a, y]) => enAcero(a, y)), radial, { radio: r, semilla: 20 + i * 7 }); g.add(e); return (k, t) => e.poner(lim((k - t0) / (1 - t0)) ** 0.8 * v, t); }); const sil = siluetaCubeta(); g.add(der, izq, gotas, hilo, sil); g.hilo = hilo;
  /** sombra: null o avance 0..1 con que entra la silueta; luz: dirección de la luz principal del estudio. */
  g.poner = (t, { lluvia = 1, gotas: gt = 1, hilo: h = 0, sombra = null } = {}) => { der.poner(t, lluvia); izq.poner(t + 3, lluvia); gotas.poner(t, gt); hilo.poner(Math.min(1, h), t); acero.forEach((f) => f(h - 1, t)); sil.visible = sombra !== null; if (sil.visible) { sil.position.set(mez(-6.2, -2.98, sombra), 2.72, 3.9); sil.scale.setScalar(1.12); } return g; };
  return g;
}
