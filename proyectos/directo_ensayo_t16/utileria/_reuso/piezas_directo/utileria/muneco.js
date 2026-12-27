// Muñeco de madera acostado en su camita, para enseñar posturas de dormir. Viene de directo_dormir2.
import * as T from 'three';
import { cl, glow, lerp, mat, mesh, v3 as V } from '../motor/web/formas.js';
import { acolchado, bola as esfera, caja, cil, enMetros, madera as veta, tela, tubo } from '../motor/web/detalle.js';

const barra = (padre, r, m) => mesh(new T.CylinderGeometry(r, r, 1, 16), m, [0, 0, 0], padre);
const bola = (padre, r, m, p = [0, 0, 0]) => mesh(new T.SphereGeometry(r, 20, 14), m, p, padre);
function unir(o, a, b) { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
/** Almohada de lado 1, que se estira con su escala. */
const almohada = (color, padre) => { const g = acolchado(1, 1, 1, color, padre, { pliegue: .6 }); g.children[2].scale.y = .4; return g; };
const GIROS = { arriba: -Math.PI / 2, abajo: Math.PI / 2, lado: 0 };
/** Muñeco de madera de juguete dormido en su camita. poner({ postura: 'lado|arriba|abajo', h, rodillas, entre, linea, mal, dolor }) lo cambia (de directo_dormir2). familia: muneco */
export function crearMunecoCama({ pijama = 0xe8574a, pantalon = 0x3f5f9a, ...inicio } = {}) {
  const g = new T.Group();
  const madera = veta(0xdca76c, { relieve: .0004 }), ropa = tela(pijama, { rep: 10, relieve: .0003, rayas: 0xffd9cf }), oscuro = mat({ color: 0x2a1610, roughness: .5 }), pant = tela(pantalon, { rep: 8, relieve: .0003, rayas: 0x9fb6e6 });
  const crema = mat({ color: 0xfff4d0, roughness: .5 }), junta = veta(0xb9804a, { relieve: .0004 }), tabla = veta(0x7a4a2a, { relieve: .0008 }), pata = veta(0x5a3520, { alta: true, relieve: .0008 });
  // camita: colchón con vivo y botones, marco, cabecera y patas torneadas
  caja(3.1, .22, 1.15, tela(0xf2ead8, { rep: 30, relieve: .0004 }), [.15, -.11, 0], g, .07);
  for (const y of [-.05, -.17]) tubo([[-1.38, y, .5], [-1.33, y, .575], [1.63, y, .575], [1.695, y, .5], [1.695, y, -.5], [1.63, y, -.575], [-1.33, y, -.575], [-1.395, y, -.5]], .013, tela(0xb9a988), g, true);
  caja(3.3, .13, 1.27, tabla, [.15, -.27, 0], g, .035);
  caja(.1, .62, 1.27, tabla, [-1.5, -.04, 0], g, .045); caja(.1, .3, 1.27, tabla, [1.8, -.2, 0], g, .045);
  for (const x of [-1.42, 1.72]) for (const z of [-.52, .52]) { cil(.05, .34, pata, [x, -.48, z], g, .085); esfera(.075, pata, [x, -.6, z], g, [1, .7, 1]); }
  const torso = new T.Group(); g.add(torso);
  const perfil = new T.SplineCurve([[.02, -.5], [.27, -.46], [.31, -.3], [.27, -.1], [.33, .08], [.41, .27], [.39, .42], [.2, .5], [.02, .52]].map(([a, b]) => new T.Vector2(a, b))).getPoints(40).map((p) => new T.Vector2(Math.max(.001, p.x), p.y));
  const tronco = mesh(new T.LatheGeometry(perfil, 40), ropa, [0, 0, 0], torso); tronco.rotation.z = Math.PI / 2; tronco.scale.z = .62;
  mesh(new T.SphereGeometry(1, 28, 20), pant, [.45, 0, 0], torso).scale.set(.2, .31, .2);
  const pretina = mesh(new T.TorusGeometry(.262, .028, 10, 40), tela(0x2c4576), [.33, 0, 0], torso); pretina.rotation.y = Math.PI / 2; pretina.scale.x = .66;
  tubo([[-.42, .02, .243], [-.25, .018, .262], [-.03, .018, .205], [.19, .018, .195], [.31, .018, .185]], .012, tela(0xffe9df), torso); // tapeta
  for (const [x, z] of [[-.27, .262], [-.03, .208], [.19, .197]]) { const b = cil(.04, .02, crema, [x, .018, z], torso); b.rotation.x = Math.PI / 2; for (const q of [-.012, .012]) esfera(.006, oscuro, [x + q, .018, z + .011], torso); }
  for (const s of [-1, 1]) { const c = esfera(.13, tela(0xffe9df), [-.47, s * .11, .13], torso, [.55, 1, .28]); c.rotation.set(-.35 * s, .35, s * .5); } // cuello
  const cuello = barra(g, .1, madera), cabeza = new T.Group(); g.add(cabeza);
  bola(cabeza, .29, madera);
  for (const y of [-.1, .1]) {
    esfera(.05, mat({ color: 0xfffaf2, roughness: .25 }), [-.05, y, .262], cabeza, [1.15, .95, .5]); esfera(.031, oscuro, [-.045, y, .283], cabeza, [1.1, 1, .5]); esfera(.009, mat({ color: 0xffffff, emissive: 0x888888 }), [-.06, y + .01, .299], cabeza);
    tubo([[-.118, y - .05, .252], [-.14, y, .252], [-.122, y + .05, .248]], .0115, oscuro, cabeza);
    esfera(.075, madera, [.02, y * 2.85, 0], cabeza, [1, .55, .8]); esfera(.04, junta, [.02, y * 3.15, .02], cabeza, [1, .5, .8]);
    esfera(.045, mat({ color: 0xe98a6a, roughness: .8 }), [.065, y * 1.75, .222], cabeza, [.9, 1, .25]).rotation.x = y > 0 ? -.75 : .75;
  }
  const nariz = mesh(new T.ConeGeometry(.055, .15, 20), junta, [.045, 0, .335], cabeza); nariz.rotation.x = Math.PI / 2; esfera(.03, junta, [.045, 0, .4], cabeza);
  tubo([[.105, -.095, .254], [.15, -.055, .243], [.165, 0, .24], [.15, .055, .243], [.105, .095, .254]], .013, mat({ color: 0x8c2f2a, roughness: .5 }), cabeza);
  // pelo: casquete y mechones peinados hacia atrás
  mesh(new T.SphereGeometry(.31, 28, 18, 0, 6.2832, 0, 1.05), oscuro, [0, 0, 0], cabeza).rotation.z = Math.PI / 2;
  mesh(new T.SphereGeometry(.305, 28, 18, 0, 6.2832, 0, 1.45), oscuro, [0, 0, 0], cabeza).rotation.x = -Math.PI / 2;
  for (let i = -4; i <= 4; i++) { const a = i * .24, f = (e, r) => [-r * Math.cos(e) * Math.cos(a * .9), r * Math.sin(a), r * Math.sin(e) * Math.cos(a * .5)]; tubo([f(.62, .3), f(.35, .325), f(-.1, .325), f(-.7, .318), f(-1.3, .312)], .036, oscuro, cabeza); }
  const barraTela = (r, m) => barra(g, r, m);
  const piernas = [0, 1].map(() => ({ a: barraTela(.125, pant), b: barraTela(.105, pant), k: bola(g, .125, pant), p: new T.Group(), c: esfera(.118, tela(0x2c4576), null, g) }));
  for (const q of piernas) { g.add(q.p); bola(q.p, .1, madera); esfera(.125, tela(0xc9a6ff), [.045, .015, 0], q.p, [.72, 1.1, .82]); esfera(.03, crema, [.13, .06, 0], q.p); } // pantuflas
  const brazos = [0, 1].map(() => { const m = new T.Group(); g.add(m); bola(m, .092, madera, [0, 0, 0]); return { a: barraTela(.095, ropa), b: barraTela(.085, ropa), k: bola(g, .095, ropa), h: bola(g, .115, ropa), m, c: esfera(.1, tela(0xffe9df), null, g) }; });
  for (const { m } of brazos) { for (let i = -1; i <= 1; i++) esfera(.036, madera, [.075, .012, i * .048], m, [1.5, .85, .8]); esfera(.034, madera, [.01, .05, .075], m, [1, 1.2, 1]); }
  const almC = almohada(0x9fd8ff, g), almR = almohada(0xc9a6ff, g), almE = almohada(0xffd23f, g);
  const mLinea = new T.MeshBasicMaterial({ color: 0x40e080, depthTest: false, transparent: true });
  const suelta = (o) => { o.renderOrder = 9; o.castShadow = false; return o; };
  const lineas = [0, 1].map(() => suelta(barra(g, .035, mLinea))), nudos = [0, 1, 2].map(() => suelta(bola(g, .075, mLinea)));
  const foco = glow([-.66, .3, .55], 0xff2a20, 1.3, g, .85);

  /** h: alto de la almohada de la cabeza (.14 normal, .6 muy alta) · rodillas, entre: 0 a 1, la almohada en ese sitio · linea: 1 dibuja cuello y espalda. */
  function poner({ postura = 'lado', giro = GIROS[postura], cara = giro, h = .14, rodillas = 0, entre = 0, linea = 0, mal = null, dolor = 0 } = {}) {
    const lado = Math.max(0, Math.cos(giro)), ty = .23 + .17 * lado;
    const hy = .27 + Math.max(0, h) * (.25 + .75 * Math.max(lado, giro < 0 ? .55 : 0));
    torso.position.set(-.15, ty, 0); torso.rotation.x = giro; cabeza.position.set(-.98, hy, 0); cabeza.rotation.x = cara;
    almC.visible = h > 0; almC.position.set(-.98, h / 2, 0); almC.scale.set(.72, Math.max(.04, h), .85);
    const prono = Math.max(0, Math.sin(giro)), supino = Math.max(0, -Math.sin(giro)), suma = prono + supino + lado || 1, cadera = V(.3, ty, 0);
    unir(cuello, V(-.6, ty, 0), V(-.9, hy, 0));
    piernas.forEach((q, i) => {
      const s = i ? 1 : -1, dz = s * .2 * (1 - lado), dy = s * lado * (.04 + .17 * entre), sube = entre * lado * .14;
      const k = V(.95 - .1 * lado, Math.max(.13, .16 + lado * .1) + rodillas * .42 + dy + sube, dz + lado * .46), p = V(1.52 - .18 * lado, .14 + dy * .6 + lado * .06 + sube * .7, dz), c = cadera.clone(); c.z = dz; c.y += dy * .5;
      unir(q.a, c, k); unir(q.b, k, p); q.k.position.copy(k); q.p.position.copy(p); q.c.position.copy(p).lerp(k, .2); const d = p.clone().sub(k); q.p.rotation.z = Math.atan2(d.y, d.x);
    });
    almR.visible = rodillas > .02; almR.position.set(.95, .2 * rodillas, 0); almR.scale.set(.5, .4 * rodillas + .001, .95);
    almE.visible = entre > .02; almE.position.set(.9, .26 + .14 * lado, lerp(1.5, .46 * lado, cl(entre))); almE.scale.set(.62, .17, .55);
    const mezcla = (a, b, c) => V(0, 0, 0).addScaledVector(V(...a), prono / suma).addScaledVector(V(...b), supino / suma).addScaledVector(V(...c), lado / suma);
    brazos.forEach((q, i) => {
      const s = i ? 1 : -1;
      const a = mezcla([-.45, ty, s * .4], [-.45, ty, s * .4], i ? [-.45, ty + .34, .1] : [-.45, .14, .12]);
      const k = mezcla([-.62, .12, s * .7], [-.08, .12, s * .52], i ? [-.08, ty + .14, .4] : [-.55, .1, .42]);
      const f = mezcla([-1.1, .14, s * .58], [.34, .12, s * .55], i ? [-.42, .24, .56] : [-.9, .1, .5]);
      unir(q.a, a, k); unir(q.b, k, f); q.k.position.copy(k); q.h.position.copy(a); q.m.position.copy(f); q.c.position.copy(f).lerp(k, .2); const d = f.clone().sub(k); q.m.rotation.set(0, Math.atan2(-d.z, d.x), 0);
    });
    const pts = [V(-.98, hy, .5), V(-.62, ty, .5), V(.38, ty, .5)];
    lineas.forEach((o, i) => { o.visible = linea > 0; unir(o, pts[i], pts[i + 1]); }); nudos.forEach((o, i) => { o.visible = linea > 0; o.position.copy(pts[i]); });
    mLinea.color.set((mal ?? Math.abs(hy - ty) > .09) ? 0xff4038 : 0x40e080);
    foco.visible = dolor > 0; foco.material.opacity = .85 * dolor;
  }
  poner(inicio);
  return { grupo: enMetros(g, .18), poner };
}
