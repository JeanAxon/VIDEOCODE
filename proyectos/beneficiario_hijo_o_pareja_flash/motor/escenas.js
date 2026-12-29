// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { crearPersona as crearPersonaCocina } from '../../utileria/_reuso/piezas_directo/utileria/persona_cocina.js';
import { crearSucursal, crearMostradorAtencion, crearContratoAtril, crearCelularSoporte, crearRinconCasa, crearMazoJuez } from '../../utileria/ventanilla.js';
// </inventario>

const VIDEO = { fondo: 0x2f6f73, ambiente: [0xfff0dd, 0x5a4432], principal: 0xffe6c0, contraluz: [0x9fd4ff, 0xffb060], ella: {}, el: {} };
let ella, el, cajera, mama, juez, nene, ex, banco, mostrador, atril, celular, casa, mazo;

function escenario() {
  ella = persona('hija', { crear: crearPersona, ropa: 'camisa', alto: 1.64 });
  el = persona('novio', { crear: crearPersona, ropa: 'camisa', alto: 1.74 });
  cajera = persona('oyente', { crear: crearPersona, ropa: 'sueter', alto: 1.62 });
  mama = persona('madre', { crear: crearPersona, ropa: 'camisa', alto: 1.6 });
  juez = persona('desconocido', { crear: crearPersona, ropa: 'sueter', alto: 1.74 });
  nene = persona('carlitos', { crear: crearPersona, ropa: 'camisa', alto: 1.15 });
  ex = persona('nuera', { crear: crearPersonaCocina, ropa: 'sueter', alto: 1.63 });
  banco = pieza(crearSucursal());
  mostrador = pieza(crearMostradorAtencion());
  atril = crearContratoAtril(); pieza(atril);
  celular = crearCelularSoporte(); pieza(celular);
  casa = pieza(crearRinconCasa());
  mazo = pieza(crearMazoJuez());
}
function ocultar() {}

const pon = (o, p, giro = 0) => { const g = o.grupo || o; g.position.set(...p); g.rotation.y = giro; };
const MOSTRADOR = [.44, 0, -.08], ATRAS = [.46, -.62], CLIENTE = [-.4, .22];
const banca = (ver = [], { luz = 'manana', mesa = true } = {}) => { mundo({ luz, ver: [banco, ...(mesa ? [mostrador] : []), ...ver] }); pon(mostrador, MOSTRADOR); };
const hogar = (ver = [], luz = 'atardecer') => mundo({ luz, ver: [casa, ...ver] });
const papel = (estado, p = [0, 0, 0], giro = 0) => { atril.poner(estado); pon(atril, p, giro); };
const tel = (estado, p, giro = 0) => { celular.poner(estado); pon(celular, p, giro); };
const atiende = (u, t, claves = [{}]) => gente(cajera, u, claves.map((c, i) => ({ ...(i ? {} : { en: ATRAS, giro: -.35, cara: cara('calma') }), ...c })));
const CUERPOS = (u, o = {}) => toma(u, enc([0, 1.08, -.1], 'amplio', { d: 6.2, el: 7, ...o }), enc([0, 1.1, -.1], 'amplio', { d: 5.5, el: 7, ...o }), 2.6);
const HOJA = [0, 1.13, 0];
const FUENTE = 'Fuente: Ley de Instituciones de Crédito, art. 56 · CONDUSEF';

function planos({ at, add }) {
  // 1 · llega segura
  add(0, (t, u) => {
    banca([ella, cajera]); atiende(u, t, [{}, { t: .8, cara: cara('feliz') }]);
    if (u < 1.3) camina(ella, u, { de: [-.75, .4], a: CLIENTE, t0: 0, t1: 1.3 }, CARA.feliz);
    else gente(ella, u, [{ en: CLIENTE, giro: .7, cara: cara('feliz') }]);
    CUERPOS(u, { az: 0 });
    AL.f = () => titulo(u, '8 AÑOS JUNTOS', 270, 92, '#ffffff', .1);
  });
  add(at(1, 'segura'), (t, u) => {
    banca([ella]);
    gente(ella, u, [{ en: CLIENTE, giro: .35, cara: cara('picaro') }, { t: .1, gesto: 'brazos cruzados', dura: 2 }, { t: .9, cara: cara('feliz'), cabeza: [-.1, .15, .06] }]);
    golpe(u, enc(ella, 'primer', { d: 2.7, az: 8 }));
    AL.f = () => titulo(u, '¿ES SUYO?', 270, 112, '#ffd84a', .2);
  });

  // 2 · la casa que pagaron juntos
  add(at(2, 'él'), (t, u) => {
    hogar([ella, el]);
    gente(el, u, [{ en: [.38, -.1], giro: -.45, cara: cara('feliz') }, { t: 1, cara: cara('risa'), cabeza: [0, -.25, .05] }]);
    gente(ella, u, [{ en: [-.38, -.05], giro: .55, cara: cara('feliz') }, { t: .8, cabeza: [0, .2, -.06], cara: cara('risa') }]);
    CUERPOS(u, { az: -20 });
    AL.f = () => titulo(u, 'SU CASA', 270, 110, '#ffffff', .2);
  });
  add(at(2, 'ella'), (t, u) => {
    hogar([ella]);
    gente(ella, u, [{ en: [-.1, .1], giro: .15, cara: cara('calma') }, { t: .2, gesto: 'contar con los dedos', hasta: 3, dura: 1.8 }, { t: 1.2, cara: cara('triste') }]);
    acercar(u, enc(ella, 'medio', { d: 4.6, az: -8 }), 2.4);
    AL.f = () => titulo(u, 'PAGÓ LA MITAD', 270, 90, '#ffd84a', .4);
  });

  // 3 · la línea
  add(at(3, 'la'), (t, u) => {
    banca([ella, cajera, atril]); papel('blanco', [.02, 0, -.55], .1);
    atiende(u, t, [{ cabeza: [.3, 0, 0] }, { t: .5, gesto: 'señalar', a: [.02, 1.1, -.55], dura: 1.6, lado: 'D' }]);
    gente(ella, u, [{ en: CLIENTE, giro: .7, cara: cara('feliz') }]);
    CUERPOS(u, { az: 22 });
  });
  add(at(3, 'buscó'), (t, u) => {
    banca([atril], { mesa: false }); papel('blanco');
    toma(u, enc(HOJA, 'medio', { d: 4.1 }), enc(HOJA, 'medio', { d: 2.8 }), 2.8);
  });
  add(at(3, 'nombre'), (t, u) => {
    banca([atril], { mesa: false }); papel('nombre');
    golpe(u, enc(HOJA, 'medio', { d: 3.0, az: 6, rollo: 2 })); temblor(u);
  });
  add(at(3, 'él'), (t, u) => {
    banca([ella]);
    gente(ella, u, [{ en: CLIENTE, giro: .25, cara: cara('susto') }, { t: .15, gesto: 'manos a la cabeza', dura: 1.4 }]);
    golpe(u, enc(ella, 'primer', { d: 2.8, az: 12 }));
  });

  // 4 · a los veinte
  add(at(4, 'él'), (t, u) => {
    banca([el, cajera], { luz: 'banco' }); atiende(u, t, [{ cara: cara('feliz') }]);
    gente(el, u, [{ en: [-.3, .05], giro: .95, cara: cara('feliz'), cabeza: [.25, 0, 0] }, { t: .8, gesto: 'ofrecer', dura: 1.4 }, { t: 1.4, cabeza: [.3, -.1, 0] }, { t: 2.2, cara: cara('risa'), cabeza: [0, .25, 0] }, { t: 3, peso: 1, cabeza: [.1, -.1, .08] }]);
    CUERPOS(u, { az: 12 });
    AL.f = () => titulo(u, 'A LOS 20', 270, 120, '#ffffff', .2);
  });
  add(at(4, 'nunca'), (t, u) => {
    banca([el, atril], { luz: 'banco', mesa: false }); papel('nombre', [.3, 0, -.45], -.2);
    camina(el, u, { de: [-.15, .1], a: [-.75, .35], t0: .1, t1: 1.9 }, CARA.feliz);
    toma(u, enc([0, 1.1, -.15], 'amplio', { d: 5.6, el: 8 }), enc([.15, 1.1, -.2], 'amplio', { d: 4.8, el: 8 }), 2);
    AL.f = () => titulo(u, 'Y LO OLVIDÓ', 270, 100, '#ffd84a', .4);
  });

  // 5 · manda el papel
  add(at(5, 'porque'), (t, u) => {
    banca([ella, cajera, atril]); papel('nombre', [-.02, 0, -.55], .1);
    atiende(u, t, [{ cara: cara('calma', habla(t)) }, { t: .4, gesto: 'ofrecer', dura: 1.8 }]);
    gente(ella, u, [{ en: CLIENTE, giro: .75, cara: cara('duda') }, { t: 1.2, cara: cara('triste'), cabeza: [.25, 0, 0] }]);
    CUERPOS(u, { az: -13 });
    AL.f = () => fuente(u, FUENTE);
  });
  add(at(5, 'sino'), (t, u) => {
    banca([mama, atril], { mesa: false }); papel('nombre', [.38, 0, -.3], -.25);
    if (u < 1) camina(mama, u, { de: [-1.0, .3], a: [-.35, .05], t0: 0, t1: 1 }, CARA.feliz);
    else gente(mama, u, [{ en: [-.35, .05], giro: .35, cara: cara('feliz') }, { t: 1.2, gesto: 'celebrar', dura: 1.1 }]);
    CUERPOS(u, { az: 30 });
    AL.f = () => titulo(u, 'SU MAMÁ', 270, 110, '#ffffff', .3);
  });
  add(at(5, 'anotado'), (t, u) => {
    banca([atril], { mesa: false }); papel('nombre');
    golpe(u, enc(HOJA, 'medio', { d: 3.4, az: -8 }));
    AL.f = () => { titulo(u, 'MANDA EL PAPEL', 300, 88, '#ffd84a', .1); fuente(u, FUENTE); };
  });

  // 6 · el hijo
  add(at(6, 'él'), (t, u) => {
    hogar([el, nene], 'manana');
    gente(el, u, [{ en: [-.3, -.15], giro: .65, cara: cara('feliz'), cabeza: [.3, 0, 0] }, { t: 1.1, cara: cara('risa') }]);
    gente(nene, u, [{ en: [.25, .1], giro: -.55, cara: cara('feliz'), cabeza: [-.3, 0, 0] }, { t: .7, salta: .08, cara: cara('risa') }, { t: 1, salta: 0 }, { t: 1.4, salta: .08 }, { t: 1.7, salta: 0 }]);
    CUERPOS(u, { az: -30 });
    AL.f = () => titulo(u, 'HIJO DE 6 AÑOS', 270, 88, '#ffffff', .3);
  });
  add(at(6, 'anotar'), (t, u) => {
    hogar([nene], 'manana');
    gente(nene, u, [{ en: [0, .1], giro: 0, cara: cara('calma') }, { t: .4, gesto: 'encoger hombros', dura: 1.4 }, { t: .8, cara: cara('duda'), cabeza: [0, 0, .15] }]);
    golpe(u, enc(nene, 'primer', { d: 2.4 }));
    AL.f = () => titulo(u, '¿Y ANOTARLO A ÉL?', 270, 78, '#ffd84a', .2);
  });

  // 7 · quién maneja ese dinero
  add(at(7, 'el'), (t, u) => {
    banca([nene, cajera]); atiende(u, t, [{ cabeza: [.35, 0, 0] }, { t: 1, cara: cara('duda') }]);
    gente(nene, u, [{ en: [-.35, .2], giro: .8, cara: cara('duda'), cabeza: [-.3, 0, 0] }, { t: 1.1, gesto: 'encoger hombros', dura: 1.4 }]);
    CUERPOS(u, { az: 18 });
    AL.f = () => titulo(u, 'NO PUEDE SOLO', 270, 92, '#ffffff', .2);
  });
  add(at(7, 'así'), (t, u) => {
    banca([nene, ex], { mesa: false });
    gente(nene, u, [{ en: [.28, .12], giro: -.5, cara: cara('feliz'), cabeza: [-.35, 0, 0] }]);
    if (u < 1.2) camina(ex, u, { de: [-.72, -.05], a: [-.3, 0], t0: 0, t1: 1.2 }, CARA.calma);
    else gente(ex, u, [{ en: [-.3, 0], giro: .55, cara: cara('calma'), cabeza: [.25, 0, 0] }, { t: 1.8, cara: cara('feliz'), cabeza: [.2, .1, 0] }]);
    CUERPOS(u, { az: -25 });
    AL.f = () => titulo(u, 'OTRA PERSONA', 270, 96, '#ffffff', .4);
  });
  add(at(7, 'puede', 2), (t, u) => {
    banca([ex], { mesa: false });
    gente(ex, u, [{ en: [-.1, .1], giro: .2, cara: cara('calma') }, { t: .5, cara: cara('picaro'), cabeza: [-.05, .2, .1] }, { t: 1, gesto: 'brazos cruzados', dura: 1.6 }, { t: 1.6, cabeza: [.1, -.2, -.1], peso: 1 }, { t: 2.2, cara: cara('feliz'), cabeza: [-.1, .15, .08], peso: -1 }]);
    golpe(u, enc(ex, 'primer', { d: 2.7, az: -8 }));
    AL.f = () => titulo(u, '¿LA EX?', 270, 120, '#ffd84a', .5);
  });
  add(at(7, 'ex'), (t, u) => {
    banca([ella]);
    gente(ella, u, [{ en: CLIENTE, giro: .3, cara: cara('susto') }, { t: .5, cara: cara('enojo') }]);
    golpe(u, enc(ella, 'primer', { d: 2.6, az: 10 }));
  });

  // 8 · en blanco
  add(at(8, 'y'), (t, u) => {
    banca([atril], { mesa: false }); papel('vacio');
    golpe(u, enc(HOJA, 'medio', { d: 3.5, az: 8 }));
    AL.f = () => titulo(u, '¿Y EN BLANCO?', 300, 92, '#ffffff', .1);
  });
  add(at(8, 'entonces'), (t, u) => {
    banca([juez, mazo], { luz: 'banco' }); pon(mazo, [.62, 1.04, -.04], -.5);
    gente(juez, u, [{ en: ATRAS, giro: -.3, cara: cara('calma') }, { t: .8, cara: cara('duda'), cabeza: [.25, 0, 0] }, { t: 1.8, gesto: 'pensar', dura: 1.4 }]);
    toma(u, enc([.2, 1.2, -.3], 'medio', { d: 4.6, el: 8, az: -6 }), enc([.3, 1.25, -.35], 'medio', { d: 3.8, el: 8, az: -6 }), 2.8);
    AL.f = () => { titulo(u, 'DECIDE UN JUEZ', 270, 90, '#ffffff', .2); fuente(u, FUENTE); };
  });
  add(at(8, 'sin'), (t, u) => {
    banca([ella, juez, mazo], { luz: 'banco' }); pon(mazo, [.62, 1.04, -.04], -.5);
    gente(juez, u, [{ en: ATRAS, giro: -.45, cara: cara('duda') }]);
    gente(ella, u, [{ en: CLIENTE, giro: .75, cara: cara('triste') }, { t: .8, gesto: 'manos a la cabeza', dura: 1.4 }, { t: 2.2, cara: cara('duda') }]);
    CUERPOS(u, { az: 8 });
    AL.f = () => titulo(u, 'SIN BODA', 270, 112, '#ffd84a', .2);
  });
  add(at(8, 'vivían'), (t, u) => {
    hogar([ella, el], 'atardecer');
    gente(el, u, [{ en: [.33, 0], giro: -.5, cara: cara('feliz') }]);
    gente(ella, u, [{ en: [-.33, 0], giro: .5, cara: cara('feliz') }, { t: .4, gesto: 'ofrecer', dura: 1 }]);
    alejar(u, enc([0, 1.15, 0], 'amplio', { d: 5.6 }), 1.6);
    AL.f = () => titulo(u, 'PRUÉBALO', 270, 110, '#ffffff', .1);
  });

  // 9 · búscalo
  add(at(9, 'así'), (t, u) => {
    hogar([ella, celular], 'manana'); tel('app', [.34, 0, .1], -.3);
    gente(ella, u, [{ en: [-.34, 0], giro: .75, cara: cara('calma') }, { t: .7, gesto: 'pensar', dura: 1.6 }]);
    CUERPOS(u, { az: -8 });
    AL.f = () => titulo(u, 'REVÍSALO HOY', 270, 100, '#ffd84a', .2);
  });
  add(at(9, 'busca'), (t, u) => {
    hogar([celular], 'manana'); tel(u < .7 ? 'app' : 'buscar', [0, 0, 0]);
    golpe(u, enc([0, 1.08, 0], 'medio', { d: 3.3, az: -6 }));
  });
  add(at(9, 'o'), (t, u) => {
    banca([ella, cajera]); atiende(u, t, [{ cara: cara('feliz') }, { t: .5, cabeza: [.15, -.2, 0], cara: cara('risa') }]);
    gente(ella, u, [{ en: CLIENTE, giro: .7, cara: cara('feliz') }]);
    CUERPOS(u, { az: 26 });
    AL.f = () => titulo(u, 'O EN SUCURSAL', 270, 92, '#ffffff', .1);
  });

  // 10 · varios y porcentajes
  add(at(10, 'puedes'), (t, u) => {
    banca([ella, atril], { mesa: false }); papel('partes', [.32, 0, -.2], -.25);
    gente(ella, u, [{ en: [-.36, .05], giro: .5, cara: cara('feliz') }, { t: .3, gesto: 'contar con los dedos', hasta: 2, dura: 1.8 }]);
    CUERPOS(u, { az: -17 });
    AL.f = () => titulo(u, 'MÁS DE UNO', 270, 100, '#ffffff', .2);
  });
  add(at(10, 'repartir'), (t, u) => {
    banca([atril], { mesa: false }); papel('partes');
    acercar(u, enc(HOJA, 'medio', { d: 3.8, az: -6 }), 2);
    AL.f = () => titulo(u, 'EN PORCENTAJES', 300, 86, '#ffd84a', .1);
  });
  add(at(10, 'cambiarlo'), (t, u) => {
    hogar([ella, celular], 'manana'); tel('lista', [.32, 0, .1], -.3);
    gente(ella, u, [{ en: [-.34, 0], giro: .65, cara: cara('feliz') }, { t: .3, manoI: aprieta(ella, 'I', [.14, 1.0, .19], { giro: 1.3 }) }, { t: 1.5, manoI: null, cara: cara('risa') }]);
    CUERPOS(u, { az: 15 });
  });

  // 11 · ¿a quién tienes anotado?
  add(at(11, 'porque'), (t, u) => {
    banca([mama, atril], { mesa: false }); papel('nombre', [.36, 0, -.2], -.25);
    gente(mama, u, [{ en: [-.32, .05], giro: .4, cara: cara('calma') }, { t: .6, gesto: 'rechazar', dura: 1.4 }, { t: 1.8, cara: cara('feliz'), cabeza: [-.05, -.15, .08] }, { t: 2.5, peso: 1, cabeza: [0, .3, 0] }, { t: 3.2, peso: -1, cara: cara('calma'), cabeza: [.15, .1, -.08] }, { t: 3.8, peso: .5, cara: cara('feliz'), cabeza: [-.1, -.2, .1] }, { t: 4.4, peso: -.5, cabeza: [.1, .15, 0] }]);
    toma(u, enc([0, 1.1, -.1], 'amplio', { d: 5.8 }), enc([0, 1.12, -.1], 'amplio', { d: 4.9 }), 4);
    AL.f = () => titulo(u, 'SIN TRAMPA', 270, 100, '#ffffff', .4);
  });
  add(at(11, 'a'), (t, u) => {
    banca([atril], { mesa: false }); papel('blanco');
    toma(u, enc(HOJA, 'medio', { d: 4.4 }), enc(HOJA, 'medio', { d: 3.4 }), 2.6);
    AL.f = () => titulo(u, '¿Y TÚ A QUIÉN?', 300, 90, '#ffd84a', .1);
  });
  add(at(11, 'tuyo'), (t, u) => {
    banca([ella]);
    gente(ella, u, [{ en: [-.1, .2], giro: 0, cara: cara('duda') }, { t: .1, gesto: 'señalar', a: [0, 1.3, 2], dura: 1.2, lado: 'D' }]);
    golpe(u, enc(ella, 'primer', { d: 2.8 }));
    AL.f = () => titulo(u, '¿Y TÚ A QUIÉN?', 270, 90, '#ffd84a', 0);
  });
}
