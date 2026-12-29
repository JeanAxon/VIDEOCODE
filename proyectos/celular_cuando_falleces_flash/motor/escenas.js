// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { perra } from '../../utileria/_reuso/llamada_voz_clonada/utileria/perra.js';
import { tarjeta } from '../../utileria/_reuso/llamada_voz_clonada/utileria/bolso.js';
// </inventario>
import { crearTelefonoGrande, crearMesaSala, crearSuelo, crearMarco, crearCertificado, crearSobreClave, crearCalendario, crearMoneda, crearCandado, crearCarpetaBanco, crearMostradorTienda } from '../../utileria/cosas.js';

const VIDEO = { fondo: 0x101820, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a], ella: {}, el: {} };

let hija, mama, empleado, perro, suelo, mesa, tel, marco1, marco2, mostrador, cert, sobre, calen, candado, carpeta, tarj, monedas = [];
let fSala, fNoche, fTienda, fCuarto;

function escenario() {
  hija = persona('hija', { crear: crearPersona, ropa: 'sueter' });
  mama = persona('madre', { crear: crearPersona, ropa: 'camisa' });
  empleado = persona('desconocido', { crear: crearPersona, ropa: 'camisa' });
  perro = pieza(perra(), [0, 0, 0], 0, .55);
  suelo = pieza(crearSuelo());
  mesa = pieza(crearMesaSala());
  tel = pieza(crearTelefonoGrande());
  marco1 = pieza(crearMarco(0)); marco2 = pieza(crearMarco(2));
  mostrador = pieza(crearMostradorTienda());
  cert = pieza(crearCertificado());
  sobre = pieza(crearSobreClave());
  calen = pieza(crearCalendario());
  candado = pieza(crearCandado());
  carpeta = pieza(crearCarpetaBanco());
  tarj = pieza(tarjeta(), [0, 0, 0], 0, .55);
  for (let i = 0; i < 12; i++) monedas.push(pieza(crearMoneda()));
  fSala = fondo2d({ lugar: 'sala', hora: 'atardecer' });
  fNoche = fondo2d({ lugar: 'dormitorio', hora: 'noche' });
  fTienda = fondo2d({ lugar: 'oficina', hora: 'dia' });
  fCuarto = fondo2d({ lugar: 'cocina', hora: 'dia' });
}

function ocultar() {}

// La mesa con el teléfono de pie; sala de la casa.
const actua = (p, u, m) => { p.marco.visible = true; return gente(p, u, m); };
const Y = .75;
const apoya = (o, y) => { o.updateMatrixWorld(true); o.position.y += y - new T.Box3().setFromObject(o).min.y; };
function sala({ fondo = fSala, luz = 'atardecer', estado = 'bloqueo', k = 1, extra = [], x = .1, z = .08, marcos = false } = {}) {
  mundo({ luz, fondo, ver: [suelo, mesa, tel, ...(marcos ? [marco1, marco2] : []), ...extra] });
  tel.position.set(x, Y, z); tel.rotation.set(0, 0, 0); tel.poner(estado, k);
  marco1.position.set(-.5, Y, .02); marco1.rotation.y = .3; marco2.position.set(.52, Y, -.18); marco2.rotation.y = -.35;
}
// Plano de pantalla: el teléfono llena el cuadro (su centro está a 0.93 de alto).
function pantallaCerca(u, estado, k, o = {}) {
  sala({ estado, k, marcos: false, extra: o.extra || [], fondo: o.fondo, luz: o.luz, x: 0, z: .1 });
  const e = enc([0, Y + .185, .1], 'detalle', { d: o.d || .92, az: o.az || 0, el: o.el ?? 3 });
  (o.mov || acercar)(u, { ...e, d: (o.d || .92) * 1.06 }, 3);
}
const titular = (u, texto, color = '#ffe25c', y = 250, tam = 84) => { AL.f = () => titulo(u, texto, y, tam, color, .1); };

function planos({ at, add }) {
  const mira = (p, x, z) => Math.atan2(x - p[0], z - p[1]);
  // 1 · gancho
  const hijaMesa = (u, momentos) => actua(hija, u, momentos.map((m, i) => (i ? m : { en: [-.3, -.6], giro: .35, ...m })));
  add(0, (t, u) => {
    sala({ marcos: true }); hijaMesa(u, [{ cara: cara('triste', 0, { mira: [.5, -.4] }), inclina: .12, cabeza: [.18, .2, 0] }, { t: .9, cabeza: [.3, .3, .1], inclina: .2 }, { t: 1.7, cabeza: [.05, .05, -.08], cara: cara('susto', 0, { mira: [.3, -.2] }) }, { t: 2.5, cabeza: [.3, .25, 0] }]);
    acercar(u, enc([-.05, 1.14, -.2], 'medio', { d: 2.9, az: 6 }), 3.2); titular(u, 'SI MAÑANA FALTAS');
  });
  add(at(1, 'mirando'), (t, u) => { pantallaCerca(u, 'bloqueo', 1, { mov: acercar, d: .85 }); titular(u, 'BLOQUEADO', '#ff7b7b', 190); });
  add(at(1, 'ahí'), (t, u) => { pantallaCerca(u, 'fotos', cl(u / 2.2) * .5 + .15, { mov: acercar }); titular(u, 'SUS FOTOS', '#fff', 190); });
  add(at(1, 'fotos') + .5, (t, u) => {
    sala({ estado: 'fotos', k: 1, marcos: true, x: .1 }); hijaMesa(u, [{ cara: cara('triste', 0, { mira: [.4, -.5] }), cabeza: [.2, .25, 0] }]);
    orbitar(u, enc([-.1, 1.05, -.2], 'medio', { d: 2.5 }), 22, 2.5);
  });
  // 2 · prueba códigos
  add(at(2, 'ella'), (t, u) => { pantallaCerca(u, 'codigo', u / 1.6, {}); titular(u, '¿TU CUMPLEAÑOS?', '#ffe25c', 170, 70); });
  add(at(2, 'luego'), (t, u) => {
    sala({ estado: 'codigo', k: u / 1.8, x: .14 }); perro.position.set(.55, 0, .62); perro.rotation.y = -.5; perro.visible = true;
    mundo({ luz: 'atardecer', fondo: fSala, ver: [perro] });
    hijaMesa(u, [{ cara: cara('duda', 0, { mira: [.6, -.7] }), cabeza: [.3, .5, 0] }, { t: .7, cara: cara('calma', 0, { mira: [.6, -.7] }), cabeza: [.15, .15, -.1], inclina: .15 }, { t: 1.4, cabeza: [.35, .55, .1], inclina: .05 }, { t: 2.1, cabeza: [.2, .3, 0] }]);
    acercar(u, enc([.1, .85, 0], 'medio', { d: 3.3, el: 10 }), 2.5); titular(u, '¿EL PERRO?', '#ffe25c', 160, 76);
  });
  add(at(2, 'error'), (t, u) => { pantallaCerca(u, 'mal', 1, { mov: golpe }); temblor(u, .08); titular(u, 'ERROR', '#ff6b6b', 180, 100); });
  add(at(2, 'bloquea'), (t, u) => { pantallaCerca(u, 'espera', u / 1.8, {}); titular(u, 'CADA VEZ MÁS', '#ff9a9a', 180, 80); });
  // 3 · la tienda
  const tienda = (u, { certEn = null } = {}) => {
    mundo({ luz: 'manana', fondo: fTienda, ver: [suelo, mostrador, ...(certEn ? [cert] : [])] });
    mostrador.position.set(.62, 0, 0); if (certEn) { cert.position.set(...certEn); cert.rotation.set(-Math.PI / 2, 0, .2); apoya(cert, 1.01); }
  };
  add(at(3, 'entonces'), (t, u) => {
    tienda(u, { certEn: [.05, 1.012, .1] }); actua(hija, u, [{ en: [-.42, .05], giro: 1.0, cara: cara('triste', 0), cabeza: [0, 0, 0] }, { t: 1.2, gesto: 'ofrecer', dura: 1.6, lado: 'D' }]);
    actua(empleado, u, [{ en: [.22, -.55], giro: -.55, cara: cara('calma') }]);
    travelling(u, enc([-.08, 1.2, -.1], 'medio', { d: 3.8, az: 4 }), .15, 3);
  });
  add(at(3, 'certificado'), (t, u) => {
    mundo({ luz: 'manana', fondo: fTienda, ver: [suelo, mostrador, cert] }); mostrador.position.set(0, 0, -.2);
    cert.position.set(0, 1.16, 0); cert.rotation.set(-.1, 0, Math.sin(u * 1.5) * .006); apoya(cert, 1.01);
    alejar(u, enc([0, 1.15, 0], 'detalle', { d: .9 }), 2.2);
  });
  add(at(3, 'pensando'), (t, u) => {
    tienda(u, { certEn: [.05, 1.012, .1] }); actua(hija, u, [{ en: [-.42, .05], giro: .8, cara: cara('duda', 0, { mira: [.5, 0] }), cabeza: [0, 0, 0] }, { t: .7, cara: cara('feliz'), cabeza: [-.15, .2, 0] }, { t: 1.4, inclina: .12, cabeza: [.1, -.15, .1] }, { t: 2.1, cabeza: [-.1, .15, -.1] }]);
    actua(empleado, u, [{ en: [.22, -.55], giro: -.6, cara: cara('calma') }]);
    tel.visible = true; tel.position.set(.24, 1.01, .14); tel.scale.setScalar(.6); tel.rotation.y = -.2; tel.poner('bloqueo');
    acercar(u, enc([-.1, 1.3, -.1], 'primer', { az: 10, d: 4.1 }), 2.5); titular(u, '¿Y MI CÓDIGO?', '#fff', 250);
  });
  add(at(3, 'nadie'), (t, u) => {
    tienda(u, { certEn: [.05, 1.012, .1] }); actua(empleado, u, [{ en: [.12, -.55], giro: -.2, cara: cara('triste'), cabeza: [0, .3, 0] }, { t: .35, cabeza: [0, -.3, 0] }, { t: .7, cabeza: [0, .3, 0] }, { t: 1.05, cabeza: [0, -.25, 0] }, { t: 1.4, cabeza: [0, 0, 0], gesto: 'encoger hombros', dura: 1.4 }]);
    actua(hija, u, [{ en: [-.45, .05], giro: 1.0, cara: cara('susto') }]);
    acercar(u, enc([-.14, 1.3, -.1], 'primer', { az: -6, d: 3.9 }), 3); titular(u, 'NADIE LO TIENE', '#ff7b7b', 250);
  });
  add(at(3, 'porque'), (t, u) => {
    tienda(u, { certEn: [.05, 1.012, .1] }); actua(hija, u, [{ en: [-.42, .1], giro: .9, cara: cara('triste'), cabeza: [.25, 0, 0] }]);
    actua(empleado, u, [{ en: [.22, -.55], giro: -.55, cara: cara('triste') }]);
    alejar(u, enc([-.1, 1.15, -.1], 'medio', { d: 4.2, az: -10 }), 2.5);
  });
  // 4 · cobros
  add(at(4, 'y'), (t, u) => { pantallaCerca(u, 'cobros', u / 2.6, { luz: 'noche', fondo: fNoche, d: .86 }); titular(u, 'SIGUEN COBRANDO', '#ff7b7b', 180, 72); });
  add(at(4, 'cada'), (t, u) => {
    const n = Math.min(12, 5 + Math.floor(u * 9)), ms = monedas.slice(0, n);
    sala({ fondo: fNoche, luz: 'noche', estado: 'cobros', k: 1, extra: ms, x: -.15, z: .02, marcos: false });
    ms.forEach((m, i) => { const c = i % 3, f = Math.floor(i / 3); m.position.set(.03 + c * .095 + Math.sin(i * 7) * .006, Y + f * .0145, .12 + Math.cos(i * 5) * .006); });
    acercar(u, enc([.02, .89, .08], 'detalle', { d: 2.3, el: 18 }), 2.8); titular(u, 'CADA MES', '#ffe25c', 250);
  });
  add(at(4, 'aunque'), (t, u) => {
    sala({ fondo: fNoche, luz: 'noche', estado: 'cobros', k: 1, x: .1 }); actua(mama, u, [{ en: [-.3, -.6], giro: .4, cara: cara('susto', 0, { mira: [.5, -.4] }), cabeza: [.2, .25, 0] }, { t: .8, gesto: 'manos a la cabeza', dura: 1.8 }]);
    acercar(u, enc([-.1, 1.2, -.3], 'medio', { d: 2.7 }), 2.5);
  });
  // 5 · se arregla hoy
  add(at(5, 'todo'), (t, u) => {
    sala({ fondo: fCuarto, luz: 'manana', estado: 'bloqueo', x: .1 }); actua(mama, u, [{ en: [-.3, -.6], giro: .3, cara: cara('feliz', habla(t)) }, { t: .3, gesto: 'contar con los dedos', hasta: 1, dura: 2 }]);
    golpe(u, enc([-.08, 1.18, -.2], 'medio', { d: 2.8 })); titular(u, 'SE ARREGLA HOY', '#7be0a0', 250);
  });
  add(at(5, 'sin'), (t, u) => {
    sala({ fondo: fCuarto, luz: 'manana', x: .1, extra: [candado] }); candado.position.set(-.05, Y, .15);
    actua(mama, u, [{ en: [-.3, -.6], giro: .3, cara: cara('picaro', habla(t)) }, { t: .2, gesto: 'rechazar', dura: 1.8 }]);
    acercar(u, enc([-.06, 1.12, -.2], 'medio', { d: 3.3, az: -6 }), 2.5); titular(u, 'SIN DAR TU CÓDIGO', '#fff', 250, 68);
  });
  // 6 · iPhone
  const cerca = (estado, ka, kb, dur, o, txt, col, tam = 72) => (t, u) => { pantallaCerca(u, estado, lerp(ka, kb, cl(u / dur)), o); if (txt) titular(u, txt, col, 180, tam); };
  add(at(6, 'si'), cerca('ajustes', .1, .3, 1.5, { luz: 'manana', fondo: fCuarto }, 'EN IPHONE', '#8fd0ff'));
  add(at(6, 'toca'), cerca('ajustes', .35, .55, 1.4, { luz: 'manana', fondo: fCuarto, d: .82, az: -8 }, 'TU NOMBRE', '#ffe25c'));
  add(at(6, 'agrega'), cerca('ajustes', .65, 1, 2.2, { luz: 'manana', fondo: fCuarto, az: 8 }, 'CONTACTO DE LEGADO', '#7be0a0', 62));
  add(at(6, 'que'), cerca('llave', 0, 1, 1, { luz: 'manana', fondo: fCuarto, mov: golpe }, 'UNA LLAVE ESPECIAL', '#ffe25c', 62));
  // 7 · qué recibe
  add(at(7, 'con'), (t, u) => {
    mundo({ luz: 'manana', fondo: fSala, ver: [suelo, mesa, sobre, cert] });
    sobre.position.set(-.125, 1.0, .1); sobre.rotation.set(-.15, .1, .04 + Math.sin(u) * .01); cert.position.set(.12, 1.02, .06); cert.rotation.set(-.12, -.15, -.04);
    mesa.position.set(0, 0, 0); apoya(sobre, Y); apoya(cert, Y);
    acercar(u, enc([0, Y + .12, .1], 'detalle', { d: 1.95, el: 6 }), 2.6); titular(u, 'LLAVE + CERTIFICADO', '#fff', 230, 62);
  });
  add(at(7, 'ella'), (t, u) => {
    sala({ fondo: fSala, estado: 'nube', k: .3 + u * .3, x: .1 }); hijaMesa(u, [{ cara: cara('feliz', 0, { mira: [.5, -.4] }), cabeza: [.15, .25, 0] }]);
    acercar(u, enc([-.05, 1.12, -.2], 'medio', { d: 2.6, az: -8 }), 2.8);
  });
  add(at(7, 'fotos'), cerca('nube', .3, 1, 2.6, { d: .9 }, 'LO DE LA NUBE', '#8fd0ff'));
  // 8 · lo que no
  add(at(8, 'eso'), cerca('no', .1, .4, 1.4, { luz: 'noche', fondo: fNoche, mov: golpe }, 'OJO', '#ff7b7b', 100));
  add(at(8, 'contraseñas'), (t, u) => {
    sala({ fondo: fNoche, luz: 'noche', estado: 'no', k: 1, x: -.16, extra: [tarj, candado], marcos: false });
    tarj.position.set(.07, Y, .12); tarj.rotation.set(-.2, -.25, 0); tarj.scale.setScalar(2); apoya(tarj, Y); candado.position.set(.23, Y, .14); candado.rotation.y = -.3;
    acercar(u, enc([.02, .9, .1], 'detalle', { d: 2.3, el: 10 }), 2.5); titular(u, 'NI CLAVES NI TARJETAS', '#ff7b7b', 250, 58);
  });
  add(at(8, 'banco'), (t, u) => {
    sala({ fondo: fTienda, luz: 'manana', estado: 'no', k: 1, x: -.13, extra: [carpeta], marcos: false }); carpeta.position.set(.12, Y, .16); carpeta.rotation.y = -.15;
    golpe(u, enc([0, .87, .15], 'detalle', { d: 1.95, el: 6 })); titular(u, 'EL BANCO, APARTE', '#ffe25c', 250, 68);
  });
  // 9 · Android
  add(at(9, 'si'), (t, u) => {
    sala({ fondo: fCuarto, luz: 'manana', estado: 'google', k: .02, x: .1 }); actua(mama, u, [{ en: [-.3, -.6], giro: .35, cara: cara('calma', habla(t)) }, { t: .2, gesto: 'señalar', a: [.14, .93, .1], lado: 'I', dura: 2 }]);
    acercar(u, enc([-.05, 1.12, -.2], 'medio', { d: 2.8, az: 8 }), 2.8); titular(u, 'EN ANDROID', '#7be0a0', 250);
  });
  add(at(9, 'administrador'), cerca('google', .05, .2, 1.6, { luz: 'manana', fondo: fCuarto, d: .86 }, 'CUENTAS INACTIVAS', '#8fd0ff', 62));
  add(at(9, 'elige'), cerca('google', .2, 1, 2, { luz: 'manana', fondo: fCuarto, az: -9 }, 'HASTA 10 PERSONAS', '#ffe25c', 62));
  // 10 · plazo
  add(at(10, 'cuando'), (t, u) => {
    sala({ fondo: fSala, estado: 'google', k: 1, x: .2, extra: [calen], marcos: false }); calen.position.set(-.1, Y, .06); calen.rotation.y = .2; calen.poner(String(1 + Math.min(2, Math.floor(u / .7))), 'meses');
    acercar(u, enc([.04, .91, .06], 'detalle', { d: 2.25, el: 8 }), 3); titular(u, 'TÚ MARCAS EL PLAZO', '#fff', 250, 64);
  });
  add(at(10, 'esas'), cerca('comparte', .1, 1, 2.2, {}, 'ELLAS RECIBEN', '#7be0a0'));
  // 11 · dos años
  add(at(11, 'y'), (t, u) => {
    sala({ fondo: fNoche, luz: 'noche', estado: 'bloqueo', x: .2, extra: [calen], marcos: false }); calen.position.set(-.1, Y, .06); calen.rotation.y = .2;
    calen.poner(String(Math.min(2, 1 + Math.floor(u / 1.4))), u < 1.4 ? 'año' : 'años');
    acercar(u, enc([.04, .91, .06], 'detalle', { d: 2.3, el: 8, az: -8 }), 3); titular(u, 'SIN PLAN', '#ff7b7b', 250);
  });
  add(at(11, 'google'), (t, u) => {
    sala({ fondo: fNoche, luz: 'noche', x: .1 }); actua(mama, u, [{ en: [-.3, -.6], giro: .35, cara: cara('triste', 0, { mira: [.5, -.3] }), cabeza: [.22, .2, 0] }, { t: .8, cabeza: [-.05, -.1, .1], inclina: .1 }, { t: 1.4, gesto: 'manos a la cabeza', dura: 1.6 }, { t: 1.6, cabeza: [.3, .3, -.05], inclina: 0 }, { t: 2.4, cabeza: [.1, 0, .08], inclina: .1 }, { t: 3, cabeza: [-.1, .2, -.08], inclina: 0, cara: cara('susto') }, { t: 3.6, cabeza: [.25, .25, 0], cara: cara('triste') }]);
    orbitar(u, enc([-.08, 1.15, -.2], 'medio', { d: 2.7 }), 20, 3); titular(u, 'PUEDE BORRARSE', '#ff7b7b', 250, 74);
  });
  add(at(11, 'con'), (t, u) => { sala({ fondo: fNoche, luz: 'noche', estado: 'fotos', k: 1 - cl(u / 1.6), x: 0, z: .1, marcos: false }); alejar(u, enc([0, Y + .18, .1], 'detalle', { d: 1.05 }), 1.6); });
  // 12 · cierre
  add(at(12, 'así'), (t, u) => {
    sala({ fondo: fNoche, luz: 'noche', estado: 'llave', x: .1 }); actua(mama, u, [{ en: [-.3, -.6], giro: .35, cara: cara('feliz', habla(t)) }, { t: .4, gesto: 'pensar', dura: 1.4 }]);
    acercar(u, enc([-.05, 1.12, -.2], 'medio', { d: 2.8 }), 2.8); titular(u, 'HOY', '#ffe25c', 250, 110);
  });
  add(at(12, 'dile'), (t, u) => {
    mundo({ luz: 'atardecer', fondo: fNoche, ver: [suelo, sobre] });
    const I = [-.3, .0], D = [.34, .0];
    mama.marco.visible = true; lleva(mama, u, sobre, [-.02, 1.15, .1], .25, [{ en: [-.3, -.04], giro: 1.0, cara: cara('feliz', habla(t)) }]);
    actua(hija, u, [{ en: [.42, .06], giro: -.95, cara: cara('feliz') }, { t: 1.2, cara: cara('risa') }]);
    acercar(u, enc([.05, 1.25, 0], 'medio', { d: 3.7 }), 3);
  });
  add(at(12, 'dónde'), (t, u) => {
    mundo({ luz: 'atardecer', fondo: fNoche, ver: [suelo, mesa, sobre] });
    sobre.position.set(0, Y, .15); sobre.rotation.set(-.18, 0, 0); apoya(sobre, Y);
    golpe(u, enc([0, Y + .08, .15], 'detalle', { d: .85, el: 12 })); titular(u, 'AQUÍ ESTÁ LA LLAVE', '#fff', 300, 62);
  });
  add(at(12, 'tus'), (t, u) => {
    sala({ fondo: fSala, estado: 'fotos', k: 1, x: .1 }); hijaMesa(u, [{ cara: cara('feliz', 0, { mira: [.5, -.4] }), cabeza: [.15, .25, 0] }, { t: .8, cabeza: [-.1, .05, .1], cara: cara('risa') }, { t: 1.6, cabeza: [.2, .3, -.05], inclina: .12 }, { t: 2.4, cabeza: [-.05, 0, .05], inclina: 0 }, { t: 3.2, cabeza: [.15, .2, 0], inclina: .08 }, { t: 4, cabeza: [-.1, 0, -.08] }]);
    alejar(u, enc([-.05, 1.1, -.2], 'medio', { d: 3.1 }), 4); titular(u, 'COMPÁRTELO', '#ffe25c', 250, 96);
  });
}
