// GENERADO por --paso=montar desde proyectos/<id>/planos.json: corrige allí y repite el paso.

import { crearRio, crearMar, crearBarco, crearBote, crearCubierta, crearLaboratorio, crearPlato, crearMuelle, crearMapa, crearBajoAgua, crearNoticia, crearFondo, crearSalpicon, crearBaltic, placaHielo } from '../../utileria/escenarios.js';
const VIDEO = { fondo: 10335428, ambiente: [11192552, 4204058], principal: 16767408, contraluz: [2934015, 16751162], ella: {  }, el: {  }, foto: {  } };
let adam, capitan, marinero, bombero, bombero2, sra, don, joven, vecina, chico, nena, perro, hielo, barco, bote, plato, agua, mapa, noticia;
/** Pieza hecha deprisa para este video: el motor la remata (cantos, material, sombra) y `--paso=pulir` la apunta para otra sesión. */
const rapida = (p) => { (p.marco || p.grupo || p.g || p).userData.rapida = true; return p; };
const PI = Math.PI;
let RIO, NOCHE, MAR, GRIS, CUB, LAB, MUELLE, BAJO, MAPA, NOTI;
const sv = (u, d = 1, d0 = 0) => ss(0, 1, cl((u - d0) / d));
const mez = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const enc3 = (a) => pz.encuadreDe({ pos: a[0], mira: a[1], fov: a[2] || 30 });
const cine = (u, dur, a, b = a) => { CINE = () => toma(u, enc3(a), enc3([b[0], b[1], b[2] || a[2]]), dur); };
const can = (t, p, giro = 0, q = {}) => { perro.grupo.position.set(...p); perro.grupo.rotation.set(0, giro, 0); perro.poner(t, q); perro.grupo.updateMatrixWorld(true); };
const isla = (t, x, y, z, giro = 0, q = { sentado: 1 }, gh = 0) => { const b = Math.sin(t * 1.7) * .014; hielo.position.set(x, y + b, z); hielo.rotation.set(Math.sin(t * 1.3) * .012, gh, Math.sin(t * 1.1) * .016); can(t, [x, y + b, z], giro, q); };
const cuello = () => perro.huesos.cuello.getWorldPosition(new T.Vector3()).toArray();
let CINE = null; const camAuto = camaraPlano; camaraPlano = (u, c, o, casa) => { if (!CINE) return camAuto(u, c, o, casa); const f = CINE; CINE = null; f(); };
const llevar = (h, k = 1) => { const n = cuello(), p = perro.grupo.position; p.set(p.x + (h[0] - n[0]) * k, p.y + (h[1] - n[1]) * k, p.z + (h[2] - n[2]) * k); perro.grupo.updateMatrixWorld(true); };
async function escenario() {
  ELENCO.adam = adam = persona({ nombre: "adam", base: "hombre", ropa: "overol", colores: { ropa: "#f0621f", camisa: "#2c3a55" }, gorro: { tipo: "gorra", color: "#1d3b6e" }, pelo: "#5a3b22", piel: "#d9a37c" });
  ELENCO.capitan = capitan = persona({ nombre: "capitan", base: "hombre", ropa: "sueter", colores: { ropa: "#22365f", pantalon: "#1d222b" }, gorro: { tipo: "gorra", color: "#f3f1ea" }, pelo: "#b9b4ab", barba: 1, bigote: true, piel: "#cf9672" });
  ELENCO.marinero = marinero = persona({ nombre: "marinero", base: "hombre", ropa: "sueter", colores: { ropa: "#2f7a6a" }, pelo: "#241a14", peinado: "corto", piel: "#b57f5c" });
  ELENCO.bombero = bombero = persona({ nombre: "bombero", base: "hombre", ropa: "overol", colores: { ropa: "#2b3348", camisa: "#e8b12a" }, gorro: { tipo: "casco", color: "#e8b12a" }, piel: "#d9a37c" });
  ELENCO.bombero2 = bombero2 = persona({ nombre: "bombero2", base: "hombre", ropa: "overol", colores: { ropa: "#2b3348", camisa: "#e8b12a" }, gorro: { tipo: "casco", color: "#d8392c" }, piel: "#b57f5c", bigote: true });
  ELENCO.sra = sra = persona("madre"); sra.nombre = 'sra';
  ELENCO.don = don = persona({ nombre: "don", base: "abuelo", ropa: "sueter", colores: { ropa: "#6d4a7a" } });
  ELENCO.joven = joven = persona("amiga"); joven.nombre = 'joven';
  ELENCO.vecina = vecina = persona("suegra"); vecina.nombre = 'vecina';
  ELENCO.chico = chico = persona({ nombre: "chico", base: "hombre", ropa: "sudadera", colores: { ropa: "#c94f3d" }, pelo: "#2b1c12" });
  ELENCO.nena = nena = persona({ nombre: "nena", base: "nina", ropa: "vestido", colores: { ropa: "#e0a82e" } });
  ELENCO.perro = perro = pieza(rapida(crearBaltic()));
  ELENCO.hielo = hielo = pieza(rapida(placaHielo(.85)));
  ELENCO.barco = barco = pieza(rapida(crearBarco().grupo));
  ELENCO.bote = bote = pieza(rapida(crearBote().grupo));
  ELENCO.plato = plato = pieza(rapida(crearPlato().grupo));
  ELENCO.agua = agua = pieza(rapida(crearSalpicon()));
  ELENCO.mapa = mapa = pieza(rapida((MAPA = crearMapa())));
  ELENCO.noticia = noticia = pieza(rapida((NOTI = crearNoticia())));
  ELENCO._rio = { rapido: true, fondo: "#cfe0ea", ver: [pieza(rapida((RIO = crearRio())))] };
  ELENCO._rioNoche = { rapido: true, fondo: "#0b1530", ver: [pieza(rapida((NOCHE = crearRio({ noche: true }))))] };
  ELENCO._mar = { rapido: true, fondo: "#cfdde6", ver: [pieza(rapida((MAR = crearMar({ costa: true }))))] };
  ELENCO._gris = { rapido: true, fondo: "#b5c2cc", ver: [pieza(rapida((GRIS = crearMar({ hora: 'gris' }))))] };
  ELENCO._cubierta = { rapido: true, fondo: "#e8b99a", ver: [pieza(rapida((CUB = crearCubierta())))] };
  ELENCO._lab = { rapido: true, fondo: "#2c4a50", ver: [pieza(rapida((LAB = crearLaboratorio())))] };
  ELENCO._muelle = { rapido: true, fondo: "#d8e4ea", ver: [pieza(rapida((MUELLE = crearMuelle())))] };
  ELENCO._bajo = { rapido: true, fondo: "#0a3048", ver: [pieza(rapida((BAJO = crearBajoAgua())))] };
  ELENCO._mesa = { rapido: true, fondo: "#3a281b", ver: [pieza(rapida(crearFondo('#20150f', '#3a281b', '#3a281b')))] };
  ELENCO._estudio = { rapido: true, fondo: "#0b1330", ver: [pieza(rapida(crearFondo()))] };
}
function ocultar() {}
function planos({ at, add }) {
  // 1. Un barco navega entre hielo en el mar
  add(at(1), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [], cosas: [{ cosa: "barco" }], camara: { a: ["barco"], tam: "amplio", az: 1, el: 8, mov: "acercar", dur: 2.69 }, titulo: [{ texto: "UN PERRO EN EL HIELO", y: 250, tam: 78, t: 0 }] }, () => { MAR.poner(t); barco.position.set(-2.6 + u * .85, -.08 + Math.sin(t * 1.2) * .03, -8); barco.scale.setScalar(.62);
    cine(u, 3, [[0, 3.4, 13], [-.2, .4, -8], 34], [[-.4, 2.6, 10], [-.3, .5, -8], 34]); }));
  // 2. Alguien a bordo ve algo a lo lejos y lo señala
  add(at(1, 'alguien'), (t, u) => escenaDe(t, u, { lugar: "cubierta", luz: "manana", personas: [{ quien: "marinero", en: [-0.15, -0.9], cara: "calma", giro: 0.105 }], cosas: [], camara: { a: ["marinero"], tam: "medio", az: 6, el: 8, mov: "quieta", dur: 1 } }, () => { CUB.poner(t); gente(marinero, u, [{ en: [-.15, -.9], giro: .55, cara: cara('duda'), ve: [3, .6, -4] }, { t: .25, gesto: 'señalar', a: [3, .9, -4], lado: 'I' }]);
    cine(u, 2, [[.5, 1.75, 3.6], [0, 1.15, -.9], 34], [[.3, 1.7, 3.0], [0, 1.2, -.9], 34]); }));
  // 3. Sobre un trozo de hielo hay una mancha oscura
  add(at(1, 'mancha'), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "amplio", az: 0, el: 16, mov: "alejar", dur: 1.93 } }, () => { MAR.poner(t); barco.visible = false; isla(t, 0, 0, -3, 1.1, { tumbado: 1, dormido: 1, cola: 0 });
    cine(u, 2, [[0, 2.3, 5], [0, 0, -3], 28], [[0, 1.6, 2.4], [0, .05, -3], 28]); }));
  // 4. La mancha levanta la cabeza
  add(at(1, 'mancha', 2), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "primer", az: 12, el: 18, mov: "acercar", dur: 2.06 } }, () => { MAR.poner(t); barco.visible = false; const k = sv(u, .9, .35); isla(t, 0, 0, -3, .25, { tumbado: 1, dormido: 1 - k, mira: [0, 14 * k], orejas: k, cola: .3 * k, parpado: 1 - k });
    cine(u, 1.8, [[.45, 1.0, -.7], [0, .26, -2.9], 30], [[.25, .8, -1.2], [0, .34, -2.9], 30]); }));
  // 5. Es un perro solo en medio del mar
  add(at(1, 'perro'), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "medio", az: 9, el: 19, mov: "quieta", dur: 1 }, titulo: [{ texto: "¡ES UN PERRO!", y: 300, tam: 96 }] }, () => { MAR.poner(t); barco.visible = false; isla(t, 0, 0, -3, 0, { sentado: sv(u, .5), mira: [0, 6], orejas: .6, cola: .2 });
    cine(u, 1.6, [[.5, 1.3, .2], [0, .2, -3], 32], [[1.2, 3.6, 3.8], [0, .1, -3.2], 34]); }));
  // 6. Ocurrió de verdad, en enero de 2010
  add(at(2), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "primer", az: -32, el: 14, mov: "acercar", dur: 4.98 }, titulo: [{ texto: "ENERO DE 2010", y: 260, tam: 92 }], fuente: "Fuente: agencias AP y Reuters, 2010" }, () => { MAR.poner(t); barco.visible = false; isla(t, 0, 0, -3, -.5, { sentado: 1, mira: [18, 4], orejas: -.2, gesto: 'triste', fuerzaGesto: .5 });
    cine(u, 2.4, [[-1.5, 1.0, -.6], [0, .28, -3], 32], [[-.9, .9, -.7], [0, .3, -3], 32]); }));
  // 7. Dos días antes unos bomberos lo vieron pasar por un río
  add(at(2, 'bomberos'), (t, u) => escenaDe(t, u, { lugar: "rio", luz: "manana", personas: [{ quien: "bombero", en: [-2.5, 0.3], cara: "calma", giro: -2.858, ve: "bombero2", luego: [{ t: 0.43, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }, { t: 1.88, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }, { quien: "bombero2", en: [-2.85, -0.9], cara: "calma", giro: 0.284, ve: "bombero", luego: [{ t: 0.43, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }, { t: 2.08, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["bombero"], tam: "amplio", az: -148, el: 12, mov: "orbitar", dur: 2.66 } }, () => { RIO.poner(t); isla(t, .3, -.19, 1.2 - u * .55, -1.0, { sentado: 1, mira: [-20, 8], orejas: .5 });
    gente(bombero, u, [{ en: [-2.5, .3], giro: 1.2, cara: cara('sorpresa'), ve: perro.grupo.position.toArray() }, { t: .3, gesto: 'señalar', a: [.3, 0, .4] }]); gente(bombero2, u, [{ en: [-2.85, -.9], giro: 1.0, cara: cara('preocupado'), ve: [.3, .2, .4] }]);
    cine(u, 3.2, [[1.9, 2.8, 9.3], [-1.1, .6, -.6], 40], [[1.6, 2.5, 8.4], [-1.1, .65, -.6], 40]); }));
  // 8. El río estaba a cien kilómetros del mar
  add(at(2, 'cien'), (t, u) => escenaDe(t, u, { lugar: "mesa", luz: "banco", personas: [], cosas: [{ cosa: "mapa" }], camara: { a: ["mapa"], tam: "medio", az: 0, el: 35, mov: "alejar", dur: 1.59 } }, () => { MAPA.recorrer(0, t); MAPA.r24.visible = false;
    cine(u, 2.4, [[0, 2.6, 4.7], [0, 0, 1.0], 34], [[0, 5.6, 5.0], [0, 0, -.1], 36]); }));
  // 9. Los bomberos le lanzan una cuerda para sacarlo
  add(at(3), (t, u) => escenaDe(t, u, { lugar: "rio", luz: "manana", personas: [{ quien: "bombero", en: [-2.25, 0.55], cara: "calma", giro: -2.727, ve: "bombero2", luego: [{ t: 0.43, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }, { quien: "bombero2", en: [-2.8, -0.7], cara: "calma", giro: 0.415, ve: "bombero", luego: [{ t: 0.43, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["bombero"], tam: "amplio", az: -141, el: 12, mov: "acercar", dur: 1.48 } }, () => { RIO.poner(t); isla(t, .25, -.19, .5 - u * .22, -1.15, { sentado: 1, mira: [-10, 4], orejas: .3 });
    const k = sv(u, .8, .15), mano = [-1.72, 1.2, .72]; gente(bombero, u, [{ en: [-2.25, .55], giro: 1.35, cara: cara('esfuerzo'), inclina: .15, manoD: { en: mano, pose: 'puño' } }]); gente(bombero2, u, [{ en: [-2.8, -.7], giro: 1.1, cara: cara('preocupado'), ve: [.3, 0, .2] }]);
    RIO.cuerda(mano, mez(mano, [-.8, -.31, .6], k), .35 * (1 - k * .5));
    cine(u, 2.2, [[1.1, 2.1, 7.8], [-1.05, .6, .3], 38], [[.95, 2.0, 7.0], [-1.05, .6, .3], 38]); }));
  // 10. El hielo gira y no se queda quieto
  add(at(3, 'hielo'), (t, u) => escenaDe(t, u, { lugar: "rio", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "medio", az: 27, el: 22, mov: "grua", dur: 2.2 } }, () => { RIO.poner(t); const g = u * .75; isla(t, Math.sin(u * 2.2) * .18, -.19, .2, -.2 + g, { sentado: .35, mira: [-25 * Math.sin(u * 3), -8], orejas: -.8, gesto: 'sorpresa', fuerzaGesto: .5 }, g);
    cine(u, 2, [[1.5, 1.5, 3.2], [0, .12, .2], 34], [[.6, 1.7, 3.1], [0, .12, .2], 34]); }));
  // 11. El perro se aleja río abajo y los bomberos se quedan atrás
  add(at(3, 'río'), (t, u) => escenaDe(t, u, { lugar: "rio", luz: "manana", personas: [{ quien: "bombero", en: [-1.95, 1.1], cara: "calma", giro: -2.707, ve: "bombero2" }, { quien: "bombero2", en: [-2.6, -0.3], cara: "calma", giro: 0.435, ve: "bombero" }], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["bombero"], tam: "amplio", az: -150, el: 11, mov: "quieta", dur: 1 } }, () => { RIO.poner(t); isla(t, .2, -.19, -1.5 - u * 2.6, .15, { sentado: 1, mira: [0, 10], orejas: -.5, gesto: 'triste' });
    gente(bombero, u, [{ en: [-1.95, 1.1], giro: 2.5, cara: cara('decepcion') }, { t: .35, gesto: 'manos a la cabeza' }]); gente(bombero2, u, [{ en: [-2.6, -.3], giro: 2.4, cara: cara('triste'), ve: [.2, .2, -6] }]);
    cine(u, 2.4, [[.6, 3.3, 10.8], [-.75, .7, -2.2], 42], [[.55, 3.5, 10.2], [-.7, .55, -3.4], 42]); }));
  // 12. Cae la noche y hace quince grados bajo cero
  add(at(3, 'noches'), (t, u) => escenaDe(t, u, { lugar: "rioNoche", luz: "noche", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "medio", az: 18, el: 27, mov: "quieta", dur: 1 }, titulo: [{ texto: "-15 °C", y: 330, tam: 150, color: "#cdeaff", t: 0.5 }] }, () => { NOCHE.poner(t); isla(t, 0, -.19, .3 - u * .2, .35, { tumbado: 1, mira: [0, -6], orejas: -.7, gesto: 'triste', cola: 0 });
    cine(u, 2, [[1.3, 2.2, 4.2], [0, .1, .2], 34], [[.9, 1.3, 2.9], [0, .15, .2], 34]); }));
  // 13. Tiembla de frío sobre el hielo
  add(at(3, 'quince'), (t, u) => escenaDe(t, u, { lugar: "rioNoche", luz: "noche", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "primer", az: 15, el: 12, mov: "alejar", dur: 1.69 } }, () => { NOCHE.poner(t); const tiembla = Math.sin(t * 38) * .006; isla(t, 0, -.19, 0, .15, { sentado: 1, mira: [0, -4], orejas: -1, gesto: 'triste', cola: 0 }); perro.grupo.position.x += tiembla;
    cine(u, 2.4, [[.45, .7, 1.75], [0, .34, .1], 32], [[.28, .62, 1.4], [0, .38, .1], 32]); }));
  // 14. El río termina y el hielo sale al mar
  add(at(4), (t, u) => escenaDe(t, u, { lugar: "mesa", luz: "banco", personas: [], cosas: [{ cosa: "mapa" }], camara: { a: ["mapa"], tam: "medio", az: 0, el: 44, mov: "acercar", dur: 3.14 } }, () => { const k = .3 + .62 * sv(u, 2.6); MAPA.recorrer(k, t); MAPA.r100.visible = false; MAPA.r24.visible = false; const f = MAPA.ficha.position;
    cine(u, 3, [[f.x * .5, 2.7, f.z + 2.7], [f.x * .5, 0, f.z - .1], 36]); }));
  // 15. Ya está a veinticuatro kilómetros de tierra
  add(at(4, 'veinticuatro'), (t, u) => escenaDe(t, u, { lugar: "mesa", luz: "banco", personas: [], cosas: [{ cosa: "mapa" }], camara: { a: ["mapa"], tam: "medio", az: 6, el: 42, mov: "grua", dur: 2.12 }, titulo: [{ texto: "24 km MAR ADENTRO", y: 270, tam: 76 }] }, () => { MAPA.recorrer(.94 + .06 * sv(u, 2), t); MAPA.r100.visible = false; MAPA.r24.visible = true;
    cine(u, 2.6, [[.4, 2.4, .9], [.1, 0, -1.75], 34], [[.2, 3.6, 1.6], [0, 0, -1.55], 34]); }));
  // 16. Está solo, rodeado de agua por todas partes
  add(at(4, 'pero'), (t, u) => escenaDe(t, u, { lugar: "gris", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "primer", az: 7, el: 20, mov: "acercar", dur: 1.7 } }, () => { GRIS.poner(t); isla(t, 0, 0, -3, 2.5, { sentado: 1, mira: [-40, 0], orejas: -.4 });
    cine(u, 2, [[.3, 1.2, -.4], [0, .25, -3], 32], [[.6, 3.2, 3.6], [0, .1, -3.4], 34]); }));
  // 17. Lo sorprendente todavía está por venir
  add(at(4, 'después'), (t, u) => escenaDe(t, u, { lugar: "gris", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "primer", az: -15, el: 15, mov: "orbitar", dur: 1.37 }, titulo: [{ texto: "¿Y DESPUÉS?", y: 300, tam: 92 }] }, () => { GRIS.poner(t); isla(t, 0, 0, -3, .1, { sentado: 1, parpado: 0, mira: [22 * sv(u, .4), 12], orejas: 1, gesto: 'sorpresa', fuerzaGesto: .6 });
    cine(u, 1.6, [[-.5, .95, -1.05], [0, .42, -2.9], 30], [[-.3, .85, -1.35], [0, .45, -2.9], 30]); }));
  // 18. En el barco el capitán y el mecánico no saben qué es
  add(at(5), (t, u) => escenaDe(t, u, { lugar: "cubierta", luz: "manana", personas: [{ quien: "capitan", en: [-0.42, -1.1], cara: "calma", giro: 1.851, ve: "adam", luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }] }, { quien: "adam", en: [0.45, -1.35], cara: "calma", giro: -1.291, ve: "capitan", luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }], cosas: [], camara: { a: ["capitan"], tam: "medio", az: 106, el: 7, mov: "alejar", dur: 2 } }, () => { CUB.poner(t); gente(capitan, u, [{ en: [-.42, -1.1], giro: .25, cara: cara('duda'), ve: [1, .4, 4] }, { t: .2, gesto: 'pensar', lado: 'D' }]); gente(adam, u, [{ en: [.45, -1.35], giro: -.2, cara: cara('duda'), ve: capitan }, { t: .7, gesto: 'encoger hombros' }]);
    cine(u, 2.2, [[0, 1.75, 3.7], [0, 1.18, -1.2], 32], [[0, 1.7, 3.1], [0, 1.25, -1.2], 32]); }));
  // 19. De lejos parece una foca acostada
  add(at(5, 'perro'), (t, u) => escenaDe(t, u, { lugar: "gris", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "medio", az: 0, el: 14, mov: "acercar", dur: 2.16 }, titulo: [{ texto: "¿UNA FOCA?", y: 330, tam: 96 }] }, () => { GRIS.poner(t); isla(t, 0, 0, -3, 1.57, { tumbado: 1, dormido: .7, cola: 0, orejas: -1 });
    cine(u, 1.6, [[0, 1.7, 3.2], [0, .1, -3], 24], [[.2, 1.6, 2.9], [0, .1, -3], 23]); }));
  // 20. Al acercarse ven las orejas: es un perro
  add(at(5, 'cuando'), (t, u) => escenaDe(t, u, { lugar: "gris", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }], camara: { a: ["hielo"], tam: "primer", az: 13, el: 19, mov: "grua", dur: 1.34 }, titulo: [{ texto: "¡UN PERRO!", y: 300, tam: 100 }] }, () => { GRIS.poner(t); const k = sv(u, .5, .1); isla(t, 0, 0, -3, .2, { tumbado: 1 - k, sentado: k, mira: [0, 10 * k], orejas: k, cola: .9 * k });
    cine(u, 1.8, [[.6, 1.2, -.5], [0, .3, -3], 30], [[.3, .95, -.9], [0, .38, -3], 30]); }));
  // 21. La tripulación baja un bote al agua
  add(at(5, 'bajaron'), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [{ quien: "adam", en: [0.35, -3.2], cara: "calma", giro: 0.157, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }] }], cosas: [{ cosa: "barco" }, { cosa: "bote" }], camara: { a: ["adam"], tam: "amplio", az: 9, el: 10, mov: "acercar", dur: 1.87 } }, () => { MAR.poner(t); barco.visible = true; barco.position.set(-1.1, -.08, -5.6); barco.scale.setScalar(.8); hielo.visible = false; perro.grupo.visible = false;
    const y = 1.7 - 1.7 * sv(u, 1.8); bote.position.set(.35, y, -3.2); bote.rotation.set(0, .15, 0); gente(adam, u, [{ en: [.35, -3.2], giro: .25, cara: cara('determinado'), ve: 'camara' }]); raizDe(adam).position.y = y;
    cine(u, 2, [[1.3, 2.3, 4.6], [0, .75, -4], 38], [[1.0, 2.0, 3.6], [.1, .65, -3.8], 38]); }));
  // 22. El perro resbala y cae al agua helada
  add(at(6), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [], cosas: [{ cosa: "hielo" }, { cosa: "perro" }, { cosa: "bote" }, { cosa: "agua" }], camara: { a: ["hielo"], tam: "medio", az: 14, el: 20, mov: "orbitar", dur: 1.6 } }, () => { MAR.poner(t); perro.grupo.visible = true; barco.visible = false; bote.visible = false; hielo.visible = true; const k = sv(u, .6, .85);
    hielo.position.set(0, 0, -3); hielo.rotation.set(0, 0, -.22 * k); can(t, [.25 + 1.2 * k, .0 - .55 * k + Math.sin(PI * k) * .42, -2.85], 1.45, { sentado: 1 - sv(u, .4, .2), orejas: -1, gesto: 'sorpresa', cola: 0, avance: u * .9, trote: .4 });
    agua.grupo.position.set(1.45, -.13, -2.85); agua.poner(cl((u - 1.3) / .8));
    cine(u, 2.4, [[1.4, 1.5, .8], [.45, .12, -2.9], 36], [[1.5, 1.3, .4], [.6, .05, -2.9], 36]); }));
  // 23. Se hunde debajo del casco del barco
  add(at(6, 'desapareció'), (t, u) => escenaDe(t, u, { lugar: "bajo", luz: "manana", personas: [], cosas: [{ cosa: "perro" }], camara: { a: ["perro"], tam: "medio", az: 3, el: 2, mov: "alejar", dur: 2.64 } }, () => { const x = -.15 - .45 * sv(u, 1.4), y = -.55 - .75 * sv(u, 1.3) + .3 * sv(u, .8, 1.5); BAJO.poner(t, { x: x + .5, y }); can(t, [x, y - .4, 0], 1.3, { avance: u * 1.3, trote: .6, orejas: -1, gesto: 'sorpresa', cola: 0 }); perro.grupo.rotation.set(-.25, 1.3, 0, 'YXZ');
    cine(u, 3, [[.1, -.45, 5.6], [-.15, -.6, 0], 32], [[0, -.6, 4.6], [-.2, -.75, 0], 32]); }));
  // 24. Adam, el mecánico, llega en el bote
  add(at(6, 'adam'), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [{ quien: "adam", en: [-0.1, -2.9], cara: "calma", giro: 0.262, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }], cosas: [{ cosa: "hielo" }, { cosa: "perro" }, { cosa: "bote" }, { cosa: "agua" }], camara: { a: ["adam"], tam: "medio", az: 15, el: 18, mov: "acercar", dur: 1.6 }, titulo: [{ texto: "ADAM, EL MECÁNICO", y: 260, tam: 74 }] }, () => { MAR.poner(t); barco.visible = false; hielo.visible = false; bote.visible = true; const k = sv(u, 1.2); bote.position.set(-.95 + .65 * k, Math.sin(t * 2) * .02, -2.9); bote.rotation.set(0, 0, 0);
    can(t, [1.75, -.5 + Math.sin(t * 3) * .03, -2.75], -1.45, { sentado: .5, mira: [0, 14], orejas: -.6, cola: 0 });
    gente(adam, u, [{ en: [-.75 + .65 * k, -2.9], giro: 1.15, sienta: .28, cara: cara('determinado'), ve: perro.cabezaEn().toArray() }]);
    cine(u, 2, [[2.0, 2.6, 3.8], [.1, .5, -2.85], 34], [[1.8, 2.3, 2.9], [.25, .5, -2.85], 34]); }));
  // 25. Lo agarra por la piel del cuello
  add(at(6, 'agarró'), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [{ quien: "adam", en: [-0.1, -2.9], cara: "calma", giro: 0.017, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }] }], cosas: [{ cosa: "hielo" }, { cosa: "perro" }, { cosa: "bote" }, { cosa: "agua" }], camara: { a: ["adam"], tam: "primer", az: 1, el: 13, mov: "grua", dur: 1.66 } }, () => { MAR.poner(t); barco.visible = false; hielo.visible = false; bote.position.set(-.2, Math.sin(t * 2) * .02, -2.9);
    can(t, [1.6, -.3 + Math.sin(t * 3) * .02, -2.82], -1.55, { sentado: .5, mira: [0, 10], orejas: -.8, cola: 0 }); const k = sv(u, .5); llevar([.92, .66, -2.62], k); const n = cuello();
    gente(adam, u, [{ en: [.42, -2.85], giro: 1.45, sienta: .3, inclina: .45, cara: cara('esfuerzo'), manoD: { en: mez([.82, .9, -2.6], [n[0] - .05, n[1] + .06, n[2] + .04], k), pose: 'puño' }, ve: n }]);
    cine(u, 2.2, [[.9, 1.35, .45], [.82, .6, -2.75], 40], [[.85, 1.2, .1], [.82, .62, -2.75], 40]); }));
  // 26. Lo saca del agua y lo sube al bote
  add(at(6, 'subió'), (t, u) => escenaDe(t, u, { lugar: "mar", luz: "manana", personas: [{ quien: "adam", en: [-0.1, -2.9], cara: "calma", giro: -0.14 }], cosas: [{ cosa: "hielo" }, { cosa: "perro" }, { cosa: "bote" }, { cosa: "agua" }], camara: { a: ["adam"], tam: "medio", az: -8, el: 19, mov: "quieta", dur: 1 } }, () => { MAR.poner(t); barco.visible = false; hielo.visible = false; bote.position.set(-.2, Math.sin(t * 2) * .02, -2.9); const k = sv(u, 1.0, .1);
    can(t, [1.12 - .7 * k, -.3 + .36 * k + Math.sin(PI * k) * .12, -2.82 + .02 * k], -1.55 + .9 * k, { sentado: .5 * (1 - k), mira: [0, 8], orejas: -.3 * (1 - k) + k * .6, cola: k }); const suelta = sv(u, .35, .95); llevar(mez([.92, .66, -2.62], [.34, .75, -2.55], k), 1 - suelta); const n = cuello();
    gente(adam, u, [{ en: [.42 - .48 * k, -2.85], giro: 1.45 - .9 * k, sienta: .3, inclina: .45 * (1 - k * .6), cara: cara(k > .6 ? 'alivio' : 'esfuerzo'), manoD: { en: [n[0] - .05, n[1] + .06, n[2] + .04], pose: 'puño' } }]);
    agua.grupo.position.set(1.1, -.13, -2.8); agua.poner(cl((u - .1) / 1.0));
    cine(u, 2, [[.2, 1.9, .8], [.45, .6, -2.8], 40], [[-.3, 1.8, .5], [.15, .65, -2.8], 40]); }));
  // 27. A bordo duerme sobre una manta
  add(at(7), (t, u) => escenaDe(t, u, { lugar: "lab", luz: "atardecer", personas: [], cosas: [{ cosa: "perro" }], camara: { a: ["perro"], tam: "medio", az: -24, el: 21, mov: "orbitar", dur: 2.16 } }, () => { can(t, [0, .05, -.35], .55, { dormido: 1, cola: 0 });
    cine(u, 2.4, [[-1.6, 1.7, 3.0], [0, .25, -.45], 32], [[-1.1, 1.3, 2.1], [0, .25, -.4], 32]); }));
  // 28. Desayuna salchichas con la tripulación
  add(at(7, 'desayunó'), (t, u) => escenaDe(t, u, { lugar: "lab", luz: "manana", personas: [{ quien: "marinero", en: [0.62, -0.95], cara: "calma", giro: 0.122, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }, { t: 1.69, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }], cosas: [{ cosa: "perro" }, { cosa: "plato" }], camara: { a: ["marinero"], tam: "medio", az: 7, el: 14, mov: "alejar", dur: 2.76 } }, () => { plato.position.set(.34, .02, .12); const b = sv(u, .5, .3) * (.75 + .25 * Math.sin(u * 9)); can(t, [-.22, .05, -.2], 1.05, { sentado: 1, olfatea: b, cola: 1.2, boca: .25 + .25 * Math.abs(Math.sin(u * 9)), gesto: 'alegre' });
    gente(marinero, u, [{ en: [.62, -.95], giro: -.4, cara: cara('risa'), ve: [-.1, .4, -.1] }, { t: 1.4, gesto: 'ofrecer', lado: 'D' }, { t: 2.2, cara: cara('feliz'), inclina: .14, cabeza: [.12, -.2, .08] }]);
    cine(u, 2.2, [[.7, 1.75, 3.9], [.15, .68, -.35], 34], [[.55, 1.6, 3.3], [.12, .65, -.35], 34]); }));
  // 29. Le ponen nombre: Baltic
  add(at(7, 'nombre'), (t, u) => escenaDe(t, u, { lugar: "lab", luz: "manana", personas: [], cosas: [{ cosa: "perro" }, { cosa: "plato" }], camara: { a: ["perro"], tam: "primer", az: 6, el: 13, mov: "acercar", dur: 1.61 }, titulo: [{ texto: "BALTIC", y: 300, tam: 170, t: 0.2 }] }, () => { plato.visible = false; can(t, [0, .05, -.3], 0, { sentado: 1, mira: [20 * Math.sin(u * 2.6), 6 + 8 * Math.sin(u * 4)], orejas: .7, cola: 1, boca: .45, gesto: 'alegre' });
    cine(u, 2, [[.2, .95, 1.75], [0, .5, -.25], 30], [[.05, .85, 1.45], [0, .52, -.25], 30]); }));
  // 30. La noticia da la vuelta al mundo
  add(at(8), (t, u) => escenaDe(t, u, { lugar: "estudio", luz: "banco", personas: [], cosas: [{ cosa: "noticia" }], camara: { a: ["noticia"], tam: "medio", az: 0, el: 2, mov: "grua", dur: 1.96 } }, () => { NOTI.poner(t, u);
    cine(u, 2.6, [[0, .15, 4.6], [0, 0, 0], 34], [[0, .1, 6.2], [0, -.05, 0], 34]); }));
  // 31. Seis personas dicen ser sus dueños
  add(at(8, 'aparecieron'), (t, u) => escenaDe(t, u, { lugar: "muelle", luz: "manana", personas: [{ quien: "sra", en: [-1.15, -1.6], cara: "calma", giro: 2.526, ve: "don", luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }, { quien: "don", en: [-0.62, -2.35], cara: "calma", giro: -0.615, ve: "sra", luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }] }, { quien: "joven", en: [-0.18, -1.5], cara: "calma", giro: -1.674, ve: "sra", luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }, { quien: "vecina", en: [0.33, -2.4], cara: "calma", giro: -1.075, ve: "sra", luego: [{ t: 0.25, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }, { quien: "chico", en: [0.72, -1.55], cara: "calma", giro: -1.598, ve: "sra", luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }, { quien: "nena", en: [1.18, -2], cara: "calma", giro: -1.401, ve: "sra", luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }], cosas: [{ cosa: "perro" }], camara: { a: ["sra"], tam: "amplio", az: 145, el: 10, mov: "acercar", dur: 2.18 }, titulo: [{ texto: "6 «DUEÑOS»", y: 280, tam: 100 }], fuente: "Fuente: agencias AP y Reuters, 2010" }, () => { MUELLE.poner(t); can(t, [0, 0, .35], PI, { sentado: 1, mira: [20 * Math.sin(u * 1.4), 10], orejas: .3 });
    gente(sra, u, [{ en: [-1.15, -1.6], giro: 0.25, cara: cara('esperanza'), ve: [0, .5, .5] }, { t: 2.0, gesto: 'ofrecer', lado: 'D' }]); gente(don, u, [{ en: [-0.62, -2.35], giro: 0.14, cara: cara('tierno'), ve: [0, .5, .5] }]); gente(joven, u, [{ en: [-0.18, -1.5], giro: 0.04, cara: cara('feliz'), ve: [0, .5, .5] }]); gente(vecina, u, [{ en: [0.33, -2.4], giro: -0.07, cara: cara('esperanza'), ve: [0, .5, .5] }]); gente(chico, u, [{ en: [0.72, -1.55], giro: -0.16, cara: cara('feliz'), ve: [0, .5, .5] }, { t: .9, gesto: 'saludar' }]); gente(nena, u, [{ en: [1.18, -2.0], giro: -0.26, cara: cara('sorpresa'), ve: [0, .5, .5] }]);
    cine(u, 2.8, [[0, 2.5, 8.0], [0, .85, -1.2], 36], [[0, 2.2, 7.0], [0, .85, -1.2], 36]); }));
  // 32. Lo llaman y le tienden la mano
  add(at(8, 'suyo'), (t, u) => escenaDe(t, u, { lugar: "muelle", luz: "manana", personas: [{ quien: "sra", en: [-1.15, -1.6], cara: "calma", giro: 2.526, ve: "don" }, { quien: "don", en: [-0.62, -2.35], cara: "calma", giro: -0.615, ve: "sra" }, { quien: "joven", en: [-0.18, -1.5], cara: "calma", giro: -1.674, ve: "sra" }, { quien: "vecina", en: [0.33, -2.4], cara: "calma", giro: -1.075, ve: "sra" }, { quien: "chico", en: [0.72, -1.55], cara: "calma", giro: -1.598, ve: "sra" }, { quien: "nena", en: [1.18, -2], cara: "calma", giro: -1.401, ve: "sra" }], cosas: [{ cosa: "perro" }], camara: { a: ["sra"], tam: "medio", az: 144, el: 7, mov: "orbitar", dur: 1.11 } }, () => { MUELLE.poner(t); can(t, [.9, 0, .9], PI, { sentado: 1, mira: [0, 6] });
    gente(sra, u, [{ en: [-1.15, -1.6], giro: 0.25, cara: cara('esperanza'), ve: [0, .5, .5] }]); gente(don, u, [{ en: [-0.62, -2.35], giro: 0.14, cara: cara('tierno'), ve: [0, .5, .5] }]); gente(joven, u, [{ en: [-0.18, -1.5], giro: 0.04, cara: cara('feliz'), ve: [0, .5, .5] }]); gente(vecina, u, [{ en: [0.33, -2.4], giro: -0.07, cara: cara('esperanza'), ve: [0, .5, .5] }]); gente(chico, u, [{ en: [0.72, -1.55], giro: -0.16, cara: cara('feliz'), ve: [0, .5, .5] }]); gente(nena, u, [{ en: [1.18, -2.0], giro: -0.26, cara: cara('sorpresa'), ve: [0, .5, .5] }]);
    gente(sra, u, [{ en: [-1.15, -1.6], giro: .2, cara: cara('esperanza', habla(t)), sienta: .35, ve: [0, .4, .5] }, { t: .15, gesto: 'ofrecer', lado: 'D' }]); gente(joven, u, [{ en: [-.18, -1.5], giro: .05, cara: cara('feliz', habla(t + .2)), ve: [0, .4, .5] }, { t: .35, gesto: 'saludar' }]);
    cine(u, 1.8, [[-.7, 1.6, 2.8], [-.62, 1.0, -1.8], 36], [[-.5, 1.55, 2.4], [-.6, 1.05, -1.8], 36]); }));
  // 33. Él los mira y dice que no
  add(at(8, 'pero'), (t, u) => escenaDe(t, u, { lugar: "muelle", luz: "manana", personas: [], cosas: [{ cosa: "perro" }], camara: { a: ["perro"], tam: "primer", az: 21, el: 10, mov: "alejar", dur: 1.44 } }, () => { MUELLE.poner(t); can(t, [0, 0, .5], 0, { sentado: 1, mira: [32 * Math.sin(u * 7) * (1 - sv(u, .5, 1.2)), -4], orejas: -.5, cola: 0 });
    cine(u, 1.8, [[.9, .95, 2.9], [0, .5, .5], 30], [[.75, .9, 2.55], [0, .52, .5], 30]); }));
  // 34. Les da la espalda y camina hacia Adam
  add(at(8, 'ninguna'), (t, u) => escenaDe(t, u, { lugar: "muelle", luz: "manana", personas: [{ quien: "adam", en: [1.15, 2.05], cara: "calma", giro: -0.367, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }], cosas: [{ cosa: "perro" }], camara: { a: ["adam"], tam: "amplio", az: -21, el: 14, mov: "acercar", dur: 1.24 } }, () => { MUELLE.poner(t); const k = sv(u, 1.5, .1); can(t, [-.35 + .75 * k, 0, .35 + 1.25 * k], .55 + .2 * k, { avance: 1.45 * k, mira: [0, 10], orejas: .8, cola: 1.3 });
    gente(sra, u, [{ en: [-1.15, -1.6], giro: 0.25, cara: cara('esperanza'), ve: [0, .5, .5] }]); gente(don, u, [{ en: [-0.62, -2.35], giro: 0.14, cara: cara('tierno'), ve: [0, .5, .5] }]); gente(joven, u, [{ en: [-0.18, -1.5], giro: 0.04, cara: cara('feliz'), ve: [0, .5, .5] }]); gente(vecina, u, [{ en: [0.33, -2.4], giro: -0.07, cara: cara('esperanza'), ve: [0, .5, .5] }]); gente(chico, u, [{ en: [0.72, -1.55], giro: -0.16, cara: cara('feliz'), ve: [0, .5, .5] }]); gente(nena, u, [{ en: [1.18, -2.0], giro: -0.26, cara: cara('sorpresa'), ve: [0, .5, .5] }]);
    for (const p of [sra, don, joven, vecina, chico, nena]) p.marco.visible = true; gente(adam, u, [{ en: [1.15, 2.05], giro: -2.1, cara: cara('tierno'), ve: perro.cabezaEn().toArray(), inclina: .1, sienta: 0 }]);
    cine(u, 2, [[-2.6, 2.8, 8.6], [.45, .7, .8], 36], [[-2.3, 2.6, 7.7], [.6, .65, 1.1], 36]); }));
  // 35. Se queda con Adam, que lo acaricia
  add(at(9), (t, u) => escenaDe(t, u, { lugar: "muelle", luz: "manana", personas: [{ quien: "adam", en: [1.15, 2.05], cara: "calma", giro: -0.209, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }] }], cosas: [{ cosa: "perro" }], camara: { a: ["adam"], tam: "medio", az: -12, el: 10, mov: "grua", dur: 1.92 } }, () => { MUELLE.poner(t); can(t, [-.22, 0, 1.75], 1.25, { sentado: 1, mira: [0, 14], orejas: -.2, cola: 1.4, boca: .35, gesto: 'alegre' });
    const h = perro.cabezaEn().toArray(); gente(adam, u, [{ en: [.42, 1.6], giro: -.8, sienta: .02, inclina: .2, cara: cara('tierno'), ve: h, manoD: { en: [h[0] + .02, h[1] + .14 + Math.sin(u * 5) * .012, h[2] - .03], pose: 'abierta' } }]);
    cine(u, 2.4, [[-.7, 1.45, 5.4], [.08, .75, 1.6], 30], [[-.4, 1.35, 4.6], [.08, .75, 1.6], 30]); }));
  // 36. Vuelve a navegar en el mismo barco
  add(at(9, 'navegar'), (t, u) => escenaDe(t, u, { lugar: "cubierta", luz: "atardecer", personas: [{ quien: "adam", en: [-0.38, -1.15], cara: "calma", giro: 0.209, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }, { t: 2.07, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }], cosas: [{ cosa: "perro" }], camara: { a: ["adam"], tam: "medio", az: 12, el: 8, mov: "acercar", dur: 2.74 } }, () => { CUB.poner(t); can(t, [.38, 0, -.9], .35, { sentado: 1, mira: [-14, 8], cola: .7, orejas: .3, viento: [-.6, 0, 0] });
    gente(adam, u, [{ en: [-.38, -1.15], giro: .25, cara: cara('orgulloso'), ve: [2, 1.2, 3] }, { t: 1.2, cara: cara('feliz'), inclina: .1, cabeza: [.14, .25, .06], ve: perro.cabezaEn().toArray() }, { t: 1.9, gesto: 'ofrecer', lado: 'D' }]);
    cine(u, 3, [[1.1, 1.6, 4.2], [0, .9, -1.0], 32], [[-.5, 1.6, 3.6], [0, .95, -1.0], 32]); }));
  // 37. El perro nos mira y queda la pregunta del nombre
  add(at(9, 'y', 2), (t, u) => escenaDe(t, u, { lugar: "cubierta", luz: "atardecer", personas: [], cosas: [{ cosa: "perro" }], camara: { a: ["perro"], tam: "primer", az: 23, el: 11, mov: "orbitar", dur: 2.99 }, titulo: [{ texto: "¿QUÉ NOMBRE LE PONDRÍAS?", y: 280, tam: 66 }] }, () => { CUB.poner(t); can(t, [0, 0, -.6], 0, { sentado: 1, mira: [20 * Math.sin(u * 2.4), 8 + 8 * Math.sin(u * 3.7)], orejas: .6, cola: 1.1, boca: .12, parpado: 0, viento: [-.4, 0, 0] });
    cine(u, 3.4, [[1.05, 1.0, 1.85], [0, .48, -.55], 30], [[.65, .85, 1.3], [0, .52, -.55], 30]); }));
}
