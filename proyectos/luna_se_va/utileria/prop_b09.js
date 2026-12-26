// Atardecer antiguo con un dinosaurio de cuello largo y fondo del mar con una almeja en forma de cono (rudista) y sus rayas de cada día. Beat 09.
import * as THREE from 'three';
import { V, lim, mez } from './tiempo.js';
import { solido, mat, en, textura, manchas, sombra, resplandor, tinta, plano, azar } from './malla.js';
import { TINTA } from './rasgos.js';

/** Cuerpo de una pieza: anillos de radio variable sobre una espina. Cada punto: [x, y, radio]. */
function barrido(puntos, extra = 0, n = 110, m = 28) {
  const c = new THREE.CatmullRomCurve3(puntos.map(([x, y]) => V(x, y, 0)), false, 'centripetal'), pos = [], uv = [], ind = [], P = puntos.length - 1;
  for (let i = 0; i <= n; i += 1) {
    const s = i / n, p = c.getPoint(s), d = c.getTangent(s), nn = V(-d.y, d.x, 0), f = s * P, a = Math.min(P - 1, Math.floor(f)), q = f - a, r0 = puntos[a][2], r1 = puntos[a + 1][2], r = (r0 + (r1 - r0) * q * q * (3 - 2 * q)) + extra;
    for (let j = 0; j <= m; j += 1) { const g = j / m * 6.28318, cy = Math.cos(g) * r, cz = Math.sin(g) * r * 0.94; pos.push(p.x + nn.x * cy, p.y + nn.y * cy, cz); uv.push(s * 3, j / m); }
  }
  for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) { const a = i * (m + 1) + j, b = a + m + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); return g;
}
const TRONCO = [[-5.6, 1.0, 0.03], [-4.6, 1.05, 0.13], [-3.5, 1.35, 0.32], [-2.5, 1.75, 0.68], [-1.5, 1.95, 0.92], [-0.6, 1.98, 0.8]];
const ALTO = [...TRONCO, [0.1, 2.35, 0.5], [0.5, 3.0, 0.34], [0.72, 3.75, 0.27], [0.95, 4.4, 0.25], [1.32, 4.72, 0.33], [1.75, 4.66, 0.31], [2.08, 4.56, 0.25], [2.27, 4.52, 0.16], [2.36, 4.5, 0.02]];
const BAJO = [...TRONCO, [0.15, 2.2, 0.5], [0.8, 2.6, 0.34], [1.3, 3.15, 0.27], [1.65, 3.7, 0.25], [2.05, 3.95, 0.33], [2.47, 3.82, 0.31], [2.79, 3.68, 0.25], [2.97, 3.6, 0.16], [3.05, 3.57, 0.02]];
/** Suelo en y = 0; mira a +X. `posar({ cuello: 0 alto a 1 bajo, paso, ojo })`. */
export function crearDinosaurio() {
  const g = new THREE.Group(), piel = mat(0x62d6b4, { map: manchas('#ffffff', ['#bfe8d0', '#e9fff2', '#8fd0b4', '#7cc0a8'], 17, 150, 46) }), mallas = [[0, piel], [0.055, tinta]].map(([e, m]) => { const a = barrido(ALTO, e), b = barrido(BAJO, e); a.morphAttributes.position = [b.attributes.position]; a.morphAttributes.normal = [b.attributes.normal]; const o = new THREE.Mesh(a, m); o.morphTargetInfluences = [0]; o.frustumCulled = false; g.add(o); return o; });
  const pata = (x, z, k) => { const p = new THREE.Group(), c = new THREE.LatheGeometry([[0.001, 0], [0.3, 0], [0.33, 0.1], [0.26, 0.4], [0.27, 0.8], [0.38, 1.3], [0.34, 1.6], [0.001, 1.75]].map(([r, y]) => new THREE.Vector2(r * k, y)), 24); c.translate(0, -1.6, 0); p.add(solido(c, piel, 0.05)); for (const d of [-0.16, 0, 0.16]) p.add(en(solido(new THREE.SphereGeometry(0.075, 12, 8), mat(0xfff1d6), 0.02), 0.27 * k, -1.53, d * k)); p.position.set(x, 1.6, z); g.add(p); return p; };
  const patas = [pata(-0.75, 0.42, 1), pata(-2.25, 0.42, 1.08), pata(-0.45, -0.42, 1), pata(-2.0, -0.42, 1.08)];
  const cara = new THREE.Group(), ojo = new THREE.Group(); ojo.add(en(new THREE.Mesh(new THREE.CircleGeometry(0.185, 32), plano(TINTA)), 0, 0, 0), en(new THREE.Mesh(new THREE.CircleGeometry(0.135, 32), plano(0xffffff)), 0, 0, 0.01)); ojo.scale.y = 1.2;
  const linea = (ps, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 20, r, 8), plano(TINTA));
  cara.add(en(ojo, 0.03, 0.03, 0.34), linea([V(0.2, -0.13, 0.3), V(0.45, -0.17, 0.29), V(0.72, -0.08, 0.2)], 0.024), linea([V(-0.13, 0.27, 0.27), V(0.03, 0.31, 0.25), V(0.19, 0.27, 0.27)], 0.026)); g.add(cara);
  g.add(en(sombra(5.4, 2, 0.55), -1.4, 0.05, 0.2));
  g.posar = ({ cuello = 0, paso: k = 0, ojo: o = 1 }) => { for (const m of mallas) m.morphTargetInfluences[0] = cuello; cara.position.set(mez(1.36, 2.09, cuello), mez(4.72, 3.95, cuello), 0); cara.rotation.z = mez(-0.12, -0.3, cuello); ojo.scale.y = 1.2 * Math.max(0.12, o); patas.forEach((p, i) => { p.rotation.z = 0.22 * k * (i === 0 || i === 3 ? 1 : -1); }); };
  g.posar({}); return g;
}
/** Cícada: tronco corto y hojas en abanico. */
function cicada(k, semilla) {
  const g = new THREE.Group(), z = azar(semilla), verde = mat(0x3f9a56), claro = mat(0x6cc060); g.add(en(solido(new THREE.CylinderGeometry(0.13, 0.2, 0.7, 12), mat(0x8a5634, { map: manchas('#ffffff', ['#c9a080', '#f0d8c0'], 5, 60, 60) }), 0.035), 0, 0.3, 0));
  const forma = new THREE.Shape(); forma.moveTo(0, -0.05); forma.quadraticCurveTo(0.6, 0.2, 1.25, 0); forma.quadraticCurveTo(0.6, -0.2, 0, -0.05); const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.03, bevelEnabled: false, curveSegments: 14 }), p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); p.setY(i, p.getY(i) - 0.34 * x * x); } geo.computeVertexNormals();
  for (let i = 0; i < 9; i += 1) { const o = solido(geo, i % 2 ? verde : claro, 0.028); o.position.y = 0.66; o.rotation.set(0, (i / 9 + z() * 0.05) * 6.283, 0.75 + z() * 0.35, 'YXZ'); g.add(o); } g.scale.setScalar(k); return g;
}
export function crearValleAntiguo() {
  const g = new THREE.Group(), suelo = (r, c, x, zz, s) => en(solido(new THREE.SphereGeometry(r, 96, 64), mat(c, { map: manchas('#ffffff', ['#e8c890', '#fff0c8', '#c8a070'], s, 220, 30) }), 0.08), x, -r, zz); g.add(suelo(16, 0x9a7a3a, 0, 0, 31), en(suelo(9, 0x6f4a5e, 0, 0, 32), -4.5, -7.0, -9), en(suelo(8, 0x85506a, 0, 0, 33), 5, -6.4, -11));
  for (const [x, z, k, s] of [[2.1, -1.6, 1.15, 2], [-2.6, 2.6, 0.9, 3], [1.75, 2.7, 0.8, 4], [3.6, -3, 1.4, 6]]) { const y = Math.sqrt(256 - x * x - z * z) - 16; g.add(en(cicada(k, s), x, y, z), en(sombra(1.4 * k), x, y + 0.04, z)); }
  g.add(en(resplandor(0xff8a2a, 15, 0.75), 1.5, 1.5, -12), en(resplandor(0xffd06a, 7, 0.7), 1.5, 1.0, -11.5)); return g;
}

/** Fondo del mar: degradado, rayos de luz, arena, algas y burbujas. `mover(t)`. */
export function crearFondoMar() {
  const g = new THREE.Group(), fondo = textura(512, 1024, (x, W, H) => { const d = x.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#7fe3f0'); d.addColorStop(0.3, '#2aa7d6'); d.addColorStop(0.65, '#155fa8'); d.addColorStop(1, '#0c2f70'); x.fillStyle = d; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i += 1) { const a = 30 + i * 90, r = x.createLinearGradient(0, 0, 0, H * 0.75); r.addColorStop(0, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + 34, 0); x.lineTo(a + 10 - i * 14, H * 0.75); x.lineTo(a - 80 - i * 14, H * 0.75); x.fill(); } });
  g.add(en(new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: fondo, toneMapped: false })), 0, 4.5, -8), en(solido(new THREE.SphereGeometry(18, 96, 64), mat(0xe8c88a, { map: manchas('#ffffff', ['#d8b888', '#fff4d8', '#c8a878'], 41, 260, 26) }), 0.07), 0, -18, 0));
  const z = azar(23), algas = [], burbujas = []; for (const [x, zz, h] of [[-2.1, -1.4, 1.7], [-1.75, -1.8, 1.2], [2.0, -1.9, 2.0], [2.35, -1.3, 1.3], [-2.3, 1.2, 0.8]]) { const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.16, h * 0.35, 0), V(-0.12, h * 0.7, 0), V(0.1, h, 0)]), geo = new THREE.TubeGeometry(c, 30, 0.1, 10); geo.scale(1, 1, 0.5); { const p = geo.attributes.position; for (let i = 0; i <= 30; i += 1) { const q = c.getPointAt(i / 30), r = Math.sqrt(Math.max(0, 1 - (i / 30) ** 5)); for (let j = 0; j <= 10; j += 1) { const n = i * 11 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, p.getZ(n) * r); } } } const a = en(solido(geo, mat(0x2f9a6a), 0.035), x, -0.15, zz); g.add(a); algas.push(a); }
  for (let i = 0; i < 14; i += 1) { const b = new THREE.Group(), r = 0.05 + z() * 0.09; b.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 8, 24), plano(0xdff8ff)), en(new THREE.Mesh(new THREE.CircleGeometry(r * 0.25, 12), plano(0xffffff)), -r * 0.35, r * 0.35, 0)); g.add(b); burbujas.push([b, z() * 5 - 2.5, z() * 2.5 - 2, 0.6 + z() * 0.8, z() * 6]); }
  g.mover = (t) => { algas.forEach((a, i) => { a.rotation.z = 0.09 * Math.sin(t * 1.7 + i); }); burbujas.forEach(([b, x, zz, vel, f]) => { const y = (t * vel + f) % 6; b.position.set(x + 0.12 * Math.sin(y * 3 + f), y, zz); }); }; g.mover(0); return g;
}
const N = 20, H = 2.7, radioDe = (s) => 0.13 + 0.66 * s ** 0.72, comba = (s) => -0.62 * (1 - s) ** 2; // cuerno: la punta se curva hacia un lado
/** Rudista: cono clavado en la arena, con tapa y ojos. `encender(n)`: rayas encendidas (con decimales); `abrir(k)`: tapa. */
export function crearRudista() {
  const g = new THREE.Group(), perfil = [new THREE.Vector2(0.001, -0.02)]; for (let i = 0; i <= 160; i += 1) { const s = i / 160; perfil.push(new THREE.Vector2(radioDe(s), s * H)); } perfil.push(new THREE.Vector2(0.6, H + 0.02), new THREE.Vector2(0.001, H - 0.1));
  const cuerno = new THREE.LatheGeometry(perfil, 64); { const p = cuerno.attributes.position; for (let i = 0; i < p.count; i += 1) p.setX(i, p.getX(i) + comba(Math.min(1, Math.max(0, p.getY(i) / H)))); cuerno.computeVertexNormals(); }
  g.add(solido(cuerno, mat(0xf0b48c, { map: manchas('#ffffff', ['#ffe4d0', '#e0a890', '#fff6ea'], 51, 130, 40) }), 0.055)); const rayas = [];
  for (let i = 1; i <= N; i += 1) { const s = (i - 0.35) / N, m = new THREE.MeshBasicMaterial({ color: 0x9c5a48, toneMapped: false }), o = new THREE.Mesh(new THREE.TorusGeometry(radioDe(s) - 0.004, 0.024, 10, 64), m); o.rotation.set(Math.PI / 2, -0.35 * (1 - s), 0); o.position.set(comba(s), s * H, 0); g.add(o); rayas.push([o, m]); }
  const tapa = new THREE.Group(), domo = new THREE.SphereGeometry(0.86, 48, 20, 0, 6.2832, 0, Math.PI / 2); domo.scale(1, 0.42, 1); const t = solido(domo, mat(0xe08a70, { map: manchas('#ffffff', ['#ffd8c8', '#d09080'], 52, 70, 50), side: THREE.DoubleSide }), 0.055); t.position.z = 0.8; tapa.add(t); tapa.position.set(0, H + 0.02, -0.8); g.add(tapa);
  const ojos = new THREE.Group(); for (const l of [-1, 1]) { const o = new THREE.Group(); o.add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), plano(TINTA)), en(new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), plano(0xffffff)), 0, 0, 0.01)); o.scale.y = 1.2; o.position.set(l * 0.24, 0, 0); ojos.add(o); } g.add(ojos); g.ojos = ojos;
  const apagada = new THREE.Color(0x9c5a48), viva = new THREE.Color(0xffd23f); g.altura = (n) => (n / N) * H;
  g.encender = (n) => rayas.forEach(([o, m], i) => { const k = lim(n - i), p = k < 1 ? Math.sin(k * Math.PI) : 0; m.color.copy(apagada).lerp(viva, k); o.scale.set(1 + 0.05 * p, 1 + 0.05 * p, 1 + 0.5 * k + p); });
  g.abrir = (k, parpado = 1) => { tapa.rotation.x = -0.62 * k; ojos.position.set(0, H - 0.14 + 0.42 * k, 0.55); ojos.visible = k > 0.15; ojos.children.forEach((o) => { o.scale.y = 1.2 * Math.max(0.1, parpado); }); }; g.encender(0); g.abrir(0); return g;
}

