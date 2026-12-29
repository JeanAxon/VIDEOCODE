// Dormitorio: cama, cojín y almohadas. La cama y el cojín vienen de directo_dormir; las almohadas, de directo_dormir2. Con más detalle.
import * as T from 'three';
import { mat, mesh, ss } from '../motor/web/formas.js';
import { acolchado, bola, caja, cil, enMetros, madera, superficie, tela, tubo } from '../motor/web/detalle.js';

const SUPERFICIE = .52; // altura del colchón
/** Cama de madera con almohada y colcha acolchada; cabecera hacia -z, colchón a .52 m. arropar(1) abulta la colcha para tapar a alguien acostado; `tapa` la quita (de directo_dormir). */
export function crearCama({ cobija = 0x2f6fd0, sabana = 0xb7cdf2, madera: tono = 0x7a4727, tapada = true, bulto = 0 } = {}) {
  const g = new T.Group(), ho = madera(tono, { relieve: .002 }), ve = madera(tono, { alta: true, relieve: .002 }), osc = madera(new T.Color(tono).multiplyScalar(.6).getHex(), { alta: true, relieve: .002 }), tl = tela(sabana, { rep: 60, relieve: .0008 });
  // cabecera con tres tableros, piecera, largueros y patas
  for (const s of [-1, 1]) {
    caja(.09, 1.08, .09, ve, [s * .82, .54, -1.05], g, .018); caja(.115, .035, .115, ho, [s * .82, 1.09, -1.05], g, .01); bola(.052, ho, [s * .82, 1.145, -1.05], g);
    caja(.09, .56, .09, ve, [s * .82, .28, 1.05], g, .018); caja(.115, .03, .115, ho, [s * .82, .57, 1.05], g, .01); bola(.045, ho, [s * .82, .61, 1.05], g);
    caja(.045, .17, 2.05, ve, [s * .8, .29, 0], g, .012);
  }
  caja(1.6, .1, .065, ho, [0, 1.0, -1.05], g, .02); caja(1.6, .09, .06, ho, [0, .5, -1.05], g, .015); caja(1.6, .5, .025, osc, [0, .74, -1.055], g, .008);
  for (const x of [-.52, 0, .52]) { caja(.44, .36, .035, ve, [x, .75, -1.04], g, .014); caja(.32, .24, .03, ho, [x, .75, -1.024], g, .013); }
  caja(1.6, .24, .05, ho, [0, .37, 1.05], g, .015); caja(1.6, .05, .07, ho, [0, .49, 1.05], g, .015);
  // colchón con vivo en los cantos
  caja(1.53, .22, 1.98, tl, [0, SUPERFICIE - .11, 0], g, .06);
  const vivo = tela(0xf3f0ea), R = (y) => { const p = []; for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const k of (sx * sz > 0 ? [0, .5, 1] : [1, .5, 0])) { const a = k * 1.5708; p.push([sx * (.71 + .055 * Math.sin(a)), y, sz * (.935 + .055 * Math.cos(a))]); } return p; };
  tubo(R(SUPERFICIE - .055), .007, vivo, g, true); tubo(R(SUPERFICIE - .165), .007, vivo, g, true);
  acolchado(.8, .2, .48, 0xf8f5ef, g).position.set(0, SUPERFICIE + .075, -.68);
  // colcha: baja por los lados y los pies, con rombos cosidos
  const tapa = new T.Group(); g.add(tapa); tapa.visible = tapada;
  const Z0 = -.33, LX = 1.06, LZ = 1.075, C = .19;
  const dobla = (s, medio) => { const a = Math.abs(s), r = .05, q = r * 1.5708; if (a <= medio) return [s, 0]; if (a <= medio + q) { const t = (a - medio) / r; return [Math.sign(s) * (medio + r * Math.sin(t)), r * (1 - Math.cos(t))]; } return [Math.sign(s) * (medio + r), r + a - medio - q]; };
  let lleno = bulto;
  const punto = (s, l, alza = 0) => {
    const [x, cx] = dobla(s, .795), [z, cz] = l > 0 ? dobla(l, .943) : [l, 0], cae = Math.max(cx, cz), cu = Math.abs(Math.sin(Math.PI * (s + l) / (2 * C)) * Math.sin(Math.PI * (s - l) / (2 * C)));
    const infla = .02 * Math.sqrt(cu) + alza, onda = Math.min(1, cae / .2) * (.014 * Math.sin(l * 17) + .008 * Math.sin(l * 29 + 1) + .02), lado = cae > .04 ? 1 : 0;
    const cuerpo = lleno * .31 * Math.exp(-((s / .36) ** 4)) * (1 - ss(.88, .99, l)) + lleno * .03 * Math.exp(-((s / .6) ** 4));
    return [x + (cx >= cz && lado ? Math.sign(s) * (infla + onda) : 0), SUPERFICIE + .02 + (lado ? 0 : infla) + cuerpo - cae, z];
  };
  const cubre = (u, v) => punto((u - .5) * 2 * LX, Z0 + v * (LZ - Z0));
  const doblez = (u, v) => { const l = Z0 - .03 + v * .21, p = punto((u - .5) * 2 * (LX + .004), l, .022 * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 6)) + .006); return p; };
  const geoC = superficie(150, 130, cubre, { reves: true }), geoD = superficie(110, 16, doblez, { reves: true }), botones = [], amarillo = mat({ color: 0xffd23f, roughness: .45 });
  mesh(geoC, tela(cobija, { rep: 50, relieve: .001 }), null, tapa); mesh(geoD, tela(0xf8f5ef, { rep: 40, relieve: .0006 }), null, tapa);
  for (let i = -5; i <= 5; i++) for (let j = -1; j <= 6; j++) if ((i + j) % 2 === 0 && j * C > Z0 + .24 && j * C < .9 && Math.abs(i * C) < .74) botones.push([bola(.0125, amarillo, null, tapa, [1, .6, 1]), i * C, j * C]);
  const arropar = (q) => { lleno = q; geoC.poner(cubre); geoD.poner(doblez); for (const [b, s, l] of botones) { const p = punto(s, l); b.position.set(p[0], p[1] + .007, p[2]); } };
  arropar(bulto);
  return { grupo: enMetros(g), tapa, arropar };
}
/** Cojín con vivo cosido, botón y tela acolchada, del color que pidas; medidas en metros (de directo_dormir). */
export function crearCojin({ ancho = .46, alto = .17, fondo = .42, color = 0x8be28b, vivo = 0xf6f3ee } = {}) {
  const g = new T.Group(); acolchado(ancho, alto, fondo, color, g, { entra: .05, boton: 1, cordon: vivo, pliegue: 1.3 }); return enMetros(g);
}
/** Almohada mullida con costura y arrugas; medidas en metros (de directo_dormir2). */
export function crearAlmohada({ ancho = .62, alto = .19, fondo = .4, color = 0x9fd8ff } = {}) {
  const g = new T.Group(); acolchado(ancho, alto, fondo, color, g); return enMetros(g);
}
/** Pila de almohadas de colores, una por color (de directo_dormir2). familia: almohada */
export function crearPilaAlmohadas({ colores = [0xc9a6ff, 0xffd23f, 0x9fd8ff, 0xff9f8a] } = {}) {
  const g = new T.Group(); colores.forEach((c, i) => { const a = new T.Group(); g.add(a); acolchado(.62, .19, .4, c, a); a.position.set(i % 2 ? .025 : -.025, i * .158, 0); a.rotation.set(0, .09 * Math.sin(i * 2.3), .025 * Math.sin(i * 1.7)); }); return enMetros(g);
}
