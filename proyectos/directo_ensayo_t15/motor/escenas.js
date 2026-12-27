import * as M from '../../utileria/_reuso/piezas_directo/utileria/materiales.js';
import { rugoso, crearPatioAntiguo } from '../../utileria/_reuso/piezas_directo/utileria/escenarios.js';
import { metal as metalMalla } from '../../utileria/_reuso/piezas_directo/utileria/malla.js';
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { crearVarilla } from '../../utileria/_reuso/casa_por_dentro/utileria/varilla.js';
import * as V from '../../utileria/lavaderos_antes.js';
const VIDEO = { fondo: '#cfd8dc', ambiente: ['#ffffff', '#b8a890'], principal: '#fff2dc', contraluz: ['#ffd9a8', '#bcd8ff'], ella: {}, el: {} };
const ver3 = (px, py, pz, tx, ty, tz, f = 30) => { C2.position.set(px, py, pz); C2.up.set(0, 1, 0); C2.fov = f; C2.lookAt(tx, ty, tz); C2.updateProjectionMatrix(); };
function ocultar() {}
const Q = {}; let mesa, patio, ana;
/** Bola y cubo de cada material, en rejilla de 3 por fila. */
function rejilla(lista, esc = 1) { const g = new T.Group(); lista.forEach((m, i) => { const x = (i % 2 - .5) * .62, z = -.42 * Math.floor(i / 2) * 1.25; mesh(new T.SphereGeometry(.12, 96, 64), m, [x - .14, .12, z], g); mesh(new T.BoxGeometry(.2, .2, .2), m, [x + .13, .1, z], g).rotation.y = .5; }); return g; }
const cambia = (o, f) => { o.traverse((q) => { if (q.isMesh) { const m = f(q); if (m) q.material = m; } }); return o; };
const PIEZAS_M = [
  ['jarra', () => M.crearJarraMetal(), .3], ['lamina_ox', () => M.crearLaminaOndulada(), 1.15], ['cubeta', () => M.crearCubeta(), .45], ['tierra', () => M.crearTierraSeca(), 1.1], ['monton', () => M.crearMontonTierra(), 1],
  ['barro', () => M.crearBarro(), 1.05], ['vasija', () => M.crearVasija(), .4], ['bloque', () => M.crearBloqueCemento(), .45], ['roca', () => M.crearRoca(), .42], ['rio', () => M.crearPiedrasRio(), .9], ['ladrillo', () => M.crearLadrillo(), .25], ['muro', () => M.crearMuroLadrillo(), 1.5], ['arena', () => M.crearArena(), 1.05],
];
function escenario() {
  mesa = pieza(new T.Group()); mesh(new T.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), mat({ color: '#b9b4aa', roughness: .95 }), null, mesa);
  const acero = mat({ color: 0xd8dce2, metalness: 1, roughness: .25 });
  Q.antesA = pieza(rejilla([metalMalla(), acero, rugoso('#b08a5a', '#6e4e2c'), rugoso('#a98a5c', '#6c5232', { base: 8, relieve: .02 }), rugoso('#a7a49b', '#5d5a55'), rugoso('#c9c6be', '#8d8a84', { base: 8 })]));
  Q.antesB = pieza(new T.Group()); for (const [o, x, z] of [[V.crearTinaPiedra().grupo, -.55, -.1], [V.crearCaldero().grupo, .5, -.1], [V.crearAnfora(), -.35, -1.1], [V.crearTinaMotor().grupo, .5, -1.25]]) { o.position.set(x, 0, z); Q.antesB.add(o); }
  Q.antesC = pieza(new T.Group()); { const v = crearVarilla(), o = v.grupo || v; o.scale.setScalar(.12); o.position.set(-.2, .36, 0); Q.antesC.add(o); const p = V.crearRio(); Q.antesC.add(p.grupo); p.grupo.position.set(.3, 0, -.6); }
  for (const [n, f, t] of PIEZAS_M) { const o = pieza(f()); o.userData.t = t; Q[n] = o; }
  const L = M.MATERIALES.map((n) => M.material(n)); Q.r1 = pieza(rejilla(L.slice(0, 6))); Q.r2 = pieza(rejilla(L.slice(6, 12)));
  Q.vestidas = pieza(new T.Group());
  const tina = cambia(V.crearTinaPiedra().grupo, (q) => (q.geometry.type === 'LatheGeometry' ? M.material('piedra_tallada') : null)); tina.children[0].geometry = M.quebrar(new T.LatheGeometry(new T.CurvePath() && [[0, 0], [.42, 0], [.5, .06], [.54, .3], [.54, .36], [.47, .36], [.45, .3], [.42, .1], [0, .08]].flatMap((a, i, l) => { const b = l[i + 1]; return b ? Array.from({ length: 10 }, (_, k) => new T.Vector2(a[0] + (b[0] - a[0]) * k / 10, a[1] + (b[1] - a[1]) * k / 10)) : [new T.Vector2(...a)]; }), 140), { cuanto: .02, cada: .16 });
  const cal = cambia(V.crearCaldero().grupo, (q) => (q.material.metalness > .5 ? M.material('hierro_negro') : null)), anf = cambia(V.crearAnfora(), (q) => (q.material.color.getHexString() === 'b8623a' ? M.material('barro_cocido') : null)), mot = cambia(V.crearTinaMotor().grupo, (q) => (q.material.metalness > .7 ? M.material('lamina') : null));
  for (const [o, x, z] of [[tina, -.55, -.1], [cal, .5, -.1], [anf, -.35, -1.1], [mot, .5, -1.25]]) { o.position.set(x, 0, z); Q.vestidas.add(o); }
  patio = pieza(crearPatioAntiguo()); ana = persona('madre', { crear: crearPersona, ropa: 'vestido' });
  Q.escena = pieza(new T.Group()); for (const [o, x, z, e = 1] of [[M.crearMuroLadrillo({ ancho: 1, alto: .7 }), -.75, -.7], [M.crearCubeta(), .52, .45], [M.crearRoca({ tam: .45, semilla: 3 }), -.62, .3], [M.crearLaminaOndulada(), .95, -.75], [M.crearBarro({ ancho: .8, fondo: .5 }), .1, .85], [M.crearVasija(), .85, .2]]) { o.position.set(x, 0, z); o.scale.setScalar(e); Q.escena.add(o); }
  window.Q = Q; window.S2 = S2; window.viejos = () => { const v = {}; Q.escena.traverse((o) => { const n = o.material?.userData.material; if (n) { o.userData.nuevo = o.material; o.userData.viejo = v[n] ||= M.FISICA[n].densidad > 7000 ? metalMalla() : rugoso('#b08a5a', '#6e4e2c'); } }); return (k) => Q.escena.traverse((o) => { if (o.userData.viejo) o.material = k ? o.userData.viejo : o.userData.nuevo; }); };
  Q.escala = pieza(new T.Group()); const c = M.material('cemento'); mesh(new T.BoxGeometry(3, 2.4, .15), c, [0, 1.2, -1], Q.escala); mesh(new T.BoxGeometry(.4, .4, .4), c, [-.4, .2, .2], Q.escala); const b = M.crearBloqueCemento(); b.position.set(.3, 0, .3); Q.escala.add(b);
}
function planos({ add }) {
  let s = 0; const pon = (d, f) => { add(s + .05, f); s += d; };
  for (const n of ['antesA', 'antesB', 'antesC']) pon(1, () => { mundo({ ver: [mesa, Q[n]] }); if (n === 'antesA') ver3(.1, 1.15, 2.6, 0, .02, -.42, 30); else if (n === 'antesB') ver3(0, 1.6, 3.9, 0, .3, -.5, 30); else ver3(0, 1.1, 3, 0, .3, 0, 30); });
  for (const [n] of PIEZAS_M) pon(2, (t, u) => { mundo({ ver: [mesa, Q[n]] }); const k = Q[n].userData.t, z = u < 1 ? 1 : .42, bajo = /tierra|barro|arena|monton/.test(n) ? .95 : .45; Q[n].rotation.y = -.35 + .12 * u; const y = { jarra: .13, lamina_ox: .55, cubeta: .16, vasija: .17, muro: .6, roca: .14, bloque: .1 }[n] ?? .04; ver3(.2 * k * z, y + k * 3.1 * z * bajo, k * 3.3 * z, 0, y, 0, 30); });
  for (const n of ['r1', 'r2']) pon(1, () => { mundo({ ver: [mesa, Q[n]] }); ver3(.1, 1.15, 2.6, 0, .02, -.42, 30); });
  pon(1, () => { mundo({ ver: [mesa, Q.vestidas] }); ver3(0, 1.6, 3.9, 0, .3, -.5, 30); });
  for (const luz of ['manana', 'atardecer', 'noche', 'sol']) pon(2, (t, u) => { mundo({ luz, ver: [patio, Q.escena, ana] }); gente(ana, u, [{ en: [.05, .1], giro: -.1, cara: cara('feliz') }]); ver3(.4 - .4 * u, 1.35, 5.2 - .3 * u, 0, .75, 0, 32); });
  pon(3, (t, u) => { mundo({ ver: [mesa, Q.escala] }); const d = 1.4 + 3.2 * u; ver3(.25 * d, .5 + .15 * d, .2 + d, 0, .3 + .15 * u, -.2, 32); });
  window.__fin = s;
}
