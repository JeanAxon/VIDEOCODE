import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { crearCuartoCalor, crearMesita, crearVentiladorPie, crearTermometroGrande, crearAireEnCirculo, crearCalorQueSeVa, crearAireQueSale } from '../../utileria/cuarto.js';

const VIDEO = { fondo: 0xe2b98c, ambiente: [0xfff0dd, 0x6a4a32], principal: 0xffe6c0, contraluz: [0x9fd4ff, 0xffb060], ella: {}, el: {} };
let el, ella, cuarto, mesa, venti, termo, aire, calor, sale;

function escenario() {
  el = persona('novio', { crear: crearPersona, ropa: 'camisa', alto: 1.72 });
  ella = persona('hija', { crear: crearPersona, ropa: 'camisa', alto: 1.62 });
  cuarto = crearCuartoCalor(); pieza(cuarto);
  mesa = pieza(crearMesita());
  venti = crearVentiladorPie(); pieza(venti);
  termo = crearTermometroGrande(); pieza(termo);
  aire = crearAireEnCirculo({ radio: .85 }); pieza(aire);
  calor = crearCalorQueSeVa(); pieza(calor);
  sale = crearAireQueSale(); pieza(sale);
}
function ocultar() {}

const pon = (o, p, giro = 0) => { const g = o.grupo || o; g.position.set(...p); g.rotation.y = giro; };
const EN_VENTI = [-.12, 0, -.85], EN_MESA = [.5, 0, -.6], EN_TERMO = [.5, .75, -.6];
/** Lo que hay siempre en el cuarto. prendido: las aspas giran. */
function sala(t, { luz = 'manana', ver = [], prendido = true, grados = 30, ventiEn = EN_VENTI, ventiGiro = .25, hayTermo = true, mesaEn = EN_MESA, noche = false, puerta = 0 } = {}) {
  mundo({ luz, ver: [cuarto, mesa, venti, ...(hayTermo ? [termo] : []), ...ver] });
  cuarto.afuera(noche); cuarto.abrirPuerta(puerta);
  pon(mesa, mesaEn); pon(termo, [mesaEn[0], .75, mesaEn[2]], -.1); pon(venti, ventiEn, ventiGiro);
  venti.girar(prendido ? t * 19 : .4); termo.marcar(grados);
}
const circula = (u, color, y = 1.3) => { pon(aire, [0, y, -.55]); aire.poner(u, color); };

function planos({ at, add }) {
  const ELLA = [-.5, .15], EL = [.45, .2];
  const toma2 = (u, o = {}) => acercar(u, enc([0, 1.12, -.2], 'medio', { d: 6, el: 6, ...o }), 3);

  // 1 · el dicho y el pleito
  add(0, (t, u) => {
    sala(t, { ver: [el, aire], ventiEn: [-.45, 0, -.35], ventiGiro: .9, hayTermo: false }); circula(u, '#8fd4ff', 2.02);
    gente(el, u, [{ en: [.25, .05], giro: -.55, cara: cara('dormido', habla(t)), cabeza: [-.2, 0, .05] }, { t: 1, cara: cara('feliz', habla(t)), cabeza: [-.05, .25, -.06] }, { t: 1.6, gesto: 'limpiarse la frente', dura: 1.2 }, { t: 2, peso: 1, inclina: .1, cabeza: [-.22, -.2, .1], cara: cara('dormido', habla(t)) }, { t: 2.9, peso: -1, inclina: 0, cabeza: [0, .15, 0], cara: cara('feliz', habla(t)) }]);
    golpe(u, enc([0, 1.3, -.1], 'medio', { d: 4.6, az: 6 }));
    AL.f = () => titulo(u, '¿ENFRÍA?', 250, 120, '#ffffff', .1);
  });
  add(at(1, 'esta'), (t, u) => {
    sala(t, { ver: [ella, ...(u < .9 ? [aire] : [el])], prendido: u < .9, ventiEn: [-.3, 0, -.3], ventiGiro: -.15, hayTermo: false }); circula(u, '#8fd4ff', 1.75);
    gente(ella, u, [{ en: [-.72, -.3], giro: .95, cara: cara('calma') }, { t: .8, manoI: aprieta(ella, 'I', [-.36, 1.2, -.4]), cara: cara('picaro', habla(t)) }]);
    gente(el, u, [{ en: [.4, .2], giro: -.6, cara: cara('feliz') }, { t: 1.1, cara: cara('susto') }]);
    el.marco.visible = u >= .9;
    if (u < .9) toma(u, enc([-.4, 1.2, -.3], 'medio', { d: 4.2, az: -12 })); else golpe(u - .9, enc([-.15, 1.15, -.2], 'medio', { d: 6, az: -6 }));
  });
  add(at(1, 'su'), (t, u) => {
    sala(t, { ver: [el], prendido: false, hayTermo: false });
    gente(el, u, [{ en: [.2, .25], giro: -.2, cara: cara('enojo', habla(t)) }, { t: .2, gesto: 'manos a la cabeza', dura: 1.6 }]);
    golpe(u, enc(el, 'primer', { d: 3.2, az: -10 }));
  });

  // 2 · él presume
  add(at(2, 'él'), (t, u) => {
    sala(t, { ver: [el], prendido: true, hayTermo: false });
    gente(el, u, [{ en: [.3, .15], giro: -.35, cara: cara('picaro', habla(t)) }, { t: .5, gesto: 'señalar', a: [-.7, 1.2, .2], dura: 1.6, lado: 'D' }, { t: 2.4, cara: cara('feliz', habla(t)) }]);
    orbitar(u, enc([.15, 1.25, -.1], 'medio', { d: 4.4 }), 22, 3.5);
  });
  add(at(2, 'ella'), (t, u) => {
    sala(t, { ver: [el, ella], hayTermo: false });
    gente(ella, u, [{ en: ELLA, giro: .7, cara: cara('duda', habla(t)) }, { t: .3, gesto: 'brazos cruzados', dura: 2.5 }]);
    gente(el, u, [{ en: EL, giro: -.7, cara: cara('feliz') }, { t: 1.4, cara: cara('duda') }]);
    toma2(u, { az: 10 });
  });
  add(at(2, 'refrescar'), (t, u) => {
    sala(t, { ver: [aire], hayTermo: false }); circula(u, '#ff9a3c');
    golpe(u, enc([0, 1.15, -.8], 'amplio', { d: 6.6, el: 12 }));
    AL.f = () => titulo(u, '¿PARA QUIÉN?', 280, 92, '#ffffff', .1);
  });

  // 3 · la prueba
  add(at(3, 'así'), (t, u) => {
    sala(t, { ver: [el, ella] });
    gente(ella, u, [{ en: [-.35, -.3], giro: 1.2, cara: cara('calma', habla(t)) }, { t: .7, gesto: 'señalar', a: [.5, 1.1, -.6], dura: 2, lado: 'I' }]);
    gente(el, u, [{ en: [1.05, .05], giro: -.9, cara: cara('picaro') }, { t: 1.6, cara: cara('duda'), cabeza: [.1, -.2, 0] }]);
    toma(u, enc([.35, 1.1, -.3], 'medio', { d: 7.8, el: 8 }), enc([.35, 1.1, -.3], 'medio', { d: 7.2, el: 8 }), 3);
  });
  add(at(3, 'dejan'), (t, u) => {
    sala(t, { ver: [aire, ...(u < 2 ? [el, ella] : [])], puerta: ss(.1, .7, u) * (1 - ss(2, 2.5, u)) }); circula(u, '#ff9a3c', u < 2 ? 2.02 : 1.3);
    if (u < 2) { camina(ella, u, { de: [-.4, -.2], a: [-1.25, -1.45], t0: 0, t1: 1.6 }); camina(el, u, { de: [.3, .1], a: [-.8, -.95], t0: .4, t1: 2 }); }
    toma(u, enc([-.45, 1.15, -.8], 'amplio', { d: 9, el: 12 }), enc([-.2, 1.1, -.8], 'amplio', { d: 8, el: 15 }), 4);
    AL.f = () => titulo(u, '1 HORA', 280, 120, '#ffffff', .1);
  });

  // 4 · él entra feliz y el termómetro no perdona
  add(at(4, 'él'), (t, u) => {
    sala(t, { ver: [el, aire], puerta: 1 - ss(1.4, 2.2, u) }); circula(u, '#8fd4ff', 2.02);
    if (u < 1.3) camina(el, u, { de: [-1.1, -1.1], a: [-.4, .25], t0: 0, t1: 1.3 }, CARA.feliz);
    else gente(el, u, [{ en: [-.4, .25], giro: -.3, cara: cara('risa', habla(t)), cabeza: [-.15, 0, 0] }, { t: 1.7, cabeza: [-.05, .3, -.1], cara: cara('feliz', habla(t)) }, { t: 2, gesto: 'celebrar', dura: 1.3 }, { t: 2.5, peso: 1, inclina: .12, cabeza: [-.2, -.25, .1], cara: cara('dormido', habla(t)) }, { t: 3.3, peso: -1, inclina: -.05, cabeza: [0, .1, 0], cara: cara('picaro', habla(t)) }]);
    alejar(u, enc([-.45, 1.2, -.2], 'medio', { d: 5.2 }), 2.5);
  });
  add(at(4, 'pero'), (t, u) => {
    sala(t, {});
    golpe(u, enc([.5, .88, -.6], 'detalle', { d: 2.5, az: -4 }));
    AL.f = () => fuente(u, 'Fuente: Depto. de Energía de EE. UU.');
  });
  add(at(4, 'mismo'), (t, u) => {
    sala(t, { ver: [el] });
    gente(el, u, [{ en: [.0, .15], giro: .35, cara: cara('susto') }, { t: .7, cara: cara('triste', habla(t)) }]);
    golpe(u, enc(el, 'primer', { d: 2.9, az: 10 }));
    temblor(u);
  });

  // 5 · qué pasa dentro
  add(at(5, 'mira'), (t, u) => {
    sala(t, { ver: [aire] }); circula(u, '#ff9a3c');
    grua(u, enc([0, 1.15, -.8], 'amplio', { d: 6.6, el: 30 }), 4, 2.2);
    AL.f = () => fuente(u, 'Fuente: Depto. de Energía de EE. UU.');
  });
  add(at(5, 'empuja'), (t, u) => {
    sala(t, { ver: [aire], ventiGiro: .6 }); circula(u, '#ff9a3c');
    orbitar(u, enc([-.1, 1.25, -.8], 'medio', { d: 4.2 }), 40, 3);
    AL.f = () => titulo(u, 'EL MISMO AIRE', 270, 90, '#ffffff', .1);
  });

  // 6 · la piel
  add(at(6, 'tú'), (t, u) => {
    sala(t, { ver: [el, calor], ventiEn: [-.62, 0, .05], ventiGiro: 1.3 });
    gente(el, u, [{ en: [.15, .15], giro: -1.0, cara: cara('dormido', habla(t)), cabeza: [-.1, 0, 0] }, { t: 1.2, en: [.06, .18], cara: cara('feliz', habla(t)), cabeza: [-.2, .25, -.08] }, { t: 2.2, en: [.24, .2], peso: 1, inclina: .14, cabeza: [0, -.2, .08], cara: cara('dormido', habla(t)) }, { t: 3.1, en: [.1, .15], peso: -1, inclina: -.08, cabeza: [-.18, .2, 0], cara: cara('risa', habla(t)) }, { t: 4, peso: .8, inclina: .1, cabeza: [0, 0, -.08], cara: cara('feliz', habla(t)) }]);
    pon(calor, [.32, 1.6, .17]); calor.poner(u);
    acercar(u, enc([0, 1.42, .1], 'medio', { d: 3.8 }), 4);
  });
  add(at(6, 'sin'), (t, u) => {
    sala(t, { ver: [aire] }); circula(u, '#ff9a3c');
    alejar(u, enc([0, 1.1, -.8], 'amplio', { d: 6.8, el: 10, az: -8 }), 3);
    AL.f = () => titulo(u, 'NADIE', 280, 130, '#ffffff', .6);
  });

  // 7 · el caso en que él gana
  add(at(7, 'solo'), (t, u) => {
    sala(t, { ver: [el], luz: 'atardecer' });
    gente(el, u, [{ en: [.15, .2], giro: -.15, cara: cara('susto') }, { t: .7, cara: cara('picaro', habla(t)) }, { t: 1, gesto: 'celebrar', dura: 1.6 }]);
    golpe(u, enc([.15, 1.35, .1], 'medio', { d: 4.2 }));
  });
  add(at(7, 'si'), (t, u) => {
    sala(t, { ver: [el], luz: 'atardecer', prendido: false, ventiEn: [1.15, 0, -.9], mesaEn: [-.45, 0, -.5], noche: true });
    gente(el, u, [{ en: [.25, -.6], giro: 2.5, cara: cara('calma') }]);
    acercar(u, enc([.6, 1.4, -1.3], 'medio', { d: 4.4, az: -12 }), 2.5);
    AL.f = () => titulo(u, 'AFUERA MÁS FRESCO', 270, 66, '#ffffff', .2);
  });
  add(at(7, 'ponlo'), (t, u) => {
    sala(t, { ver: [sale], luz: 'atardecer', ventiEn: [.85, 0, -1.3], ventiGiro: Math.PI, mesaEn: [.15, 0, -.35], noche: true, grados: 30 - 4 * ss(.8, 3.2, u) });
    sale.poner(u);
    acercar(u, enc([.55, 1.1, -.9], 'medio', { d: 5.2, az: -16, el: 8 }), 3.5);
  });

  // 8 · el remate
  add(at(8, 'mándale'), (t, u) => {
    sala(t, { ver: [el, ella] });
    gente(ella, u, [{ en: ELLA, giro: .75, cara: cara('picaro', habla(t)) }, { t: .5, gesto: 'ofrecer', dura: 1.8, lado: 'I' }]);
    gente(el, u, [{ en: EL, giro: -.3, cara: cara('duda') }, { t: 1.4, gesto: 'encoger hombros', dura: 1.6 }]);
    toma2(u);
  });
  add(at(8, 'para'), (t, u) => {
    sala(t, { ver: [aire] }); circula(u, '#ff9a3c');
    alejar(u, enc([0, 1.15, -.8], 'amplio', { d: 6.4, el: 12 }), 3);
    AL.f = () => titulo(u, 'MÁNDASELO', 280, 110, '#ffffff', .2);
  });
}
