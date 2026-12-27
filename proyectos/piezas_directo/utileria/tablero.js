// Dato: tablero de 100 fichas para enseñar un porcentaje. Viene de directo_platos, con más detalle.
import * as T from 'three';
import { mat, mesh } from '../motor/web/formas.js';
import { barniz, bola, caja, enMetros, madera } from '../motor/web/detalle.js';

/** Tablero de 100 platitos con marco de madera para enseñar un porcentaje: poner(n, color) enciende n (de directo_platos). */
export function crearTablero100({ valor = 50, color = 0x25c8ff } = {}) {
  const g = new T.Group(), fichas = [], marco = madera(0x7a4a26, { relieve: .001 }), marcoV = madera(0x7a4a26, { alta: true, relieve: .001 }), laton = mat({ color: 0xe0b050, metalness: 1, roughness: .3 });
  caja(3.2, 3.2, .1, mat({ color: 0x0a2229, roughness: .8 }), [0, 0, -.1], g);
  for (const s of [-1, 1]) { caja(3.52, .17, .24, marco, [0, s * 1.675, -.06], g, .035); caja(.17, 3.2, .235, marcoV, [s * 1.675, 0, -.06], g, .035); for (const q of [-1, 1]) bola(.032, laton, [s * 1.675, q * 1.675, .062], g, [1, 1, .5]); }
  for (const s of [-1, 1]) { caja(.2, .16, .8, marco, [s * 1.1, -1.8, -.06], g, .035); }
  const perfil = [[0, .012], [.06, .012], [.075, .02], [.115, .04], [.125, .034], [.115, .02], [.08, -.02], [0, -.02]].reverse();
  const geo = new T.LatheGeometry(perfil.map((p) => new T.Vector2(...p)), 32); geo.rotateX(Math.PI / 2);
  const hueco = new T.TorusGeometry(.13, .011, 8, 32), surco = mat({ color: 0x163a44, roughness: .6 });
  for (let i = 0; i < 100; i++) {
    const p = mesh(geo, barniz(0x2b4a52, { side: T.DoubleSide }), [-1.35 + (i % 10) * .3, 1.35 - Math.floor(i / 10) * .3, 0], g);
    mesh(hueco, surco, [p.position.x, p.position.y, -.045], g, false); fichas.push(p);
  }
  const poner = (n, c = color) => fichas.forEach((p, i) => {
    const on = i < n; p.material.color.set(on ? c : 0x2b4a52); p.material.emissive.set(on ? c : 0x000000); p.material.emissiveIntensity = .22;
    p.scale.setScalar(on ? 1 + .12 * Math.max(0, 1 - (n - i) / 8) : .9); p.position.z = on ? .03 : 0;
  });
  const grupo = enMetros(g, .26); poner(valor);
  return { grupo, poner };
}
