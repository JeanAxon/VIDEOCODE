// GENERADO por --paso=montar desde proyectos/<id>/planos.json: corrige allí y repite el paso.
// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearPerro } from '../../utileria/_reuso/piezas_directo/utileria/naturaleza.js';
import { crearGallina } from '../../utileria/_reuso/piezas_directo/utileria/gallina.js';
// Cómo se usa (3D, en escenario()):
//   pieza(crearPerro())
//   pieza(crearGallina())
// </inventario>
import { material } from '../../../piezas_directo/utileria/materiales.js';
import { crearCocina, crearPatio } from '../../utileria/escenarios.js';
import { crearHuevo, crearHuevoAbierto, crearBote, crearTaller, crearDedo, crearSarten, crearCampana, crearMonedas, crearComedero, crearHuevoGrande, juntar, crearPlatoFrito, crearCascarones, crearLetrero } from '../../utileria/huevos.js';
const VIDEO = { fondo: 10335428, ambiente: [11192552, 4204058], principal: 16767408, contraluz: [2934015, 16751162], ella: {  }, el: {  }, foto: {  } };
let rosa, huevo, basurero, gallina, cascara, partido, clueca, gallinota, fabrica, perro, comida, granudo, dedo, sarten, bolota, campana, huevocae, pareja, gasto, aspero, platillo, cascarones, ladrido, letrero, primero, ofendida;
let vGuau, vCal, hGan, galG, vCas, gPar, gGasto, hAsp, hPag, platoF, vGal, hMano, cubo, galA, hSolo, vAb, vMon, galB, hLiso, hGran, galC, vTal, vPerro, vCom, hDedo, vDedo, vSar, hGrande, vCam, hBote, sartenC, galD;
const aletear = (g, t, k) => { g.alas[0].rotation.x = -k * Math.abs(Math.sin(t * 16)) * 1.1; g.alas[1].rotation.x = k * Math.abs(Math.sin(t * 16)) * 1.1; };
const picar = (g, u, k = 1) => { g.cabeza.rotation.z = -k * Math.max(0, Math.sin(u * 7)) * 0.9; };
hMano = crearHuevo({ alto: 0.085 }); cubo = crearBote(); galA = crearGallina(); hSolo = crearHuevo({ alto: 0.1 }); vAb = crearHuevoAbierto(); vMon = crearMonedas(); galB = crearGallina(); hLiso = crearHuevo({ alto: 0.1, bolitas: false, semilla: 8 }); hGran = crearHuevo({ alto: 0.1, semilla: 21 }); vTal = crearTaller(); vPerro = crearPerro(); vCom = crearComedero(); hDedo = crearHuevo({ alto: 0.16 }); vDedo = crearDedo(); vSar = crearSarten(); hGrande = crearHuevoGrande({ alto: 0.15 }); vCam = crearCampana(); hBote = crearHuevo({ alto: 0.11, semilla: 12 }); galD = crearGallina(); vGal = crearGallina(); vGal.grupo.scale.multiplyScalar(6.2);
hAsp = crearHuevo({ alto: 0.1, semilla: 21 }); hPag = crearHuevo({ alto: 0.1 }); platoF = crearPlatoFrito(); gPar = juntar([hLiso.grupo, -0.072], [hGran.grupo, 0.072]); gGasto = juntar([hPag.grupo, -0.06], [vMon.grupo, 0.045, 0.02]); vCas = crearCascarones().grupo; vCas.scale.setScalar(0.3); galB.grupo.scale.multiplyScalar(0.62); vGuau = crearLetrero('¡GUAU!', 0.62, { fondo: '#ffd23f' }); vCal = crearLetrero('CON MUCHO CALCIO', 0.54, { fondo: '#33202a', tinta: '#ffd23f', poste: 0.34 }); hGan = crearHuevo({ alto: 0.1 }); galG = crearGallina();
async function escenario() {
  ELENCO.rosa = rosa = persona("suegra"); rosa.nombre = 'rosa';
  ELENCO.huevo = huevo = pieza(hMano.grupo);
  ELENCO.basurero = basurero = pieza(cubo.grupo);
  ELENCO.gallina = gallina = pieza(galA.grupo);
  ELENCO.cascara = cascara = pieza(hSolo.grupo);
  ELENCO.partido = partido = pieza(vAb.grupo);
  ELENCO.clueca = clueca = pieza(galB.grupo);
  ELENCO.gallinota = gallinota = pieza(vGal.grupo);
  ELENCO.fabrica = fabrica = pieza(vTal.grupo);
  ELENCO.perro = perro = pieza(vPerro.grupo);
  ELENCO.comida = comida = pieza(vCom);
  ELENCO.granudo = granudo = pieza(hDedo.grupo);
  ELENCO.dedo = dedo = pieza(vDedo);
  ELENCO.sarten = sarten = pieza(vSar.grupo);
  ELENCO.bolota = bolota = pieza(hGrande.grupo);
  ELENCO.campana = campana = pieza(vCam.grupo);
  ELENCO.huevocae = huevocae = pieza(hBote.grupo);
  ELENCO.pareja = pareja = pieza(gPar);
  ELENCO.gasto = gasto = pieza(gGasto);
  ELENCO.aspero = aspero = pieza(hAsp.grupo);
  ELENCO.platillo = platillo = pieza(platoF);
  ELENCO.cascarones = cascarones = pieza(vCas);
  ELENCO.ladrido = ladrido = pieza(vGuau);
  ELENCO.letrero = letrero = pieza(vCal);
  ELENCO.primero = primero = pieza(hGan.grupo);
  ELENCO.ofendida = ofendida = pieza(galG.grupo);
  ELENCO._cocina = { fondo: "#f0e2c8", ver: [pieza(crearCocina())] };
  ELENCO._barra = { fondo: "#f0e2c8", ver: [pieza(crearCocina())] };
  ELENCO._patio = { fondo: fondo2d({ lugar: "campo", hora: "dia" }), ver: [pieza(Object.assign(new T.Mesh(new T.CircleGeometry(9, 64).rotateX(-Math.PI / 2), material('tierra_seca')), { receiveShadow: true })), pieza(crearPatio())] };
}
function ocultar() {}
function planos({ at, add }) {
  // 1. primero
  add(at(1), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "primero", en: [-0.02, 0.9, -0.6] }, { cosa: "ofendida", en: [0.1, 0.9, -0.95], giro: -2.007 }], camara: { a: ["primero"], tam: "medio", az: -4, el: 12, mov: "acercar", dur: 1.29, d: 0.66 } }, () => { hGan.poner(t, { giro: -0.3 + u * 0.35 }); aletear(galG, t, 1); galG.cabeza.rotation.z = 0.2 * Math.sin(u * 10) }));
  // 2. rosa sostiene huevo
  add(at(1, 'ibas'), (t, u) => escenaDe(t, u, { lugar: "cocina", luz: "manana", personas: [{ quien: "rosa", en: [-0.2, 0.05], cara: "asco", ve: "huevo", tiene: { cosa: "huevo", 'enseña': true }, giro: 0.14, luego: [{ t: 0.55, inclina: 0.12, lado: 0.04, cabeza: [0.06, 0.1, 0.05] }] }], cosas: [{ cosa: "basurero", en: [0.22, 0, 0.3], poner: { abrir: 1 } }, { cosa: "gallina", en: [0.21, 0.9, -0.66], giro: -2.618 }, { cosa: "huevo" }], camara: { a: ["rosa"], tam: "medio", az: 8, el: 10, mov: "acercar", dur: 1.44, d: 3.2 } }, () => { cubo.poner(t, { abrir: 1 }); aletear(galA, t, 1); galA.cabeza.rotation.z = 0.15 * Math.sin(u * 9) }));
  // 3. cascara
  add(at(1, 'probable'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "cascara", en: [0, 0.9, -0.6] }, { cosa: "clueca", en: [0.2, 1.135, -0.92], giro: -1.745 }], camara: { a: ["cascara"], tam: "primer", az: -10, el: 8, mov: "acercar", dur: 2.52, d: 0.439 } }, () => { hSolo.poner(t, { giro: -1.45 + u * 0.5 }); picar(galB, u, 0.35) }));
  // 4. partido
  add(at(2), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "partido", en: [0, 0.9, -0.68] }], camara: { a: ["partido"], tam: "medio", az: 0, el: 29, mov: "acercar", dur: 2.46, d: 0.81 } }, () => { vAb.grupo.scale.setScalar(0.3); vAb.poner(t, { abrir: ss(0.35, 1.9, u) }) }));
  // 5. partido
  add(at(2, 'clara'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "partido", en: [0, 0.9, -0.68] }], camara: { a: ["partido"], tam: "primer", az: 5, el: 46, mov: "acercar", dur: 2.22, d: 0.413 } }, () => { vAb.grupo.scale.setScalar(0.3); vAb.poner(t, { abrir: 1 }) }));
  // 6. cascarones
  add(at(2, 'porque'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "cascarones", en: [0, 0.9, -0.6] }], camara: { a: ["cascarones"], tam: "primer", az: -6, el: 22, mov: "acercar", dur: 2.22, d: 0.74 } }));
  // 7. rosa negar
  add(at(3), (t, u) => escenaDe(t, u, { lugar: "cocina", luz: "manana", personas: [{ quien: "rosa", en: [-0.2, 0.05], cara: "triste", ve: "basurero", luego: [{ t: 0.6, cara: "decepcion", gesto: "negar" }, { t: 1.9, cara: "triste", gesto: "pensar" }, { t: 3.3, cara: "preocupado", ve: "camara" }], giro: -0.244 }], cosas: [{ cosa: "basurero", en: [0.22, 0, 0.3], poner: { abrir: 1 } }, { cosa: "gallina", en: [0.21, 0.9, -0.66], giro: -2.618 }, { cosa: "huevocae", en: [0.22, 1.2, 0.3] }], camara: { a: ["rosa"], tam: "amplio", az: -14, el: 12, mov: "alejar", dur: 2.4, d: 4.35 } }, () => { cubo.poner(t, { abrir: 1 }); const q = (u + 0.94) % 1.1; hBote.grupo.position.set(0.22, Math.max(0.4, 0.98 - 4.9 * q * q), 0.3); hBote.poner(t, { giro: u * 6 }); aletear(galA, t, 0.6); galA.cabeza.rotation.z = -0.35 }));
  // 8. gasto
  add(at(3, 'perdiste'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "gasto", en: [0, 0.9, -0.6] }], camara: { a: ["gasto"], tam: "primer", az: 2, el: 17, mov: "acercar", dur: 2.4, d: 0.98 } }, () => { hPag.poner(t, { giro: -1.45 }); vMon.grupo.scale.setScalar(0.75); vMon.poner(t, { n: ss(0.1, 1.6, u) }) }));
  // 9. pareja
  add(at(4), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "pareja", en: [0, 0.9, -0.6] }, { cosa: "clueca", en: [0, 0.9, -0.92], giro: -1.571 }], camara: { a: ["pareja"], tam: "medio", az: 12, el: 15, mov: "acercar", dur: 4.02, d: 1.2 } }, () => { hLiso.poner(t, { giro: u * 0.6 }); hGran.poner(t, { giro: -1.45 + u * 0.3 }); galB.grupo.rotation.y = -Math.PI / 2 + 0.7 * Math.sin(u * 2.4) }));
  // 10. aspero
  add(at(4, 'arena'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "aspero", en: [0, 0.9, -0.6] }], camara: { a: ["aspero"], tam: "detalle", az: 3, el: 6, mov: "acercar", dur: 1.48, d: 0.31 } }, () => { hAsp.poner(t, { giro: -1.45 + u * 0.5 }) }));
  // 11. gallinota
  add(at(5), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }], camara: { a: ["gallinota"], tam: "amplio", az: 2, el: 4, mov: "acercar", dur: 2.44, d: 8.091 } }, () => { vTal.poner(t, { calcio: 0.05 }); vGal.cabeza.rotation.z = 0.12 * Math.sin(u * 5) }));
  // 12. fabrica
  add(at(5, 'veinte'), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }], camara: { a: ["fabrica"], tam: "medio", az: 14, el: 2, mov: "acercar", dur: 2.43, d: 3.708 } }, () => { vTal.poner(t, { calcio: 0.15, reloj: ss(0, 2, u) }) }));
  // 13. fabrica
  add(at(6), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }], camara: { a: ["fabrica"], tam: "primer", az: -4, el: 3, mov: "orbitar", dur: 3.62, d: 3.5 } }, () => { vTal.poner(t, { calcio: ss(0, 3, u) * 0.8, rocio: ss(0, 0.4, u), reloj: 1 }) }));
  // 14. fabrica
  add(at(6, 'parejo'), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }], camara: { a: ["fabrica"], tam: "detalle", az: -20, el: 4, mov: "acercar", dur: 1.31, d: 1.912 } }, () => { vTal.poner(t, { calcio: 1, rocio: 0.35, reloj: 0 }) }));
  // 15. fabrica, perro
  add(at(7), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }, { cosa: "perro", en: [0.9, 0, 0.95], giro: -1.833 }, { cosa: "ladrido", en: [0.5, 1.2, 1.15] }], camara: { a: ["fabrica", "perro"], tam: "amplio", az: 14, el: 8, mov: "quieta", dur: 1.9, d: 6.4 } }, () => { vTal.poner(t, { calcio: 1, rocio: 1, sacudida: 1 }); vPerro.poner(t, { boca: Math.abs(Math.sin(t * 11)), cola: 0.6 }); vPerro.grupo.position.x = 0.9 - 0.06 * Math.abs(Math.sin(t * 11)); aletear(vGal, t, 1); vGuau.scale.setScalar(0.8 + 0.25 * Math.abs(Math.sin(t * 11))) }));
  // 16. comida
  add(at(7, 'comida'), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }, { cosa: "comida", en: [0.55, 0, 1.25] }, { cosa: "letrero", en: [0.55, 0.34, 0.78] }], camara: { a: ["comida"], tam: "medio", az: 7, el: 22, mov: "acercar", dur: 1.47, d: 2.8 } }, () => { vCom.scale.setScalar(1.5); vTal.poner(t, { calcio: 1, rocio: 1 }); picar(vGal, u) }));
  // 17. fabrica
  add(at(7, 'sobrante'), (t, u) => escenaDe(t, u, { lugar: "patio", luz: "manana", personas: [], cosas: [{ cosa: "gallinota", en: [-0.05, 0, -0.82] }, { cosa: "fabrica", en: [0, 0.716, 0.1] }], camara: { a: ["fabrica"], tam: "primer", az: 24, el: 6, mov: "acercar", dur: 1.86, d: 1.801 } }, () => { vTal.poner(t, { calcio: 1, rocio: 1, grumos: ss(0, 1.3, u) }) }));
  // 18. granudo
  add(at(8), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "granudo", en: [-0.04, 0.9, -0.62] }, { cosa: "dedo", en: [0.04, 1, -0.56] }], camara: { a: ["granudo"], tam: "medio", az: -18, el: 12, mov: "acercar", dur: 4.42, d: 0.627 } }, () => { hDedo.poner(t, { giro: -0.1 }); const v = Math.sin(u * 4); vDedo.position.set(-0.044 + 0.012 * v, 0.988 + 0.022 * v, -0.546); vDedo.rotation.set(0, -0.45, -0.75) }));
  // 19. granudo
  add(at(8, 'granitos'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "granudo", en: [-0.04, 0.9, -0.62] }, { cosa: "dedo", en: [0.04, 1, -0.56] }], camara: { a: ["granudo"], tam: "detalle", az: 22, el: 10, mov: "acercar", dur: 2.25, d: 0.364 } }, () => { hDedo.poner(t, { giro: -0.1 }); const v = Math.sin(u * 5); vDedo.position.set(-0.042 + 0.014 * v, 0.99 + 0.016 * v, -0.546); vDedo.rotation.set(0, -0.45, -0.75) }));
  // 20. sarten
  add(at(9), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "sarten", en: [-0.03, 0.9, -0.66] }, { cosa: "aspero", en: [-0.04, 0.9, -0.482] }], camara: { a: ["sarten"], tam: "medio", az: 2, el: 39, mov: "acercar", dur: 3.48, d: 0.95 } }, () => { vSar.grupo.scale.setScalar(0.34); hAsp.grupo.visible = u < 1.7; hAsp.poner(t, { giro: -1.45 + u * 1.6 }); vSar.poner(t, { cae: ss(1.7, 2.2, u) }) }));
  // 21. bolota
  add(at(9, 'cuídalo'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "manana", personas: [], cosas: [{ cosa: "bolota", en: [0, 0.9, -0.6] }], camara: { a: ["bolota"], tam: "primer", az: -24, el: 8, mov: "acercar", dur: 3.39, d: 0.503 } }, () => { hGrande.poner(t, { grieta: ss(0.7, 2.3, u), giro: 0.12 * Math.sin(u * 2) }) }));
  // 22. campana
  add(at(10), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "noche", personas: [], cosas: [{ cosa: "campana", en: [0, 0.9, -0.68] }], camara: { a: ["campana"], tam: "medio", az: 20, el: 16, mov: "acercar", dur: 4.48, d: 0.873 } }, () => { vCam.grupo.scale.setScalar(0.42); vCam.poner(t, { giro: u * 0.4 }) }));
  // 23. campana
  add(at(10, 'tirarlo'), (t, u) => escenaDe(t, u, { lugar: "barra", luz: "noche", personas: [], cosas: [{ cosa: "campana", en: [0, 0.9, -0.68] }], camara: { a: ["campana"], tam: "primer", az: -4, el: 22, mov: "alejar", dur: 2.25, d: 0.84 }, titulo: [{ texto: "PARTE 2", y: 300 }] }, () => { vCam.grupo.scale.setScalar(0.42); vCam.poner(t, { giro: -0.3 + u * 0.3 }) }));
  // 24. rosa sostiene platillo
  add(at(11), (t, u) => escenaDe(t, u, { lugar: "cocina", luz: "manana", personas: [{ quien: "rosa", en: [-0.1, 0.05], cara: "feliz", ve: "camara", tiene: { cosa: "platillo", 'enseña': true }, giro: 0.07, luego: [{ t: 0.55, inclina: 0.12, lado: 0.04, cabeza: [0.06, 0.1, 0.05] }, { t: 1.8, inclina: 0, lado: -0.04, cabeza: [0, -0.1, -0.03] }] }], cosas: [{ cosa: "gallina", en: [0.27, 0.9, -0.7], giro: -1.658 }, { cosa: "platillo" }], camara: { a: ["rosa"], tam: "medio", az: 4, el: 8, mov: "acercar", dur: 2.94, d: 2.3 } }, () => { picar(galA, u, 0.4) }));
  // 25. rosa sostiene platillo
  add(at(11, 'comerías'), (t, u) => escenaDe(t, u, { lugar: "cocina", luz: "manana", personas: [{ quien: "rosa", en: [-0.1, 0.05], cara: "duda", tiene: { cosa: "platillo", 'enseña': true }, giro: -0.175, luego: [{ t: 0.55, inclina: 0.12, lado: 0.04, cabeza: [0.06, -0.1, 0.05] }, { t: 1.8, inclina: 0, lado: -0.04, cabeza: [0, 0.1, -0.03] }] }], cosas: [{ cosa: "gallina", en: [0.27, 0.9, -0.7], giro: -1.658 }, { cosa: "platillo" }], camara: { a: ["rosa"], tam: "medio", az: -10, el: 6, mov: "acercar", dur: 2.98, d: 2.7 } }));
}
