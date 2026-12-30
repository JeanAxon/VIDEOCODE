// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { billete } from '../../utileria/_reuso/llamada_voz_clonada/utileria/golpe_dos.js';
// </inventario>
import { crearPuesto, crearSuelo, crearTelefono, crearSoporte, crearGuarida, crearTresCuentas, crearSalaCasa, crearCajonFruta } from '../../utileria/puesto.js';

const VIDEO = {
  fondo: 0x171c28, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a],
  ella: {}, el: {},
  foto: { desgaste: .35 }, // acabado de fotografía: exposición, luz y desgaste actuales
};

let vecino, ella, el, esposo, puesto, suelo, plaza, tel, soporte, telElla, telEl, guarida, suelo2, cuentas, suelo3, sala, salaAjena, cajon, billetes, fajos;

function escenario() {
  ella = persona('madre', { ropa: 'camisa', colores: { ropa: '#3f74c4' }, cambios: { pelo: '#8f94a2', canas: '#b9bdca' } });
  el = persona('hijo', { ropa: 'camisa', colores: { ropa: '#d8502f' } });
  vecino = persona('hermano', { ropa: 'sueter' });
  esposo = persona('novio', { ropa: 'sueter' });
  puesto = pieza(crearPuesto());
  suelo = pieza(crearSuelo());
  plaza = fondo2d({ lugar: 'plaza', hora: 'atardecer' });
  soporte = pieza(crearSoporte(), [0, .95, .2]);
  tel = pieza(crearTelefono(), [0, 1.12, .2]);
  telElla = pieza(crearTelefono(), [0, 1.2, 0], 0, .6);
  telEl = pieza(crearTelefono(), [0, 1.2, 0], 0, .6);
  cajon = pieza(crearCajonFruta({ color: '#f2c230', an: .42 }), [0, .95, .05]);
  guarida = pieza(crearGuarida());
  suelo2 = pieza(crearSuelo({ a: '#6a6672', tipo: 'cemento' }));
  cuentas = pieza(crearTresCuentas());
  suelo3 = pieza(crearSuelo({ a: '#6f7a96' }));
  sala = pieza(crearSalaCasa()); salaAjena = pieza(crearSalaCasa({ ajena: true }));
  billetes = [0, 1, 2].map(() => pieza(billete(), [0, 0, 0], 0, 1.15)); for (const b of billetes) b.userData.fisica = true;
  fajos = [0, 1, 2, 3, 4].map((i) => { const b = pieza(billete(), [.05 + (i % 3) * .15 - .1, .855 + i * .004, .5 + (i % 2) * .07], 0, .8); b.rotation.set(-Math.PI / 2 + .02, 0, (i - 2) * .25); return b; });
}

function ocultar() {}

function planos({ at, add }) {
  const Y = '#ffd23f', W_ = '#ffffff', R_ = '#ff8a6a', V = '#7dffb0';
  const rot = (u, s, color = W_, tam = 84, y = 250, t0 = .05) => titulo(u, s, y, tam, color, t0);
  const Z = -.52;

  /* el teléfono sigue a la cabeza ya posada: si la inclina o la gira, no se separa de la oreja */
  const enOreja = (p, cel, actua) => {
    actua({}); p.marco.updateMatrixWorld(true); const R = p.ficha.R * (p.ficha.esc || 1), o = p.cabeza.localToWorld(v3(-(R * (p === ella ? 1.10 : 1.02) + (p === ella ? .035 : .02)), -R * (p === ella ? .34 : .28), R * (p === ella ? .46 : .14)));
    actua({ manoD: asir(p, 'D', o.toArray(), { dedos: [.2, .9, .2], palma: [1, 0, 0], codo: [-.25, -1, .15] }) });
    cel.ver('llamada'); empuña(p, 'D', cel, { en: [0, -.05, 0], eje: [0, 1, 0], rueda: Math.PI / 2 });
  };

  /* puesto */
  const enPuesto = (...ver) => mundo({ luz: 'atardecer', fondo: plaza, ver: [suelo, puesto, ...ver] });
  const ellaEn = (u, claves) => gente(ella, u, claves.map((c, i) => (i ? c : { en: [0, Z], giro: 0, ...c })));
  const conTel = (u, t, claves = [{}], mira = [0, 0]) => { // ella con el teléfono en la oreja
    enOreja(ella, telElla, (q) => ellaEn(u, claves.map((c) => ({ brazos: false, ...c, ...q }))));
  };
  const detalle = (u, pantalla, d = .92) => { enPuesto(soporte, tel); tel.ver(pantalla); acercar(u, enc([0, 1.085, .2], 'detalle', { d, el: 4 }), 2.6); };

  /* guarida */
  const enGuarida = (...ver) => mundo({ luz: 'noche', fondo: 0x1c2030, ver: [suelo2, guarida, ...ver] });
  const elTel = (u, claves) => {
    enOreja(el, telEl, (q) => gente(el, u, claves.map((c, i) => ({ ...(i ? {} : { en: [0, -.08], giro: 0 }), brazos: false, ...c, ...q }))));
  };

  /* tablero de cuentas */
  const enCuentas = (...ver) => mundo({ luz: 'banco', fondo: 0x222a40, ver: [suelo3, cuentas, ...ver] });
  const todo = (o = {}) => enc([0, .93, 0], 'amplio', { d: 5.35, ...o });
  const viaja = (u, y0, y1, t0, dur, ver = true) => billetes.forEach((b, i) => {
    const k = cl((u - t0 - i * .22) / dur); if (!ver) return; b.visible = true;
    b.position.set(.6 + Math.sin(k * Math.PI) * .08, lerp(y0, y1, ss(0, 1, k)) + (i - 1) * .06, .1 + i * .03);
    b.rotation.set(0, 0, (i - 1) * .2 + Math.sin(k * 6 + i) * .15);
  });

  /* 1. gancho */
  add(0, (t, u) => {
    enPuesto(ella.marco, cajon); cajon.position.set(.04, .95, .1);
    ellaEn(u, [{ cara: cara('feliz', habla(t)) }, { t: .5, gesto: 'ofrecer', lado: 'I', dura: 1.6 }]);
    golpe(u, enc(ella, 'medio', { az: 8 }));
    AL.f = () => { rot(u, 'NO QUIERE', W_, 96, 210); rot(u, 'TU CLAVE', Y, 120, 330, .15); };
  });
  add(at(1, 'basta'), (t, u) => {
    enPuesto(ella.marco);
    ellaEn(u, [{ cara: cara('duda', habla(t), { mira: [.3, 0] }) }, { t: .9, brazos: false, cara: cara('preocupado', habla(t)), cabeza: [.1, .18, .08], inclina: .08 }, { t: 1.6, cabeza: [-.04, -.15, -.06], inclina: 0 }]);
    acercar(u, enc(ella, 'primer', { az: -14 }), 2.4);
    AL.f = () => { rot(u, 'LE BASTA CON', W_, 72, 220); rot(u, 'QUE SEAS HONRADA', Y, 72, 320, .2); };
  });
  /* 2. el puesto y el depósito */
  add(at(2, 0), (t, u) => {
    enPuesto(ella.marco, cajon); cajon.position.set(0, .95, .02);
    lleva(ella, u, cajon, [0, lerp(1.0, 1.12, ss(.2, 1.2, u)), -.2], .43, [{ en: [0, Z], cara: cara('calma') }, { t: .8, cara: cara('feliz') }]);
    acercar(u, enc(ella, 'medio', { az: -20, el: 6 }), 2.4);
    AL.f = () => rot(u, 'HORA DE CERRAR', W_, 72);
  });
  add(at(2, 'caen'), (t, u) => {
    detalle(u, 'deposito'); temblor(u);
  });
  add(at(2, 'celular'), (t, u) => {
    enPuesto(ella.marco);
    ellaEn(u, [{ cara: cara('susto') }, { t: .4, gesto: 'manos a la cabeza', dura: 1.4 }]);
    golpe(u, enc(ella, 'medio', { az: 18 }));
    AL.f = () => rot(u, '¿+$900?', V, 120, 280);
  });
  /* 3. la llamada */
  add(at(3, 0), (t, u) => { detalle(u, 'llamada', 1.0); temblor(u, .3); });
  add(at(3, 'muchacho'), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('triste', habla(t)), cabeza: [.12, 0, .1] }, { t: .9, cabeza: [-.05, 0, -.08] }]);
    acercar(u, enc(el, 'medio', { az: 12 }), 2.4);
    AL.f = () => rot(u, '«PERDÓN, SEÑORA...»', W_, 68);
  });
  add(at(3, 'operar'), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('triste'), cabeza: [.1, 0, -.06] }, { t: .7, cara: cara('preocupado'), cabeza: [.04, .06, -.08] }]);
    acercar(u, enc(ella, 'primer', { az: 16 }), 2);
    AL.f = () => rot(u, '«ERA PARA MI MAMÁ»', Y, 72);
  });
  /* 4. promesa */
  add(at(4, 0), (t, u) => { detalle(u, 'saldo'); });
  add(at(4, 'prometes'), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma') }, { t: .6, cara: cara('feliz'), cabeza: [.12, 0, 0] }, { t: 1.2, cabeza: [-.02, 0, 0] }]);
    orbitar(u, enc(ella, 'medio', { az: -8 }), 22);
    AL.f = () => rot(u, '«SE LO DEVUELVO»', W_, 76);
  });
  /* 5. otra cuenta */
  add(at(5, 0), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('triste', habla(t)) }, { t: .9, cara: cara('picaro', 0, { mira: [.35, -.1] }), cabeza: [0, .25, 0] }]);
    acercar(u, enc(el, 'primer', { az: -15 }), 2.4);
  });
  add(at(5, 'otra'), (t, u) => { detalle(u, 'otra', .95); });
  add(at(5, 'bloqueada'), (t, u) => {
    enGuarida(el.marco, telEl, ...fajos);
    elTel(u, [{ cara: cara('picaro'), inclina: .05 }, { t: .5, cara: cara('risa'), cabeza: [-.1, 0, 0] }]);
    golpe(u, enc(el, 'medio', { az: 24, el: 8 }));
  });
  /* 6. la trampa */
  add(at(6, 0), (t, u) => {
    enPuesto(ella.marco);
    ellaEn(u, [{ cara: cara('duda') }, { t: .8, brazos: false, cara: cara('sorpresa', 0, { abreBoca: .045 }), hombros: .02 }]);
    acercar(u, enc(ella, 'primer', { az: 0, d: 1.8 }), 1.6);
    AL.f = () => rot(u, 'LA TRAMPA', R_, 130, 270);
  });
  add(at(6, 'dinero'), (t, u) => {
    enCuentas(); cuentas.marcar(0); viaja(u, 1.98, 1.27, .5, 1.2);
    acercar(u, todo(), 9);
    AL.f = () => fuente(u, 'Fuente: CONDUSEF');
  });
  add(at(6, 'amenazado'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0x6a5a66, ver: [salaAjena, vecino.marco] });
    gente(vecino, u, [{ en: [0, 0], giro: -.1, cara: cara('susto', 0, { mira: [.3, -.1] }) }, { t: .35, gesto: 'asomarse', lado: 'D', dura: 1.5 }]);
    acercar(u, enc(vecino, 'medio', { az: 10 }), 2);
    AL.f = () => rot(u, 'ALGUIEN AMENAZADO', R_, 66, 150);
  });
  add(at(6, 'cuenta'), (t, u) => {
    enCuentas(); cuentas.marcar(0); viaja(u, 1.98, 1.27, -.2, 1.0);
    golpe(u, enc([0, 1.3, 0], 'amplio', { d: 5, az: -10 }));
  });
  /* 7. cobra él */
  add(at(7, 0), (t, u) => {
    enCuentas(); cuentas.marcar(u < at(7, 'él') - at(7, 0) ? 1 : 2); viaja(u, 1.27, .56, .3, 1.0);
    toma(u, todo({ az: 8 }), todo({ az: -6, d: 5.0 }), 2.6);
    AL.f = () => fuente(u, 'Caso real publicado por El Mercurio');
  });
  add(at(7, 'cobra'), (t, u) => {
    enGuarida(el.marco, ...fajos);
    gente(el, u, [{ en: [0, -.08], giro: 0, cara: cara('risa') }, { t: .1, gesto: 'celebrar', dura: 1.6 }]);
    acercar(u, enc(el, 'medio', { az: -18, el: 12 }), 2);
  });
  add(at(7, 'primer'), (t, u) => {
    enCuentas(); cuentas.marcar(1);
    golpe(u, enc([0, 1.27, 0], 'medio', { d: 3.7, az: 8 }));
    AL.f = () => { rot(u, 'PRIMER NOMBRE', W_, 72, 560); rot(u, 'A REVISAR: EL TUYO', Y, 72, 660, .4); };
  });
  /* 8. el banco retira */
  add(at(8, 0), (t, u) => {
    enCuentas(); cuentas.marcar(0); viaja(u, 1.27, 1.98, .45, .9);
    toma(u, todo({ az: -10 }), todo({ az: 4, d: 4.9 }), 2.6);
    AL.f = () => fuente(u, 'Fuente: National Cybersecurity Alliance');
  });
  add(at(8, 'enviaste'), (t, u) => { detalle(u, 'menos'); temblor(u, .2); });
  add(at(8, 'bolsillo'), (t, u) => {
    enPuesto(ella.marco);
    ellaEn(u, [{ cara: cara('triste') }, { t: .15, hombros: .06, brazos: false, cabeza: [.08, .12, .12] }, { t: .75, hombros: .01, cabeza: [.16, -.06, .06] }]);
    acercar(u, enc(ella, 'medio', { az: -16 }), 1.6);
    AL.f = () => rot(u, 'SALE DE TU BOLSILLO', R_, 68);
  });
  /* 9. calma */
  add(at(9, 0), (t, u) => {
    enPuesto(ella.marco, soporte, tel); tel.ver('llamada'); tel.position.set(.3, 1.12, .2); soporte.position.set(.3, .95, .2);
    ellaEn(u, [{ cara: cara('duda', 0, { mira: [.3, -.2] }) }, { t: .9, cara: cara('calma'), cabeza: [.1, 0, 0] }, { t: 1.4, gesto: 'rechazar', dura: 1.3 }]);
    acercar(u, enc(ella, 'medio', { az: 14 }), 2.6);
    AL.f = () => rot(u, 'EL DINERO, QUIETO', V, 72);
  });
  add(at(9, 'contestas'), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma', habla(t)) }, { t: .6, cabeza: [.12, .2, .08], inclina: .1 }, { t: 1.3, cabeza: [-.06, -.16, -.08], inclina: 0 }, { t: 2, cabeza: [.1, .1, .04], inclina: .08 }]);
    acercar(u, enc(ella, 'primer', { az: -18 }), 2);
  });
  /* 10. que reclame en su banco */
  add(at(10, 0), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma', habla(t)) }, { t: .6, d: .55, manoI: { loc: true, en: [.28, 1.0, .34], dedos: [0, .7, .7], palma: [0, 0, 1], pose: 'uno' } }, { t: 1.2, cabeza: [.1, .2, .08], inclina: .1 }, { t: 2, cabeza: [-.05, -.15, -.06], inclina: 0 }]);
    orbitar(u, enc(ella, 'medio', { az: 0 }), 26);
    AL.f = () => rot(u, '¿TE EQUIVOCASTE?', W_, 76);
  });
  add(at(10, 'reclámalo'), (t, u) => {
    detalle(u, 'banco', .98);
    AL.f = () => rot(u, 'RECLÁMALO EN TU BANCO', Y, 62, 170);
  });
  add(at(10, 'ellos'), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('triste') }, { t: .5, cara: cara('sorpresa', 0, { mira: [-.3, 0] }), cabeza: [-.1, .2, .1], inclina: -.06 }, { t: 1.1, cabeza: [.12, -.15, -.08], inclina: .1 }]);
    acercar(u, enc(el, 'primer', { az: 14 }), 2);
  });
  /* 11. se le cae el llanto */
  add(at(11, 0), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('triste') }, { t: .7, cara: cara('calma') }, { t: 1.2, cara: cara('enojo') }]);
    acercar(u, enc(el, 'primer', { az: -6, d: 1.85 }), 2);
  });
  add(at(11, 'insulta'), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('enojo', habla(t) || .5), inclina: .1 }, { t: .4, cabeza: [.1, .15, 0] }, { t: .8, cabeza: [-.05, -.15, 0] }]);
    golpe(u, enc(el, 'medio', { az: 20 })); temblor(u, .6);
    AL.f = () => rot(u, '¡#@%&!', R_, 140, 280);
  });
  add(at(11, 'cuelga'), (t, u) => { detalle(u, 'colgado'); });
  /* 12. reporte */
  add(at(12, 0), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma', habla(t)) }, { t: .7, cabeza: [.14, .2, .08], inclina: .1 }, { t: 1.4, cabeza: [-.05, -.18, -.08], inclina: 0 }, { t: 2.1, cabeza: [.12, .15, .05], inclina: .08 }, { t: 2.8, cabeza: [0, -.1, 0] }, { t: 3.5, cabeza: [.1, .1, .05], inclina: .08 }]);
    acercar(u, enc(ella, 'medio', { az: -12, el: 8 }), 2.4);
    AL.f = () => { rot(u, 'LLAMA A TU BANCO', W_, 72, 140); fuente(u, 'Fuente: CONDUSEF'); };
  });
  add(at(12, 'guardas'), (t, u) => { detalle(u, 'reporte'); AL.f = () => rot(u, 'GUARDA EL NÚMERO', Y, 68, 190); });
  /* 13. mándaselo */
  const casa = (u) => mundo({ luz: 'manana', fondo: 0xd9b48a, ver: [sala, ella.marco, esposo.marco, telElla] });
  const pareja = (u, t, deElla, deEl) => {
    gente(ella, u, deElla.map((c, i) => ({ ...(i ? {} : { en: [-.3, 0], giro: .3 }), ...c, manoD: asir(ella, 'D', [-.3, 1.05, .3], { giro: .3 }) })));
    telElla.ver('deposito'); empuña(ella, 'D', telElla, { en: [0, -.06, 0], eje: [0, 1, 0] });
    gente(esposo, u, deEl.map((c, i) => ({ ...(i ? {} : { en: [.33, -.02], giro: -.35 }), ...c })));
  };
  add(at(13, 0), (t, u) => {
    casa(u);
    pareja(u, t, [{ cara: cara('calma') }], [{ cara: cara('feliz', 0, { mira: [-.3, -.15] }) }, { t: .7, gesto: 'señalar', lado: 'D', a: [-.25, 1.15, .3], dura: 1.6 }]);
    acercar(u, enc([0, 1.22, 0], 'medio', { az: 4, d: 3.6 }), 9);
    AL.f = () => rot(u, '¿QUIÉN DE TU CASA...', W_, 68);
  });
  add(at(13, 'sí'), (t, u) => {
    casa(u);
    pareja(u, t, [{ cara: cara('picaro', 0, { mira: [.4, 0] }), cabeza: [0, .3, 0] }], [{ cara: cara('feliz'), cabeza: [.12, 0, 0] }, { t: .5, cabeza: [-.04, 0, 0] }, { t: .9, cara: cara('susto', 0, { mira: [-.35, 0] }), cabeza: [0, -.2, 0] }]);
    acercar(u, enc([0, 1.22, 0], 'medio', { az: -8, d: 3.8 }), 6);
    AL.f = () => { rot(u, '...HABRÍA DICHO', W_, 72, 220); rot(u, 'QUE SÍ?', Y, 120, 340, .2); };
  });
}
