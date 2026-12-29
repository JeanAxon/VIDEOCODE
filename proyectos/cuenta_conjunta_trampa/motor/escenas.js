// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { tarjeta } from '../../utileria/_reuso/llamada_voz_clonada/utileria/bolso.js';
import { billete } from '../../utileria/_reuso/llamada_voz_clonada/utileria/golpe_dos.js';
// </inventario>
import { crearPersona as crearCocina } from '../../utileria/_reuso/piezas_directo/utileria/persona_cocina.js';
import { crearMostradorFarmacia, crearEstanteFarmacia, crearLector, crearMedicinas, crearFrascoAhorros, crearCadenaCandado, crearLlaveDorada,
  crearDocumento, crearEscritorio, crearMazoJuez, crearRotulo, crearBaldosasSuaves, crearParedCuarto } from '../../utileria/farmacia.js';

const VIDEO = { fondo: 0x14302b, ambiente: [0xbfe0d4, 0x40261a], principal: 0xffe0b8, contraluz: [0x5fd6b0, 0xffa24a], ella: {}, el: {} };

let lupe, beto, boti;                                    // personas: la madre, el hijo y la boticaria
let mostrador, estante, lector, medicinas, plastico;     // farmacia
let piso, pisoCasa, paredBanco, paredCasa, escritorio;   // cuartos
let mesa, frasco, cadena, frascoBeto, cadenaBeto, rotuloBeto, rotuloElla, llave, llave2, mazo;
let contrato, orden, firma, autorizada, beneficiario, deuda, recibo1, recibo2, billete1, billete2, billete3, firmaUna;
const sala = {};

function escenario() {
  lupe = persona('madre', { crear: crearPersona, ropa: 'sueter' });
  beto = persona('hijo', { crear: crearPersona, ropa: 'camisa' });
  boti = persona('cientifica', { crear: crearCocina, ropa: 'laboratorio', alto: 1.68 });

  piso = pieza(crearBaldosasSuaves()); pisoCasa = pieza(crearBaldosasSuaves({ a: '#b98a5e', b: '#a97a50' }));
  estante = pieza(crearEstanteFarmacia(), [0, 0, -1.35]);
  mostrador = pieza(crearMostradorFarmacia({ ancho: 1.3 }), [-.3, 0, 0]);
  lector = crearLector(); pieza(lector, [.06, .96, .08]);
  medicinas = pieza(crearMedicinas(), [-.52, .96, .1]);
  plastico = pieza(tarjeta(), [0, 0, 0], 0, .9);

  paredBanco = pieza(crearParedCuarto({ color: '#8fb0c4', zoclo: '#4e6a80' }), [0, 0, -1.2]);
  paredCasa = pieza(crearParedCuarto({ color: '#dca86c', zoclo: '#8a5a34' }), [0, 0, -1.2]);
  escritorio = pieza(crearEscritorio({ ancho: 1.25 }), [0, 0, 0]);
  mesa = pieza(crearEscritorio({ ancho: 1.0 }), [0, 0, 0]);

  frasco = crearFrascoAhorros(); pieza(frasco, [0, .8, 0]);
  cadena = pieza(crearCadenaCandado({ radio: .262 }), [0, 1.14, 0]);
  frascoBeto = crearFrascoAhorros(); pieza(frascoBeto, [-.3, .8, 0], 0, .85);
  cadenaBeto = pieza(crearCadenaCandado({ radio: .262 }), [-.3, 1.09, 0], 0, .85);
  rotuloBeto = pieza(crearRotulo({ texto: 'DE BETO', color: '#c6352b' }), [-.3, .8, .25]);
  rotuloElla = pieza(crearRotulo({ texto: 'DE ELLA', color: '#1d7a55' }), [.3, .8, .25]);
  llave = pieza(crearLlaveDorada(), [0, 1, 0]); llave2 = pieza(crearLlaveDorada(), [0, 1, 0]);
  mazo = crearMazoJuez(); pieza(mazo, [0, .8, .14], 0, 1.05);

  contrato = pieza(crearDocumento({ titulo: 'CUENTA', lineas: [['TITULAR: LUPE'], ['TITULAR: BETO', '#c6352b']], sello: 'MISMOS PERMISOS' }), [0, .8, -.05]);
  orden = pieza(crearDocumento({ titulo: 'ORDEN DE UN JUEZ', lineas: [['DEUDA DE BETO', '#c6352b'], ['SE FRENA LA CUENTA']], ancho: .62, alto: .6 }), [0, .8, -.2]);
  firma = pieza(crearDocumento({ titulo: 'CUENTA', lineas: [['¿CUÁNTAS FIRMAS?'], ['BASTA UNA', '#c6352b']], sello: 'BETO', colorSello: '#1f4e8c' }), [0, .8, -.05]);
  autorizada = pieza(crearDocumento({ titulo: 'FIRMA AUTORIZADA', lineas: [['PAGA SUS COSAS'], ['NO ES DUEÑO', '#c6352b']], sello: 'AYUDANTE', colorSello: '#1d7a55' }), [0, .8, -.05]);
  beneficiario = pieza(crearDocumento({ titulo: 'BENEFICIARIO', lineas: [['BETO'], ['SOLO AL FALTAR', '#1f4e8c'], ['LA TITULAR', '#1f4e8c']] }), [0, .8, -.05]);
  firmaUna = pieza(crearDocumento({ titulo: 'MI CONTRATO', lineas: [['¿QUIÉN PUEDE'], ['SACAR?'], ['REVÍSALO', '#1d7a55']] }), [0, .8, -.05]);
  deuda = pieza(crearDocumento({ titulo: 'DEUDA', lineas: [['A NOMBRE DE'], ['BETO', '#c6352b']], ancho: .34, alto: .4 }), [0, 0, 0]);
  recibo1 = pieza(crearDocumento({ titulo: 'RECIBO', lineas: [['SU PENSIÓN']], ancho: .26, alto: .26 }), [-.24, .8, .1]);
  recibo2 = pieza(crearDocumento({ titulo: 'RECIBO', lineas: [['SUS VENTAS']], ancho: .26, alto: .26 }), [.24, .8, .1]);
  billete1 = pieza(billete(), [0, 0, 0], 0, 1); billete2 = pieza(billete(), [0, 0, 0], 0, 1); billete3 = pieza(billete(), [0, 0, 0], 0, 1);
}

function ocultar() {}

const farmacia = (extra = []) => mundo({ luz: 'manana', fondo: 0x9fc4b4, ver: [piso, estante, mostrador, lector, medicinas, ...extra] });
const banco = (extra = []) => mundo({ luz: 'banco', fondo: 0x8fb0c4, ver: [piso, paredBanco, ...extra] });
const casa = (extra = []) => mundo({ luz: 'atardecer', fondo: 0xdca86c, ver: [pisoCasa, paredCasa, ...extra] });
const rincon = (extra = []) => mundo({ luz: 'noche', fondo: 0x14302b, ver: [piso, mesa, ...extra] });

const BOTI = { en: [-.62, -.52], giro: .45 };
const LUPE = { en: [.34, .42], giro: -.55 };
const PUNTO = [.2, 1.12, .26]; // donde acerca la tarjeta, frente al lector

/** Lupe acerca la tarjeta al lector. q: 0 retirada, 1 pegada. */
function acerca(u, q, gestoCara, mas = {}) {
  const p = [lerp(.2, PUNTO[0], q), lerp(1.13, PUNTO[1], q), lerp(.36, PUNTO[2], q)];
  gente(lupe, u, [{ ...LUPE, cara: gestoCara, manoD: pellizca(lupe, 'D', p, { giro: -.55 }), ...mas }]);
  plastico.position.set(p[0] - .02, p[1] + .045, p[2]); plastico.rotation.set(0, -.25, 0); plastico.visible = true; toca(lupe, 'D', plastico, 'la tarjeta', 7);
}
const llaves = (y, sep, u, z = 0) => { llave.position.set(-sep, y, z); llave2.position.set(sep, y, z); llave.rotation.y = .25 * Math.sin(u * 1.4); llave2.rotation.y = -.25 * Math.sin(u * 1.4); };
const caeBillete = (b, u, t0, x) => { const k = cl((u - t0) / 1.1); b.visible = u > t0 && k < 1; b.position.set(lerp(.36, -.05 + x, k), lerp(1.34, 1.52, k), lerp(.06, .3, k)); b.rotation.set(.4 * Math.sin(u * 5 + x), u * 2 + x, .3 * Math.sin(u * 3)); };

function planos({ at, add }) {
  /* 1. La tarjeta que no pasa */
  add(0, (t, u) => {
    farmacia([lupe, plastico]);
    const golpeT = at(1, 'pasar');
    lector.poner(t >= golpeT ? 'mal' : 'listo');
    acerca(u, ss(0, .5, u) - .35 * ss(.8, 1.15, u) + .35 * ss(1.3, 1.65, u) - .35 * ss(1.95, 2.3, u) + .35 * ss(2.4, 2.75, u), cara(t >= golpeT ? 'susto' : 'calma'), { cabeza: [.05 + .1 * ss(.7, 1.1, u) - .14 * ss(1.4, 1.8, u), -.18 * ss(1.1, 1.5, u) + .26 * ss(1.9, 2.4, u), 0], inclina: -.07 * ss(1.2, 2.3, u), en: [LUPE.en[0] + .09 * ss(1.1, 2.4, u), LUPE.en[1]] });
    acercar(u, enc([.14, 1.33, .15], 'detalle', { d: 2.7, az: 8, el: 6 }), 2.4); temblor(Math.max(0, t - golpeT));
    AL.f = () => { titulo(u, 'TU TARJETA', 250, 108, '#ffffff', .05); if (t >= golpeT) titulo(t - golpeT, 'NO PASA', 385, 128, '#ffd23f', 0); };
  });
  /* 2. Y la deuda no es suya */
  add(at(1, 'deuda'), (t, u) => {
    farmacia([lupe, boti, plastico]); lector.poner('mal');
    gente(boti, u, [{ ...BOTI, cara: cara('duda') }, { t: .25, gesto: 'negar', dura: 1.2 }]);
    acerca(u, .25, cara('susto'), { cabeza: [.08, -.35, 0] });
    toma(u, enc([-.1, 1.25, 0], 'amplio', { d: 5.5, az: -6, el: 5 }), enc([-.1, 1.25, 0], 'amplio', { d: 5.1, az: -3, el: 5 }), 2);
    AL.f = () => titulo(u, 'LA DEUDA NO ES SUYA', 285, 76, '#ffd23f', .1);
  });
  /* 3. Doña Lupe en la farmacia */
  add(at(2, 'a'), (t, u) => {
    farmacia([lupe, boti, plastico]); lector.poner('listo');
    gente(boti, u, [{ ...BOTI, cara: cara('feliz', 0) }, { t: .5, gesto: 'explicar', dura: 1.4 }]);
    acerca(u, ss(.3, 1.2, u) * .4, cara('feliz'));
    travelling(u, enc([-.1, 1.15, .1], 'amplio', { d: 5.4, az: 10, el: 7 }), .25, 2);
    AL.f = () => titulo(u, 'DOÑA LUPE', 270, 100, '#ffffff', .15);
  });
  /* 4. La acerca dos veces */
  add(at(2, 'acerca'), (t, u) => {
    farmacia([lupe, plastico]);
    const q = u < .95 ? ss(0, .35, u) - ss(.6, .9, u) : ss(.95, 1.25, u);
    lector.poner(u > .38 ? 'mal' : 'listo');
    acerca(u, q, cara(u > .4 ? 'susto' : 'calma'));
    toma(u, enc([.15, 1.33, .14], 'detalle', { d: 2.3, az: -14, el: 11 }), enc([.14, 1.32, .14], 'detalle', { d: 1.95, az: -6, el: 8 }), 2); temblor(Math.max(0, u - 1.28));
    AL.f = () => { if (u > .4) titulo(u - .4, u > 1.28 ? '2 VECES NO' : 'NO', 300, 120, '#ffd23f', 0); };
  });
  /* 5. Treinta años de ahorros */
  add(at(3, 'y'), (t, u) => {
    rincon([frasco, lupe]); frasco.poner(1);
    gente(lupe, u, [{ en: [.46, -.28], giro: -.35, cara: cara('triste', habla(t), { mira: [-.5, -.3] }) }, { t: .5, inclina: .1, cabeza: [-.12, -.25, 0] }]);
    acercar(u, enc([.13, 1.22, 0], 'medio', { d: 4.2, az: -5, el: 9 }), 2.2);
    AL.f = () => titulo(u, '30 AÑOS DE TRABAJO', 270, 78, '#ffffff', .1);
  });
  /* 6. Ahí siguen, pero detenidos */
  add(at(3, 'ahí'), (t, u) => {
    rincon([frasco, cadena]); frasco.poner(1);
    const golpeT = at(3, 'detenidos'), q = ss(golpeT - .35, golpeT, t);
    cadena.position.set(0, lerp(1.75, 1.1, q), 0); cadena.rotation.y = (1 - q) * 2.4; cadena.visible = t > golpeT - .35; juntos(cadena, frasco.grupo);
    toma(u, enc([0, 1.13, 0], 'detalle', { d: 2.1, az: 18, el: 14 }), enc([0, 1.1, 0], 'detalle', { d: 1.75, az: -8, el: 9 }), 2.2); temblor(Math.max(0, t - golpeT));
    AL.f = () => { titulo(u, 'AHÍ SIGUEN', 280, 110, '#ffffff', .05); if (t >= golpeT) titulo(t - golpeT, 'DETENIDOS', 410, 116, '#ff6a55', 0); };
  });
  /* 7. La deuda de Beto */
  add(at(3, 'por'), (t, u) => {
    casa([beto]);
    gente(beto, u, [{ en: [0, 0], giro: .1, cara: cara('susto', 0, { mira: [0, -.35] }), cabeza: [.12, 0, 0],
      manoD: asir(beto, 'D', [-.17, .95, .33], { giro: .1 }), manoI: asir(beto, 'I', [.17, .95, .33], { giro: .1 }) }, { t: .6, cabeza: [-.02, .12, .06] }]);
    deuda.position.set(0, .74, .37); deuda.rotation.set(-.12, 0, 0); deuda.visible = true; toca(beto, 'D', deuda, 'la hoja', 8); toca(beto, 'I', deuda, 'la hoja', 8);
    toma(u, enc([0, 1.36, .1], 'medio', { d: 3.5, az: 9 }), enc([0, 1.36, .1], 'medio', { d: 3.15, az: 5 }), 2);
    AL.f = () => titulo(u, 'SU HIJO BETO', 270, 96, '#ffd23f', .1);
  });
  /* 8. Ella lo puso en su cuenta */
  add(at(4, 'ella'), (t, u) => {
    casa([lupe, beto, llave]);
    const k = ss(.55, 1.5, u), x = lerp(.12, -.03, k);
    gente(lupe, u, [{ en: [.33, 0], giro: -.95, cara: cara('feliz', habla(t)), manoD: asir(lupe, 'D', [x, 1.04, .34], { giro: -.95 }) }]);
    gente(beto, u, [{ en: [-.29, 0], giro: .95, cara: cara('calma') }, { t: .7, manoD: { en: [-.11, .99, .37], dedos: [1, 0, -.1], palma: [0, 1, 0], pose: 'abierta' } }, { t: 1.3, cara: cara('feliz'), gesto: 'asentir', dura: .8 }]);
    llave.position.set(x - .03, 1.02, .35); llave.rotation.set(0, 0, -.35); llave.scale.setScalar(.65); toca(lupe, 'D', llave, 'la llave', 9);
    toma(u, enc([0, 1.17, .1], 'amplio', { d: 5.2, az: 3, el: 6 }), enc([0, 1.17, .1], 'amplio', { d: 4.8, az: -3, el: 6 }), 2);
    AL.f = () => { titulo(u, 'UN AÑO ANTES', 270, 96, '#ffffff', .05); titulo(u, 'le dio su llave', 385, 66, '#ffd23f', .7); };
  });
  /* 9. Por si algún día se enfermaba */
  add(at(4, 'por'), (t, u) => {
    casa([lupe, mesa, medicinas]); mesa.position.set(-.42, 0, .15); medicinas.position.set(-.3, .8, .25); medicinas.scale.setScalar(1.35);
    gente(lupe, u, [{ en: [.2, -.05], giro: -.25, cara: cara('triste', habla(t)) }, { t: .2, gesto: 'limpiarse la frente', dura: 1.6 }]);
    acercar(u, enc([0, 1.2, .1], 'medio', { d: 4.2, az: -11, el: 9 }), 2);
    AL.f = () => titulo(u, '«por si me enfermo»', 275, 82, '#ffffff', .15);
  });
  /* 10. El papel no lo anotó como ayudante */
  add(at(5, 'pero'), (t, u) => {
    banco([escritorio, contrato]);
    toma(u, enc([0, 1.29, 0], 'detalle', { d: 3.1, az: -16, el: 8 }), enc([0, 1.29, 0], 'detalle', { d: 2.8, az: 4, el: 4 }), 2.6);
    AL.f = () => { titulo(u, 'NO COMO AYUDANTE', 270, 82, '#ffffff', .2); fuente(u, 'Ejemplo ilustrativo'); };
  });
  /* 11. Sino como dueño: la llave se vuelve dos */
  add(at(5, 'sino'), (t, u) => {
    banco([escritorio, llave, llave2]);
    const q = back(cl((t - at(5, 'dueño') + .1) / .5));
    llaves(.8, q * .2, u); llave.scale.setScalar(1.05); llave2.scale.setScalar(1.05); llave2.visible = t > at(5, 'dueño') - .1; juntos(llave, llave2);
    acercar(u, enc([0, 1.1, 0], 'detalle', { d: 2.9, az: 10, el: 12 }), 2.4);
    AL.f = () => { titulo(u, 'COMO DUEÑO', 270, 110, '#ffd23f', .1); titulo(u, 'igual que ella', 385, 68, '#ffffff', 1); };
  });
  /* 12. Un juez cobra */
  add(at(6, 'por'), (t, u) => {
    rincon([mazo, orden]);
    const golpeT = at(6, 'cobra'), q = t < golpeT ? ss(golpeT - .22, golpeT, t) : 1 - .35 * ss(golpeT + .25, golpeT + .6, t) + .35 * ss(golpeT + .75, golpeT + .95, t);
    mazo.poner(q); orden.position.set(-.06, .8, -.22); mazo.grupo.position.set(.16, .8, .26); mazo.grupo.scale.setScalar(.7);
    acercar(u, enc([0, 1.17, 0], 'detalle', { d: 4.1, az: -14, el: 14 }), 2.2); temblor(Math.max(0, t - golpeT));
    AL.f = () => { titulo(u, 'SI UN JUEZ COBRA', 270, 84, '#ffffff', .05); fuente(u, 'Fuente: CBS News (cuentas conjuntas en EE. UU.)'); };
  });
  /* 13. Se frena la cuenta entera */
  add(at(6, 'en'), (t, u) => {
    rincon([frasco, cadena]); frasco.poner(1); cadena.position.set(0, 1.1, 0); juntos(cadena, frasco.grupo);
    orbitar(u, enc([0, 1.12, 0], 'detalle', { d: 2.0, el: 12 }), 34, 2.6);
    AL.f = () => { titulo(u, 'EN MUCHOS LUGARES', 270, 80, '#ffffff', .05); titulo(u, 'LA CUENTA ENTERA', 385, 88, '#ff6a55', .55); fuente(u, 'Fuente: CBS News (cuentas conjuntas en EE. UU.)'); };
  });
  /* 14. En otros, solo su parte */
  add(at(7, 'en'), (t, u) => {
    rincon([frascoBeto, cadenaBeto, rotuloBeto, rotuloElla, frasco]);
    frascoBeto.poner(.5); frasco.poner(.5); frasco.grupo.position.set(.3, .8, 0); frasco.grupo.scale.setScalar(.85); juntos(cadenaBeto, frascoBeto.grupo);
    rotuloBeto.visible = u > .5; rotuloElla.visible = u > 1.1;
    toma(u, enc([0, 1.14, .05], 'medio', { d: 4.6, az: 0, el: 12 }), enc([0, 1.14, .05], 'medio', { d: 4.0, az: 0, el: 12 }), 3);
    AL.f = () => { titulo(u, 'EN OTROS: UNA PARTE', 270, 80, '#ffffff', .05); fuente(u, 'Fuente: Law&Trends (España): se presume por igual'); };
  });
  /* 15. Probar cuál es la suya */
  add(at(7, 'y'), (t, u) => {
    banco([escritorio, lupe, recibo1, recibo2]);
    gente(lupe, u, [{ en: [0, -.5], giro: 0, cara: cara('duda', habla(t), { mira: [-.6, -.6] }), cabeza: [.16, .25, 0] }, { t: .85, cara: cara('triste', habla(t), { mira: [.6, -.6] }), cabeza: [.16, -.25, 0] }, { t: 1.55, gesto: 'encoger hombros', dura: .9 }]);
    recibo1.visible = u > .25; recibo2.visible = u > .8;
    recibo1.position.set(lerp(-.62, -.27, ss(.25, .6, u)), .8, .12); recibo2.position.set(lerp(.62, .27, ss(.8, 1.15, u)), .8, .12);
    recibo1.rotation.set(0, .2, .06); recibo2.rotation.set(0, -.2, -.05);
    toma(u, enc([0, 1.22, 0], 'medio', { d: 3.8, az: 22, el: 14 }), enc([0, 1.22, 0], 'medio', { d: 3.5, az: 18, el: 11 }), 2.6);
    AL.f = () => titulo(u, 'A PROBARLO CON RECIBOS', 270, 72, '#ffd23f', .2);
  });
  /* 16. Si basta una sola firma */
  add(at(8, 'y'), (t, u) => {
    banco([escritorio, firma]);
    golpe(u, enc([0, 1.29, 0], 'detalle', { d: 2.8, az: 12, el: 5 }));
    AL.f = () => { titulo(u, 'Y ALGO PEOR', 270, 110, '#ff6a55', .1); fuente(u, 'Fuente: CFPB, sobre cuentas conjuntas'); };
  });
  /* 17. Podía llevarse hasta el último centavo */
  add(at(8, 'beto'), (t, u) => {
    casa([beto, mesa, frasco, billete1, billete2, billete3]); mesa.position.set(.36, 0, .05); frasco.grupo.position.set(.36, .8, .05);
    frasco.poner(1 - ss(.3, 2.1, u), true); frasco.grupo.scale.setScalar(.8); juntos(mesa, frasco.grupo);
    gente(beto, u, [{ en: [-.1, -.02], giro: .75, cara: cara('picaro', 0, { mira: [.5, -.4] }) }, { t: .3, manoI: { en: [.3, 1.34, .08], dedos: [.8, -.6, 0], palma: [0, -1, 0], pose: 'pinza' } }, { t: 1.0, manoI: { en: [.24, 1.42, .14], dedos: [.8, -.4, 0], palma: [0, -1, 0], pose: 'pinza' } }, { t: 1.5, manoI: { en: [.3, 1.33, .08], dedos: [.8, -.6, 0], palma: [0, -1, 0], pose: 'pinza' } }, { t: 1.6, cara: cara('risa') }, { t: 2.1, inclina: .14, cabeza: [-.06, .2, .08] }]);
    caeBillete(billete1, u, .3, -.02); caeBillete(billete2, u, .75, .1); caeBillete(billete3, u, 1.2, -.08);
    acercar(u, enc([.03, 1.17, .05], 'medio', { d: 3.5, az: -28, el: 6 }), 2.6);
    AL.f = () => { titulo(u, 'PODÍA VACIARLA', 270, 94, '#ffffff', .1); fuente(u, 'Depende del contrato · Fuente: CFPB'); };
  });
  /* 18. Lo que ella quería: firma autorizada */
  add(at(9, 'lo'), (t, u) => {
    banco([escritorio, autorizada]);
    toma(u, enc([0, 1.29, 0], 'detalle', { d: 3.2, az: -26, el: 7 }), enc([0, 1.29, 0], 'detalle', { d: 2.85, az: -18, el: 7 }), 2.6);
    AL.f = () => { titulo(u, 'LO QUE ELLA QUERÍA', 270, 84, '#ffffff', .1); fuente(u, 'Ejemplo en México: art. 57, Ley de Instituciones de Crédito'); };
  });
  /* 19. Él paga sus cosas */
  add(at(9, 'él'), (t, u) => {
    farmacia([beto, boti]); lector.poner(u > .75 ? 'bien' : 'listo');
    gente(boti, u, [{ ...BOTI, cara: cara('feliz') }, { t: .9, gesto: 'saludar', dura: .9 }]);
    const p = [lerp(.3, PUNTO[0], ss(0, .6, u)), PUNTO[1], lerp(.4, PUNTO[2], ss(0, .6, u))];
    gente(beto, u, [{ en: [.42, .42], giro: -.6, cara: cara('feliz', 0), manoD: pellizca(beto, 'D', p, { giro: -.6 }) }]);
    plastico.visible = true; plastico.position.set(p[0] - .02, p[1] + .045, p[2]); plastico.rotation.set(0, -.25, 0); toca(beto, 'D', plastico, 'la tarjeta', 7);
    toma(u, enc([-.1, 1.2, .1], 'amplio', { d: 5.7, az: 14, el: 8 }), enc([-.1, 1.2, .1], 'amplio', { d: 5.2, az: 10, el: 8 }), 2);
    AL.f = () => titulo(u, 'ÉL PAGA', 275, 120, '#7ff0b0', .2);
  });
  /* 20. El dinero sigue siendo de ella */
  add(at(9, 'pero'), (t, u) => {
    rincon([frasco, rotuloElla, lupe]); frasco.poner(1); rotuloElla.position.set(-.03, .8, .3);
    gente(lupe, u, [{ en: [.4, -.25], giro: -.35, cara: cara('feliz', habla(t)) }, { t: .5, gesto: 'asentir', dura: 1 }]);
    acercar(u, enc([.12, 1.22, 0], 'medio', { d: 4.1, az: 8, el: 9 }), 2.2);
    AL.f = () => titulo(u, 'SIGUE SIENDO DE ELLA', 270, 80, '#ffffff', .1);
  });
  /* 21. Para heredarlo: beneficiario */
  add(at(10, 'y'), (t, u) => {
    banco([escritorio, beneficiario]);
    toma(u, enc([0, 1.29, 0], 'detalle', { d: 2.8, az: 26, el: 2 }), enc([0, 1.29, 0], 'detalle', { d: 3.1, az: 18, el: 6 }), 2.6);
    AL.f = () => { titulo(u, 'PARA HEREDAR', 270, 100, '#ffd23f', .1); fuente(u, 'Ejemplo en México: art. 56, Ley de Instituciones de Crédito'); };
  });
  /* 22. Mientras ella viva no toca nada */
  add(at(10, 'mientras'), (t, u) => {
    casa([lupe, beto]);
    gente(beto, u, [{ en: [-.36, -.03], giro: .5, cara: cara('calma') }, { t: .4, gesto: 'encoger hombros', dura: 1.4, cara: cara('feliz') }]);
    gente(lupe, u, [{ en: [.36, .03], giro: -.5, cara: cara('feliz', habla(t)) }, { t: .9, gesto: 'negar', dura: 1 }]);
    travelling(u, enc([0, 1.22, 0], 'amplio', { d: 5.0, az: -9, el: 6 }), .15, 2.6);
    AL.f = () => { titulo(u, 'MIENTRAS ELLA VIVA', 270, 82, '#ffffff', .05); titulo(u, 'con ese papel, nada', 385, 66, '#ffd23f', .9); fuente(u, 'Ejemplo en México: art. 56, Ley de Instituciones de Crédito'); };
  });
  /* 23. Revisa tu contrato */
  add(at(11, 'cada'), (t, u) => {
    banco([escritorio, firmaUna]);
    orbitar(u, enc([0, 1.3, 0], 'detalle', { d: 3.05, az: 22, el: 12 }), 26, 3.4);
    AL.f = () => { titulo(u, 'CAMBIA SEGÚN EL BANCO', 270, 70, '#ffffff', .1); titulo(u, 'y el país', 375, 70, '#ffd23f', .7); };
  });
  /* 24. Quién le trajera sus pastillas */
  add(at(12, 'doña'), (t, u) => {
    casa([lupe, beto, medicinas]);
    const x = lerp(.3, -.02, ss(.5, 1.4, u));
    gente(beto, u, [{ en: [-.46, 0], giro: .9, cara: cara('feliz'), manoI: pellizca(beto, 'I', [x - .08, 1.12, .28], { giro: .9 }) }]);
    medicinas.position.set(x - .02, 1.12, .29); medicinas.scale.setScalar(1.1); toca(beto, 'I', medicinas, 'las pastillas', 12);
    gente(lupe, u, [{ en: [.46, 0], giro: -.9, cara: cara('feliz', habla(t)) }, { t: 1.2, gesto: 'ofrecer', dura: 1.2 }]);
    toma(u, enc([0, 1.18, .1], 'amplio', { d: 5.4, az: 20, el: 6 }), enc([0, 1.18, .1], 'amplio', { d: 5.0, az: 24, el: 6 }), 2.6);
    AL.f = () => titulo(u, 'SOLO QUERÍA AYUDA', 270, 82, '#ffffff', .1);
  });
  /* 25. Y consiguió un socio */
  add(at(12, 'y'), (t, u) => {
    banco([escritorio, llave, llave2]);
    llaves(.8, .2, u); llave.scale.setScalar(1.1); llave2.scale.setScalar(1.1);
    golpe(u, enc([0, 1.12, 0], 'detalle', { d: 2.7, az: -28, el: 22 }));
    AL.f = () => titulo(u, 'CONSIGUIÓ UN SOCIO', 270, 84, '#ffd23f', .2);
  });
  /* 26. ¿Quién más aparece en tu cuenta? */
  add(at(12, 'quién', 2), (t, u) => {
    farmacia([lupe, boti, plastico]); lector.poner('listo'); gente(boti, u, [{ ...BOTI, cara: cara('feliz') }]);
    gente(lupe, u, [{ en: [.24, .48], giro: -.12, cara: cara(u > 1.2 ? 'feliz' : 'calma', habla(t), { mira: [0, 0] }), manoD: pellizca(lupe, 'D', [.08, 1.16, .66], { giro: -.12 }) }, { t: 1.1, cabeza: [-.04, .05, .08] }]);
    plastico.visible = true; plastico.position.set(.06, 1.205, .66); plastico.rotation.set(0, 0, 0); toca(lupe, 'D', plastico, 'la tarjeta', 7);
    toma(u, enc([.18, 1.28, .5], 'medio', { d: 3.7, az: 2, el: 4 }), enc([.18, 1.28, .5], 'medio', { d: 3.3, az: 2, el: 4 }), 3);
    AL.f = () => { titulo(u, '¿QUIÉN MÁS ESTÁ', 250, 88, '#ffffff', .1); titulo(u, 'EN TU CUENTA?', 355, 100, '#ffd23f', .5); };
  });
}
