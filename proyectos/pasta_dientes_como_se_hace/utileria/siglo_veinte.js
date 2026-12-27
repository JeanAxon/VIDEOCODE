// Lugar E: el mismo cuarto de aseo en el siglo XX. Azulejo que se pega a la pared, foco colgante, marco del espejo (la cámara) y pijama de rayas (beats 13 y 14).
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, lim, suave, mez, azar, bola, tubo, malla, caja, crearTubo } from '@libreria/piezas3d/index.js';
import { plano, sinTinta } from './tinta.js';
import { repetida } from './laminas.js';
import { aseo, crearMangas, FONDO, VENTANA } from './cuarto_aseo.js';
import { torno } from './aseo_objetos.js';

const RAYAS = (rep) => repetida(64, 256, (c) => { c.fillStyle = '#e8f1fb'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#6f9fd2'; for (let i = 0; i < 4; i += 1) c.fillRect(0, i * 64 + 20, 64, 22); }, rep);
/** Pijama de rayas a lo largo, con solapas, ribete y botones. */
function trajePijama() {
  const g = new THREE.Group(); const tela = toon('#ffffff', RAYAS([1, 6])); const rib = toon('#2f5f9a'); const cla = toon('#e8f1fb'); const r = new THREE.Group(); r.scale.set(1.18, 1, 0.84); g.add(r);
  r.add(crearTubo(tela, { seg: 34, lados: 56, tapa: [0.1, 0.12] }).poner([[0, -0.10, 0], [0, 0.12, 0.008], [0, 0.30, 0.002], [0, 0.42, -0.004], [0, 0.488, -0.008]], [0.226, 0.222, 0.228, 0.208, 0.156], (u, d) => 0.004 * Math.sin(Math.atan2(d.x, d.z) * 7 + u * 6)));
  const cu = malla(new THREE.TorusGeometry(0.130, 0.021, 14, 64), cla, 0, 0.498, -0.012); cu.rotation.x = Math.PI / 2; r.add(cu);
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(s * 0.012, 0); f.lineTo(s * 0.118, 0.075); f.lineTo(s * 0.092, 0.160); f.lineTo(s * 0.058, 0.165); f.closePath(); const q = new THREE.ExtrudeGeometry(f, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 }); const m = malla(q, cla, 0, 0.330, 0.196); m.rotation.x = -0.34; g.add(m); }
  g.add(tubo([[0, -0.08, 0.194], [0, 0.10, 0.190], [0, 0.22, 0.194], [0, 0.330, 0.192]], [0.011, 0.011, 0.011, 0.010], rib, 20, 14)); for (const [y, z] of [[0.02, 0.205], [0.13, 0.204], [0.24, 0.207]]) g.add(bola(0.0115, cla, 0, y, z, 1, 1, 0.5));
  const falda = new THREE.Group(); g.add(falda); g.userData.falda = falda; for (const s of [-1, 1]) falda.add(tubo([[s * 0.100, 0.0, 0.0], [s * 0.112, -0.25, 0.035], [s * 0.122, -0.62, 0.02], [s * 0.125, -0.88, 0.0]], [0.128, 0.120, 0.104, 0.096], tela, 36, 28)); return g;
}
/** Azulejo: cada pieza salta a su sitio. poner(k): 0 pared vieja, 1 toda alicatada; la onda sale de `centro`. */
function crearAzulejo(centro) {
  const L = 0.165; const z = FONDO + 0.064; const W = VENTANA; const wx0 = W.x - W.m - 0.068; const wx1 = W.x + W.m + 0.068; const wy0 = W.y0 - 0.045; const wy1 = W.y1 + 0.072; const T = [];
  for (let j = 0; j < 19; j += 1) for (let i = -13; i < 14; i += 1) { let x0 = i * L; let x1 = x0 + L; let y0 = j * L; let y1 = y0 + L; const ox = Math.min(x1, wx1) - Math.max(x0, wx0); const oy = Math.min(y1, wy1) - Math.max(y0, wy0); if (ox > 0.001 && oy > 0.001) { if (ox > L - 0.001 && oy > L - 0.001) continue; if (ox < L - 0.001 && (ox <= oy || oy > L - 0.001)) { if (x0 < wx0) x1 = wx0; else x0 = wx1; } else if (y0 < wy0) y1 = wy0; else y0 = wy1; } if (x1 - x0 < 0.012 || y1 - y0 < 0.012) continue; T.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: (x1 - x0) / 2, b: (y1 - y0) / 2, banda: j === 8, s: i * 7 + j * 13 }); }
  const n = T.length; const P = new Float32Array(n * 8 * 3); const K = new Float32Array(n * 8 * 3); const N = new Float32Array(n * 8 * 3); const I = []; const c = new THREE.Color(); const junta = new THREE.Color('#9fb9c4');
  T.forEach((q, i) => { for (let v = 0; v < 8; v += 1) { const o = (i * 8 + v) * 3; if (v < 4) c.copy(junta); else c.set(q.banda ? '#3f9fa0' : azar(q.s) > 0.75 ? '#e9f3f6' : '#f7fbfc'); K.set([c.r, c.g, c.b], o); N.set([0, 0, 1], o); } for (const b of [0, 4]) { const e = i * 8 + b; I.push(e, e + 1, e + 2, e, e + 2, e + 3); } q.d = Math.hypot(q.x - centro[0], q.y - centro[1]) + 0.12 * azar(q.s + 3); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.BufferAttribute(K, 3)); geo.setIndex(I); const m = malla(geo, toon('#ffffff', null, { vertexColors: true })); m.frustumCulled = false; m.castShadow = false; m.visible = false; let antes = -1;
  m.poner = (k) => { m.visible = k > 0; if (!m.visible || k === antes) return; antes = k; T.forEach((q, i) => { const u = lim((k * 3.4 - q.d) / 0.55); const e = u <= 0 ? 0 : u >= 1 ? 1 : 1 + 1.9 * (u - 1) ** 3 + 0.9 * (u - 1) ** 2; const alza = 0.05 * (1 - u); for (let v = 0; v < 8; v += 1) { const d = v < 4 ? 0 : 0.0045; const sx = v % 4 === 0 || v % 4 === 3 ? -1 : 1; const sy = v % 4 < 2 ? -1 : 1; P.set([q.x + sx * Math.max(0, q.a - d) * e, q.y + sy * Math.max(0, q.b - d) * e, z + alza + (v < 4 ? 0 : 0.0016)], (i * 8 + v) * 3); } }); geo.attributes.position.needsUpdate = true; }; return m;
}
/** Foco desnudo que cuelga de un cable. luz(k): 0 apagado, 1 encendido. */
function crearFoco() {
  const g = new THREE.Group(); const vidrio = toon('#cdd6d8'); const b = torno(new THREE.CatmullRomCurve3([[0, -0.108], [0.026, -0.103], [0.046, -0.085], [0.054, -0.060], [0.048, -0.034], [0.028, -0.010], [0.022, 0.008]].map(([x, y]) => V3(x, y, 0))).getPoints(48).map((q) => [Math.max(0, q.x), q.y]), '#cdd6d8', 40); b.material = vidrio; vidrio.side = THREE.DoubleSide; g.add(b, malla(new THREE.CylinderGeometry(0.026, 0.026, 0.044, 28), toon('#c9973d'), 0, 0.022, 0), tubo([[0, 0.04, 0], [0.004, 0.6, 0], [0, 1.4, 0]], [0.006, 0.006], toon('#33302e'), 12, 10));
  const h = [[0.20, 0.30], [0.13, 0.42]].map(([r, o], i) => { const m = sinTinta(malla(new THREE.CircleGeometry(r, 48), plano('#fff2a8', { transparent: true, opacity: o, depthWrite: false }), 0, -0.055, -0.07 + i * 0.004)); m.userData.o = o; g.add(m); return m; });
  g.luz = (k, tt = 0) => { vidrio.color.set('#cdd6d8').lerp(new THREE.Color('#fff0a0'), k); vidrio.emissive.set('#000000').lerp(new THREE.Color('#d8a93a'), k); h.forEach((m, i) => { m.visible = k > 0.02; m.material.opacity = m.userData.o * k; m.scale.setScalar(k * (1 + 0.05 * Math.sin(tt * 5 + i))); }); }; return g;
}
/** Marco del espejo: va pegado a la cámara y ocupa el borde del cuadro. */
function crearMarco() {
  const g = new THREE.Group(); const D = 0.5; const borde = (a, b, r, s = new THREE.Shape()) => { s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const aro = (a0, b0, a1, b1, r, c, z) => { const s = borde(a0, b0, 0.001); s.holes.push(borde(a1, b1, r, new THREE.Path())); const m = malla(new THREE.ShapeGeometry(s, 24), plano(c), 0, 0, z); m.castShadow = m.receiveShadow = false; return m; }; /* medidas en fracción de media altura */
  g.add(aro(0.70, 1.10, 0.519, 0.958, 0.085, '#b8783f', 0), aro(0.5215, 0.9605, 0.503, 0.942, 0.075, '#8a5630', 0.002)); const br = plano('#ffffff', { transparent: true, opacity: 0.20, depthWrite: false }); for (const [x, w] of [[-0.40, 0.075], [-0.285, 0.026]]) { const q = new THREE.BufferGeometry().setFromPoints([[x, 0.30], [x + w, 0.30], [x + w + 0.36, 0.94], [x + 0.36, 0.94]].map(([a, b]) => new THREE.Vector3(a, b, 0))); q.setIndex([0, 1, 2, 0, 2, 3]); g.add(sinTinta(malla(q, br, 0, 0, -0.004))); }
  g.pegar = (cam) => { g.visible = true; const d = V3(); cam.getWorldDirection(d); g.position.copy(cam.position).addScaledVector(d, D); g.quaternion.copy(cam.quaternion); g.scale.setScalar(D * Math.tan((cam.fov * Math.PI) / 360)); }; return g;
}
let v = null;
/** El cuarto con todo lo de esta época. v.entrar({ en, giro, k }): k 0 siglo XIX … 1 alicatado, con foco y pijama. */
export function veinte() {
  if (v) return v; const a = aseo(); const { p, c, e } = a; p.agregarTraje('pijama', trajePijama()); p.vestir('piel'); const mangas = crearMangas(p, '#ffffff', 0.92, 0.018, '#2f5f9a'); mangas.children.forEach((m, i) => { if (i % 2 === 0) m.material = toon('#ffffff', RAYAS([1, 3])); }); p.g.remove(mangas); e.llevar(mangas);
  const pared = crearAzulejo([0.62, 2.02]); const foco = crearFoco(); const marco = crearMarco(); c.g.add(pared, foco, marco); foco.position.set(0.63, 2.10, -0.42); foco.visible = marco.visible = false;
  const base = a.entrar; const apagar = () => { pared.visible = foco.visible = marco.visible = false; c.lampara.visible = c.cuadro.visible = true; }; a.entrar = (o) => { apagar(); a.m.rotulo.style.transform = 'none'; a.m.rotulo.style.opacity = 1; base(o); };
  v = { a, pared, foco, marco, mangas, entrar({ k = 1, luz = k > 0 ? 1 : 0, ropa = k > 0, t = 0, ...o } = {}) { a.entrar({ luz: 0.80, ...o }); pared.poner(k); foco.visible = true; foco.luz(luz, t); c.lampara.visible = false; c.cuadro.visible = k <= 0; if (ropa) { p.vestir('pijama'); a.mangas.visible = false; mangas.visible = true; } }, actuar(o) { const x = a.actuar(o); mangas.seguir(); return x; } }; return v;
}
/** Bote de vidrio blanco: agarre en el centro, boca hacia +Y (en y 0,078). */
export function crearBote() { const g = new THREE.Group(); g.add(torno([[0, -0.075], [0.040, -0.075], [0.046, -0.068], [0.046, 0.045], [0.038, 0.058], [0.038, 0.078], [0.033, 0.078], [0.033, 0.055], [0, 0.050]], '#f4f6fb', 48), torno([[0.0468, -0.040], [0.0472, -0.038], [0.0472, 0.022], [0.0468, 0.024]], '#b79be0', 48)); for (let i = 0; i < 3; i += 1) g.add(sinTinta(bola(0.010, plano('#ffffff'), (i - 1) * 0.022, -0.008 + 0.012 * (i % 2), Math.sqrt(0.0472 ** 2 - ((i - 1) * 0.022) ** 2), 1, 1, 0.2))); return g; }
/** Montoncito de perlas para dentro del cuenco. nivel(k). */
export function crearPerlitas(n = 54) { const g = new THREE.Group(); const M = ['#f6f0ff', '#e4dcf8', '#dcecfb'].map((c) => toon(c)); const L = Array.from({ length: n }, (_, i) => { const u = Math.sqrt((i + 0.5) / n); const f = i * 2.39996; const m = bola(0.0125 + 0.003 * azar(i), M[i % 3], Math.cos(f) * u * 0.088, 0.066 + 0.036 * (1 - u * u) + 0.004 * azar(i + 7), Math.sin(f) * u * 0.088); m.castShadow = false; g.add(m); return m; }); g.nivel = (k) => L.forEach((m, i) => { const s = suave((k * 1.25 - ((i * 7) % n) / n) / 0.2); m.visible = s > 0.02; m.scale.setScalar(s); }); return g; }
