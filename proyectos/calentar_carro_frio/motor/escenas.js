// GENERADO por --paso=montar desde proyectos/<id>/planos.json: corrige allí y repite el paso.
// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { carro } from '../../utileria/_reuso/mujeres_al_volante/utileria/carro.js';
import { crearMotorAbierto } from '../../utileria/_reuso/piezas_directo/utileria/mecanica.js';
// Cómo se usa (3D, en escenario()):
//   pieza(carro(), [0, 0, 0], 0, 0.63)
//   pieza(crearMotorAbierto())
// </inventario>
import { material } from '../../../piezas_directo/utileria/materiales.js';
import { crearAmbiente } from '../../../piezas_directo/utileria/ambientes.js';
import { crearTallerMecanico } from '../../../piezas_directo/utileria/mecanica.js';
import { crearNubeGas } from '../../utileria/escenarios.js';
import { crearMedidorMotor, crearTanqueAceite, crearCocheraCorte, crearParabrisas, crearHebilla, crearTazaCafe, crearCronometro, crearMotorCorte, crearMesaCafe, crearManual, crearEscarcha, crearRotuloFrio } from '../../utileria/escenarios.js';
const VIDEO = { fondo: 10335428, ambiente: [11192552, 4204058], principal: 16767408, contraluz: [2934015, 16751162], ella: {  }, el: {  }, foto: {  }, subtitulos: { detras: [[1, "calentarse", 1], [4, "loco", 1], [10, "minutos", 1]] } };
let beto, lupe, autoB, autoL, humoB, medB, medL, tanque, parabrisas, hebilla, taza, cafe, manual, bloque, humoC, rotulo;
/** Pieza hecha deprisa para este video: el motor la remata (cantos, material, sombra) y `--paso=pulir` la apunta para otra sesión. */
const rapida = (p) => { (p.marco || p.grupo || p.g || p).userData.rapida = true; return p; };
const autos = {}; const humos = {}; const piezas = {};
function auto(id, color) { const c = carro({ color }); const m = c.grupo || c; m.scale.setScalar(0.63); const grupo = new T.Group(); grupo.add(m); autos[id] = { grupo }; return grupo; }
function humo(id, opciones) { const h = crearNubeGas(opciones); humos[id] = h; return h.grupo; }
function guarda(id, p) { piezas[id] = p; return p.grupo; }
function escape(t) { const a = autos.b.grupo; a.updateMatrixWorld(true); const p = a.localToWorld(new T.Vector3(0.5, 0.4, -2.4)); const h = a.localToWorld(new T.Vector3(0.9, 1.3, -3.6)); humos.b.poner(t, [p.x, p.y, p.z], [h.x, h.y, h.z]); }
async function escenario() {
  ELENCO.beto = beto = persona("vecino", { edad: 68 }); ELENCO.beto.nombre = 'beto';
  ELENCO.lupe = lupe = persona("madre", { ropa: "sueter" }); ELENCO.lupe.nombre = 'lupe';
  ELENCO.autoB = autoB = pieza(auto('b', '#27508c'));
  ELENCO.autoL = autoL = pieza(auto('l', '#b8382f'));
  ELENCO.humoB = humoB = pieza(humo('b', { tam: 0.55, opacidad: 0.6 }));
  ELENCO.medB = medB = pieza(rapida(guarda('mb', crearMedidorMotor({ nombre: 'DON BETO' }))));
  ELENCO.medL = medL = pieza(rapida(guarda('ml', crearMedidorMotor({ nombre: 'LUPE' }))));
  ELENCO.tanque = tanque = pieza(rapida(guarda('t', crearTanqueAceite())));
  ELENCO.parabrisas = parabrisas = pieza(rapida(guarda('p', crearEscarcha())));
  ELENCO.hebilla = hebilla = pieza(rapida(guarda('h', crearHebilla())));
  ELENCO.taza = taza = pieza(rapida(crearMesaCafe()));
  ELENCO.cafe = cafe = pieza(rapida(guarda('c', crearCronometro())));
  ELENCO.manual = manual = pieza(rapida(crearManual()));
  ELENCO.bloque = bloque = pieza(rapida(guarda('m', crearMotorCorte())));
  ELENCO.humoC = humoC = pieza(humo('c', { color: '#8d8796', tam: 0.9, n: 40, opacidad: 0.55 }));
  ELENCO.rotulo = rotulo = pieza(rapida(crearRotuloFrio()));
  ELENCO._cochera = { rapido: true, fondo: fondo2d({ lugar: "calle", hora: "atardecer" }), ver: [pieza(Object.assign(new T.Mesh(new T.CircleGeometry(9, 64).rotateX(-Math.PI / 2), material('tierra_seca')), { receiveShadow: true })), pieza(rapida(crearCocheraCorte()))] };
  ELENCO._calle = { fondo: fondo2d({ hora: "dia", lugar: "barrio" }), ver: [pieza(crearAmbiente('calle', { hora: "dia" }))] };
  ELENCO._calle__atardecer = { fondo: fondo2d({ hora: "atardecer", lugar: "barrio" }), ver: [pieza(crearAmbiente('calle', { hora: "atardecer" }))] };
  ELENCO._taller = { fondo: "#cfe0ea", ver: [pieza(crearTallerMecanico())] };
}
function ocultar() {}
function planos({ at, add }) {
  // 1. beto está de pie (feliz)
  add(at(1), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "feliz", ve: "camara", luego: [{ t: 1.8, cara: "duda", ve: "autoB" }, { t: 2.14, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, -0.06], peso: -0.9 }, { t: 3.59, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }], giro: 0.175 }], cosas: [{ cosa: "autoB", en: [-0.9, 0, -2.2], giro: -0.96 }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "amplio", az: 10, el: 8, mov: "acercar", dur: 4.33, d: 5.2 } }, () => { escape(t) }));
  // 2. beto está de pie (sorpresa)
  add(at(1, 'solo'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "sorpresa", ve: "camara", giro: 0.175, luego: [{ t: 0.34, d: 0.95, inclina: -0.11, cabeza: [-0.03, 0, 0.03], peso: 0.9 }, { t: 1.79, d: 0.95, inclina: 0.05, cabeza: [0, 0, 0], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-0.9, 0, -2.2], giro: -0.96 }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "primer", az: 10, el: 0, mov: "golpe", dur: 2.38 } }, () => { escape(t) }));
  // 3. beto está de pie (calma); lupe está de pie (feliz)
  add(at(2), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "calma", ve: "camara", giro: -1.391, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }, { t: 3.14, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }, { t: 4.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }, { t: 6.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, -0.05], peso: -0.9 }] }, { quien: "lupe", en: [-0.6, 0.5], cara: "feliz", ve: "camara", giro: 1.751, luego: [{ t: 0.52, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, -0.06], peso: -0.9 }, { t: 1.97, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }, { t: 3.32, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, -0.06], peso: -0.9 }, { t: 4.97, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: 0.9 }, { t: 6.52, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, -0.06], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-1.5, 0, -1.6], giro: -1.92 }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [1.5, 0, -1.6], giro: -1.222 }], camara: { a: ["beto", "lupe"], tam: "amplio", az: 10, el: 12, mov: "quieta", dur: 7.87, d: 6.8 } }, () => { escape(t)
    autos.b.grupo.position.x = -1.5 + Math.sin(t * 38) * 0.015
    autos.l.grupo.position.set(1.5, 0, -1.6 + Math.max(0, u - 4.5) * 0.7) }));
  // 4. medB, medL
  add(at(2, 'ella'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "calma", giro: -1.391, ve: "lupe", luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.03, 0, 0.05], peso: 0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: -0.9 }] }, { quien: "lupe", en: [-0.6, 0.5], cara: "feliz", giro: 1.751, ve: "beto", luego: [{ t: 0.7, gesto: "asentir" }] }], cosas: [{ cosa: "autoB", en: [-1.5, 0, -1.6], giro: -1.92 }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "autoL", en: [1.5, 0, -1.6], giro: -1.222 }, { cosa: "medB", en: [-0.45, 0, 2.2] }, { cosa: "medL", en: [0.45, 0, 2.2] }], camara: { a: ["medB", "medL"], tam: "medio", az: 0, el: 0, mov: "acercar", dur: 2.36, d: 6.8 } }, () => { piezas.mb.poner(0.1 + u * 0.12)
    piezas.ml.poner(0.12 + u * 0.78) }));
  // 5. beto brazos cruzados
  add(at(3), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "cansado", luego: [{ t: 0.3, gesto: "brazos cruzados" }, { t: 1, cara: "duda", ve: "autoB" }, { t: 3.2, cara: "preocupado", ve: "camara", gesto: "mirar la hora" }], giro: -0.209 }], cosas: [{ cosa: "autoB", en: [-1.5, 0, -1.6], giro: -1.92 }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "medio", az: -12, el: 3, mov: "alejar", dur: 4.68, d: 4.6 }, titulo: [{ texto: "0 METROS" }] }, () => { escape(t) }));
  // 6. rotulo, autoB
  add(at(3, 'llantas'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -72 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "preocupado", giro: 0, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [0.05, 0, 0.05], peso: 0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: -0.9 }] }], cosas: [{ cosa: "autoB", en: [-1.5, 0, -1.6], giro: -1.92 }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "rotulo", en: [0, 0, 0] }], camara: { a: ["rotulo", "autoB"], tam: "medio", az: -37, el: 4, mov: "acercar", dur: 3.02, d: 6.5 } }, () => { escape(t)
    autos.b.grupo.updateMatrixWorld(true)
    { const w = autos.b.grupo.localToWorld(new T.Vector3(1.3, 1.05, 1.65)); rotulo.position.copy(w); rotulo.lookAt(w.x, w.y, w.z + 5); } }));
  // 7. beto explicar
  add(at(4), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "orgulloso", habla: true, ve: "camara", luego: [{ t: 0.3, gesto: "explicar" }], giro: -0.262 }], cosas: [{ cosa: "autoB", en: [-1.5, 0, -1.6], giro: -1.92 }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["beto"], tam: "primer", az: -15, el: 0, mov: "acercar", dur: 2.56 } }, () => { escape(t) }));
  // 8. autoB
  add(at(4, 'antes'), (t, u) => escenaDe(t, u, { lugar: "calle__atardecer", luz: "atardecer", foto: { nombre: "hogar", sol: 27 }, personas: [], cosas: [{ cosa: "autoB", en: [0, 0, -0.6], giro: -0.611 }, { cosa: "humoB", en: [0, 0, 0] }], camara: { a: ["autoB"], tam: "amplio", az: -35, el: 10, mov: "alejar", dur: 4.71, d: 8.5 }, titulo: [{ texto: "CARBURADOR" }] }, () => { autos.b.grupo.position.x = Math.sin(t * 30) * 0.02 * (1 - u)
    escape(t) }));
  // 9. bloque
  add(at(5), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "atardecer", foto: { nombre: "hogar", sol: -32 }, personas: [], cosas: [{ cosa: "bloque", en: [0, 0, 0] }], camara: { a: ["bloque"], tam: "medio", az: 30, el: 12, mov: "acercar", dur: 7.97, d: 5.2 } }, () => { piezas.m.poner(t) }));
  // 10. bloque
  add(at(5, 'esconde'), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "atardecer", foto: { nombre: "hogar", sol: -32 }, personas: [], cosas: [{ cosa: "bloque", en: [0, 0, 0] }], camara: { a: ["bloque"], tam: "medio", az: 20, el: 4, mov: "golpe", dur: 1.37, d: 5.2 } }, () => { piezas.m.poner(t) }));
  // 11. tanque
  add(at(6), (t, u) => escenaDe(t, u, { lugar: "taller", luz: "atardecer", foto: { nombre: "hogar", sol: -35 }, personas: [], cosas: [{ cosa: "tanque", en: [0, 0, 0] }], camara: { a: ["tanque"], tam: "medio", az: 0, el: 10, mov: "acercar", dur: 7.57, d: 4.6 } }, () => { piezas.t.poner(t, (u - 3) / 3.5) }));
  // 12. beto brazos cruzados
  add(at(7), (t, u) => escenaDe(t, u, { lugar: "cochera", luz: "atardecer", foto: { nombre: "hogar", sol: 6 }, personas: [{ quien: "beto", en: [0.2, 1.3], cara: "feliz", ve: "camara", luego: [{ t: 1.2, cara: "duda", ve: "autoB" }, { t: 2.8, ve: "camara", gesto: "brazos cruzados" }], giro: 0 }], cosas: [{ cosa: "autoB", en: [-1.3, 0, -0.9], giro: -2.182 }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "humoC", en: [0, 0, 0] }], camara: { a: ["beto", "autoB"], tam: "amplio", az: -56, el: 8, mov: "acercar", dur: 4.95, d: 11.5 } }, () => { escape(t)
    humos.c.poner(t, [0.1, 0.4, -1.6], [2.2, 1.8, -1.6], Math.min(1, 0.4 + u * 0.2)) }));
  // 13. lupe está de pie (susto)
  add(at(7, 'humo'), (t, u) => escenaDe(t, u, { lugar: "cochera", luz: "atardecer", foto: { nombre: "hogar", sol: 6 }, personas: [{ quien: "lupe", en: [0.9, 0.5], cara: "susto", ve: "camara", giro: 0, luego: [{ t: 0.7, gesto: "manos a la cabeza" }] }], cosas: [{ cosa: "autoB", en: [-1.3, 0, -0.9], giro: -2.182 }, { cosa: "humoB", en: [0, 0, 0] }, { cosa: "humoC", en: [0, 0, 0] }], camara: { a: ["lupe", "autoB"], tam: "amplio", az: -32, el: 8, mov: "quieta", dur: 4.41, d: 11, temblor: at(7, 'matarte') - (t - u) } }, () => { escape(t)
    humos.c.poner(t, [0.1, 0.4, -1.4], [2.3, 1.5, -0.1]) }));
  // 14. hebilla
  add(at(8), (t, u) => escenaDe(t, u, { lugar: "calle__atardecer", luz: "atardecer", foto: { nombre: "hogar", sol: 43 }, personas: [], cosas: [{ cosa: "hebilla", en: [0, 0, 1] }], camara: { a: ["hebilla"], tam: "medio", az: 8, el: 4, mov: "acercar", dur: 3.7, d: 4.4 } }, () => { piezas.h.poner((u - 0.3) / 0.9) }));
  // 15. cafe
  add(at(8, 'espera'), (t, u) => escenaDe(t, u, { lugar: "calle__atardecer", luz: "atardecer", foto: { nombre: "hogar", sol: 35 }, personas: [], cosas: [{ cosa: "cafe", en: [0, 0, 0.6] }, { cosa: "autoB", en: [-0.6, 0, -1.8], giro: -0.96 }], camara: { a: ["cafe"], tam: "medio", az: 0, el: 0, mov: "quieta", dur: 1.32, d: 4.6 } }, () => { piezas.c.poner(u) }));
  // 16. autoB
  add(at(8, 'sal'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -25 }, personas: [], cosas: [{ cosa: "autoB", en: [-0.6, 0, -1.6], giro: -1.047 }], camara: { a: ["autoB"], tam: "amplio", az: -60, el: 8, mov: "quieta", dur: 2.38, d: 5.5 } }, () => { autos.b.grupo.position.x += u * 0.3
    autos.b.grupo.position.z += u * 0.35
    escape(t) }));
  // 17. autoB
  add(at(9), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [], cosas: [{ cosa: "autoB", en: [0, 0, -0.6], giro: 0 }, { cosa: "parabrisas", en: [0, 0, -0.6], giro: -1.571 }], camara: { a: ["autoB"], tam: "medio", az: 0, el: 16, mov: "acercar", dur: 6.68, d: 4.4 } }, () => { piezas.p.poner((u - 0.8) / 2.6) }));
  // 18. beto sostiene manual
  add(at(9, 'revisa'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "feliz", tiene: { cosa: "manual", 'enseña': true }, giro: 0.489, luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, 0.06], peso: 0.9 }] }], cosas: [{ cosa: "autoB", en: [-0.6, 0, -1.8], giro: -0.96 }, { cosa: "manual" }], camara: { a: ["beto"], tam: "medio", az: 28, el: 6, mov: "alejar", dur: 1.95 } }));
  // 19. beto señalar
  add(at(10), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -52 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "feliz", ve: "camara", luego: [{ t: 0.8, ve: "taza", cara: "tierno" }, { t: 2, ve: "camara", cara: "feliz", gesto: "señalar" }], giro: -0.175 }], cosas: [{ cosa: "autoB", en: [-0.6, 0, -1.8], giro: -0.96 }, { cosa: "taza", en: [-0.1, 0, 0.6] }], camara: { a: ["beto"], tam: "medio", az: -10, el: 6, mov: "acercar", dur: 3.74, d: 4.6 } }));
  // 20. beto está de pie (feliz); lupe señalar
  add(at(10, 'y'), (t, u) => escenaDe(t, u, { lugar: "calle", luz: "manana", foto: { nombre: "hogar", sol: -5 }, personas: [{ quien: "beto", en: [0.5, 0.3], cara: "feliz", giro: 0, ve: "lupe", luego: [{ t: 0.34, d: 0.95, inclina: 0.11, cabeza: [-0.03, 0, 0.06], peso: 0.9 }, { t: 1.79, d: 0.95, inclina: -0.05, cabeza: [0, 0, 0], peso: -0.9 }] }, { quien: "lupe", en: [0.5, 1.25], cara: "picaro", ve: "camara", luego: [{ t: 0.3, gesto: "señalar" }], giro: 3.142 }], cosas: [{ cosa: "autoB", en: [-0.6, 0, -1.8], giro: -0.96 }, { cosa: "taza", en: [-0.1, 0, 0.6] }], camara: { a: ["beto", "lupe"], tam: "medio", az: 90, el: 0, mov: "quieta", dur: 3.08, d: 4.6 } }));
}
