// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { billete } from '../../utileria/_reuso/llamada_voz_clonada/utileria/golpe_dos.js';
// </inventario>
import { crearPuesto, crearSuelo, crearTelefono, crearSoporte, crearGuarida, crearTresCuentas, crearSalaCasa, crearCajonFruta } from '../../utileria/puesto.js';
import { crearCamino, crearCebolla, crearNota } from '../../utileria/explica.js';
import { crearDespacho, crearCorcho, crearVentanilla } from '../../utileria/oficina.js';
import { crearObjeto } from '@libreria/objetos3d/index.js';

const VIDEO = {
  fondo: 0x171c28, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a],
  ella: {}, el: {},
  foto: { desgaste: .35 }, // acabado de fotografía: exposición, luz y desgaste actuales
};

let vecino, ella, el, esposo, puesto, suelo, plaza, tel, soporte, telElla, telEl, guarida, suelo2, cuentas, suelo3, sala, salaAjena, cajon, billetes, fajos, camino, cebolla, nota, despacho, corcho, ventanilla, expediente, agente, cajera, conocido, frasco;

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
  camino = pieza(crearCamino()); cebolla = pieza(crearCebolla(), [0, 0, 0], 0, 1.5); nota = pieza(crearNota());
  despacho = pieza(crearDespacho()); corcho = pieza(crearCorcho(), [0, 0, -1.45]); corcho.grupo.userData.medio = true; /* clavado en la pared */ ventanilla = pieza(crearVentanilla({ nombre: 'TU BANCO' }));
  expediente = pieza(crearObjeto('carpeta', { nombre: 'TÚ', foto: { pelo: '#9a9aa2', ropa: '#3f74c4', largo: true } }), [.2, .8, .62]); frasco = pieza(crearObjeto('frasco', { texto: 'TUYO', tamano: 1.05 }), [.34, .95, .16]);
  agente = persona('nuera', { colores: { ropa: '#39424f' } }); cajera = persona('hija'); conocido = persona('vecino', { ropa: 'sueter', colores: { ropa: '#c98a2e' } });
  billetes = [0, 1, 2].map(() => pieza(billete(), [0, 0, 0], 0, 1.15)); for (const b of billetes) b.userData.fisica = true;
  fajos = [0, 1, 2, 3, 4].map((i) => { const b = pieza(billete(), [.05 + (i % 3) * .15 - .1, .855 + i * .004, .5 + (i % 2) * .07], 0, .8); b.rotation.set(-Math.PI / 2 + .02, 0, (i - 2) * .25); return b; });
}

function ocultar() {}
const rebota = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2);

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

  /* maqueta del camino, oficina y teléfono en otros lugares */
  const enCamino = (...ver) => mundo({ luz: 'banco', fondo: 0x222a40, ver: [suelo3, camino, ...ver] });
  const vista = (o = {}) => enc([-.05, .36, -.02], 'amplio', { d: 7.2, el: 38, foco: 6, ...o });
  const enOficina = (...ver) => mundo({ luz: 'banco', fondo: 0x2c3a38, ver: [despacho, corcho, ...ver] });
  const detalleEn = (u, lugar, pantalla, luz, d = .92) => { mundo({ luz, fondo: 0x222a40, ver: [...lugar, soporte, tel] }); const y = lugar.includes(guarida) ? .85 : .95; soporte.position.set(0, y, .5); tel.position.set(0, y + .17, .5); tel.ver(pantalla); acercar(u, enc([0, y + .135, .5], 'detalle', { d, el: 4 }), 2.6); };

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
  /* 6. algo no cuadra */
  add(at(6, 0), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('tierno') }, { t: .6, cabeza: [.14, .06, -.05], inclina: .15 }, { t: 1.2, cabeza: [-.02, -.08, .03], inclina: -.03 }, { t: 1.8, cabeza: [.14, .08, -.04], inclina: .15 }]);
    toma(u, enc(ella, 'medio', { az: 12, d: 4.6 }), enc(ella, 'medio', { az: 7, d: 4.0 }), 2.4);
    AL.f = () => rot(u, '«AHORA MISMO»', W_, 76, 190);
  });
  add(at(6, 'algo'), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('duda', 0, { mira: [.35, .1] }), cabeza: [0, .06, .1] }, { t: .8, cabeza: [.05, -.1, -.06] }]);
    golpe(u, enc(ella, 'primer', { az: -10 }));
    AL.f = () => rot(u, 'ALGO NO CUADRA', Y, 84);
  });
  add(at(6, 'si'), (t, u) => { detalle(u, 'duda', .9); });
  /* 7. antes de la llamada: ensaya el llanto con una cebolla */
  add(at(7, 0), (t, u) => {
    enGuarida(el.marco, ...fajos);
    gente(el, u, [{ en: [0, -.08], giro: 0, cara: cara('picaro') }, { t: .6, cabeza: [.18, .14, 0], inclina: .16 }, { t: 1.3, cabeza: [0, -.14, .06], inclina: -.03 }, { t: 2.0, cabeza: [.12, .1, 0], inclina: .15 }]);
    alejar(u, enc(el, 'medio', { az: -22, el: 10, d: 4.6 }), 2.6);
    AL.f = () => { rot(u, 'ANTES DE', W_, 72, 220); rot(u, 'LLAMARTE', Y, 104, 325, .15); };
  });
  add(at(7, 'hizo'), (t, u) => {
    enGuarida(el.marco, cebolla);
    const m = (y) => asir(el, 'D', [-.05, y - .02, .36], { dedos: [.5, .75, .3], palma: [.4, .1, -.9] });
    gente(el, u, [{ en: [0, -.08], giro: 0, brazos: false, cara: cara('calma'), manoD: m(1.18), ve: [-.04, 1.24, .36] }, { t: .5, manoD: m(1.27), cara: cara('llanto'), cabeza: [.05, 0, .06] }, { t: 1.0, manoD: m(1.29), cara: cara('llanto'), cabeza: [.14, .1, -.06], hombros: .03 }, { t: 1.45, manoD: m(1.26), cara: cara('llanto'), cabeza: [0, -.1, .08] }, { t: 1.9, cara: cara('picaro'), manoD: m(1.16), ve: 'camara', cabeza: [-.03, 0, -.06] }]);
    empuña(el, 'D', cebolla, { en: [0, .038, .012], eje: [0, 1, 0] });
    acercar(u, enc(el, 'primer', { az: 6, d: 3.1 }), 2.6);
    AL.f = () => rot(u, 'LLORA CON CEBOLLA', W_, 72);
  });
  /* 8. de dónde salió el dinero */
  add(at(8, 0), (t, u) => {
    mundo({ luz: 'noche', fondo: 0x6a5a66, ver: [salaAjena, vecino.marco, telEl] });
    enOreja(vecino, telEl, (q) => gente(vecino, u, [{ en: [-.1, 0], giro: .1, cara: cara('susto'), cabeza: [.05, .1, 0] }, { t: .8, cabeza: [.12, -.18, .08], inclina: .06, cara: cara('preocupado') }, { t: 1.5, cabeza: [.02, .1, 0] }].map((c) => ({ brazos: false, ...c, ...q }))));
    toma(u, enc(vecino, 'medio', { az: 12, d: 4.6 }), enc(vecino, 'medio', { az: 8, d: 4.0 }), 2.4);
    AL.f = () => rot(u, 'LO AMENAZA', R_, 84, 165);
  });
  add(at(8, 'metió'), (t, u) => { detalleEn(u, [salaAjena], 'sacado', 'manana'); temblor(u, .3); AL.f = () => rot(u, 'O LE ROBA LA CUENTA', R_, 66, 170); });
  add(at(8, 'sacó'), (t, u) => {
    enCamino(); camino.poner({ rastro: 0, billete: lerp(.05, .32, ss(0, 1.4, u)) });
    golpe(u, vista({ az: -10, d: 6.6 }));
  });
  /* 9. el rastro directo */
  add(at(9, 0), (t, u) => {
    enCamino(); const k = ss(.1, 1.7, u); camino.poner({ rastro: k, billete: lerp(.32, 1, k) });
    acercar(u, vista({ az: 6 }), 8);
    AL.f = () => rot(u, 'SI LO MANDA DIRECTO...', W_, 62, 190);
  });
  add(at(9, 'banco'), (t, u) => {
    enCamino(); camino.poner({ rastro: 1, lupa: ss(.1, 2.3, u) });
    toma(u, vista({ az: 6, d: 7.2 }), vista({ az: -10, d: 6.4 }), 2.8);
    AL.f = () => rot(u, '...EL RASTRO LLEGA A ÉL', Y, 62, 190);
  });
  /* 10. alguien en medio */
  add(at(10, 0), (t, u) => {
    enCamino(); camino.poner({ tu: rebota((u - at(10, 'medio') + at(10, 0) + .35) / .45), rastro: 0 });
    toma(u, vista({ az: -10, d: 7.4 }), vista({ az: 5, d: 6.8 }), 3.4);
    AL.f = () => { if (u > at(10, 'medio') - at(10, 0)) rot(u - at(10, 'medio') + at(10, 0), 'ALGUIEN EN MEDIO', Y, 74, 190); };
  });
  /* 11. cómo consiguió tu número */
  add(at(11, 0), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('cansado') }, { t: .7, cabeza: [.12, .1, .1] }, { t: 1.3, cabeza: [.02, -.1, -.05], cara: cara('enojo') }]);
    acercar(u, enc(el, 'medio', { az: 18 }), 2.2);
    AL.f = () => rot(u, '¿Y TU NÚMERO?', Y, 88);
  });
  add(at(11, 'tras'), (t, u) => { detalleEn(u, [suelo2, guarida], 'marcando', 'noche'); AL.f = () => fuente(u, 'Fuente: National Cybersecurity Alliance'); });
  add(at(11, 'contesta'), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('feliz', habla(t)) }, { t: .5, cabeza: [.06, .08, -.06] }]);
    golpe(u, enc(ella, 'medio', { az: 16 }));
    AL.f = () => rot(u, '«¿BUENO?»', W_, 96);
  });
  /* 12. la trampa */
  add(at(12, 0), (t, u) => {
    enPuesto(ella.marco);
    ellaEn(u, [{ cara: cara('duda') }, { t: .8, brazos: false, cara: cara('sorpresa', 0, { abreBoca: .045 }), hombros: .02 }]);
    acercar(u, enc(ella, 'primer', { az: 0, d: 1.8 }), 1.6);
    AL.f = () => rot(u, 'LA TRAMPA', R_, 130, 270);
  });
  add(at(12, 'si'), (t, u) => {
    enCamino(); const k = ss(.1, 1.5, u); camino.poner({ tu: 1, rastro: lerp(.5, 1, k), billete: lerp(.5, 1, k) });
    toma(u, vista({ az: 10 }), vista({ az: -4, d: 6.4 }), 2);
    AL.f = () => fuente(u, 'Caso real publicado por El Mercurio');
  });
  add(at(12, 'cobra'), (t, u) => {
    enGuarida(el.marco, ...fajos);
    gente(el, u, [{ en: [0, -.08], giro: 0, cara: cara('risa') }, { t: .1, gesto: 'celebrar', dura: 1.4 }]);
    acercar(u, enc(el, 'medio', { az: -18, el: 12 }), 2);
  });
  add(at(12, 'primer'), (t, u) => {
    enCamino(); camino.poner({ tu: 1, rastro: 1, cortado: ss(0, .6, u), lupa: lerp(0, .5, ss(.1, 1.4, u)) });
    toma(u, vista({ az: -8, d: 6.8 }), vista({ az: 2, d: 6.2, mira: [-.08, .5, .05] }), 1.8);
    AL.f = () => { rot(u, 'PRIMER NOMBRE', W_, 72, 200); rot(u, 'A REVISAR: EL TUYO', Y, 72, 300, .4); };
  });
  /* 13. el banco retira */
  add(at(13, 0), (t, u) => {
    enCuentas(); cuentas.marcar(0); viaja(u, 1.27, 1.98, .45, .9);
    toma(u, todo({ az: -10 }), todo({ az: 4, d: 4.9 }), 2.6);
    AL.f = () => fuente(u, 'Fuente: National Cybersecurity Alliance');
  });
  add(at(13, 'enviaste'), (t, u) => { detalle(u, 'menos'); temblor(u, .2); });
  add(at(13, 'bolsillo'), (t, u) => {
    enPuesto(ella.marco);
    ellaEn(u, [{ cara: cara('triste') }, { t: .15, hombros: .06, brazos: false, cabeza: [.08, .12, .12] }, { t: .75, hombros: .01, cabeza: [.16, -.06, .06] }]);
    acercar(u, enc(ella, 'medio', { az: -16 }), 1.6);
    AL.f = () => rot(u, 'SALE DE TU BOLSILLO', R_, 68);
  });
  /* 14. y encima explicar */
  add(at(14, 0), (t, u) => {
    enPuesto(ella.marco, soporte, tel); tel.ver('menos'); tel.position.set(.3, 1.12, .2); soporte.position.set(.3, .95, .2);
    ellaEn(u, [{ cara: cara('triste'), brazos: false, cabeza: [.12, .14, 0] }, { t: .5, gesto: 'limpiarse la frente', dura: 2.3 }, { t: 1.2, cabeza: [.2, .1, .06], inclina: .12 }, { t: 2.2, cabeza: [.12, -.1, -.04], inclina: .02 }]);
    toma(u, enc(ella, 'medio', { az: 10, el: 6, d: 4.6 }), enc(ella, 'medio', { az: 2, el: 4, d: 4.0 }), 2.8);
    AL.f = () => rot(u, 'PIERDES LO TUYO', R_, 76, 180);
  });
  add(at(14, 'toca'), (t, u) => {
    enOficina(ella.marco, agente.marco, expediente);
    gente(ella, u, [{ en: [.16, -.2], giro: -.1, cara: cara('preocupado', habla(t)), ve: agente }, { t: .8, gesto: 'encoger hombros', dura: 1.2 }]);
    gente(agente, u, [{ en: [-.52, -.55], giro: .5, cara: cara('determinado'), ve: ella }, { t: .7, cabeza: [.06, .05, .08] }]);
    acercar(u, enc([-.1, 1.2, -.2], 'medio', { az: 6, d: 3.9 }), 5);
    AL.f = () => rot(u, 'Y LO EXPLICAS TÚ', Y, 76, 150);
  });
  /* 15. le pasó a una comerciante */
  add(at(15, 0), (t, u) => {
    mundo({ luz: 'banco', fondo: 0x222a40, ver: [suelo3, nota] });
    acercar(u, enc([0, 1.12, 0], 'medio', { d: 4.5, az: -8, el: 2 }), 5);
    AL.f = () => { rot(u, 'PASÓ DE VERDAD', Y, 80, 170); fuente(u, 'Caso publicado por El Mercurio'); };
  });
  add(at(15, 'acabó'), (t, u) => {
    enOficina(); corcho.poner({ hilo: ss(0, .7, u), aro: ss(.6, 1, u) });
    acercar(u, enc([0, 1.75, -1.4], 'medio', { d: 3.4, az: 6 }), 4);
    AL.f = () => fuente(u, 'Caso publicado por El Mercurio');
  });
  /* 16. calma */
  add(at(16, 0), (t, u) => {
    enPuesto(ella.marco, soporte, tel); tel.ver('llamada'); tel.position.set(.3, 1.12, .2); soporte.position.set(.3, .95, .2);
    ellaEn(u, [{ cara: cara('duda', 0, { mira: [.3, -.2] }) }, { t: .9, cara: cara('calma'), cabeza: [.1, 0, 0] }, { t: 1.4, gesto: 'rechazar', dura: 1.3 }]);
    acercar(u, enc(ella, 'medio', { az: 14 }), 2.6);
    AL.f = () => rot(u, 'EL DINERO, QUIETO', V, 72);
  });
  add(at(16, 'contestas'), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma', habla(t)) }, { t: .6, cabeza: [.12, .2, .08], inclina: .1 }, { t: 1.3, cabeza: [-.06, -.16, -.08], inclina: 0 }, { t: 2, cabeza: [.1, .1, .04], inclina: .08 }]);
    acercar(u, enc(ella, 'primer', { az: -18 }), 2);
  });
  /* 17. que reclame en su banco */
  add(at(17, 0), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma', habla(t)) }, { t: .6, d: .55, manoI: { loc: true, en: [.28, 1.0, .34], dedos: [0, .7, .7], palma: [0, 0, 1], pose: 'uno' } }, { t: 1.2, cabeza: [.1, .2, .08], inclina: .1 }, { t: 2, cabeza: [-.05, -.15, -.06], inclina: 0 }]);
    orbitar(u, enc(ella, 'medio', { az: 0 }), 26);
    AL.f = () => rot(u, '¿TE EQUIVOCASTE?', W_, 76);
  });
  add(at(17, 'reclámalo'), (t, u) => {
    detalle(u, 'banco', .98);
    AL.f = () => rot(u, 'RECLÁMALO EN TU BANCO', Y, 62, 170);
  });
  add(at(17, 'ellos'), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('triste') }, { t: .5, cara: cara('sorpresa', 0, { mira: [-.3, 0] }), cabeza: [-.1, .2, .1], inclina: -.06 }, { t: 1.1, cabeza: [.12, -.15, -.08], inclina: .1 }]);
    acercar(u, enc(el, 'primer', { az: 14 }), 2);
  });
  /* 18. se le cae el llanto */
  add(at(18, 0), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('triste') }, { t: .7, cara: cara('calma') }, { t: 1.2, cara: cara('enojo') }]);
    acercar(u, enc(el, 'primer', { az: -6, d: 1.85 }), 2);
  });
  add(at(18, 'insulta'), (t, u) => {
    enGuarida(el.marco, telEl);
    elTel(u, [{ cara: cara('enojo', habla(t) || .5), inclina: .1 }, { t: .4, cabeza: [.1, .15, 0] }, { t: .8, cabeza: [-.05, -.15, 0] }]);
    golpe(u, enc(el, 'medio', { az: 20 })); temblor(u, .6);
    AL.f = () => rot(u, '¡#@%&!', R_, 140, 280);
  });
  add(at(18, 'cuelga'), (t, u) => { detalle(u, 'colgado'); });
  /* 19. a quién le estorba el banco */
  add(at(19, 0), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xdfe9ea, ver: [ventanilla, cajera.marco] });
    gente(cajera, u, [{ en: [0, -.3], giro: 0, cara: cara('feliz') }, { t: .4, gesto: 'explicar', dura: 1.5 }, { t: 1.2, cabeza: [-.02, -.1, 0], inclina: .06 }, { t: 2.0, cabeza: [.14, .08, .05], inclina: .15 }, { t: 2.6, cabeza: [0, -.06, 0], inclina: -.02 }, { t: 3.1, inclina: .12 }]);
    acercar(u, enc(cajera, 'medio', { az: 8, d: 5.2 }), 3.4);
  });
  add(at(19, 'roba'), (t, u) => {
    enGuarida(el.marco);
    gente(el, u, [{ en: [0, -.08], giro: 0, cara: cara('enojo') }, { t: .35, cabeza: [.1, .16, .06], inclina: .08 }, { t: .9, cabeza: [.05, -.16, -.06] }]);
    golpe(u, enc(el, 'primer', { az: -14 }));
    AL.f = () => rot(u, 'LADRÓN', R_, 120, 270);
  });
  /* 20. y si te lo gastas */
  add(at(20, 0), (t, u) => {
    enPuesto(ella.marco, telElla);
    ellaEn(u, [{ cara: cara('esperanza'), brazos: false, manoD: asir(ella, 'D', [-.12, 1.14, Z + .36], { giro: 0 }), ve: [-.12, 1.2, Z + .36] }, { t: .8, cara: cara('feliz'), ve: 'camara' }]);
    telElla.ver('comprar'); empuña(ella, 'D', telElla, { en: [0, -.06, 0], eje: [0, 1, 0] });
    acercar(u, enc(ella, 'medio', { az: -10 }), 2);
    AL.f = () => rot(u, '¿Y SI ME LO GASTO?', Y, 72, 180);
  });
  add(at(20, 'tampoco'), (t, u) => { detalle(u, 'dueno', .92); temblor(u, .3); AL.f = () => fuente(u, 'Fuente: CONDUSEF'); });
  add(at(20, 'reclamar'), (t, u) => {
    enPuesto(ella.marco, frasco);
    ellaEn(u, [{ cara: cara('duda') }, { t: .15, gesto: 'rechazar', dura: 1.2 }]);
    golpe(u, enc(ella, 'medio', { az: 12 }));
  });
  /* 21. reporte */
  add(at(21, 0), (t, u) => {
    enPuesto(ella.marco, telElla);
    conTel(u, t, [{ cara: cara('calma', habla(t)) }, { t: .7, cabeza: [.14, .2, .08], inclina: .1 }, { t: 1.4, cabeza: [-.05, -.18, -.08], inclina: 0 }, { t: 2.1, cabeza: [.12, .15, .05], inclina: .08 }, { t: 2.8, cabeza: [0, -.1, 0] }, { t: 3.5, cabeza: [.1, .1, .05], inclina: .08 }]);
    acercar(u, enc(ella, 'medio', { az: -12, el: 8 }), 2.4);
    AL.f = () => { rot(u, 'LLAMA A TU BANCO', W_, 72, 140); fuente(u, 'Fuente: CONDUSEF'); };
  });
  add(at(21, 'guardas'), (t, u) => { detalle(u, 'reporte'); AL.f = () => rot(u, 'GUARDA EL NÚMERO', Y, 68, 190); });
  /* 22. la cara conocida */
  const visita = (u, deElla, deEl) => { mundo({ luz: 'manana', fondo: 0xd9b48a, ver: [sala, ella.marco, conocido.marco] }); gente(ella, u, deElla.map((c, i) => ({ ...(i ? {} : { en: [-.36, 0], giro: .35 }), ...c }))); gente(conocido, u, deEl.map((c, i) => ({ ...(i ? {} : { en: [.36, -.02], giro: -.4 }), ...c }))); };
  add(at(22, 0), (t, u) => {
    visita(u, [{ cara: cara('feliz'), ve: conocido }], [{ cara: cara('feliz'), ve: ella }, { t: .5, gesto: 'saludar', lado: 'I', dura: 1.8 }]);
    acercar(u, enc([0, 1.22, 0], 'medio', { az: 6, d: 4.0 }), 7);
    AL.f = () => rot(u, 'TAMBIÉN CONOCIDOS', Y, 72);
  });
  add(at(22, 'alguien'), (t, u) => {
    visita(u, [{ cara: cara('duda'), ve: conocido, brazos: false }, { t: 1.2, cabeza: [.04, 0, .1] }], [{ cara: cara('tierno', habla(t)), ve: ella }, { t: .3, gesto: 'ofrecer', lado: 'D', dura: 2.2 }]);
    toma(u, enc([0, 1.24, 0], 'medio', { az: -4, d: 4.3 }), enc([.02, 1.26, 0], 'medio', { az: -10, d: 3.8 }), 3.4);
    AL.f = () => { rot(u, '«¿ME PRESTAS', W_, 76, 220); rot(u, 'TU CUENTA?»', Y, 84, 320, .2); };
  });
  /* 23. lleva tu nombre */
  const cruza = (u) => billetes.forEach((b, i) => { const k = (u * .62 + i * .33) % 1; b.visible = true; b.position.set(lerp(-1.0, 1.0, k), 1.27 + .05 * Math.sin(k * 9 + i), .16 + i * .02); b.rotation.set(0, 0, .12 * Math.sin(k * 6 + i)); });
  add(at(23, 0), (t, u) => {
    enPuesto(ella.marco); ellaEn(u, [{ cara: cara('tierno') }, { t: .7, cara: cara('duda'), brazos: false, cabeza: [0, .08, .1] }]);
    acercar(u, enc(ella, 'primer', { az: 14 }), 2);
    AL.f = () => rot(u, '«ES UN FAVORCITO»', W_, 72);
  });
  add(at(23, 'todo'), (t, u) => {
    enCuentas(); cuentas.marcar(1); cruza(u);
    toma(u, enc([0, 1.27, 0], 'medio', { d: 4.6, az: -8 }), enc([0, 1.27, 0], 'medio', { d: 3.5, az: 8 }), 3);
    AL.f = () => { if (u > at(23, 'lleva') - at(23, 'todo')) rot(u - at(23, 'lleva') + at(23, 'todo'), 'LLEVA TU NOMBRE', Y, 84, 600); };
  });
  /* 24. mándaselo */
  const casa = (u) => mundo({ luz: 'manana', fondo: 0xd9b48a, ver: [sala, ella.marco, esposo.marco, telElla] });
  const pareja = (u, t, deElla, deEl) => {
    gente(ella, u, deElla.map((c, i) => ({ ...(i ? {} : { en: [-.3, 0], giro: .3 }), ...c, manoD: asir(ella, 'D', [-.3, 1.05, .3], { giro: .3 }) })));
    telElla.ver('deposito'); empuña(ella, 'D', telElla, { en: [0, -.06, 0], eje: [0, 1, 0] });
    gente(esposo, u, deEl.map((c, i) => ({ ...(i ? {} : { en: [.33, -.02], giro: -.35 }), ...c })));
  };
  add(at(24, 0), (t, u) => {
    casa(u);
    pareja(u, t, [{ cara: cara('calma') }], [{ cara: cara('feliz', 0, { mira: [-.3, -.15] }) }, { t: .7, gesto: 'señalar', lado: 'D', a: [-.25, 1.15, .3], dura: 1.6 }]);
    acercar(u, enc([0, 1.22, 0], 'medio', { az: 4, d: 3.6 }), 9);
    AL.f = () => rot(u, '¿QUIÉN DE TU CASA...', W_, 68);
  });
  add(at(24, 'sí'), (t, u) => {
    casa(u);
    pareja(u, t, [{ cara: cara('picaro', 0, { mira: [.4, 0] }), cabeza: [0, .3, 0] }], [{ cara: cara('feliz'), cabeza: [.12, 0, 0] }, { t: .5, cabeza: [-.04, 0, 0] }, { t: .9, cara: cara('susto', 0, { mira: [-.35, 0] }), cabeza: [0, -.2, 0] }]);
    acercar(u, enc([0, 1.22, 0], 'medio', { az: -8, d: 3.8 }), 6);
    AL.f = () => { rot(u, '...HABRÍA DICHO', W_, 72, 220); rot(u, 'QUE SÍ?', Y, 120, 340, .2); };
  });
}
