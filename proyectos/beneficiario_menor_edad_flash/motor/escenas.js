// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { billete } from '../../utileria/_reuso/llamada_voz_clonada/utileria/golpe_dos.js';
// </inventario>
import { crearSucursal, crearMostrador, crearCofre, crearEstrado, crearCalendario, crearLlaveOro, crearPlanilla, crearMesaCena } from '../../utileria/sucursal.js';

const VIDEO = { fondo: 0x8fb4c4, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a] };
let papa, nina, mama, cajero, juez, tio, otro, suc, mostr, cofre, estrado, cal, llave, hoja, cena, b1, b2, cocina;

function escenario() {
  const P = (t, o) => persona(t, { crear: crearPersona, ...o });
  papa = P('papa', { ropa: 'camisa' }); nina = P('nina', { ropa: 'sueter' }); mama = P('hija', { ropa: 'sueter' });
  cajero = P('hijo', { ropa: 'camisa' }); juez = P('madre', { ropa: 'sueter' }); tio = P('hermano', { ropa: 'sudadera' }); otro = P('novio', { ropa: 'camisa' });
  suc = pieza(crearSucursal());
  mostr = pieza(crearMostrador(), [.3, 0, -.1]);
  cofre = pieza(crearCofre());
  estrado = pieza(crearEstrado(), [0, 0, 0]);
  cal = pieza(crearCalendario(), [0, 1.45, -2.4]);
  llave = pieza(crearLlaveOro());
  hoja = pieza(crearPlanilla());
  cena = pieza(crearMesaCena());
  b1 = pieza(billete(), [0, 0, 0], 0, .9); b2 = pieza(billete(), [0, 0, 0], 0, .9);
  cocina = fondo2d({ lugar: 'cocina', hora: 'atardecer' });
}
function ocultar() {}

const fajo = () => { b1.position.set(.18, 1.125, -.45); b1.rotation.set(-Math.PI / 2, 0, .4); b2.position.set(.34, 1.135, -.5); b2.rotation.set(-Math.PI / 2, 0, -.3); };
const banco = (...ver) => { mostr.userData.ventana.visible = true; suc.userData.letrero.visible = true; mundo({ luz: 'banco', ver: [suc, ...ver] }); };
const sinVentana = () => { mostr.userData.ventana.visible = false; };
const sinLetrero = () => { suc.userData.letrero.visible = false; }; // donde chocaría con el título
const letrero = (u, a, b, t0 = 0, tam = 66) => { titulo(u, a, 250, tam, '#ffffff', t0); if (b) titulo(u, b, 250 + tam * 1.25, tam, '#ffd54a', t0 + .15); };
const ojos = (p, n = 'feliz', t = 0, extra = {}) => cara(n, habla(t), extra);
const vaiven = (u, f = 0) => [.05 * Math.sin(u * 2.3 + f), .13 * Math.sin(u * 1.7 + f), .04 * Math.sin(u * 2.9 + f)];
const vivo = (p, u, claves) => gente(p, u, claves.map((c, i) => (i === 0 ? { cabeza: vaiven(u, p.nombre.length), inclina: .07 * Math.sin(u * 3.1 + p.nombre.length), peso: .5 * Math.sin(u * 2.1 + p.nombre.length), ...c } : c)));
const lento = (u, s, dur = 2.5) => toma(u, s, { ...s, d: s.d * .94 }, dur);
/** Hoja acostada sobre el mostrador, con el nombre hacia quien la mira desde +z. */
const enMesa = () => { hoja.grupo.position.set(.3, 1.125, .25); hoja.grupo.rotation.set(-Math.PI / 2, 0, 0); };
/** Hoja de pie entre las dos manos de una persona. */
const sostiene = (p, u, centro, giro = 0, extra = {}) => { hoja.grupo.rotation.y = giro; lleva(p, u, hoja.grupo, centro, .31, [{ giro, cabeza: vaiven(u), inclina: .07 * Math.sin(u * 3.1), peso: .5 * Math.sin(u * 2.1), ...extra }, ...(extra.luego || [])], { alto: .2, nombre: 'la hoja' }); };

function planos({ at, add }) {
  const pinta = (e) => hoja.pintar(e);
  // 1 · el papá presume la hoja
  add(0, (t, u) => {
    banco(papa, nina, hoja); pinta({ nombre: 1 });
    sostiene(papa, u, [-.3, 1.02, .42], 0, { en: [-.3, .05], cara: ojos(papa, 'feliz', t), cabeza: [-.05, .1, 0] });
    vivo(nina, u, [{ en: [.33, .2], giro: -.5, cara: cara('feliz', 0, { mira: [-.6, .4] }) }, { t: .9, salta: .04 }, { t: 1.2, salta: 0 }]);
    acercar(u, enc([0, 1.15, .1], 'medio', { d: 4.6, el: 4 }), 3);
    AL.f = () => letrero(u, 'DEJÓ TODO', 'A SU HIJA');
  });
  add(at(1, 'asegurada'), (t, u) => {
    banco(papa, nina, hoja); pinta({ nombre: 1 });
    sostiene(papa, u, [-.3, 1.02, .42], 0, { en: [-.3, .05], cara: ojos(papa, 'feliz', t) });
    vivo(nina, u, [{ en: [.24, .2], giro: -.6, cara: cara('feliz', 0, { mira: [-.6, .5] }) }]);
    lento(u, enc([-.06, 1.15, .3], 'medio', { d: 3.8, az: 8 }), 2);
    AL.f = () => letrero(u, 'SOFÍA, 8 AÑOS', '', 0, 62);
  });
  add(at(1, 'pero'), (t, u) => {
    banco(cofre, nina); cofre.caer(u * 3); cofre.temblar(t, Math.exp(-u * 2));
    vivo(nina, u, [{ en: [-.5, .14], giro: .75, cara: cara('triste') }, { t: 1.0, inclina: .24, cabeza: [.15, .35, .05], cara: cara('susto') }, { t: 1.8, inclina: .14, cabeza: [-.15, -.25, 0], cara: cara('triste') }]);
    golpe(u, enc([-.17, .92, 0], 'medio', { d: 4.0, az: -6, el: 10 }));
    AL.f = () => letrero(u, 'PERO ELLA', 'NO PUEDE COBRARLO', 0, 64);
  });
  // 2 · en el banco
  add(at(2, 'en'), (t, u) => {
    banco(mostr, papa, cajero, b1, b2); fajo();
    vivo(papa, u, [{ en: [-.3, .15], giro: 1.0, cara: cara('calma') }, { t: 1.4, cara: cara('feliz') }]);
    vivo(cajero, u, [{ en: [.8, -.25], giro: -.9, cara: cara('feliz', habla(t)) }, { t: .5, gesto: 'ofrecer', dura: 1.6, lado: 'D' }]);
    lento(u, enc([.25, 1.15, 0], 'medio', { d: 5.6, az: -4, el: 6 }));
    AL.f = () => letrero(u, '¿PARA QUIÉN', 'ES SU DINERO?', .2, 62);
  });
  add(at(2, 'escribió'), (t, u) => {
    banco(mostr, papa, hoja); sinVentana(); pinta({ nombre: cl(u / 1.4) });
    enMesa();
    vivo(papa, u, [{ en: [-.22, .12], giro: 1.45, inclina: .16, cabeza: [.25, 0, 0], cara: cara('feliz'), manoD: { en: [.24 + .05 * Math.sin(u * 9) * (u < 1.4), 1.17, .27], dedos: [.8, -.5, -.3], palma: [0, -1, 0], pose: 'lapiz' } }]);
    acercar(u, enc([.18, 1.15, .2], 'medio', { d: 3.0, el: 55, az: 38 }), 2.5);
  });
  add(at(2, 'orgullo'), (t, u) => {
    banco(mostr, papa, hoja); pinta({ nombre: 1 });
    sostiene(papa, u, [-.3, 1.02, .42], 0, { en: [-.3, .05], cara: cara('risa', 0), cabeza: [-.08, .08, .05], luego: [{ t: .7, inclina: .16, cabeza: [.14, -.3, 0], cara: cara('feliz') }, { t: 1.6, inclina: -.04, cabeza: [-.12, .3, 0], cara: cara('risa') }] });
    alejar(u, enc([-.2, 1.3, .3], 'medio', { d: 3.4, az: 14 }), 1.6);
  });
  // 3 · la aceptan
  add(at(3, 'la'), (t, u) => {
    banco(mostr, hoja, cajero); sinVentana(); const s = cl((u - (at(3, 'aceptaron') - at(3, 'la'))) * 4);
    pinta({ nombre: 1, sello: s > 0 ? s : 0 }); enMesa();
    vivo(cajero, u, [{ en: [.8, .25], giro: -1.35, inclina: .12, cara: cara('feliz') }, { t: .8, inclina: .28, cabeza: [.2, .15, 0] }, { t: 1.6, inclina: .08, cabeza: [-.12, -.2, 0], cara: cara('risa') }]);
    acercar(u, enc([.35, 1.13, .22], 'medio', { d: 2.0, el: 62, az: -4 }), 2.4);
  });
  add(at(3, 'porque'), (t, u) => {
    banco(mostr, papa, nina, cajero);
    vivo(papa, u, [{ en: [-.45, -.05], giro: .7, cara: cara('feliz') }]);
    vivo(nina, u, [{ en: [-.05, .45], giro: .3, cara: cara('calma', 0, { mira: [0, .5] }) }, { t: 1.2, cara: cara('feliz') }]);
    vivo(cajero, u, [{ en: [.8, -.15], giro: -.8, cara: cara('feliz', habla(t)) }, { t: .4, gesto: 'señalar', a: [.2, 1.2, .5], dura: 1.6, lado: 'D' }]);
    lento(u, enc([.18, 1.1, 0], 'medio', { d: 5.8, az: 8, el: 8 }), 3);
    AL.f = () => letrero(u, 'SÍ SE PUEDE', 'ANOTAR A UN MENOR', .1, 58);
  });
  // 4 · el día que falta
  add(at(4, 'lo'), (t, u) => {
    banco(cal); cal.pasar(u * 3.2);
    acercar(u, enc([0, 1.45, -2.4], 'medio', { d: 2.9, az: 6 }), 2.4);
    AL.f = () => letrero(u, 'EL DÍA QUE', 'ÉL FALTA', .2, 70);
  });
  add(at(4, 'y'), (t, u) => {
    banco(mostr, nina, hoja, cajero); pinta({ nombre: 1, sello: 1 });
    const x = lerp(-.62, -.3, cl(u / 1.8));
    sostiene(nina, u, [x + .2, .68, .3], .9, { en: [x, .25], giro: .9, cara: cara('duda'), baja: .012 * Math.abs(Math.sin(u * 9)) * (u < 1.8) });
    vivo(cajero, u, [{ en: [.8, -.25], giro: -.9, cara: cara('calma') }]);
    lento(u, enc([.12, 1.05, .1], 'medio', { d: 5.8, el: 8 }), 2);
  });
  add(at(4, 'ventanilla'), (t, u) => {
    banco(mostr, nina, cajero, hoja); pinta({ nombre: 1, sello: 1 });
    sostiene(nina, u, [-.12, .68, .3], .9, { en: [-.32, .25], giro: .95, cara: cara('susto', 0, { mira: [.3, .7] }), cabeza: [-.2 + .03 * Math.sin(u * 3), 0, 0] });
    vivo(cajero, u, [{ en: [.8, -.05], giro: -1.2, inclina: .22, cabeza: [.2, 0, 0], cara: cara('duda') }]);
    lento(u, enc([.22, 1.1, .1], 'medio', { d: 4.8, az: -18, el: 6 }), 2);
  });
  // 5 · no puede recibirlo
  add(at(5, 'una'), (t, u) => {
    banco(mostr, nina, cajero, b1, b2); fajo();
    vivo(nina, u, [{ en: [-.35, .35], giro: .6, cara: cara('triste') }]);
    vivo(cajero, u, [{ en: [.8, -.2], giro: -.55, cara: cara('triste', habla(t)) }, { t: .3, gesto: 'rechazar', dura: 2.2 }]);
    lento(u, enc([.22, 1.15, 0], 'medio', { d: 5.5, az: 10, el: 4 }), 3);
    AL.f = () => { letrero(u, 'UNA NIÑA NO PUEDE', 'RECIBIRLO DIRECTO', .2, 56); fuente(u, 'Fuente: CONDUSEF · Munich Re'); };
  });
  add(at(5, 'así'), (t, u) => {
    banco(cofre, nina, mama); cofre.temblar(t, .25);
    vivo(nina, u, [{ en: [-.52, .2], giro: .9, cara: cara('triste', 0, { mira: [.4, -.2] }) }]);
    vivo(mama, u, [{ en: [.62, -.15], giro: -.7, cara: cara('duda') }, { t: 1.6, gesto: 'pensar', dura: 1.8, lado: 'D' }]);
    orbitar(u, enc([.03, 1.0, 0], 'medio', { d: 5.3, el: 10 }), 20, 4);
    AL.f = () => letrero(u, 'ALGUIEN MAYOR', 'DEBE ADMINISTRARLO', .2, 56);
  });
  // 6 · llega la mamá
  add(at(6, 'llega'), (t, u) => {
    banco(mostr, nina, mama, hoja);
    vivo(nina, u, [{ en: [-.08, .5], giro: .4, cara: cara('triste', 0, { mira: [-.5, .5] }) }, { t: .9, cara: cara('feliz') }]);
    const x = lerp(-.85, -.52, cl(u / 1.5));
    sostiene(mama, u, [x + .12, 1.0, .36], .5, { en: [x, .05], giro: .5, cara: cara('calma'), baja: .012 * Math.abs(Math.sin(u * 9)) * (u < 1.5) });
    pinta({ acta: 1 });
    lento(u, enc([-.2, 1.12, .1], 'medio', { d: 5.3, el: 5 }), 2);
    AL.f = () => letrero(u, 'CON EL ACTA', 'EN LA MANO', .3, 60);
  });
  add(at(6, 'pero'), (t, u) => {
    banco(mostr, mama, cajero, b1, b2); sinLetrero(); fajo();
    vivo(mama, u, [{ en: [-.32, .15], giro: .85, cara: cara('susto') }, { t: 1.0, cara: cara('enojo') }, { t: 1.2, gesto: 'manos a la cabeza', dura: 1.4 }]);
    vivo(cajero, u, [{ en: [.8, -.2], giro: -.75, cara: cara('triste', habla(t)) }, { t: .2, gesto: 'rechazar', dura: 1.8 }]);
    golpe(u, enc([.22, 1.25, 0], 'medio', { d: 5.4, az: -8 }));
    AL.f = () => letrero(u, 'A VECES', 'NO BASTA', 0, 72);
  });
  // 7 · el juez
  add(at(7, 'entonces'), (t, u) => {
    banco(estrado, juez, mama, nina); const mz = (a) => (u < a ? cl(u / a) : Math.max(0, 1 - (u - a) * 10)); estrado.golpe(u < .9 ? mz(.5) : u < 1.3 ? cl((u - .9) * 3) : Math.max(0, 1 - (u - 1.3) * 10));
    vivo(juez, u, [{ en: [0, -.52], cara: cara('calma', habla(t)) }]);
    vivo(mama, u, [{ en: [-.55, .55], giro: 2.45, cara: cara('duda') }]);
    vivo(nina, u, [{ en: [.55, .55], giro: -2.4, cara: cara('triste') }]);
    lento(u, enc([0, 1.15, -.1], 'medio', { d: 6.1, el: 14 }), 3);
    AL.f = () => letrero(u, 'PUEDE DECIDIRLO', 'UN JUEZ', .2, 62);
  });
  add(at(7, 'tardar'), (t, u) => {
    banco(cal, mama); cal.pasar(u * 4);
    vivo(mama, u, [{ en: [-.45, -1.6], giro: .55, cara: cara('triste', 0, { mira: [.5, .3] }) }, { t: .9, gesto: 'limpiarse la frente', dura: 1.4, lado: 'D' }]);
    lento(u, enc([-.15, 1.4, -2.0], 'medio', { d: 4.4, az: 8 }), 2);
    AL.f = () => { letrero(u, 'PUEDE TARDAR', 'MESES', 0, 70); fuente(u, 'Fuente: Munich Re'); };
  });
  add(at(7, 'costar'), (t, u) => {
    banco(mama, b1, b2);
    vivo(mama, u, [{ en: [0, 0], cara: cara('triste'), cabeza: [.18, 0, 0] }]);
    b1.position.set(-.14 - u * .2, 1.2 + u * .22, .5); b1.rotation.z = u * 2.4; b2.position.set(.14 + u * .18, 1.16 + u * .3, .52); b2.rotation.z = -u * 2.8;
    golpe(u, enc([0, 1.28, 0], 'medio', { d: 2.9 }));
    AL.f = () => letrero(u, 'Y CUESTA', 'DINERO', 0, 72);
  });
  // 8 · los gastos no esperan
  add(at(8, 'mientras'), (t, u) => {
    mundo({ luz: 'atardecer', fondo: cocina, ver: [cena, mama, nina] });
    cena.position.set(0, 0, .1);
    vivo(mama, u, [{ en: [-.34, -.42], giro: .35, cara: cara('duda', 0, { mira: [.3, -.5] }) }, { t: 1.3, gesto: 'manos a la cabeza', dura: 1.6 }]);
    vivo(nina, u, [{ en: [.34, -.4], giro: -.35, cara: cara('triste', 0, { mira: [-.3, -.4] }) }, { t: 1.8, cara: cara('triste', 0, { mira: [-.6, .5] }) }]);
    acercar(u, enc([0, 1.1, 0], 'medio', { d: 4.4, el: 16 }), 4);
    AL.f = () => letrero(u, 'ESCUELA, COMIDA', 'Y CASA NO ESPERAN', .2, 56);
  });
  add(at(8, 'y', 2), (t, u) => {
    banco(cofre, nina, mama); cofre.temblar(t, Math.exp(-u * 1.5) * .6);
    vivo(nina, u, [{ en: [.56, .1], giro: -.8, cara: cara('triste'), manoD: { en: [.34, .86, .2], dedos: [-.7, .7, 0], palma: [-.9, -.2, -.2], pose: 'abierta' } }]);
    vivo(mama, u, [{ en: [-.65, -.2], giro: .7, cara: cara('triste', 0, { mira: [.4, -.3] }) }]);
    lento(u, enc([-.03, .98, .1], 'medio', { d: 5.8, el: 10, az: -12 }));
  });
  // 9 · antes
  add(at(9, 'él'), (t, u) => {
    banco(mostr, papa, cajero); sinLetrero();
    vivo(papa, u, [{ en: [-.35, .15], giro: .55, cara: cara('duda') }, { t: 1.2, gesto: 'pensar', dura: 1.6, lado: 'D' }]);
    vivo(cajero, u, [{ en: [.8, -.2], giro: -.8, cara: cara('calma', habla(t)) }]);
    grua(u, enc([.22, 1.2, 0], 'medio', { d: 5.6, az: 6, el: 3 }), 22, 2);
    AL.f = () => letrero(u, 'PUDO EVITARLO', 'ANTES', .2, 66);
  });
  add(at(9, 'escrito'), (t, u) => {
    banco(mostr, hoja, papa); sinVentana(); pinta({ nombre: 1, administra: cl(u / 1.5) }); enMesa();
    vivo(papa, u, [{ en: [-.15, .12], giro: 1.45, inclina: .16, cabeza: [.25, 0, 0], cara: cara('feliz'), manoD: { en: [.27 + .05 * Math.sin(u * 9) * (u < 1.5), 1.17, .3], dedos: [.8, -.5, -.3], palma: [0, -1, 0], pose: 'lapiz' } }]);
    acercar(u, enc([.24, 1.15, .22], 'medio', { d: 2.7, el: 55, az: 40 }), 2.5);
    AL.f = () => letrero(u, 'DEJARLO', 'ESCRITO', 0, 64);
  });
  add(at(9, 'confianza'), (t, u) => {
    banco(papa, tio, llave, cofre, nina); cofre.grupo.position.set(0, 0, -1.0);
    vivo(nina, u, [{ en: [-.02, -1.5], cara: cara('feliz') }, { t: 1.0, salta: .06 }, { t: 1.3, salta: 0 }]);
    const k = ss(0, 1, cl((u - .2) / .8));
    vivo(papa, u, [{ en: [-.42, .1], giro: 1.0, cara: cara('feliz'), manoI: { en: [-.08, 1.16, .26], dedos: [1, 0, .2], palma: [0, 0, 1], pose: 'agarre' } }]);
    vivo(tio, u, [{ en: [.44, .05], giro: -1.0, cara: cara('calma') }, { t: 1.1, cara: cara('feliz') }]);
    empuña(papa, 'I', llave, { en: [0, .12, 0], eje: [0, 1, 0], nombre: 'la llave' });
    lento(u, enc([0, 1.18, .0], 'medio', { d: 5.3, az: -6, el: 8 }), 2.2);
    AL.f = () => letrero(u, 'UN ADULTO', 'DE CONFIANZA', .1, 66);
  });
  // 10 · fideicomiso
  add(at(10, 'una'), (t, u) => {
    banco(cofre, cajero); cofre.grupo.position.set(-.25, 0, .15);
    vivo(cajero, u, [{ en: [.4, -.1], giro: -.35, cara: cara('feliz', habla(t)) }, { t: .6, gesto: 'señalar', a: [-.2, 1.0, .3], dura: 2.4, lado: 'D' }]);
    lento(u, enc([.05, 1.1, 0], 'medio', { d: 4.9, el: 8 }), 4);
    AL.f = () => { letrero(u, 'FIDEICOMISO', '', .5, 90); fuente(u, 'Fuente: CONDUSEF'); };
  });
  add(at(10, 'entrega'), (t, u) => {
    banco(mostr, cajero, mama, nina);
    vivo(nina, u, [{ en: [-.05, .45], giro: .9, cara: cara('susto') }, { t: .7, cara: cara('risa') }, { t: 1.0, salta: .07 }, { t: 1.3, salta: 0 }]);
    vivo(mama, u, [{ en: [-.5, -.1], giro: .8, cara: cara('feliz') }]);
    vivo(cajero, u, [{ en: [.8, -.05], giro: -1.05, cara: cara('feliz') }, { t: .1, gesto: 'ofrecer', dura: 2.5, lado: 'D' }]);
    lento(u, enc([.15, 1.08, .1], 'medio', { d: 5.8, az: -8, el: 8 }));
    AL.f = () => letrero(u, 'COMO TÚ', 'INDIQUES', .1, 68);
  });
  // 11 · preguntar
  add(at(11, 'pregunta'), (t, u) => {
    banco(mostr, papa, cajero);
    vivo(papa, u, [{ en: [-.3, .2], giro: .85, cara: cara('calma') }, { t: .4, gesto: 'encoger hombros', dura: 1.5 }, { t: 2.4, cara: cara('feliz') }]);
    vivo(cajero, u, [{ en: [.8, -.2], giro: -.75, cara: cara('feliz', habla(t)) }, { t: 1.8, gesto: 'contar con los dedos', hasta: 2, dura: 2, lado: 'D' }]);
    lento(u, enc([.22, 1.25, 0], 'medio', { d: 5.6, az: 12, el: 5 }), 3);
    AL.f = () => letrero(u, 'PREGUNTA QUÉ', 'NECESITAN', .1, 66);
  });
  // 12 · la pregunta
  const fila = (t, quien, caras = {}) => {
    vivo(mama, t, [{ en: [-.62, -.35], giro: .25, cara: caras.mama || cara('calma') }]);
    vivo(tio, t, [{ en: [0, -.55], cara: caras.tio || cara('calma') }]);
    vivo(otro, t, [{ en: [.62, -.35], giro: -.25, cara: caras.otro || cara('calma') }]);
  };
  const conLlave = (u, t) => {
    vivo(papa, u, [{ en: [.3, .7], cara: cara('duda', habla(t)), manoD: { en: [.1, 1.08, .97], dedos: [.6, 0, .6], palma: [.3, 0, 1], pose: 'agarre' } }]);
    empuña(papa, 'D', llave, { en: [0, .12, 0], eje: [0, 1, 0], nombre: 'la llave' });
  };
  add(at(12, 'y'), (t, u) => {
    banco(papa, mama, tio, otro, llave, cofre); cofre.grupo.position.set(-.45, 0, .75); fila(u, ''); conLlave(u, t);
    lento(u, enc([0, 1.2, .2], 'medio', { d: 6.0, el: 17 }), 3);
    AL.f = () => letrero(u, '¿A QUIÉN LE', 'DARÍAS LA LLAVE?', .1, 64);
  });
  add(at(12, 'pareja'), (t, u) => {
    banco(mama, tio, otro); fila(u, 'mama', { mama: cara('feliz', 0, { mira: [0, 0] }) });
    golpe(u, enc([-.62, 1.4, -.35], 'medio', { d: 2.4, az: 10 }));
    AL.f = () => letrero(u, '¿TU PAREJA?', '', 0, 76);
  });
  add(at(12, 'hermano'), (t, u) => {
    banco(mama, tio, otro); fila(u, 'tio', { tio: cara('picaro') });
    golpe(u, enc([0, 1.48, -.55], 'medio', { d: 2.4, az: -4 }));
    AL.f = () => letrero(u, '¿TU HERMANO?', '', 0, 76);
  });
  add(at(12, 'otra'), (t, u) => {
    banco(mama, tio, otro, papa, llave, cofre); cofre.grupo.position.set(-.45, 0, .75); fila(u, 'otro', { otro: cara('feliz') }); conLlave(u, t);
    lento(u, enc([0, 1.2, 0], 'medio', { d: 6.0, el: 18, az: 4 }), 2);
    AL.f = () => letrero(u, '¿TÚ A QUIÉN', 'SE LA DARÍAS?', .1, 68);
  });
}
