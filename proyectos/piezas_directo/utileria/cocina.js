// Cocina: olla, plato, huevo, pila de platos y esponja. Vienen de directo_platos, con más detalle.
import * as T from 'three';
import { mat, mesh, cvt } from '../motor/web/formas.js';
import { azar, barniz, bola, caja, cil, enMetros, superficie, torno, tubo } from '../motor/web/detalle.js';

const ala = (r) => .1 + .215 * (r - .62); // altura del ala del plato en ese radio
/** Mancha de salsa de borde irregular, abombada. */
function salsa(color, radio, padre, pos, semilla = 1, alto = .022) {
  const r = azar(semilla), f = [r() * 6, r() * 6, r() * 6];
  const o = mesh(superficie(48, 10, (u, v) => { const a = u * 6.28318, k = radio * (1 + .2 * Math.sin(3 * a + f[0]) + .12 * Math.sin(5 * a + f[1]) + .06 * Math.sin(9 * a + f[2])) * v; return [k * Math.cos(a), alto * Math.sqrt(Math.max(0, 1 - v ** 6)), k * Math.sin(a) * .8]; }, { cerrada: true }), barniz(color, { side: T.DoubleSide, roughness: .4 }), pos, padre);
  return o;
}
function plato(mancha, semilla = 1) {
  const g = new T.Group(), loza = barniz(0xf6f1e8, { side: T.DoubleSide }), azul = barniz(0x2a6fb8, { side: T.DoubleSide });
  torno([[0, .02], [.3, .02], [.5, .02], [.515, 0], [.555, 0], [.575, .03], [.65, .075], [.8, .115], [.925, .148], [.95, .16], [.935, .173], [.8, .142], [.66, .112], [.6, .095], [.55, .058], [.45, .048], [.2, .045], [0, .045]], loza, g);
  for (const [a, b] of [[.9, .855], [.83, .815]]) mesh(new T.LatheGeometry([[a, ala(a) + .009], [b, ala(b) + .009]].map((p) => new T.Vector2(...p)), 72), azul, null, g, false);
  if (mancha) {
    salsa(mancha, .3, g, [.1, .046, .06], semilla); salsa(mancha, .07, g, [-.3, .046, -.18], semilla + 3); salsa(mancha, .05, g, [.33, .05, -.3], semilla + 5);
    const r = azar(semilla + 20); for (let i = 0; i < 9; i++) bola(.012 + r() * .016, mat({ color: 0xa8713a, roughness: .9 }), [(r() - .5) * .9, .055, (r() - .5) * .9], g, [1, .7, 1.2]);
  }
  return g;
}
/** Olla esmaltada con borde de acero, asas remachadas y sopa con verduras; de cualquier color, `sopa: null` la vacía (de directo_platos). */
export function crearOlla({ color = 0xd8452f, sopa = 0xb5651d } = {}) {
  const g = new T.Group(), fuera = barniz(color, { roughness: .28, metalness: .15 }), acero = mat({ color: 0xd4d8de, metalness: 1, roughness: .28 }), dentro = barniz(0xefe9dc, { side: T.DoubleSide });
  torno([[0, .02], [.56, .02]], acero, g, { suave: false });
  torno([[.54, 0], [.6, 0], [.615, .025], [.6, .05]], acero, g, { suave: false });
  torno([[.6, .045], [.65, .075], [.68, .14], [.68, .62]], fuera, g, { suave: false });
  torno([[.68, .6], [.7, .615], [.712, .64], [.7, .665], [.67, .672], [.645, .655]], acero, g);
  torno([[.65, .66], [.645, .6], [.64, .14], [.6, .075], [0, .07]], dentro, g, { suave: false });
  torno([[.6815, .5], [.6815, .52]], barniz(0xf4ead6), g, { suave: false });
  for (const q of [-1, 1]) {
    const x = (d) => q * d;
    tubo([[x(.67), .5, .17], [x(.76), .505, .165], [x(.86), .51, .1], [x(.885), .512, 0], [x(.86), .51, -.1], [x(.76), .505, -.165], [x(.67), .5, -.17]], .034, acero, g);
    for (const z of [-.17, .17]) { const p = caja(.03, .13, .1, acero, [x(.664), .5, z], g, .013); p.rotation.y = -Math.atan2(z, x(.664)); for (const y of [-.04, .04]) bola(.013, acero, [x(.678), .5 + y, z * 1.02], g); }
  }
  if (sopa) {
    const y = .45, r = azar(4); mesh(new T.CircleGeometry(.642, 64), barniz(sopa, { roughness: .22 }), [0, y, 0], g, false).rotation.x = -1.5708;
    const zan = mat({ color: 0xf08a24, roughness: .5 }), papa = mat({ color: 0xf2d98a, roughness: .7 }), verde = mat({ color: 0x4f9a34, roughness: .6 });
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, d = .56 * Math.sqrt((i + .5) / 26), p = [d * Math.cos(a), y + .008, d * Math.sin(a)];
      const o = i % 3 === 0 ? cil(.062, .035, zan, p, g) : i % 3 === 1 ? caja(.09, .07, .08, papa, p, g, .018) : bola(.032, verde, p, g); o.rotation.set((r() - .5) * .5, r() * 6, (r() - .5) * .5);
    }
    for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = .3 + r() * .32; mesh(new T.TorusGeometry(.012 + r() * .014, .003, 6, 18), barniz(0xffc66a), [d * Math.cos(a), y + .004, d * Math.sin(a)], g, false).rotation.x = 1.5708; }
  }
  return enMetros(g, .19);
}
/** Plato de loza con filete azul; con `mancha` (un color), sucio de salsa y migas (de directo_platos). */
export function crearPlato({ mancha = null } = {}) { return enMetros(plato(mancha), .142); }
/** Plato con un huevo frito de borde tostado y pimienta (de directo_platos). familia: huevo */
export function crearPlatoConHuevo() {
  const g = plato(), r = azar(12), tono = [new T.Color(0xfffdf6), new T.Color(0xc98a45)], cs = [];
  const orilla = (a) => .43 * (1 + .1 * Math.sin(2 * a + 1) + .09 * Math.sin(3 * a) + .05 * Math.sin(7 * a + 2) + .025 * Math.sin(13 * a));
  const clara = superficie(96, 24, (u, v) => { const a = u * 6.28318, d = orilla(a) * v; return [d * Math.cos(a), .05 + .028 * Math.sqrt(Math.max(0, 1 - v ** 8)) + .045 * Math.exp(-v * v * 9) + .007 * v * Math.sin(5 * a + v * 9), d * Math.sin(a)]; }, { cerrada: true });
  for (let j = 0; j <= 24; j++) for (let i = 0; i <= 96; i++) { const c = tono[0].clone().lerp(tono[1], Math.max(0, (j / 24 - .78) / .22) ** 1.5 * (.6 + .4 * Math.sin(i / 96 * 6.28318 * 9))); cs.push(c.r, c.g, c.b); }
  clara.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
  mesh(clara, barniz(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: .35 }), null, g);
  bola(.155, barniz(0xffa800, { roughness: .16 }), [.03, .11, .02], g, [1, .62, 1]);
  for (let i = 0; i < 38; i++) { const a = r() * 6.28, d = .33 * Math.sqrt(r()), en = Math.hypot(d * Math.cos(a) - .03, d * Math.sin(a) - .02) / .155, v = d / orilla(a); mesh(new T.DodecahedronGeometry(.004 + r() * .005), mat({ color: 0x2a1c12 }), [d * Math.cos(a), en < 1 ? .11 + .096 * Math.sqrt(1 - en * en) + .002 : .082 + .045 * Math.exp(-v * v * 9), d * Math.sin(a)], g, false); }
  return enMetros(g, .142);
}
/** Tenedor de cuatro dientes, tumbado a lo largo de x. */
function tenedor() {
  const s = new T.Shape(), d = .034; s.moveTo(-.75, -.035); s.quadraticCurveTo(-.8, 0, -.75, .035); s.lineTo(-.1, .017); s.bezierCurveTo(.1, .017, .1, .08, .24, .085);
  for (let i = 3; i >= 0; i--) { const y = (i - 1.5) * .05; s.lineTo(.27, y + .012); s.lineTo(.52, y + .008); s.lineTo(.53, y); s.lineTo(.52, y - .008); s.lineTo(.27, y - .012); if (i) s.lineTo(.25, y - .025); }
  s.lineTo(.24, -.085); s.bezierCurveTo(.1, -.08, .1, -.017, -.1, -.017); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d * .4, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 2, curveSegments: 14 }); g.rotateX(-1.5708);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) + (x > -.1 ? .07 * Math.sin((x + .1) / .64 * 3.6) * -1 : .05 * Math.sin((x + .1) * -2.4))); }
  g.computeVertexNormals(); return new T.Mesh(g, mat({ color: 0xe2e5ea, metalness: 1, roughness: .2 }));
}
/** Pila torcida de platos sucios con restos de comida y un tenedor encima (de directo_platos). familia: plato */
export function crearPilaPlatos({ cuantos = 13, conTenedor = true } = {}) {
  const g = new T.Group(), manchas = [0xb3261a, 0xd9960f, 0x5a7d1e, 0x7a3b12]; let y = 0;
  for (let i = 0; i < cuantos; i++) {
    const p = plato(manchas[i % 4], i + 2); g.add(p); p.scale.setScalar(.82);
    p.position.set(.09 * Math.sin(i * 2.7), y, .07 * Math.cos(i * 3.1)); p.rotation.set(.035 * Math.sin(i * 1.9), i, .045 * Math.cos(i * 2.3)); y += .112;
  }
  y -= .112;
  for (let i = 0; i < 7; i++) bola(.04, mat({ color: 0x5fae3a, roughness: .5 }), [-.2 + .1 * Math.sin(i * 2.4), y + .11, .12 + .1 * Math.cos(i * 2.4)], g);
  if (conTenedor) { const t = tenedor(); t.castShadow = t.receiveShadow = true; t.scale.setScalar(1.05); t.position.set(.42, y + .235, .12); t.rotation.set(0, .5, .13); g.add(t); }
  return enMetros(g, .142);
}
/** Esponja de lavar platos con poros, fibra verde y espuma; de pie, como se sostiene en la mano (de directo_platos). */
export function crearEsponjaEspuma({ espuma = true } = {}) {
  const g = new T.Group(), r = azar(8);
  const poros = [...Array(230)].map(() => [r() * 512, r() * 512, 2 + r() ** 3 * 17, .6 + r() * .4]);
  const lienzo = (alto) => cvt(512, 512, (x) => { x.fillStyle = alto ? '#fff' : '#ffd23f'; x.fillRect(0, 0, 512, 512); for (const [a, b, c, k] of poros) { x.fillStyle = alto ? '#000' : '#d99a17'; x.beginPath(); x.ellipse(a, b, c * .8, c * k * 1.4, 0, 0, 7); x.fill(); if (!alto) { x.fillStyle = '#b87b0c'; x.beginPath(); x.ellipse(a - c * .1, b - c * .2, c * .55, c * k * .9, 0, 0, 7); x.fill(); } } });
  caja(.62, .34, .24, mat({ map: lienzo(false), bumpMap: lienzo(true), bumpScale: .0015, roughness: .95 }), [0, 0, 0], g, .045);
  const fibra = cvt(256, 256, (x) => { x.fillStyle = '#247a39'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { x.strokeStyle = r() < .5 ? '#3fae58' : '#165226'; x.globalAlpha = .6; x.lineWidth = 1.4; const a = r() * 256, b = r() * 256, q = r() * 6; x.beginPath(); x.arc(a, b, 5 + r() * 9, q, q + 1.6); x.stroke(); } });
  caja(.63, .1, .25, mat({ map: fibra, bumpMap: fibra, bumpScale: .001, roughness: 1 }), [0, .2, 0], g, .025);
  if (espuma) {
    const m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .12, clearcoat: 1, iridescence: .6, iridescenceIOR: 1.3, emissive: 0x9fb4c0, emissiveIntensity: .12 });
    for (let i = 0; i < 95; i++) { const u = r(), x = -.31 + .62 * u, cima = .04 + .1 * Math.sin(u * 3.14) + .025 * Math.sin(u * 14), t = r(); bola(.022 + (1 - t) * r() * .06, m, [x, .24 + cima * t, (r() - .5) * .27 * (1 - t * .5)], g); }
    for (const [x, l] of [[-.2, .1], [.04, .15], [.2, .07]]) for (let i = 0; i < 12; i++) bola(.018 + r() * .02 * (1 - i / 14), m, [x + (r() - .5) * .09 * (1 - i / 12), .22 - l * i / 11, .127], g);
  }
  return enMetros(g, .18);
}
