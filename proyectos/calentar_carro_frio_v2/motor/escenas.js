// GENERADO por --paso=montar desde proyectos/<id>/planos.json: corrige allí y repite el paso.
// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { carro } from '../../utileria/_reuso/mujeres_al_volante/utileria/carro.js';
import { crearMotorAbierto } from '../../utileria/_reuso/piezas_directo/utileria/mecanica.js';
// Cómo se usa (3D, en escenario()):
//   pieza(carro(), [0, 0, 0], 0, 0.63)
//   pieza(crearMotorAbierto())
// </inventario>
import { crearPerro } from '../../../piezas_directo/utileria/naturaleza.js';
import { crearObjeto } from '@libreria/objetos3d/index.js';
import { crearAmbiente } from '../../../piezas_directo/utileria/ambientes.js';
import { crearTallerMecanico } from '../../../piezas_directo/utileria/mecanica.js';
import { crearEspatula as pz_piezas_directo_crearEspatula } from '../../../piezas_directo/utileria/mecanica.js';
import { crearRelojTablero, crearCilindroAbierto, crearCocheraCocina, crearHieloCarro, crearVestidoAntiguo, crearLluviaHelada, crearBolsaPan, crearFotoCarro, crearVarillaAceite, crearCucharaMetal, crearBroche, crearManualNuevo, crearTazon, crearTazaAlta, crearEntradaGris } from '../../utileria/piezas2.js';
import { crearHumoAveria } from '../../../piezas_directo/utileria/mecanica.js';
import { crearPolvareda, crearVaporCaliente } from '../../../piezas_directo/utileria/efectos.js';
const VIDEO = { fondo: 10335428, ambiente: [11192552, 4204058], principal: 16767408, contraluz: [2934015, 16751162], ella: {  }, el: {  }, foto: {  }, subtitulos: { detras: [[2, "temblando"], [4, "loco"], [9, "moverte"]] } };
let beto, lupe, nieta, betoJoven, otro, perro, autoB, autoL, autoV, autoO, humoB, humoL, humoG, humoV, humoN, humo, medB, medL, cronometro, viejo, motor, escarcha, hieloP, cochera, lluvia, bolsaV, bolsa, foto, varilla, cuchara, hebilla, manual, tazon, polvo, vapor, billete, taza, taza2, espatula, pelota, mesa, mesaC, silla, silla2, sillaN;
/** Pieza hecha deprisa para este video: el motor la remata (cantos, material, sombra) y `--paso=pulir` la apunta para otra sesión. */
const rapida = (p) => { (p.marco || p.grupo || p.g || p).userData.rapida = true; return p; };
function bajaAcera(p) { const r = raizDe(p); r.position.y -= .11 * ss(1.5, 1.72, r.position.z); r.updateMatrixWorld(true); }
function empujones(u, a, p) { const d = .1 * u + .05 * Math.sin(u * 5); for (const q of [a, p]) { const r = raizDe(q); r.position.x += d; r.updateMatrixWorld(true); } }
function come(p, u, k = 1) { p.cabeza.rotation.x += .2 * k * Math.max(0, Math.sin(u * 4.6)); p.cabeza.updateMatrixWorld(true); }
function sinHielo(a, b) { a.poner({}); b.poner({}); }
const enMundo = (a, p) => { const r = raizDe(a); r.updateMatrixWorld(true); return r.localToWorld(v3(...p)); };
function tiembla(a, t, k = 1) { const r = raizDe(a); r.position.y += .0045 * k * (Math.sin(t * 47) + .6 * Math.sin(t * 71)); r.position.z += .002 * k * Math.sin(t * 59); r.updateMatrixWorld(true); }
function escape(h, a, t, fuerza = 1, z = -.5) { const p = enMundo(a, [-2.4, .3, z]), q = enMundo(a, [-3.4, .5, z * .9]).sub(p).multiplyScalar(.85); h.poner(t, { en: p.toArray(), hacia: q.toArray(), fuerza }); }
function bocanada(t, u) { const c = cabezaDe(beto); humoG.poner(t, { en: [c.x - 1.5, .5, c.z + .55], hacia: [1.5, .75, -.25], desde: t - u - .5, fuerza: 1.2 }); }
function vuelaBillete(u) { const r = raizDe(billete), s = Math.max(0, u - .1); r.userData.aposta = true; r.position.set(-6.4 - 2.5 * s, .35 + 1.15 * ss(0, .7, s) + .16 * Math.sin(s * 6), 2.2 - .7 * ss(0, 1, s) + .22 * Math.sin(s * 3.5)); r.rotation.set(.5 * Math.sin(s * 7), s * 3.2, .4 + .5 * Math.sin(s * 5)); r.updateMatrixWorld(true); }
function cofreHumo(t, u) { const p = enMundo(autoV, [1.7, .95, 0]); humoN.poner(t, { en: p.toArray(), hacia: [.25, .9, .1], desde: t - u + .55 }); }
function caeFoto(u, t0) { const s = Math.max(0, u - t0), r = raizDe(foto); r.userData.aposta = true; const y = Math.max(-.1, 1.05 - 1.5 * s * s); r.position.set(.95 + .1 * Math.sin(s * 9), y, 2.75); r.rotation.set(-1.2 + .5 * Math.sin(s * 8), .4 + s, .5 * Math.cos(s * 8)); r.updateMatrixWorld(true); }
function bajoPuerta(t, u) { humo.poner(t, { en: [.12, .07, .42], hacia: [1.25, .4, -.85], desde: t - u - 1.4, fuerza: 1.5 }); }
function llena(t, k = 1, humoG = ELENCO.humoG) { humoG.poner(t, { en: [-6.6, .5, .5], hacia: [1.5, .5, .05], fuerza: 1.1 * k }); }
function enTablero(c, a, u) { const r = raizDe(c), p = enMundo(a, [.62, .99, .08]); r.position.copy(p); r.rotation.set(0, .6, .05 * Math.sin(u * 5)); r.updateMatrixWorld(true); }
function ruedaPelota(u) { const r = raizDe(pelota); r.userData.aposta = true; const z = 2.0 + .62 * u; r.position.set(3.3, .79 - 4.905 * (((u + .2) % .8566) - .4283) ** 2, z); r.rotation.set(z / .11, 0, 0); r.updateMatrixWorld(true); }
function soplaPolvo(t, u) { const c = raizDe(manual).getWorldPosition(v3(0, 0, 0)), r = raizDe(polvo); r.position.copy(c); polvo.poner(u, ss(.35, .6, u) * (1 - ss(1.1, 1.7, u))); r.updateMatrixWorld(true); }
function vecina(x, texto, color) { const a = crearAmbiente('calle', { hora: 'dia', texto, color }), g = new T.Group(), r = a.grupo || a; r.position.x = x; g.add(r); return { grupo: g }; }
async function escenario() {
  ELENCO.perro = perro = pieza(crearPerro({  }));
  ELENCO.beto = beto = persona("vecino", { edad: 68, canas: true }); ELENCO.beto.nombre = 'beto';
  ELENCO.lupe = lupe = persona("madre", { ropa: "sueter" }); ELENCO.lupe.nombre = 'lupe';
  ELENCO.nieta = nieta = persona("nina"); ELENCO.nieta.nombre = 'nieta';
  ELENCO.betoJoven = betoJoven = persona("vecino", {  }); ELENCO.betoJoven.nombre = 'betoJoven';
  ELENCO.otro = otro = persona("hermano", {  }); ELENCO.otro.nombre = 'otro';
  ELENCO.autoB = autoB = pieza((() => { const v = pz.crearCarro({ cristales: 0.1, color: "#27508c" }); v.grupo.scale.setScalar(1.15); return v; })());
  ELENCO.autoL = autoL = pieza((() => { const v = pz.crearCarro({ cristales: 0.1, color: "#b8382f" }); v.grupo.scale.setScalar(1.15); return v; })());
  ELENCO.autoV = autoV = pieza((() => { const v = pz.crearCarro({ cristales: 0.1, color: "#d9c79a" }); v.grupo.scale.setScalar(1.15); return v; })());
  ELENCO.autoO = autoO = pieza((() => { const v = pz.crearCarro({ cristales: 0.1, color: "#5c7f52" }); v.grupo.scale.setScalar(1.15); return v; })());
  ELENCO.humoB = humoB = pieza(crearHumoAveria({ tipo: 'gris', tam: 0.6 }));
  ELENCO.humoL = humoL = pieza(crearHumoAveria({ tipo: 'vapor', tam: 0.2 }));
  ELENCO.humoG = humoG = pieza(crearHumoAveria({ tipo: 'gris', tam: 1.0 }));
  ELENCO.humoV = humoV = pieza(crearHumoAveria({ tipo: 'gris', tam: 0.4 }));
  ELENCO.humoN = humoN = pieza(crearHumoAveria({ tipo: 'blanco', tam: 0.6 }));
  ELENCO.humo = humo = pieza(crearHumoAveria({ tipo: 'gris', tam: 0.8 }));
  ELENCO.medB = medB = pieza(rapida(crearRelojTablero({ marco: '#27508c', nombre: 'DON BETO', tablero: true })));
  ELENCO.medL = medL = pieza(rapida(crearRelojTablero({ marco: '#b8382f', nombre: 'VECINA', tablero: true })));
  ELENCO.cronometro = cronometro = pieza(rapida(crearRelojTablero({ tipo: 'segundos', tablero: true })));
  ELENCO.viejo = viejo = pieza(rapida(crearVestidoAntiguo(autoV)));
  ELENCO.motor = motor = pieza(rapida(crearCilindroAbierto()));
  ELENCO.escarcha = escarcha = pieza(rapida(crearHieloCarro(autoB, { donde: 'llanta' })));
  ELENCO.hieloP = hieloP = pieza(rapida(crearHieloCarro(autoB)));
  ELENCO.cochera = cochera = pieza(rapida(crearCocheraCocina()));
  ELENCO.lluvia = lluvia = pieza(rapida(crearLluviaHelada()));
  ELENCO.bolsaV = bolsaV = pieza(rapida(crearBolsaPan({ pan: false })));
  ELENCO.bolsa = bolsa = pieza(rapida(crearBolsaPan()));
  ELENCO.foto = foto = pieza(rapida(crearFotoCarro()));
  ELENCO.varilla = varilla = pieza(rapida(crearVarillaAceite()));
  ELENCO.cuchara = cuchara = pieza(rapida(crearCucharaMetal()));
  ELENCO.hebilla = hebilla = pieza(rapida(crearBroche({ asiento: true })));
  ELENCO.manual = manual = pieza(rapida(crearManualNuevo()));
  ELENCO.tazon = tazon = pieza(rapida(crearTazon()));
  ELENCO.polvo = polvo = pieza(crearPolvareda());
  ELENCO.vapor = vapor = pieza(crearVaporCaliente({ ancho: .3, alto: .4 }));
  ELENCO.billete = billete = pieza(crearObjeto('billete', { texto: "$100" }));
  ELENCO.taza = taza = pieza(rapida(crearTazaAlta()));
  ELENCO.taza2 = taza2 = pieza(rapida(crearTazaAlta({ color: '#c9583f' })));
  ELENCO.espatula = espatula = pieza(pz_piezas_directo_crearEspatula());
  ELENCO.pelota = pelota = pieza(pz.crearPelota({ tipo: "futbol" }));
  ELENCO.mesa = mesa = pieza(crearObjeto('mesa'));
  ELENCO.mesaC = mesaC = pieza(crearObjeto('mesaRedonda'));
  ELENCO.silla = silla = pieza(crearObjeto('silla'));
  ELENCO.silla2 = silla2 = pieza(crearObjeto('silla'));
  ELENCO.sillaN = sillaN = pieza(crearObjeto('silla'));
  ELENCO._calle = { fondo: fondo2d({ hora: "dia", lugar: "barrio" }), ver: [pieza(crearAmbiente('calle', { hora: "dia" })), pieza(vecina(18, 'MERCERÍA', '#3f6f9a')), pieza(vecina(-18, 'ABARROTES', '#4f7a45'))] };
  ELENCO._calleV = { fondo: fondo2d({ hora: "dia", lugar: "barrio" }), ver: [pieza(crearAmbiente('calle', { hora: "dia", texto: "BOTICA", color: "#7a4a2c" })), pieza(vecina(18, 'SASTRE', '#5a4a3a'))] };
  ELENCO._casaBeto = { rapido: true, fondo: "#8d9aa6", ver: [pieza(rapida(crearEntradaGris()))] };
  ELENCO._taller = { fondo: "#cfe0ea", ver: [pieza(crearTallerMecanico())] };
  for (const a of [autoB, autoL, autoV, autoO]) raizDe(a).scale.setScalar(1.25); raizDe(sillaN).scale.setScalar(.82); raizDe(mesa).scale.y = .88; /* con 1.15 la cabeza de don Beto toca el techo */
}
function ocultar() {}
function planos({ at, add }) {
  // 1. beto apoya autoB
  add(at(1), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "beto", mano: [{ a: "autoB", t: 0, hasta: 0.3, como: "apoya", punto: [1.4, 0.95, -0.84] }, { a: "autoB", t: 0.3, como: "acaricia", punto: [1.4, 1, -0.66] }], en: [-1.48, 1.36], cara: "tierno", giro: 0, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.02, 0, -0.09], peso: -0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "medio", az: 25, el: 4, mov: "libre", dur: 2.39, libre: { desde: [0.1, 2.15, 5.3], mira: [-1.6, 1.12, 1.7], hasta: [-0.35, 1.95, 4.7], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t) }));
  // 2. beto taparse la nariz
  add(at(1, 'no'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "beto", en: [-2, 1.35], cara: "susto", luego: [{ t: 0.45, gesto: "taparse la nariz" }], giro: 0.349 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "humoG", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "medio", az: 0, el: 12, mov: "golpe", dur: 1.94 } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    bocanada(t, u)
    raizDe(beto).position.z -= .22 * ss(.15, .5, u); raizDe(beto).position.y += .09 * Math.sin(Math.PI * cl((u - .15) / .35)) }));
  // 3. medB
  add(at(1, 'solo'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "medB", en: [0, 0.9, 30] }], camara: { a: ["medB"], tam: "medio", az: 6, el: 4, mov: "libre", dur: 2.38, libre: { desde: [0.25, 1.35, 32.3], mira: [0, 1.21, 30], hasta: [0.1, 1.25, 31.35], fov: 36 } } }, () => { sinHielo(escarcha, hieloP, u)
    medB.poner({ k: .05 + .1 * ss(.25, .7, u), t }) }));
  // 4. lupe camina
  add(at(2), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "lupe", camina: { de: [4.4, -1.5], por: [], a: [6.5, 0.5], ritmo: "prisa" }, cara: "feliz", tiene: { cosa: "bolsaV" } }, { quien: "beto", en: [-2, 1.4], cara: "duda", ve: "lupe", giro: 0.698, luego: [{ t: 0.7, gesto: "pensar" }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 0 } }, { cosa: "bolsaV" }], camara: { a: ["lupe"], tam: "amplio", az: 57, el: 4, mov: "libre", dur: 2.42, libre: { desde: [13.2, 3.2, 6.9], mira: [6, 0.9, 2.3], hasta: [12, 2.1, 6.4], miraHasta: [5.8, 1, 2], fov: 56 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t) }));
  // 5. beto brazos cruzados
  add(at(2, 'don'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "beto", en: [-1.5, 1.3], cara: "cansado", luego: [{ t: 0.1, gesto: "brazos cruzados" }, { t: 1.3, gesto: "brazos cruzados" }], giro: 0.262 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 0 } }], camara: { a: ["beto"], tam: "medio", az: 47, el: 4, mov: "libre", dur: 2.74, libre: { desde: [2.9, 1.85, 6.3], mira: [-1.75, 0.92, 1.95], hasta: [2.1, 1.75, 5.6], miraHasta: [-1.65, 1, 1.8], fov: 40 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t, 2.6); escape(humoB, autoB, t, 1.6)
    raizDe(beto).position.y += .08 * Math.abs(Math.sin(u * 8.5)) * ss(.2, .5, u) }));
  // 6. lupe maneja autoL
  add(at(2, 'su'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -27 }, personas: [{ quien: "lupe", maneja: "autoL", cara: "feliz", en: [3.4, 2.75], giro: 1.571, ve: "beto", luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, 0.06], peso: 0.9 }] }, { quien: "beto", en: [-1.9, 1.35], cara: "duda", ve: "lupe", giro: 1.222, luego: [{ t: 0.7, gesto: "pensar" }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [3.4, -0.11, 2.75], giro: 0, rueda: { a: [8.9, 2.75], t: 0, dura: Math.max(.6, 2.14 - (0)) }, poner: { cofre: 0, direccion: 0, faros: 1 } }], camara: { a: ["autoL"], tam: "primer", az: 68, el: 4, mov: "libre", dur: 2.14, libre: { desde: [12, 1.6, 6.2], mira: "autoL", hasta: [13.6, 1.7, 6.2], fov: 42 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    escape(humoL, autoL, t, .5) }));
  // 7. medL | medB
  add(at(2, 'el', 2), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [], cosas: [{ cosa: "medL", en: [0, 0.9, 30], poner: { k: [0.1, 0.62] } }], camara: { a: ["medL"], tam: "medio", az: 0, el: 4, mov: "libre", dur: 2.93, libre: { desde: [0, 1.25, 32.1], mira: [0, 1.21, 30], hasta: [0, 1.22, 31.5], fov: 36 } }, filas: true, partida: { corte: "filas", linea: 0.5, otra: { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [], cosas: [{ cosa: "medL", en: [0, 0.9, 30], poner: { k: [0.1, 0.62] } }, { cosa: "medB", en: [8, 0.9, 30], poner: { k: [0.14, 0.2] } }], camara: { a: ["medB"], tam: "medio", az: 0, el: 4, mov: "libre", dur: 2.93, libre: { desde: [8, 1.25, 32.1], mira: [8, 1.21, 30], hasta: [8, 1.22, 31.5], fov: 36 } }, filas: true } } }, () => { sinHielo(escarcha, hieloP, u)
    medL.poner({ k: .1 + .55 * ss(.2, 1.3, u), t }) }));
  // 8. beto camina
  add(at(3), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -13 }, personas: [{ quien: "beto", camina: { de: [-4.4, 1.2], por: [], a: [-12.4, 1.2], ritmo: "trote" }, cara: "susto", ve: "billete" }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "billete", en: [-6.2, 0.3, 2.2] }], camara: { a: ["beto"], tam: "amplio", az: -48, el: 4, mov: "libre", dur: 2.96, pulso: true, libre: { desde: [-9.6, 1.3, 5.6], mira: [-5.2, 1.05, 1.7], hasta: [-16.6, 1.35, 5], miraHasta: [-12.6, 1.1, 1.5], fov: 42 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    vuelaBillete(u, billete) }));
  // 9. perro
  add(at(3, 'avanzar'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [], cosas: [{ camina: { de: [-5.6, 5.2], por: [], a: [-1.6, 5.2], ritmo: "trote" }, cosa: "perro", animal: "perro", en: [-1.6, 0, 5.2], cara: "alegre", giro: 1.571 }, { cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["perro"], tam: "medio", az: 7, el: 4, mov: "libre", dur: 1.72, libre: { desde: [-3.6, 0.75, 8.8], mira: [-4.2, 0.45, 4.2], hasta: [-2.2, 0.7, 8.8], miraHasta: [-2.6, 0.45, 4.2], fov: 40 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t) }));
  // 10. autoB
  add(at(3, 'llantas'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "escarcha", en: [0, 0, 0] }], camara: { a: ["autoB"], tam: "primer", az: 24, el: 4, mov: "libre", dur: 3.02, libre: { desde: [-0.3, 0.95, 6.7], mira: [-1.6, 0.42, 3.8], hasta: [-1, 0.65, 5.8], miraHasta: [-1.6, 0.34, 3.8], fov: 36 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    escarcha.poner({ cubre: .62 * ss(.1, 2.6, u) }) }));
  // 11. beto sostiene foto
  add(at(4), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "beto", en: [-1.5, 1.35], cara: "tierno", ve: "foto", tiene: { cosa: "foto", 'enseña': true }, giro: 0.175, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.02, 0, -0.09], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "foto" }], camara: { a: ["beto"], tam: "medio", az: 45, el: 6, mov: "acercar", dur: 1.9 } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t) }));
  // 12. autoV
  add(at(4, 'los'), (t, u) => escenaDe(t, u, { lugar: "calleV", luz: "manana", foto: { nombre: "epoca", sol: -6 }, personas: [{ quien: "betoJoven", maneja: "autoV", cara: "preocupado", en: [-6.2, 3.4], giro: 1.571, luego: [{ t: 0.25, d: 0.95, inclina: 0.11, cabeza: [0.05, 0, 0.05], peso: 0.9 }] }], cosas: [{ cosa: "autoV", en: [-6.2, -0.11, 3.4], giro: 0, rueda: { a: [-0.2, 3.4], t: 0, dura: Math.max(.6, 2.34 - (0)), lanzado: true }, poner: { cofre: 0, direccion: 0, faros: 0.4 } }, { cosa: "humoV", en: [0, 0, 0] }], camara: { a: ["autoV"], tam: "primer", az: 64, el: 4, mov: "libre", dur: 2.34, libre: { desde: [1.9, 1.35, 7.4], mira: "autoV", hasta: [3.6, 1.3, 6.6], fov: 44 } }, titulo: [{ texto: "HACE 50 AÑOS", y: 250 }] }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoV, t, 2.2); escape(humoV, autoV, t, 1.2) }));
  // 13. betoJoven maneja autoV
  add(at(4, 'si'), (t, u) => escenaDe(t, u, { lugar: "calleV", luz: "manana", foto: { nombre: "epoca", sol: -6 }, personas: [{ quien: "betoJoven", maneja: "autoV", cara: "susto", en: [-0.2, 3.4], giro: 1.571, luego: [{ t: 0.25, d: 0.95, inclina: -0.11, cabeza: [-0.03, 0, -0.02], peso: -0.9 }] }], cosas: [{ cosa: "autoV", en: [-0.2, -0.11, 3.4], giro: 0, rueda: { a: [0.9, 3.4], t: 0, dura: Math.max(.6, 1.46 - (0)), frena: true, lanzado: true }, poner: { cofre: 0, direccion: 0, faros: [0.5, 0] } }, { cosa: "humoV", en: [0, 0, 0] }, { cosa: "humoN", en: [0, 0, 0] }], camara: { a: ["betoJoven"], tam: "medio", az: 70, el: 4, mov: "libre", dur: 1.46, pulso: true, libre: { desde: [4.4, 1.75, 4.5], mira: [1.35, 1, 3.4], hasta: [4, 1.65, 4.2], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoV, t, 4 * (1 - ss(.7, 1, u))); cofreHumo(t, u) }));
  // 14. betoJoven apoya autoV
  add(at(4, 'apagarse'), (t, u) => escenaDe(t, u, { lugar: "calleV", luz: "manana", foto: { nombre: "epoca", sol: 1 }, personas: [{ quien: "betoJoven", mano: [{ a: "autoV", t: 0, hasta: 0.3, como: "apoya", lado: "D", punto: [-2.33, 0.95, 0.24] }, { a: "autoV", t: 0, hasta: 0.3, como: "apoya", lado: "I", punto: [-2.33, 0.95, -0.24] }, { a: "autoV", t: 0.3, como: "empuja", lado: "D", punto: [-2.2, 1, 0.24] }, { a: "autoV", t: 0.3, como: "empuja", lado: "I", punto: [-2.2, 1, -0.24] }], en: [-2.5, 3.4], cara: "esfuerzo", giro: 1.571, luego: [{ t: 0.25, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }] }], cosas: [{ cosa: "autoV", en: [0.9, -0.11, 3.4], giro: 0, poner: { cofre: 0, direccion: 0, faros: 0 } }], camara: { a: ["betoJoven"], tam: "primer", az: -34, el: 4, mov: "libre", dur: 1.57, libre: { desde: [-4.9, 1.5, 7.6], mira: [-2.1, 0.95, 3.4], hasta: [-4.4, 1.4, 7.2], miraHasta: [-1.8, 0.95, 3.4], fov: 46 } } }, () => { sinHielo(escarcha, hieloP, u)
    bajaAcera(betoJoven); empujones(u, autoV, betoJoven) }));
  // 15. motor
  add(at(5), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "manana", foto: { nombre: "hogar", sol: -39 }, personas: [], cosas: [{ cosa: "motor", en: [0, 0, 0.6] }], camara: { a: ["motor"], tam: "medio", az: 23, el: 4, mov: "libre", dur: 2.04, libre: { desde: [1.5, 1.9, 3.9], mira: [0.1, 1.45, 0.6], hasta: [1.35, 1.55, 2.55], miraHasta: [0.38, 1.5, 0.6], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    motor.poner({ t, giro: t * 3, sensor: ss(.5, 1.2, u) }) }));
  // 16. motor
  add(at(5, 'y'), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "manana", foto: { nombre: "hogar", sol: -45 }, personas: [], cosas: [{ cosa: "motor", en: [0, 0, 0.6] }], camara: { a: ["motor"], tam: "primer", az: -10, el: 4, mov: "libre", dur: 2.08, libre: { desde: [-0.35, 1.75, 2.5], mira: [0, 1.42, 0.6], hasta: [-0.2, 1.6, 2.05], miraHasta: [0, 1.36, 0.6], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    motor.poner({ t, giro: t * 5, sensor: 1, chorro: .9 + 1.1 * ss(at(5, 'más') - at(5, 'y'), at(5, 'más') - at(5, 'y') + .35, u) }) }));
  // 17. autoL
  add(at(5, 'así'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -9 }, personas: [{ quien: "beto", en: [0.35, 3], cara: "duda", ve: "autoL", tiene: { cosa: "foto" }, giro: 0.611, luego: [{ t: 0.34, d: 0.95, inclina: -0.11, cabeza: [0.02, 0, -0.11], peso: -0.9 }] }, { quien: "lupe", maneja: "autoL", cara: "feliz", en: [-4.2, 5.7], giro: 1.571, ve: "beto", luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, -0.06], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [-4.2, -0.11, 5.7], giro: 0, rueda: { a: [-1.6, 5.7], t: 0, dura: Math.max(.6, 1.22 - (0)), frena: true, lanzado: true }, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "foto" }], camara: { a: ["autoL"], tam: "medio", az: 86, el: 4, mov: "libre", dur: 1.22, libre: { desde: [6, 1.7, 4.7], mira: [0, 1, 4.25], hasta: [5.4, 1.6, 4.6], fov: 46 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    bajaAcera(beto) }));
  // 18. lupe sostiene bolsa; beto encoger hombros
  add(at(5, 'casi'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -6 }, personas: [{ quien: "lupe", en: [0.5, 3.55], cara: "feliz", tiene: { cosa: "bolsa", 'enseña': true }, giro: 1.658, ve: "beto", luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, 0.06], peso: 0.9 }] }, { quien: "beto", en: [0.45, 2.5], cara: "sorpresa", ve: "bolsa", luego: [{ t: 0.45, gesto: "encoger hombros" }], giro: 1.484 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [-1.6, -0.11, 5.9], giro: 0, poner: { cofre: 0, direccion: 0, faros: 0 } }, { cosa: "foto", en: [0.95, 1.05, 2.75] }, { cosa: "bolsa" }], camara: { a: ["beto", "lupe"], tam: "medio", az: 89, el: 4, mov: "libre", dur: 1.63, libre: { desde: [4.6, 1.55, 3.1], mira: [0.4, 1.05, 3.02], hasta: [4, 1.5, 3.1], fov: 40 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    caeFoto(u, .12)
    bajaAcera(lupe); bajaAcera(beto) }));
  // 19. motor
  add(at(5, 'pero'), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "manana", foto: { nombre: "hogar", sol: -39 }, personas: [], cosas: [{ cosa: "motor", en: [0, 0, 0.6] }], camara: { a: ["motor"], tam: "medio", az: 7, el: 4, mov: "libre", dur: 2.36, libre: { desde: [0.25, 1.6, 2.3], mira: [0, 1.36, 0.4], hasta: [0.12, 1.25, 1.95], miraHasta: [0, 1.1, 0.4], fov: 36 } } }, () => { sinHielo(escarcha, hieloP, u)
    motor.poner({ t, giro: 0.4 + u * .2, sensor: 1, resbala: .06 + .2 * u }) }));
  // 20. motor
  add(at(6), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "manana", foto: { nombre: "hogar", sol: -39 }, personas: [], cosas: [{ cosa: "motor", en: [0, 0, 0.6] }], camara: { a: ["motor"], tam: "primer", az: 6, el: 4, mov: "libre", dur: 3.88, libre: { desde: [0.2, 1.45, 2.3], mira: [0, 1.15, 0.5], hasta: [0.35, 0.75, 2.1], miraHasta: [0, 0.42, 0.5], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    motor.poner({ t, giro: u * 2.2, sensor: 1, resbala: .5 + .25 * u, cae: ss(1.0, 1.7, u), mezcla: ss(1.9, 3.6, u) }) }));
  // 21. lupe sostiene varilla; beto manos a la cabeza
  add(at(6, 'si'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -7 }, personas: [{ quien: "lupe", en: [0.5, 3.1], cara: "preocupado", ve: "varilla", tiene: { cosa: "varilla", 'enseña': true }, giro: 1.745, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [0.05, 0, -0.05], peso: -0.9 }, { t: 1.97, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }, { quien: "beto", en: [0.45, 2.42], cara: "duda", ve: "varilla", luego: [{ t: at(6, 'aceite', 2) - (t - u), gesto: "manos a la cabeza", cara: "susto" }], giro: 1.396 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 1, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "varilla" }], camara: { a: ["beto", "lupe"], tam: "medio", az: 88, el: 4, mov: "libre", dur: 3.69, libre: { desde: [4.25, 1.35, 3], mira: [0.45, 0.92, 2.86], hasta: [3.85, 1.3, 2.82], miraHasta: [0.4, 0.95, 2.8], fov: 42 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t); escape(humoB, autoB, t)
    varilla.poner({ gota: u * 1.7 })
    bajaAcera(lupe); bajaAcera(beto) }));
  // 22. beto maneja autoB
  add(at(7), (t, u) => escenaDe(t, u, { lugar: "casaBeto", luz: "manana", foto: { nombre: "hogar", sol: -55 }, personas: [{ quien: "beto", maneja: "autoB", cara: "preocupado", en: [-10.6, -0.6], giro: 1.571, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.05, 0, 0.05], peso: 0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-10.6, 0, -0.6], giro: 0, rueda: { a: [-3.9, -0.6], t: 0, dura: Math.max(.6, 2.80 - (0)) }, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "cochera", en: [0, 0, 0], poner: { porton: 1 } }, { cosa: "lluvia", en: [-11.5, 0, -0.4] }], camara: { a: ["autoB"], tam: "primer", az: 7, el: 4, mov: "libre", dur: 2.8, libre: { desde: [-8.2, 1.9, 7.4], mira: [-9.2, 0.8, -0.5], hasta: [-5.4, 1.8, 7.6], miraHasta: [-5.2, 0.9, -0.6], fov: 46 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t, .6); escape(humoB, autoB, t, 1.3); lluvia.poner(t) }));
  // 23. nieta apoya mesa
  add(at(7, 'pegada'), (t, u) => escenaDe(t, u, { lugar: "casaBeto", luz: "manana", foto: { nombre: "hogar", sol: -55 }, personas: [{ quien: "nieta", mano: [{ a: "mesa", t: 0, como: "apoya", lado: "D", punto: [-0.17, 0.75, -0.36] }, { a: "mesa", t: 0, como: "apoya", lado: "I", punto: [0.17, 0.75, -0.36] }], en: [1.5, -0.92], cara: "feliz", luego: [{ t: 0.8, ve: "tazon" }, { t: 1.5, ve: "camara" }], giro: 0 }], cosas: [{ cosa: "autoB", en: [-3.9, 0, -0.6], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "cochera", en: [0, 0, 0], poner: { porton: [1, 0] } }, { cosa: "mesa", en: [1.5, 0, -0.28] }, { cosa: "sillaN", en: [1.75, 0, -1.62], giro: 0 }, { cosa: "tazon", en: [1.5, 0.66, -0.45] }, { cosa: "humo", en: [0, 0, 0] }, { cosa: "cuchara", en: [1.3, 0.666, -0.42] }], camara: { a: ["nieta"], tam: "medio", az: -2, el: 4, mov: "libre", dur: 2, libre: { desde: [0.2, 2, 7.6], mira: [0.45, 1, -0.6], hasta: [0.75, 1.5, 6], miraHasta: [0.75, 1, -0.6], fov: 54 } } }, () => { sinHielo(escarcha, hieloP, u)
    escape(humoB, autoB, t, 1.5); humo.poner(t, { en: [.12, .07, .42], hacia: [.7, .25, -.5], desde: t - u + .5, fuerza: 1.1 })
    come(nieta, u) }));
  // 24. nieta apoya mesa
  add(at(7, 'el'), (t, u) => escenaDe(t, u, { lugar: "casaBeto", luz: "manana", foto: { nombre: "hogar", sol: -55 }, personas: [{ quien: "nieta", mano: [{ a: "mesa", t: 0, como: "apoya", lado: "D", punto: [-0.17, 0.75, -0.36] }, { a: "mesa", t: 0, como: "apoya", lado: "I", punto: [0.17, 0.75, -0.36] }], en: [1.5, -0.92], cara: "feliz", luego: [{ t: at(7, 'gas') - (t - u), cara: "duda", ve: "tazon" }, { t: at(7, 'puede') - (t - u), cara: "cansado" }], giro: 0 }], cosas: [{ cosa: "autoB", en: [-3.9, 0, -0.6], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "cochera", en: [0, 0, 0], poner: { porton: [1, 0] } }, { cosa: "mesa", en: [1.5, 0, -0.28] }, { cosa: "sillaN", en: [1.75, 0, -1.62], giro: 0 }, { cosa: "tazon", en: [1.5, 0.66, -0.45] }, { cosa: "humo", en: [0, 0, 0] }, { cosa: "cuchara", en: [1.3, 0.666, -0.42] }], camara: { a: ["nieta"], tam: "primer", az: 38, el: 4, mov: "libre", dur: 2.64, libre: { desde: [3.7, 1.35, 3.4], mira: [0.85, 0.8, -0.2], hasta: [3.35, 1.3, 2.9], miraHasta: [1.05, 0.88, -0.45], fov: 56 } } }, () => { sinHielo(escarcha, hieloP, u)
    bajoPuerta(t, u, humo); come(nieta, u, 1 - ss(.9, 1.3, u)) }));
  // 25. beto está de pie (susto)
  add(at(7, 'aunque'), (t, u) => escenaDe(t, u, { lugar: "casaBeto", luz: "manana", foto: { nombre: "hogar", sol: -47 }, personas: [{ quien: "beto", en: [-0.6, 0.75], cara: "susto", luego: [{ t: at(7, 'abierto') - (t - u), cara: "susto" }], giro: -1.047 }], cosas: [{ cosa: "autoB", en: [-3.9, 0, -0.6], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "cochera", en: [0, 0, 0], poner: { porton: [0, 1] } }, { cosa: "mesa", en: [1.5, 0, -0.28] }, { cosa: "sillaN", en: [1.75, 0, -1.62], giro: 0 }, { cosa: "tazon", en: [1.5, 0.66, -0.45] }, { cosa: "cuchara", en: [1.3, 0.666, -0.42] }, { cosa: "humoG", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "medio", az: -82, el: 4, mov: "libre", dur: 1.93, libre: { desde: [-12.6, 1.25, 1.35], mira: [-4, 1.15, 0.1], hasta: [-10.2, 1.35, 1.35], miraHasta: [-1.5, 1.2, 0.45], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    cochera.poner({ porton: .45 + .55 * ss(0, .75, u) }); escape(humoB, autoB, t, 1.8, .5); llena(t, 1.2, humoG) }));
  // 26. beto camina; nieta camina
  add(at(8), (t, u) => escenaDe(t, u, { lugar: "casaBeto", luz: "manana", foto: { nombre: "hogar", sol: -41 }, personas: [{ quien: "beto", camina: { de: [-5.6, 0.85], por: [], a: [-9.3, 0.7], ritmo: "trote" }, cara: "susto" }, { quien: "nieta", camina: { de: [-6.4, 1.3], por: [], a: [-10.2, 1.5], ritmo: "trote" }, cara: "preocupado" }], cosas: [{ cosa: "autoB", en: [-3.9, 0, -0.6], giro: 0, poner: { cofre: 0, direccion: 0, faros: [1, 0] } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "cochera", en: [0, 0, 0], poner: { porton: 1 } }, { cosa: "humoG", en: [0, 0, 0] }], camara: { a: ["beto", "nieta"], tam: "amplio", az: -76, el: 4, mov: "libre", dur: 1.34, pulso: true, libre: { desde: [-14.4, 1.15, 2.5], mira: [-8, 0.95, 0.9], hasta: [-15.2, 1.2, 2.6], miraHasta: [-9.6, 1, 1.1], fov: 40 } } }, () => { sinHielo(escarcha, hieloP, u)
    escape(humoB, autoB, t, 1.8 * (1 - ss(.55, 1.0, u)), .5); llena(t, 1.2 - .7 * ss(.6, 1.4, u)) }));
  // 27. beto maneja autoB
  add(at(8, 'prende'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -35 }, personas: [{ quien: "beto", maneja: "autoB", cara: "feliz", en: [-3.4, 2.75], giro: 1.571 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: 0, faros: [0, 1] } }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "medio", az: 60, el: 4, mov: "libre", dur: 1.16, libre: { desde: [0.7, 1.55, 5], mira: [-2.9, 0.95, 2.9], hasta: [0.1, 1.4, 4.4], miraHasta: [-3, 1, 2.9], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t, 2.5 * ss(.2, .35, u) * (1 - ss(.6, 1.1, u)) + .3 * ss(.2, .35, u)); escape(humoB, autoB, t, ss(.2, .6, u)) }));
  // 28. hebilla
  add(at(8, 'ponte'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [], cosas: [{ cosa: "hebilla", en: [0, 0.8, 30] }], camara: { a: ["hebilla"], tam: "primer", az: 11, el: 4, mov: "libre", dur: 1.2, libre: { desde: [0.3, 1.25, 31.5], mira: [0, 0.98, 30], hasta: [0.12, 1.1, 31], miraHasta: [0, 0.95, 30], fov: 34 } } }, () => { sinHielo(escarcha, hieloP, u)
    hebilla.poner({ entra: ss(.1, at(8, 'cinturón') - at(8, 'ponte') + .15, u) }) }));
  // 29. cronometro
  add(at(8, 'espera'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -43 }, personas: [], cosas: [{ cosa: "cronometro", en: [0, 0.9, 30] }], camara: { a: ["cronometro"], tam: "medio", az: -8, el: 4, mov: "libre", dur: 1.32, libre: { desde: [-0.3, 1.35, 32.2], mira: [0, 1.21, 30], hasta: [0, 1.24, 31.25], fov: 36 } } }, () => { sinHielo(escarcha, hieloP, u)
    cronometro.poner({ k: ss(.05, at(8, 'segundos') - at(8, 'espera') + .1, u), t }) }));
  // 30. autoB
  add(at(8, 'sal'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -26 }, personas: [{ quien: "beto", maneja: "autoB", cara: "feliz", en: [-3.4, 2.75], giro: 1.463, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, 0.06], peso: 0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: -0.108, rueda: { a: [2.6, 3.4], t: 0, dura: Math.max(.6, 2.38 - (0)) }, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "taza", en: [0, 0, 0] }], camara: { a: ["autoB"], tam: "primer", az: 69, el: 4, mov: "libre", dur: 2.38, libre: { desde: [1.6, 1.6, 4.7], mira: "beto", hasta: [5.8, 1.55, 5.1], fov: 40 } } }, () => { sinHielo(escarcha, hieloP, u)
    enTablero(taza, autoB, u) }));
  // 31. autoB
  add(at(9), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -14 }, personas: [{ quien: "beto", maneja: "autoB", cara: "duda", en: [-3.4, 2.75], luego: [{ t: 0.7, cara: "susto", ve: "camara" }, { t: 1.4, cara: "duda", ve: "autoB" }, { t: at(9, 'hielo') - (t - u), cara: "enojo", ve: "camara" }], giro: 1.571 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: [-0.4, 0.45], faros: 0 } }, { cosa: "hieloP", en: [0, 0, 0] }], camara: { a: ["autoB"], tam: "medio", az: 81, el: 4, mov: "libre", dur: 2.52, libre: { desde: [0.9, 1.95, 3.3], mira: [-2.6, 1.15, 2.75], hasta: [0.2, 1.85, 3], miraHasta: [-2.7, 1.12, 2.75], fov: 36 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoB, t, .8); beto.cabeza.rotation.y += .34 * Math.sin(u * 4.2) * ss(.3, .6, u); beto.cabeza.updateMatrixWorld(true)
    hieloP.poner({ cubre: .1 + .9 * cl(u / (at(9, 'límpialos') - at(9, 'si'))) ** 2.4 }) }));
  // 32. beto apoya autoB
  add(at(9, 'límpialos'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "beto", mano: [{ a: "autoB", t: 0.1, hasta: 0.42, como: "apoya", con: "espatula", punto: [0.74, 1.1, -0.8] }, { a: "autoB", t: 0.42, como: "raspa", con: "espatula", punto: [0.74, 1.2, -0.64] }], en: [-2.28, 1.36], cara: "enojo", giro: 0, luego: [{ t: 0.34, d: 0.95, inclina: 0.135, cabeza: [0.04, 0, 0], peso: 0.9 }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: [-0.4, 0.45], faros: 0 } }, { cosa: "hieloP", en: [0, 0, 0] }, { cosa: "espatula" }, { cosa: "espatula" }], camara: { a: ["beto"], tam: "primer", az: 30, el: 4, mov: "libre", dur: 1.96, libre: { desde: [-0.5, 2.45, 5.1], mira: [-2.35, 1.3, 1.95], hasta: [-0.8, 2.3, 4.7], fov: 38 } } }, () => { sinHielo(escarcha, hieloP, u)
    hieloP.poner({ cubre: 1, limpia: .13 + .2 * ss(.42, 1.9, u) }) }));
  // 33. nieta camina; beto manos a la cabeza
  add(at(9, 'porque'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "nieta", camina: { de: [3.5, 1.25], por: [], a: [3.4, 2.45], ritmo: "trote" }, cara: "feliz" }, { quien: "beto", en: [3.05, 1], cara: "susto", ve: "nieta", luego: [{ t: at(9, 'sí') - (t - u), gesto: "manos a la cabeza", ve: "nieta" }], giro: 1.047 }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: [-0.4, 0.45], faros: 0 } }, { cosa: "hieloP", en: [0, 0, 0] }, { cosa: "pelota", en: [1.3, 0.1, 3] }], camara: { a: ["nieta"], tam: "amplio", az: -81, el: 4, mov: "libre", dur: 2.12, libre: { desde: [-2.05, 1.4, 2.75], mira: [2.95, 0.92, 1.95], hasta: [-1.9, 1.38, 2.72], miraHasta: [2.95, 0.9, 1.98], fov: 52 } } }, () => { sinHielo(escarcha, hieloP, u)
    hieloP.poner({ cubre: 1, limpia: .76 }); ruedaPelota(u); bajaAcera(nieta) }));
  // 34. beto sostiene manual
  add(at(9, 'y'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "beto", en: [-1.9, 1.3], cara: "sorpresa", ve: "manual", tiene: { cosa: "manual", 'enseña': true }, giro: 0.262, luego: [{ t: 0.34, d: 0.95, inclina: -0.11, cabeza: [-0.03, 0, 0.03], peso: 0.9 }] }], cosas: [{ cosa: "autoB", en: [-3.4, -0.11, 2.75], giro: 0, poner: { cofre: 0, direccion: [-0.4, 0.45], faros: 0 } }, { cosa: "polvo", en: [0, 0, 0] }, { cosa: "manual" }], camara: { a: ["beto"], tam: "medio", az: 23, el: 9, mov: "acercar", dur: 2.03 } }, () => { sinHielo(escarcha, hieloP, u)
    soplaPolvo(t, u, polvo) }));
  // 35. beto sostiene taza; lupe sostiene taza2
  add(at(10), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -11 }, personas: [{ quien: "beto", en: [-3.66, 0.1], asiento: 0.45, cara: "feliz", tiene: { cosa: "taza", 'enseña': true }, giro: 1.571, ve: "lupe", luego: [{ t: 0.34, d: 0.95, inclina: 0.05, cabeza: [-0.03, 0, -0.06], lado: -0.1 }] }, { quien: "lupe", en: [-2.14, 0.1], asiento: 0.45, cara: "feliz", tiene: { cosa: "taza2", 'enseña': true }, giro: -1.571, ve: "beto", luego: [{ t: 0.52, d: 0.95, inclina: 0.05, cabeza: [-0.03, 0, -0.06], lado: -0.1 }] }], cosas: [{ cosa: "mesaC", en: [-2.9, 0, 0.1] }, { cosa: "silla", en: [-3.72, 0, 0.1], giro: 1.571 }, { cosa: "silla2", en: [-2.08, 0, 0.1], giro: -1.571 }, { cosa: "taza" }, { cosa: "taza2" }], camara: { a: ["beto", "lupe"], tam: "medio", az: -46, el: 4, mov: "libre", dur: 1.94, libre: { desde: [-7, 2, 5], mira: [-2.3, 0.85, 0.5], hasta: [-6, 1.55, 4], miraHasta: [-2.8, 0.85, 0.1], fov: 46 } } }, () => { sinHielo(escarcha, hieloP, u) }));
  // 36. beto bebe; lupe sostiene taza2
  add(at(10, 'para'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -44 }, personas: [{ quien: "beto", bebe: 0.15, en: [-3.66, 0.1], asiento: 0.45, cara: "feliz", tiene: { cosa: "taza", 'enseña': true }, giro: 1.571, ve: "lupe", luego: [{ t: 0.34, d: 0.95, inclina: 0.05, cabeza: [-0.03, 0, 0.06], lado: 0.1 }] }, { quien: "lupe", en: [-2.14, 0.1], asiento: 0.45, cara: "feliz", tiene: { cosa: "taza2", 'enseña': true }, luego: [{ t: 0.4, gesto: "asentir" }], giro: -1.571, ve: "beto" }], cosas: [{ cosa: "mesaC", en: [-2.9, 0, 0.1] }, { cosa: "silla", en: [-3.72, 0, 0.1], giro: 1.571 }, { cosa: "silla2", en: [-2.08, 0, 0.1], giro: -1.571 }, { cosa: "vapor", en: [-2.9, 0.78, 0.1] }, { cosa: "taza" }, { cosa: "taza2" }], camara: { a: ["beto", "lupe"], tam: "medio", az: -9, el: 4, mov: "libre", dur: 1.8, libre: { desde: [-3.7, 1.45, 4.9], mira: [-2.92, 0.95, 0.1], hasta: [-3.3, 1.35, 4.4], fov: 44 } } }, () => { sinHielo(escarcha, hieloP, u)
    vapor.poner(t, .8) }));
  // 37. otro apoya autoO; beto camina
  add(at(10, 'y'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -37 }, personas: [{ quien: "otro", mano: [{ a: "autoO", t: 0, hasta: 0.3, como: "apoya", punto: [1.4, 0.95, -0.84] }, { a: "autoO", t: 0.3, como: "acaricia", punto: [1.4, 1, -0.66] }], en: [2.92, 4.61], cara: "tierno", giro: 0, ve: "beto", luego: [{ t: 0.43, d: 0.95, inclina: 0.11, cabeza: [0.02, 0, -0.09], peso: -0.9 }, { t: 2.08, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }] }, { quien: "beto", camina: { de: [-2, 0.95], por: [], a: [-0.2, 1.3], ritmo: "prisa" }, cara: "sorpresa", ve: "otro", luego: [{ t: at(10, 'antes') - (t - u), cara: "preocupado", ve: "otro" }] }, { quien: "lupe", en: [-2.14, 0.1], asiento: 0.45, cara: "feliz", ve: "otro", tiene: { cosa: "taza2", 'enseña': true }, giro: 0.843, luego: [{ t: 0.52, d: 0.95, inclina: 0.05, cabeza: [-0.03, 0, -0.06], lado: -0.1 }, { t: 1.97, d: 0.95, inclina: -0.023, cabeza: [0, 0, 0], lado: 0.09 }] }], cosas: [{ cosa: "mesaC", en: [-2.9, 0, 0.1] }, { cosa: "silla", en: [-3.72, 0, 0.1], giro: 1.571 }, { cosa: "silla2", en: [-2.08, 0, 0.1], giro: -1.571 }, { cosa: "taza", en: [-3.05, 0.76, 0.2] }, { cosa: "autoO", en: [1, -0.11, 6], giro: 0, poner: { cofre: 0, direccion: 0, faros: 1 } }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "taza2" }], camara: { a: ["otro", "beto"], tam: "medio", az: 40, el: 4, mov: "libre", dur: 3.08, libre: { desde: [5.6, 1.9, 8.6], mira: [1.6, 1, 3.9], hasta: [5, 1.8, 8.6], miraHasta: [1, 1, 3.6], fov: 52 } } }, () => { sinHielo(escarcha, hieloP, u)
    tiembla(autoO, t, 1.6); escape(humoB, autoO, t, 1.8); bajaAcera(otro) }));
}
