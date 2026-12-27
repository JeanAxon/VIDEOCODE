// Muestra «3D con tinta, de día»: color plano, contorno negro, sol, y cabeza transparente para ver el diente.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, suave, mez, azar, bola, caja, tubo, malla, crearTubo, lienzo } from '@libreria/piezas3d/index.js';
import { crearCavernicola, aTinta, actuar, crearSubtitulo } from '../comun/cavernicola.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x5b93ea, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 1.5 });
const { id, duracion } = manifiesto.beats[0]; const palabras = anclas[id].palabras;
const plano = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const sinTinta = (m) => { m.userData.sinContorno = true; m.castShadow = false; m.receiveShadow = false; return m; };
const poli = (pts, mat, z) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const m = malla(new THREE.ShapeGeometry(s), mat); m.position.z = z; return m; };

function manchado(base1, tonos, n, ex, ey, rep) { const t = lienzo(1024, 1024, (g) => { g.fillStyle = base1; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < n; i += 1) { g.fillStyle = tonos[i % tonos.length]; const x = 1024 * azar(i + 2); const y = 1024 * azar(i + 47); for (const dx of [0, 1024, -1024]) for (const dy of [0, 1024, -1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, ex * (0.4 + azar(i + 9)), ey * (0.4 + azar(i + 19)), 0.12 * (azar(i) - 0.5), 0, 7); g.fill(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; }

function pino(alto, k) { // k: 0 cerca, 1 lejos (se funde con el cielo)
  const g = new THREE.Group(); const lej = new THREE.Color('#8fb6d6'); const c = (a) => new THREE.Color(a).lerp(lej, k); const v = toon(c('#2f8f52')); const v2 = toon(c('#257a48')); const tr = toon(c('#7a4a30'));
  const tronco = tubo([[0, 0, 0], [0, alto * 0.5, 0]], [alto * 0.045, alto * 0.03], tr, 6, 12); g.add(tronco); const N = 5;
  for (let i = 0; i < N; i += 1) { const r = alto * (0.27 - 0.043 * i); const h = alto * 0.30; const q = new THREE.ConeGeometry(r, h, 26, 1, true); const p = q.attributes.position; for (let j = 0; j < p.count; j += 1) if (p.getY(j) < 0) { const w = Math.round((Math.atan2(p.getX(j), p.getZ(j)) / (Math.PI * 2)) * 26); const s = w % 2 ? 1 : 0.80; p.setXYZ(j, p.getX(j) * s, p.getY(j) - (w % 2 ? h * 0.10 : -h * 0.10), p.getZ(j) * s); } q.computeVertexNormals(); const m = malla(q.toNonIndexed(), i % 2 ? v2 : v, 0, alto * (0.30 + 0.165 * i), 0); m.material.side = THREE.DoubleSide; g.add(m); }
  return g;
}
function nube(x, y, z, s) { const g = new THREE.Group(); const m = plano('#ffffff'); for (const [a, b, r] of [[0, 0, 1], [1.1, 0.15, 1.25], [2.3, 0, 0.95], [-1, -0.2, 0.7], [3.2, -0.25, 0.65]]) g.add(sinTinta(bola(r, m, a, b, 0, 1, 0.8, 0.1))); g.add(sinTinta(caja(5, 0.7, 0.05, m, 1.1, -0.62, 0.02, 0.3))); g.position.set(x, y, z); g.scale.setScalar(s); return g; }
function mata(x, z, s, sem) { const g = new THREE.Group(); const m = toon(sem % 2 ? '#4aa84e' : '#3f9a47'); for (let i = 0; i < 9; i += 1) { const a = (i / 9) * 6.28 + sem; const l = 0.16 + 0.12 * azar(i + sem); g.add(tubo([[0, 0, 0], [Math.cos(a) * l * 0.35, l * 0.8, Math.sin(a) * l * 0.35], [Math.cos(a) * l, l, Math.sin(a) * l]], [0.014, 0.012, 0.001], m, 8, 5)); } g.position.set(x, 0, z); g.scale.setScalar(s); return g; }

function jabali() { // recién cazado, echado de lado: entero y limpio
  const g = new THREE.Group(); const c = toon('#6b4a36'); const o = toon('#4a3226'); const h = toon('#d98f86'); const col = toon('#f6ecd2');
  g.add(tubo([[-0.56, 0.24, 0], [-0.25, 0.29, 0], [0.12, 0.33, 0], [0.42, 0.26, 0], [0.62, 0.19, 0.02], [0.80, 0.135, 0.04], [0.90, 0.12, 0.05]], [0.17, 0.26, 0.31, 0.225, 0.165, 0.095, 0.075], c, 60, 34));
  const jeta = malla(new THREE.CylinderGeometry(0.078, 0.082, 0.05, 28), h, 0.955, 0.115, 0.055); jeta.rotation.z = Math.PI / 2; g.add(jeta, bola(0.016, o, 0.982, 0.125, 0.082), bola(0.016, o, 0.982, 0.125, 0.030));
  g.add(tubo([[0.82, 0.085, 0.115], [0.86, 0.13, 0.155], [0.845, 0.205, 0.165]], [0.022, 0.018, 0.002], col, 16, 12)); g.add(tubo([[0.605, 0.235, 0.155], [0.635, 0.225, 0.158], [0.665, 0.232, 0.145]], [0.008, 0.009, 0.008], o, 10, 8));
  for (const z of [0.12, -0.10]) { const e = bola(0.085, o, 0.44, 0.45, z, 0.55, 1.15, 0.28); e.rotation.set(z * 3, 0, 0.5); g.add(e); }
  for (const [x, a] of [[-0.40, -0.1], [-0.24, 0.06], [0.16, 0.0], [0.32, 0.12]]) g.add(tubo([[x, 0.17, 0.14], [x + a, 0.10, 0.36], [x + a * 1.6 + 0.03, 0.055, 0.52]], [0.082, 0.050, 0.040], c, 18, 16), bola(0.045, o, x + a * 1.7 + 0.035, 0.05, 0.55, 0.9, 0.8, 1.2));
  for (let i = 0; i < 20; i += 1) { const x = -0.42 + i * 0.047; const y = 0.27 + 0.31 * Math.sin(Math.PI * (0.22 + i * 0.036)); g.add(tubo([[x, y - 0.06, -0.03], [x - 0.02, y + 0.04, -0.03], [x - 0.075, y + 0.095, -0.03]], [0.026, 0.022, 0.001], o, 8, 8)); }
  g.add(tubo([[-0.70, 0.27, 0], [-0.80, 0.30, 0.02], [-0.83, 0.22, 0.05]], [0.018, 0.014, 0.020], o, 14, 8)); return g;
}

/** Calavera de dibujo dentro de la cabeza (unidades de cabeza.js) con el diente que duele. */
function calavera() {
  const g = new THREE.Group(); const h = toon('#a9c3ee'); const d = toon('#eef4ff'); const n = plano('#2a3d78');
  const cr = malla(new THREE.SphereGeometry(1, 48, 36), h, 0, 0.115, -0.05); cr.scale.set(0.262, 0.275, 0.315); g.add(cr, bola(0.17, h, 0, -0.06, 0.10, 1.02, 0.82, 0.92));
  for (const s of [-1, 1]) { g.add(bola(0.066, n, s * 0.098, 0.015, 0.232, 1.05, 1, 0.55), tubo([[s * 0.10, -0.075, 0.232], [s * 0.185, -0.070, 0.12], [s * 0.225, -0.035, -0.02]], [0.026, 0.024, 0.018], h, 18, 14)); }
  g.add(bola(0.030, n, 0, -0.085, 0.252, 0.85, 1.25, 0.5));
  const mand = new THREE.Group(); g.add(mand); for (const s of [-1, 1]) mand.add(tubo([[s * 0.205, -0.045, -0.055], [s * 0.198, -0.20, -0.045], [s * 0.178, -0.300, 0.005], [s * 0.120, -0.352, 0.130], [0, -0.372, 0.215]], [0.030, 0.036, 0.044, 0.042, 0.046], h, 40, 18));
  let malo = null; const N = 13; for (let i = 0; i < N; i += 1) { const f = mez(-1.42, 1.42, i / (N - 1)); const x = 0.142 * Math.sin(f); const z = 0.085 + 0.142 * Math.cos(f); const a = Math.abs(f); const w = a > 0.75 ? 0.040 : 0.033;
    const up = caja(w, 0.060, 0.034, d, x, -0.178, z, 0.011); up.rotation.y = f; g.add(up); const lo = caja(w, 0.062, 0.036, d, x * 0.98, -0.292, z * 0.98, 0.011); lo.rotation.y = f; mand.add(lo); if (i === N - 3) malo = lo; }
  malo.material = plano('#ff2a1c', { depthTest: false, transparent: true }); malo.renderOrder = 7; malo.scale.set(1.35, 1.35, 1.35); const o = malo.position; const nervio = crearTubo(plano('#ff3b2f', { depthTest: false, transparent: true }), { seg: 80, lados: 12 }).poner([[o.x, o.y - 0.02, o.z], [o.x + 0.030, o.y - 0.055, o.z - 0.06], [0.198, -0.25, -0.02], [0.215, -0.10, -0.045], [0.215, 0.06, 0.0], [0.190, 0.20, 0.0], [0.10, 0.31, 0.0], [0.0, 0.33, 0.0]], [0.013, 0.012, 0.012, 0.012, 0.013, 0.014, 0.016, 0.018]); nervio.renderOrder = 8; sinTinta(nervio); g.add(nervio);
  const total = nervio.geometry.index.count; const onda = [0, 1, 2].map(() => { const m = sinTinta(bola(0.030, plano('#ffd23f', { depthTest: false, transparent: true }))); m.renderOrder = 9; g.add(m); return m; }); const curva = new THREE.CatmullRomCurve3([[o.x, o.y, o.z], [o.x + 0.030, o.y - 0.055, o.z - 0.06], [0.198, -0.25, -0.02], [0.215, -0.10, -0.045], [0.215, 0.06, 0], [0.190, 0.20, 0], [0.10, 0.31, 0], [0, 0.33, 0]].map((q) => V3(...q)), false, 'centripetal');
  g.poner = (k, t) => { nervio.geometry.setDrawRange(0, Math.floor((total * k) / 6) * 6); const l = 1.55 + 0.25 * Math.max(0, Math.sin(t * 13)); malo.scale.setScalar(l); onda.forEach((m, i) => { const u = (t * 1.25 + i / 3) % 1; m.visible = u < k; m.position.copy(curva.getPoint(Math.min(0.999, u))); m.scale.setScalar(0.8 + 0.5 * Math.sin(u * Math.PI)); }); mand.position.y = -0.012 - 0.006 * Math.sin(t * 40); }; return g;
}
const vidrio = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: {}, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.7); gl_FragColor = vec4(mix(vec3(0.07,0.14,0.42),vec3(0.62,0.84,1.0),f), mix(0.42,0.95,f)); }' });

/** Rayitas de dolor alrededor de un punto, siempre hacia la cámara. */
function rayitas(n, r0, r1, color) { const g = new THREE.Group(); for (let i = 0; i < n; i += 1) { const a = mez(-0.95, 0.95, i / (n - 1)); const m = sinTinta(tubo([[Math.sin(a) * r0, Math.cos(a) * r0, 0], [Math.sin(a) * r1, Math.cos(a) * r1, 0]], [0.011, 0.005], plano(color), 4, 8)); g.add(m); } return g; }

const beat = { id, duracion, estado: null, preparar() {
  if (beat.estado) return; const E = base.escena; const g = new THREE.Group(); E.add(g);
  base.luzHemisferica.color.set('#ffffff'); base.luzHemisferica.groundColor.set('#c9b79c'); base.luzHemisferica.intensity = 1.25; base.luzSol.intensity = 2.15;
  const cielo = malla(new THREE.SphereGeometry(75, 32, 32), plano('#ffffff', { side: THREE.BackSide, map: lienzo(8, 256, (q) => { const f = q.createLinearGradient(0, 0, 0, 256); f.addColorStop(0.2, '#3f7fe6'); f.addColorStop(0.5, '#b4d4f7'); q.fillStyle = f; q.fillRect(0, 0, 8, 256); }) }), 0, 0, 0); g.add(sinTinta(cielo)); g.add(nube(-9, 11.5, -40, 1.7), nube(5, 14.5, -40, 2.1), nube(-3, 7.6, -40, 1.1));
  const suelo = malla(new THREE.PlaneGeometry(90, 14), toon('#ffffff', manchado('#cfa673', ['#c0945f', '#dcb888', '#b98c58'], 60, 95, 20, [7, 1.6])), 0, 0, 3.2); suelo.rotation.x = -Math.PI / 2; g.add(suelo);
  const rio = malla(new THREE.PlaneGeometry(90, 2.6), toon('#ffffff', manchado('#3f9fd0', ['#58b4de', '#e6f6fb', '#358fc0'], 40, 130, 6, [6, 0.6])), 0, 0.01, -5.0); rio.rotation.x = -Math.PI / 2; g.add(rio);
  const pasto = malla(new THREE.PlaneGeometry(90, 40), toon('#ffffff', manchado('#86c75b', ['#79bb50', '#97d36b'], 50, 130, 18, [7, 4])), 0, 0.02, -26.2); pasto.rotation.x = -Math.PI / 2; g.add(pasto);
  for (let i = 0; i < 15; i += 1) { const k = azar(i + 4); const z = -8 - 11 * k; const p = pino(5.2 + 2.6 * azar(i + 21), 0.02 + 0.30 * k); p.position.set(-13 + i * 1.9 + azar(i) * 1.2, 0, z); p.rotation.y = i; g.add(p); }
  for (let i = 0; i < 8; i += 1) { const p = pino(4.6 + 2 * azar(i + 61), 0.05 + 0.2 * azar(i + 9)); p.position.set(-13.5 - 5 * azar(i + 33), 0, -13 + i * 1.9); p.rotation.y = i; g.add(p); } g.add(nube(-38, 11, -12, 1.5)); g.children[g.children.length - 1].rotation.y = 1.2;
  /* peñasco con boca de cueva a la derecha */
  const roca = (x, y, z, sx, sy, sz, c, sem) => { const q = new THREE.IcosahedronGeometry(1, 4); const p = q.attributes.position; for (let i = 0; i < p.count; i += 1) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const f = 1 + 0.10 * Math.sin(v.x * 4 + sem) * Math.cos(v.y * 5 + sem) + 0.07 * Math.sin(v.z * 7 + v.y * 3); p.setXYZ(i, v.x * f, v.y * f, v.z * f); } q.computeVertexNormals(); const m = malla(q, toon(c), x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
  roca(3.0, 0.9, -3.2, 2.1, 2.7, 1.5, '#a99d92', 1); roca(4.6, 0.5, -2.6, 1.9, 2.0, 1.4, '#978b81', 3); g.add(sinTinta(poli([[1.75, 0], [1.72, 0.7], [1.95, 1.25], [2.4, 1.5], [2.85, 1.3], [3.05, 0.7], [3.05, 0]], plano('#2c2230'), -1.63))); const asiento = roca(0, 0.21, -0.06, 0.40, 0.27, 0.33, '#9a8f86', 5); asiento.rotation.y = 0.4;
  roca(-2.5, 0.05, 1.0, 0.28, 0.18, 0.2, '#a99d92', 2); roca(1.35, 0.04, 0.75, 0.16, 0.11, 0.13, '#8f847b', 6);
  for (const [x, z, s, n] of [[-1.15, 1.1, 1.2, 1], [1.0, -1.2, 1.4, 2], [-2.2, -1.9, 1.7, 3], [1.7, 1.5, 1.2, 4], [-0.9, -2.8, 1.6, 5], [0.8, -3.2, 1.8, 6]]) g.add(mata(x, z, s, n));
  const j = jabali(); j.position.set(-0.90, 0, -0.62); j.rotation.y = Math.PI - 0.38; j.scale.set(0.80, 0.80, -0.80); g.add(j);
  const lanza = new THREE.Group(); lanza.add(tubo([[0, 0, 0], [0, 2.0, 0]], [0.022, 0.020], toon('#8a5a34'), 6, 12)); const punta = malla(new THREE.ConeGeometry(0.062, 0.24, 4), toon('#7d8794'), 0, 2.10, 0); punta.scale.z = 0.4; lanza.add(punta, malla(new THREE.CylinderGeometry(0.034, 0.034, 0.10, 14), toon('#d9c49a'), 0, 1.97, 0)); lanza.position.set(0.50, 0, -0.80); lanza.rotation.set(-0.30, 0, 0.10); g.add(lanza);
  const p = crearCavernicola({ escalaCabeza: 0.52, piel: '#d98f63', pelo: '#5a2f1c' }); aTinta(p.raiz, toon, p.cab.ojos.map((o) => o.globo.malla)); g.add(p.raiz);
  const cal = calavera(); p.cabeza.add(cal); const fantasma = new THREE.Group(); const mv = vidrio(); const cuero = new THREE.Mesh(p.cab.g.children[0].geometry, mv); cuero.renderOrder = 5; fantasma.add(cuero); p.cab.g.children[0].geometry && p.cabeza.add(fantasma); sinTinta(cuero);
  const ray = rayitas(7, 0.30, 0.43, '#e5392e'); g.add(ray); const ray2 = rayitas(9, 0.33, 0.43, '#ffd23f'); g.add(ray2);
  const sub = crearSubtitulo(contenedor, palabras); beat.estado = { g, p, cal, fantasma, ray, ray2, sub, j };
}, actualizar(ctx, t) {
  const { p, cal, fantasma, ray, ray2, sub } = beat.estado; const rx = t >= 4.62 && t < 6.02; actuar(p, t, { mano: rx ? 0 : 1 });
  p.cab.g.visible = !rx; p.pelos.visible = p.barba.visible = p.bigote.visible = !rx; if (rx) p.arrugas.visible = false; fantasma.visible = cal.visible = rx; cal.poner(suave((t - 4.80) / 0.95), t);
  const T = [[0, 1.04, [0.40, 1.45, 5.6], [0.32, 1.38, 5.0], [-0.42, 0.80, 0], [-0.34, 0.84, 0], 35], [1.04, 3.74, [2.0, 1.36, 2.1], [1.55, 1.34, 2.0], [-0.06, 1.12, 0.14], [-0.09, 1.14, 0.16], 35], [3.74, 4.62, [0.25, 1.30, 2.45], [0.20, 1.24, 1.95], [0.02, 1.20, 0.12], [0.02, 1.20, 0.16], 31], [4.62, 6.02, [1.75, 1.30, 1.25], [1.52, 1.28, 1.10], [0.02, 1.25, 0.17], [0.02, 1.26, 0.17], 30], [6.02, 99, [0.12, 1.12, 3.00], [0.08, 1.10, 2.75], [0.07, 1.17, 0.14], [0.07, 1.18, 0.14], 33]];
  const q = T.find((x) => t < x[1]); const k = suave((t - q[0]) / (Math.min(q[1], duracion) - q[0])); const golpe = t > 3.74 && t < 4.18 ? 0.03 * Math.sin((t - 3.74) * 60) * (1 - (t - 3.74) / 0.44) : 0;
  const r = base.rigCamara; r.posicion.set(...q[2]).lerp(V3(...q[3]), k); r.objetivo.set(...q[4]).lerp(V3(...q[5]), k); r.objetivo.x += golpe; r.objetivo.y += golpe * 0.6; base.camara.fov = q[6]; r.zoom = 1; r.aplicar();
  const m = p.enCabeza([0.30, -0.20, 0.16]); ray.position.copy(m); ray.quaternion.copy(base.camara.quaternion); ray.rotateZ(-1.35); const la = Math.max(0, Math.sin((t - 4.2) * 7.2)); ray.visible = false; ray.scale.setScalar(0.85 + 0.3 * la); const c = p.enCabeza([0, 0.12, 0.05]); ray2.position.copy(c); ray2.quaternion.copy(base.camara.quaternion); ray2.visible = t > 5.75; ray2.scale.setScalar(0.9 + 0.18 * la);
  sub(t);
} };
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat], manifiesto), { fpsPorDefecto: 30 });
