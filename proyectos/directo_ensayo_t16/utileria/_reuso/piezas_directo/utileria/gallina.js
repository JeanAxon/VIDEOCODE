// Gallina. Viene de directo_catapulta, con plumas, cresta y patas de verdad.
import * as T from 'three';
import { mat, mesh } from '../motor/web/formas.js';
import { azar, bola, cuerpo, enMetros, tubo } from '../motor/web/detalle.js';

/** Gallina de pie, de perfil: mira a la derecha (+x). `alas` se giran para aletear (rotation.x) y `cabeza`, para picotear (rotation.z) (de directo_catapulta). */
export function crearGallina({ color = 0xfaf6ee } = {}) {
  const g = new T.Group(), r = azar(7), tono = (k) => mat({ color: new T.Color(color).multiplyScalar(k), roughness: .85 }), plumas = [tono(1), tono(.88), tono(.76)];
  const rojo = mat({ color: 0xd8262c, roughness: .5 }), pico = mat({ color: 0xffa21c, roughness: .4 }), pata = mat({ color: 0xf2a02a, roughness: .6 }), una = mat({ color: 0x6b4a22 });
  cuerpo([[-.5, .2, 0, 0], [-.45, .17, .1, .08], [-.3, .07, .24, .22], [-.04, -.03, .335, .31], [.17, .03, .3, .27], [.3, .19, .2, .19], [.36, .34, .145, .145], [.38, .44, .12, .12], [.38, .5, 0, 0]], plumas[0], g);
  const lado = (x, y) => .315 * Math.sqrt(Math.max(.02, 1 - ((x + .04) / .47) ** 2 - ((y + .02) / .37) ** 2));
  // pluma: hoja aplastada con la punta hacia -x
  const hoja = new T.SphereGeometry(1, 14, 10); { const p = hoja.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setX(i, x * (x < 0 ? 1.15 : .8)); p.setY(i, p.getY(i) * (1 + .25 * x)); } hoja.computeVertexNormals(); }
  const pluma = (padre, k, x, y, z, l, a, giro, ladea = 0) => { const o = mesh(hoja, plumas[k % 3], [x, y, z], padre); o.scale.set(l, a, .016); o.rotation.set(ladea, 0, giro, 'YXZ'); return o; };
  // pecho y costados
  for (const s of [-1, 1]) for (let f = 0; f < 5; f++) for (let c = 0; c < 6; c++) {
    const x = .27 - c * .085 + (f % 2) * .04, y = .1 - f * .078; if ((x + .04) ** 2 / .2 + (y + .02) ** 2 / .12 > .92) continue;
    pluma(g, f + c, x, y, s * (lado(x, y) + .003), .062, .04, .35 + r() * .15, -s * (y + .02) * 2.4).rotation.y = s * (x + .04) * 1.5;
  }
  // alas: tres filas
  const alas = [-1, 1].map((s) => {
    const a = new T.Group(); a.position.set(.1, .1, s * .285); g.add(a); bola(.17, plumas[0], [-.1, -.09, s * .0], a, [1.1, .6, .24]);
    [[6, .17, .034, -.2], [5, .125, .036, -.12], [5, .08, .036, -.045]].forEach(([n, l, an, y0], f) => { for (let i = 0; i < n; i++) pluma(a, i + f, -.27 + i * .058 + f * .035, y0 + .02 * Math.abs(i - 2) + (f ? 0 : .02), s * (.03 + f * .013 - Math.abs(i - 2) * .002), l * (1 - i * .06), an, .28 - i * .05); });
    return a;
  });
  // cola en abanico
  for (let i = 0; i < 13; i++) { const q = i / 12, a = 1.75 + q * 1.05, l = .2 - .05 * Math.abs(q - .4), s = (i % 3 - 1); const o = pluma(g, i, -.41 + Math.cos(a) * l * .95, .17 + Math.sin(a) * l * .95, s * .05, l, .046, a - Math.PI, s * .28); o.scale.z = .014; }
  // cabeza
  const cab = new T.Group(); cab.position.set(.38, .46, 0); g.add(cab);
  bola(.158, plumas[0], [0, .02, 0], cab, [1.08, 1, .95]);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; pluma(cab, i, -.045 + .165 * Math.cos(a), -.125 - .035 * (i % 2), .168 * Math.sin(a), .085, .046, 1.5708).rotation.y = -a + 1.5708; } // golilla
  const cr = new T.Shape(); cr.moveTo(-.1, -.06); for (const [x, y, w] of [[-.135, .075, .036], [-.075, .125, .036], [-.01, .15, .038], [.055, .13, .034], [.105, .08, .028]]) { cr.lineTo(x - w * .72, y * .35); cr.bezierCurveTo(x - w * 1.15, y * .8, x - w, y + .035, x, y + .035); cr.bezierCurveTo(x + w, y + .035, x + w * 1.0, y * .8, x + w * .72, y * .35); } cr.lineTo(.09, -.06); cr.closePath();
  const cresta = mesh(new T.ExtrudeGeometry(cr, { depth: .018, bevelEnabled: true, bevelSize: .013, bevelThickness: .013, bevelSegments: 4, curveSegments: 10 }), rojo, [.0, .15, -.009], cab); cresta.rotation.z = -.08; cresta.scale.set(.88, .85, 1);
  const pc = (h, rad, y, giro, m) => { const o = mesh(new T.ConeGeometry(rad, h, 24), m, [.145 + h / 2, y, 0], cab); o.rotation.z = -Math.PI / 2 + giro; o.scale.z = .72; return o; };
  pc(.17, .058, .012, -.13, pico); pc(.115, .042, -.03, .1, mat({ color: 0xe08312, roughness: .45 }));
  for (const s of [-1, 1]) {
    bola(.052, rojo, [.075, .035, s * .118], cab, [1.15, 1, .42]); bola(.036, mat({ color: 0xffb02e, roughness: .2 }), [.08, .042, s * .134], cab, [1, 1, .55]); bola(.022, mat({ color: 0x140c08, roughness: .1 }), [.085, .042, s * .148], cab, [1, 1, .5]); bola(.0065, mat({ color: 0xffffff, emissive: 0xaaaaaa }), [.092, .053, s * .157], cab);
    bola(.045, rojo, [.12, -.095, s * .032], cab, [.75, 1.45, .5]); bola(.006, una, [.2, .035, s * .032], cab);
    // patas
    const x = -.02 + s * .035, z = s * .125; bola(.1, plumas[1], [x - .02, -.31, z], g, [1, 1.15, .85]); tubo([[x - .02, -.38, z], [x - .035, -.48, z], [x, -.6, z]], .0225, pata, g);
    for (let i = 0; i < 3; i++) mesh(new T.TorusGeometry(.0225, .0045, 6, 18), pata, [x - .028 + i * .012, -.47 - i * .035, z], g).rotation.x = Math.PI / 2;
    for (const [a, l] of [[-.5, .16], [0, .19], [.5, .16], [Math.PI, .09]]) { const p = (q, y) => [x + Math.cos(a) * l * q, y, z + Math.sin(a) * l * q]; tubo([p(0, -.59), p(.35, -.588), p(.7, -.605), p(1, -.612)], .0165, pata, g); const u = mesh(new T.ConeGeometry(.0125, .045, 12), una, p(1.1, -.614), g); u.rotation.set(0, -a, -Math.PI / 2, 'YXZ'); }
  }
  return { grupo: enMetros(g, .36), alas, cabeza: cab };
}
