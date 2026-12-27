// Ensayo de la Tarea 10: caras, gestos, acciones y ropa.
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { crearPersona as crearCocina } from '../../utileria/_reuso/piezas_directo/utileria/persona_cocina.js';
import { crearRomano, crearCampesino, crearConMandil } from '../../utileria/_reuso/piezas_directo/utileria/ropa_epoca.js';
const VIDEO = { fondo: 0x9fb9c4, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a], ella: {}, el: {} };
let GE = {}, piso, muro, caja, arcon, tina, cocido;
function escenario() {
  const P = (k, tipo, crear, o = {}) => { GE[k] = persona(tipo, { crear, ...o }); };
  P('novio', 'novio', crearPersona); P('hija', 'hija', crearPersona); P('madre', 'madre', crearPersona, { ropa: 'sueter' }); P('hijo', 'hijo', crearPersona, { ropa: 'sueter' }); P('nina', 'nina', crearPersona, { ropa: 'sueter' });
  P('suegra', 'suegra', crearCocina, { ropa: 'vestido' }); P('nuera', 'nuera', crearCocina);
  P('romano', 'novio', crearRomano); P('romana', 'hija', crearRomano, { color: '#d9c7e8', franja: '#5b3a8c' }); P('campesino', 'hijo', crearCampesino); P('mandil', 'madre', crearConMandil); P('herrero', 'hermano', crearConMandil, { mandil: { color: '#6b4226', ribete: '#3b2212', largo: 1 } }); P('vestido', 'hija', crearPersona, { ropa: 'vestido' });
  const g = new T.Group(); mesh(new T.CircleGeometry(9, 60), mat({ color: 0xb9a78c, roughness: .95 }), [0, 0, 0], g).rotation.x = -Math.PI / 2; piso = pieza(g);
  const m = new T.Group(); mesh(rr(1.1, 2.3, .14, .02), mat({ color: 0xc9694a }), [0, 1.15, 0], m); muro = pieza(m); solido(muro, 'el muro');
  const madera = pz.madera ? null : null, c = new T.Group(); mesh(rr(.40, .30, .28, .015), mat({ color: 0xa9713f, roughness: .8 }), [0, 0, 0], c); for (const y of [-.09, .09]) mesh(rr(.41, .035, .30, .006), mat({ color: 0x7a4d28 }), [0, y, 0], c); caja = pieza(c);
  const a = new T.Group(); mesh(rr(.95, .95, .62, .02), mat({ color: 0x8b5a34, roughness: .8 }), [0, .48, 0], a); for (const y of [.12, .48, .84]) mesh(rr(.97, .07, .64, .01), mat({ color: 0x4b3423 }), [0, y, 0], a); arcon = pieza(a);
  const t = new T.Group(); mesh(new T.CylinderGeometry(.52, .46, .30, 48, 1, true), mat({ color: 0xa9713f, side: T.DoubleSide }), [0, .15, 0], t); mesh(new T.CircleGeometry(.49, 48), mat({ color: 0x6a1734, roughness: .3 }), [0, .10, 0], t).rotation.x = -Math.PI / 2; for (const y of [.06, .24]) mesh(new T.TorusGeometry(.48 + y * .16, .014, 8, 60), mat({ color: 0x3b2a20, metalness: .5 }), [0, y, 0], t).rotation.x = Math.PI / 2; tina = pieza(t);
}
function ocultar() {}
const CARAS = Object.keys(CARA), QUIEN = ['novio', 'hija', 'hijo', 'suegra', 'madre', 'nina', 'nuera', 'novio', 'hija'];
function planos({ at, add }) {
  let t0 = 0; const pon = (d, f) => { add(t0, f); t0 += d; };
  const rot = (u, s) => { AL.f = () => titulo(u, s, 250, 76, '#fff', 0); };
  CARAS.forEach((c, i) => pon(2, (t, u) => {
    const p = GE[QUIEN[i]]; mundo({ luz: 'manana', fondo: 0x8fb3bd, ver: [p, piso] }); const k = (x, y) => cara(c, 0, c === 'dormido' ? {} : { mira: [x, y] });
    gente(p, u, [{ cara: k(0, 0) }, { t: .35, d: .22, cara: k(0, -.55), cabeza: [.10, 0, 0] }, { t: .85, d: .2, cara: k(.42, -.35) }, { t: 1.2, d: .2, cara: k(-.45, 0), cabeza: [0, 0, 0] }, { t: 1.55, d: .2, cara: k(.1, .45), cabeza: [-.05, 0, 0] }]);
    acercar(u, enc(p, 'detalle', { az: i % 2 ? 14 : -12, el: 2 })); rot(u, c.toUpperCase());
  }));
  // 18 s · gestos
  const GS = [['señalar', 'novio', { hacia: [.75, .1, .7], lado: 'I' }], ['encoger hombros', 'hija', {}], ['taparse la nariz', 'hijo', {}], ['manos a la cabeza', 'madre', {}], ['brazos cruzados', 'novio', {}], ['contar con los dedos', 'nuera', { hasta: 3 }], ['ofrecer', 'hijo', {}], ['rechazar', 'hija', {}], ['celebrar', 'novio', {}], ['pensar', 'madre', {}], ['limpiarse la frente', 'hijo', {}], ['asomarse', 'nuera', { lado: 'I' }]];
  GS.forEach(([g, q, o], i) => pon(2.8, (t, u) => {
    const p = GE[q], as = g === 'asomarse'; mundo({ luz: 'manana', fondo: 0xd9c39a, ver: [p, piso, ...(as ? [muro] : [])] });
    if (as) muro.position.set(-.60, 0, .42);
    gente(p, u, [{ en: as ? [-.16, 0] : [0, 0], giro: as ? 0 : i % 2 ? .2 : -.2, cara: CARA.calma }, { t: .3, gesto: g, dura: 2.2, ...o }]);
    camara({ ...enc([as ? .05 : 0, .96, 0], 'medio', { az: as ? 0 : i % 2 ? -10 : 12, el: 3 }), d: 4.5 }); rot(u, g.toUpperCase());
  }));
  // 51.6 s · acciones
  pon(3.6, (t, u) => { mundo({ luz: 'atardecer', fondo: 0x7a2a1c, ver: [GE.romano, piso, tina] }); pisa(GE.romano, u, { piso: .10, fuerza: ss(.1, .7, u) }); camara({ ...enc([0, .85, 0], 'medio', { az: 18, el: 8 }), d: 4.6 }); rot(u, 'PISAR'); });
  pon(3.4, (t, u) => { mundo({ luz: 'manana', fondo: 0x9db58a, ver: [GE.campesino, piso, caja] }); levanta(GE.campesino, u, caja, { de: [0, .15, .3], ancho: .41, fondo: .28 }); camara({ ...enc([0, .85, .1], 'medio', { az: 48, el: 6 }), d: 4.4 }); rot(u, 'LEVANTAR'); });
  pon(3.6, (t, u) => { mundo({ luz: 'manana', fondo: 0x9db58a, ver: [GE.campesino, piso, caja] }); carga(GE.campesino, u, caja, { de: [-1.0, -.3], a: [1.0, .3], t0: .1, t1: 3.5, ancho: .41, fondo: .28 }); camara({ ...enc([0, .85, 0], 'medio', { az: 0, el: 5 }), d: 5.2 }); rot(u, 'CARGAR'); });
  pon(4.0, (t, u) => { mundo({ luz: 'manana', fondo: 0x9db58a, ver: [GE.hijo, piso, arcon] }); empuja(GE.hijo, u, arcon, { de: [-.05, 0], a: [.55, 0], t0: 1.0, t1: 3.6, fondo: .475 , alto: .84 }); arcon.rotation.y = 0; camara({ ...enc([-.15, .85, 0], 'medio', { az: 8, el: 6 }), d: 6.2 }); rot(u, 'EMPUJAR'); });
  // 66.2 s · ropa: camina, se agacha y pisa
  [['romano', 'TÚNICA ROMANA'], ['romana', 'TÚNICA ROMANA'], ['campesino', 'ROPA MEDIEVAL'], ['mandil', 'MANDIL'], ['herrero', 'MANDIL DE CUERO'], ['vestido', 'VESTIDO']].forEach(([q, n], i) => {
    const p = () => GE[q], esc = (ver) => mundo({ luz: i % 2 ? 'manana' : 'atardecer', fondo: [0x8c5a44, 0x9a86b0, 0x86a07a, 0xd8b98a, 0x6d7f8c, 0xb7c9cf][i], ver: [p(), piso] });
    pon(2, (t, u) => { esc(); camina(p(), u, { de: [-.7, -.5], a: [.45, .7], t0: -.4, t1: 2.3 }, CARA.feliz); camara({ ...enc([0, .85, .1], 'medio', { az: -12, el: 4 }), d: 4.7 }); rot(u, n); });
    pon(2, (t, u) => { esc(); gente(p(), u, [{ giro: .5, cara: CARA.calma, rodillas: [-1, 1].map((l) => girada([l * .5, .2, .9], .5)) }, { t: .2, d: .6, baja: .36, inclina: .55, cabeza: [-.2, 0, 0], manoD: { loc: true, en: [-.18, -.30, .55], dedos: [0, -.8, .6], palma: [.8, 0, .2] }, manoI: { loc: true, en: [.24, .02, .42], dedos: [-.3, -.4, .8], palma: [0, -1, 0], pose: 'apoyada' } }, { t: 1.2, d: .5, baja: 0, inclina: 0, cabeza: [0, 0, 0], manoD: null, manoI: null }]); camara({ ...enc([0, .8, 0], 'medio', { az: 10, el: 4 }), d: 4.7 }); rot(u, n); });
    pon(1.8, (t, u) => { esc(); pisa(p(), u, { giro: i % 2 ? -.5 : .5 }); camara({ ...enc([0, .85, 0], 'medio', { az: 0, el: 3 }), d: 4.7 }); rot(u, n); });
  });
}
