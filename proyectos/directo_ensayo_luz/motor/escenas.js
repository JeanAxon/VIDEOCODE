// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearCocina } from '../../utileria/_reuso/lavar_el_pollo/utileria/cocina_casa.js';
import { crearCubeta } from '../../utileria/_reuso/casa_por_dentro/utileria/mezcla.js';
import { crearArbolFrondoso } from '../../utileria/_reuso/bucle_montana_rusa/utileria/cieloYTerreno.js';
import { crearTrapo } from '../../utileria/_reuso/lavar_el_pollo/utileria/trapo.js';
import { crearJabon } from '../../utileria/_reuso/lavar_el_pollo/utileria/jabon.js';
import { crearPersona } from '../../utileria/_reuso/llamada_voz_clonada/utileria/persona.js';
// Cómo se usa (3D, en escenario()):
//   el: persona('el')
//   pieza(crearCocina(), [0, 0, 0], 0, 0.55)
//   pieza(crearCubeta(), [0, 0, 0], 0, 0.56)
//   pieza(crearArbolFrondoso())
//   pieza(crearTrapo(), [0, 0, 0], 0, 0.55)
//   pieza(crearJabon(), [0, 0, 0], 0, 0.55)
//   const hombre2d = d2.crear('hombre');  // fuera de los planos
//   dibujo(d2.cuerpo(hombre2d, d2.caminar(u, { guinada: 40 }), { x: 360, y: 960, t }));  // 2D, dentro de un plano
// </inventario>

import { vestirTunica } from '../../utileria/tunica_romana.js';
import { crearTelaTendida, crearPedacito, crearGotaAgua } from '../../utileria/jabon_en_accion.js';
import { crearGotaGrasa, crearGrasa, crearTunica, crearBulto, crearMonteRopa, crearCalzones, crearTrapoColgado } from '../../utileria/ropa_sucia.js';
import { crearTinaPiedra, crearAnfora, crearTinaMadera, crearCaldero, crearTablaLavar, crearTinaMotor, crearLavadora, crearCanasta } from '../../utileria/lavaderos.js';
import { crearRio, crearLavanderiaRomana, crearPatioAntiguo, crearCuartoLavado } from '../../utileria/escenarios.js';
// ROPA: la mancha cuenta cómo intentas sacarla desde hace dos mil años. «Tú» = novio.
// parte.palabra · tamaño · ángulo · movimiento · qué hace el personaje
// 1 detalle 8 acercar: la mancha saluda desde la túnica puesta / 1.vivo medio -20 el-8 golpe: tú te miras la panza
// 2 medio 28 acercar: golpeas contra la piedra / 2.piedra detalle -22 el20 golpe / 2.polvo amplio -10 alejar: sacudes, vuela polvo
// 2.yo primer 14 acercar: ella dice que no / 2.agua detalle -30 orbitar: las gotas le rebotan
// 3 amplio 18 grúa: llegas con el romano / 3.pisa detalle -15 el35: pies y mancha / 3.tina medio 20 el-10: él pisa feliz / 3.orina primer -28 golpe: ánfora
// 4 primer -14: tu asco / 4.funciona detalle 22 orbitar: amoníaco / 4.pero medio -24: hueles la túnica / 4.huele amplio 6 alejar: narices tapadas
// 5 medio 26 grúa: echas ceniza / 5.remojas detalle -18 el40 acercar / 6 detalle 24 el12: débil
// 6.juntas amplio -12 grúa: el monte crece / 6.semanas(2) primer 20 golpe / 6.yo medio -26 orbitar: baila en la cima
// 7 medio -28 acercar: remueves / 7.grasa detalle 15 el40: cae la grasa / 7.jabón detalle -12 golpe: sale el jabón
// 8 2D: las dos puntas / 8.otra 2D: se clavan / 8.arranca 2D: se la llevan / 8.venció primer 3D: presa en la burbuja
// 9 tallar ×3: medio, detalle, primer / 10 amplio: tina con motor / 10.aprietas detalle botón / 10.vas amplio: te vas
// 11 medio: calzones / 11.trapos primer: la mancha en el trapo / 12 amplio y medio: ¿juntos o aparte?
const VIDEO = {
  fondo: 0x9fd3ee, ambiente: [0xcfe6ff, 0x6a5232], principal: 0xfff0d2, contraluz: [0x9fd4ff, 0xffb060], ella: {}, el: {},
};
let tu, hoy, romano, vecina, abuela, hija, mancha, tunica, bulto, bulto2, monte, calzones, trapo, rio, roma, tina, anfora, patio, madera, caldero, tabla, tinaL, lavadora, cuarto, canasta, cubo, jabon, palo, chorro, corona, sebo, burbuja, campo, arbol;
let aguador, tendida, pedazos, aguas, grasa, L = {}, cima, polvo, gotas, vapor, ceniza, moscas, espuma;

const nube = (n, color, r, op = 1) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color, roughness: .5, transparent: op < 1, opacity: op }), q = new T.SphereGeometry(r, 12, 10); for (let i = 0; i < n; i++) g.add(new T.Mesh(q, m)); return pieza(g); };
const mover = (g, f) => g.children.forEach((o, i) => { const [x, y, z, s = 1] = f(i, (i * 61 % 97) / 97, (i * 37 % 89) / 89); o.position.set(x, y, z); o.scale.setScalar(Math.max(.001, s)); });
const TAU = Math.PI * 2;

function escenario() {
  const de = (tipo, ropa, o = {}) => persona(tipo, { crear: crearPersona, ropa, ...o });
  tu = de('novio', 'vestido', { alto: 1.72 }); hoy = de('novio', 'camisa', { alto: 1.72 }); romano = de('desconocido', 'vestido', { alto: 1.75 });
  aguador = de('hermano', 'vestido', { alto: 1.7 }); vecina = de('hija', 'vestido'); abuela = de('suegra', 'vestido', { alto: 1.58 }); hija = de('hija', 'camisa');
  for (const p of [vecina, abuela]) p.grupo.traverse((o) => { if (o.geometry?.type === 'LatheGeometry') { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.y < -.45) o.scale.set(1.3, 1.06, 1.12); } });
  // ellos, de túnica: recta, con cinturón y franjas; en el patio antiguo, además, medias de lana y zapato
  vestirTunica(tu, { color: '#2b8a72', franja: '#f0dfb4', calzas: () => patio.visible }); vestirTunica(romano, { color: '#efe6d0', franja: '#8c2338', largo: .86, calzado: 'descalzo' }); vestirTunica(aguador, { color: '#c08a3e', franja: '#6b2a1e' });
  mancha = pieza(crearGotaGrasa()); grasa = crearGrasa(); tunica = pieza(crearTunica()); bulto = pieza(crearBulto()); bulto2 = pieza(crearBulto({ semilla: 3 })); monte = pieza(crearMonteRopa());
  calzones = pieza(crearCalzones()); trapo = pieza(crearTrapoColgado());
  rio = pieza(crearRio()); roma = pieza(crearLavanderiaRomana()); tina = pieza(crearTinaPiedra()); anfora = pieza(crearAnfora()); patio = pieza(crearPatioAntiguo());
  madera = pieza(crearTinaMadera()); caldero = pieza(crearCaldero()); tabla = pieza(crearTablaLavar()); tinaL = pieza(crearTinaMotor()); lavadora = pieza(crearLavadora());
  cuarto = pieza(crearCuartoLavado()); canasta = pieza(crearCanasta()); jabon = pieza(crearJabon(), [0, 0, 0], 0, 1.5); arbol = pieza(crearArbolFrondoso());
  cubo = pieza(crearCubeta(), [0, 0, 0], 0, .56);
  (cubo.grupo || cubo.g || cubo).traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.color?.set('#8a5a2e'); } });
  const p = new T.Group(); mesh(new T.CylinderGeometry(.018, .022, 1.1, 14), mat({ color: '#8a5a2e', roughness: .8 }), [0, .55, 0], p); palo = pieza(p);
  const c = new T.Group(); mesh(new T.CylinderGeometry(.022, .03, .6, 16), new T.MeshPhysicalMaterial({ color: '#f0c22e', roughness: .1, transparent: true, opacity: .9 }), [0, -.3, 0], c); chorro = pieza(c);
  const k = new T.Group(), oro = mat({ color: '#ffc93c', metalness: .9, roughness: .25 }); mesh(new T.CylinderGeometry(.07, .06, .045, 24, 1, true), oro, [0, 0, 0], k).material.side = T.DoubleSide; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(new T.ConeGeometry(.02, .06, 8), oro, [Math.sin(a) * .066, .05, Math.cos(a) * .066], k); } corona = pieza(k);
  const s = new T.Group(); mesh(rr(.2, .11, .12, .04), mat({ color: '#f7e6d0', roughness: .45 }), [0, 0, 0], s); mesh(rr(.205, .03, .125, .012), mat({ color: '#d8707a', roughness: .5 }), [0, 0, 0], s); sebo = pieza(s);
  const b = new T.Group(); mesh(new T.SphereGeometry(.27, 48, 36), new T.MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: .28, roughness: .03, clearcoat: 1, iridescence: 1 }), [0, 0, 0], b, false); burbuja = pieza(b);
  polvo = nube(46, '#a07a4a', .022, .85); gotas = nube(26, '#59c4ee', .017, .9); vapor = nube(18, '#c8e86a', .04, .5); ceniza = nube(60, '#8d8f92', .014); moscas = nube(9, '#17130f', .013); espuma = nube(34, '#f7fcff', .035, .95);
  cima = pieza(crearBulto({ color: '#9fc4dc', franja: '#f4ead2', semilla: 5 }));
  L = { tunica: grasa.enTela(tunica.tela, [.5, .56], .56), trapo: grasa.enTela(trapo.tela, [.5, .4], [.86, .71]), bulto: grasa.enBulto(bulto.children[0], [0, .1, .17], [-.5, 0, 0], .33, .34), cima: grasa.enBulto(cima.children[0], [0, .1, .17], [-.35, 0, 0], .33, .34) };
  tendida = pieza(crearTelaTendida()); pedazos = [0, 1, 2].map(() => pieza(crearPedacito())); aguas = [0, 1, 2].map(() => pieza(crearGotaAgua()));
  campo = fondo2d({ lugar: 'campo', hora: 'dia' });
}
function ocultar() { for (const o of Object.values(L)) o.visible = false; }

const pon = (o, pos, rot = [0, 0, 0], esc = 1) => { const g = o.grupo || o.g || o; g.position.set(...pos); g.rotation.set(...rot); g.scale.multiplyScalar(esc); };
/** Enciende la grasa sobre una prenda y le pone gesto, con la boca al ritmo de la voz. */
const sucia = (cual, t, humor = 'feliz', o = {}) => { L[cual].visible = true; grasa.dibujar(t, { humor, abre: habla(t), ...o }); };
const QB = [0, -.052, .08], QC = [.045, -.05, .094]; // hueco de la mano: rodeando algo y pellizcando un canto
/** Mano cuyo hueco cae justo en `punto`. s: 1 izquierda, -1 derecha. */
const asir = (p, s, punto, { dedos, palma, pose = 'agarre', q = QB }) => { const d = pz.centroPuño({ en: [0, 0, 0], dedos, palma, escala: pz.escalaDe(p), lado: s < 0 ? 1 : -1 }, q); return { en: [punto[0] - d.x, punto[1] - d.y, punto[2] - d.z], dedos, palma, pose }; };
/** Dónde quedó de verdad el hueco de la mano: de ahí se cuelga la prenda. */
const hueco = (p, s, q = QB) => { const m = p.brazos[s < 0 ? 0 : 1].mano; m.updateWorldMatrix(true, true); return m.interior.localToWorld(v3(...q)); };
const canto = (p, s, punto, abre = .2) => pz.agarrarCanto(p, s, punto, { dedos: [-s * abre, -.3, .93], palma: [0, -.95, -.3] });
/** Cuelga la prenda de sus dos agarres en A (izquierda) y B (derecha), sin separarse de las manos. */
const colgar = (prenda, A, B) => { const [a, b] = prenda.agarres, g = prenda.grupo, d = A.clone().sub(B), e = d.length() / (a[0] - b[0]); g.scale.setScalar(e); g.rotation.set(0, Math.atan2(-d.z, Math.hypot(d.x)), Math.atan2(d.y, Math.hypot(d.x, d.z))); g.position.copy(A).add(B).multiplyScalar(.5).sub(v3(0, a[1] * e, 0).applyEuler(g.rotation)); };
/** Extiende una prenda delante del cuerpo sujetándola por los dos cantos. claves: actuación sin manos. */
const extiende = (p, u, t, prenda, [x, y, z], esc, claves) => { const g = prenda.agarres[0][0] * esc; gente(p, u, claves.map((c) => ({ manoI: canto(p, 1, [x + g, y, z]), manoD: canto(p, -1, [x - g, y, z]), ...c }))); colgar(prenda, hueco(p, 1, QC), hueco(p, -1, QC)); };
/** Dos manos a los lados de un bulto; `medio` es el ancho entre palmas partido por 2. */
const aLosLados = (p, [x, y, z], medio, baja = -.3) => ({ manoI: asir(p, 1, [x + medio, y, z], { dedos: [-.35, baja, 1], palma: [-1, -.15, -.2] }), manoD: asir(p, -1, [x - medio, y, z], { dedos: [.35, baja, 1], palma: [1, -.15, -.2] }) });
const enPalmas = (p) => { const A = hueco(p, 1), B = hueco(p, -1); return { A, B, C: A.clone().add(B).multiplyScalar(.5) }; };
/** La gota ya suelta, en una burbuja. */
const habla_ = (t, pos, humor = 'feliz', { esc = 1, rot = [0, 0, 0], mira = [0, 0] } = {}) => { const v = habla(t); pon(mancha, pos, rot, esc); mancha.expresar({ humor, abre: v, mira }); mancha.cuerpo.scale.set(1 + .06 * Math.sin(t * 9) - v * .25, 1 + v * .5 + .04 * Math.sin(t * 9 + 2), 1); };
const az = (i, k) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
/** Pisa sin avanzar: los pies suben y bajan. */
const pisar = (p, u, en, base, c, ritmo = 7) => {
  const e = p.grupo.scale.y, F = p.ficha, an = e * F.cadera * 1.1, y = (q) => base + F.tobillo * e + .085 * Math.max(0, Math.sin(u * ritmo + (q > 0 ? Math.PI : 0)));
  gente(p, u, [{ en, giro: 0, ...c, pos: [en[0] + .025 * Math.sin(u * ritmo), p.alto * e + base * .7 + .02 * Math.sin(u * ritmo * 2), en[1]], pies: [-1, 1].map((q) => [en[0] + q * an, y(q), en[1] + .02, q * .1, 0]) }]);
};
const m2 = (x, y, z, pose = 'relajada', dedos = [0, -.2, 1], palma = [0, -1, 0]) => ({ en: [x, y, z], dedos, palma, pose });
const NARIZ = (l) => ({ loc: true, en: [l * .03, .73, .27], dedos: [-l * .5, .8, -.3], palma: [-l * .6, 0, -.8], pose: 'pinza' });
/** Golpe contra la piedra: 0 arriba, 1 abajo. */
const maza = (u, r = 1.55) => { const f = (u * r) % 1; return f < .55 ? 1 - ss(0, .55, f) : ss(.55, .72, f); };

function planos({ at, add }) {
  const amarillo = (si) => gotas.children[0].material.color.set(si ? '#f0c22e' : '#59c4ee');
  // ---- 1 · la mancha
  const muestra = (t, u, y, clave) => { rio.fluir(t); tunica.ondear(t, 1); extiende(tu, u, t, tunica, [0, y, .0], .98, [{ en: [0, -.55], giro: 0, ...clave }]); };
  add(0, (t, u) => {
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, tunica] }); muestra(t, u, 1.22, { cara: cara('calma') }); sucia('tunica', t, 'feliz', { mira: [Math.sin(u * 2) * .6, .1] });
    acercar(u, enc([0, .95, .05], 'detalle', { az: 8, d: 1.75 }), 1.6);
    AL.f = () => titulo(u, 'HOLA', 300, 150, '#ffd23f', .15);
  });
  add(at(1, 'vivo'), (t, u) => { // se abre: la túnica está en tus manos; al final la bajas para hacerla bulto
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, tunica] }); const b = ss(.85, 1.27, u);
    muestra(t, u, 1.22 - .2 * b, { cara: cara(u < .25 ? 'calma' : u < .85 ? 'susto' : 'enojo', 0, { mira: [0, -.8] }), cabeza: [.12 + .22 * ss(.1, .3, u), 0, 0], inclina: .12 * b }); sucia('tunica', t, u < .85 ? 'feliz' : 'susto', { mira: [0, .9] });
    golpe(u, enc([0, 1.1, -.2], 'medio', { az: -10, el: 2, d: 3.7 }));
  });
  // ---- 2 · el río
  const golpear = (u, t, humor) => {
    const k = maza(u), y = lerp(1.08, .7, k), z = lerp(.42, .5, k); rio.fluir(t);
    gente(tu, u, [{ en: [0, -.14], giro: 0, inclina: .1 + .4 * k, cara: cara('enojo', 0, { mira: [0, -.7] }), cabeza: [.18, 0, 0], ...aLosLados(tu, [0, y, z], .215) }]);
    const { C } = enPalmas(tu); pon(bulto, [C.x, C.y - .09 + .012 * k, C.z]); bulto.scale.set(1 + .06 * k, 1 - .16 * k, 1 + .08 * k); sucia('bulto', t, humor);
    mover(gotas, (i, a, b) => { const f = ((u * 1.55) % 1 - .68) / .4, l = i % 2 ? 1 : -1; return f < 0 || f > 1 ? [0, -9, 0, 0] : [l * (.26 + b * .5 * f), .74 + (.3 + a * .7) * f - 1.1 * f * f, .5 + (az(i, 1) - .3) * .7 * f, 1 - f * .6]; });
  };
  add(at(2), (t, u) => {
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, bulto, gotas] }); amarillo(false); golpear(u, t, 'enojo');
    acercar(u, enc([0, .84, .1], 'medio', { az: 26, el: 9, d: 3.9 }));
  });
  add(at(2, 'piedra'), (t, u) => {
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, bulto, gotas] }); amarillo(false); golpear(u + .28, t, 'mareo');
    golpe(u, enc([0, .8, .5], 'detalle', { az: -14, el: 15, d: 2.2 })); temblor(u, .3);
  });
  add(at(2, 'polvo'), (t, u) => {
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, tunica, polvo] }); rio.fluir(t); tunica.ondear(t * 3, 1.5);
    extiende(tu, u, t, tunica, [0, lerp(.86, 1.2, back(cl(u / .3))) + .07 * Math.sin(u * 15) * Math.exp(-u * .8), .0], .92, [{ en: [0, -.55], giro: 0, cara: cara('feliz'), cabeza: [0, .12, 0] }]); sucia('tunica', t);
    mover(polvo, (i, a, b) => { const f = cl(u / 1.5 - a * .2), l = i % 2 ? 1 : -1; return [l * (.12 + a * .3 + .7 * f), .75 + b * .5 + .35 * f, .16 + az(i, 1) * .7 * f, (1 - f) * 1.1]; });
    alejar(u, enc([0, 1.12, -.2], 'amplio', { az: -10, el: 9, d: 4.4 }), 1.2);
  });
  const enElRio = (t, u, clave) => { rio.fluir(t); tunica.ondear(t, 1); extiende(tu, u, t, tunica, [0, 1.22, .0], .98, [{ en: [0, -.55], giro: 0, ...clave }]); };
  add(at(2, 'yo'), (t, u) => {
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, tunica] }); enElRio(t, u, { cara: cara('duda', 0, { mira: [0, -.8] }), cabeza: [.22, 0, 0] }); sucia('tunica', t, 'feliz', { gira: .13 * Math.sin(u * 12), mira: [Math.sin(u * 12) * .7, 0] });
    acercar(u, enc([0, 1.0, .0], 'primer', { az: 12, el: 3, d: 2.1 }), 1);
  });
  add(at(2, 'agua'), (t, u) => {
    mundo({ luz: 'sol', fondo: campo, ver: [tu, rio, tunica, gotas] }); amarillo(false); enElRio(t, u, { cara: cara('enojo', 0, { mira: [0, -.8] }), cabeza: [.22, 0, 0] }); sucia('tunica', t, 'enojo', { mira: [.6 * Math.sin(u * 2.4), .5] });
    mover(gotas, (i, a, b) => { const f = (u * .8 + a) % 1, x = (b - .5) * .34, r = Math.sign(x) * .1; return f < .3 ? [x, 1.2 - f * .63, .12 - f * .15, .9] : [x + r * (f - .3) * 2.4, 1.01 - (f - .3) * .62, .075 + .03 * (f - .3), 1.1 - f * .5]; });
    orbitar(u, enc([0, .96, .0], 'primer', { az: -14, el: 6, d: 1.9 }), 24, 2.4);
  });
  // ---- 3 y 4 · la lavandería romana
  /** Un ciclo son dos pisadas. Devuelve cuánto sube cada pie (0 a 1), hacia qué pierna va el peso y el rebote del último pisotón. */
  const CICLO = 1.16, pisada = (u) => {
    const sube = (f) => { f = ((f % 1) + 1) % 1; return f < .25 ? ss(0, .25, f) : f < .31 ? 1 : f < .43 ? 1 - ((f - .31) / .12) ** 2 : 0; }, c = u / CICLO, medio = ((c * 2 - .86) % 1 + 1) % 1; // cada pie cae en .43 de su vuelta
    return { D: sube(c), I: sube(c + .5), peso: Math.sin((c + .035) * TAU), golpe: medio < .08 ? medio / .08 : Math.exp(-(medio - .08) * 7) * Math.cos((medio - .08) * 9), cual: Math.floor(c * 2) };
  };
  /** El romano pisa la ropa: pasa el peso a una pierna, levanta la otra rodilla, la deja caer y amortigua. Los brazos acompañan. */
  const enTina = (u, { empieza = 1, piso = .1, mira = [.2, 0], alza = .33, humor = 'risa', z = 0 } = {}) => {
    const p = romano, e = p.grupo.scale.y, F = p.ficha, flojo = (o) => ({ D: o.D * empieza, I: o.I * empieza, peso: o.peso * empieza, golpe: o.golpe * empieza, cual: o.cual }), q = flojo(pisada(u)), at_ = flojo(pisada(u - .09)), var_ = .9 + .2 * az(q.cual, 3), an = e * F.cadera * 1.12, x = .062 * q.peso, dy = -.03 - .04 * q.golpe + .012 * Math.max(q.D, q.I);
    const pies = [[-1, q.D], [1, q.I]].map(([l, h]) => [l * an + .012 * l * h, piso + F.tobillo * e + alza * var_ * h, z + .02 + .05 * h, l * .14, .55 * h * (1 - .4 * h)]);
    const C = [x, piso + p.alto * e + dy, z - .02], lado = -.085 * q.peso;
    // cada brazo adelanta con la rodilla contraria, doblado y un poco tarde
    const h = (l, o) => { const f = -.1 + .32 * o; return { loc: true, en: [l * (.4 - .06 * o), .1 + .2 * o - .025 * at_.golpe, .13 + f], dedos: [-l * (.25 + .2 * o), -.35 + .75 * o, .85], palma: [-l, -.1, .1], pose: 'relajada' }; };
    p.posar({ piso: .004, pos: C, giro: .05 * q.peso, inclina: .1 + .05 * Math.max(q.D, q.I) + .05 * q.golpe, lado, tuerce: -.1 * q.peso, cabeza: [mira[0] + .06 * at_.golpe, mira[1] + .05 * at_.peso, -lado * .8 + .03 * at_.peso], pies, manoI: h(1, at_.D), manoD: h(-1, at_.I), cara: cara(humor, 0, { abre: (u + .4) % 2.1 < .1 ? .05 : 1, mira: [mira[1] * .8, -mira[0] * .55] }) });
    return q;
  };
  const salpica = (u) => { const c = u / CICLO * 2 - .86, n = Math.floor(c), f = (c - n) * CICLO / 2, l = n % 2 ? 1 : -1; mover(gotas, (i) => { const vx = (az(i, n) - .5) * 1.5, vy = .7 + az(i, n + 9) * 1.1, y = .29 + vy * f - 3.6 * f * f; return y < .27 ? [0, -9, 0, 0] : [-l * .12 + vx * f, y, .1 + (az(i, n + 5) - .25) * .9 * f, .5 + .6 * az(i, 4)]; }); };
  const ROMA = { luz: 'atardecer', fondo: 0x7a2a1c };
  /** El del ánfora, de pie junto a la tina. k: 0 la carga derecha, 1 la vuelca. Devuelve la boca. */
  const vierte = (u, k, [x, z], clave = {}) => {
    pon(anfora, [lerp(x, x + .28, k), lerp(.62, 1.08, k) + .012 * Math.sin(u * 3.1) * k, lerp(z + .36, z + .54, k)], [0, 0, 1.93 * k + .05 * Math.sin(u * 3.1) * k]); anfora.updateMatrixWorld(true); const en = (a, b) => anfora.localToWorld(v3(a, b, 0)).toArray(), P = en(lerp(-.19, 0, k), lerp(.66, .03, k));
    gente(aguador, u, [{ en: [x, z], giro: -.15 * (1 - k), inclina: .02 + .1 * k, cabeza: [.1 + .12 * k, -.3, .04 * Math.sin(u * 3.1)], cara: cara('picaro', 0, { mira: [-.5, -.3] }), manoD: asir(aguador, -1, k > .02 ? en(.19 * k - .19 * (1 - k), .66) : P, { dedos: [-.1, -.45, .9], palma: [lerp(1, 0, k), -.9 * k - .1, -.4], pose: 'puño' }), manoI: asir(aguador, 1, k > .02 ? en(lerp(.19, 0, k), lerp(.66, .03, k)) : en(.19, .66), { dedos: [-.2, -.1, 1], palma: [-1, 0, 0], ...(k > .5 ? { q: [0, -.03, .07] } : { pose: 'puño' }) }), ...clave }]);
    return en(0, .79);
  };
  const ROPA_TINA = (q = { peso: 0, golpe: 0 }) => { const g = Math.max(0, q.golpe); pon(bulto, [.02 * q.peso, .19, .17], [-.12, 0, .1 * q.peso], 1.2); bulto.scale.y *= .92 - .3 * g; bulto.scale.x *= 1 + .1 * g; bulto.scale.z *= 1 + .06 * g; }, DE_PIE = { piso: .35, z: .07 };
  const T3 = at(3), TP = at(3, 'pisa'), pasoEn = (t) => t - TP + .1; // el mismo reloj de pisadas en toda la escena
  add(T3, (t, u) => { // la dejas caer en la tina y él empieza a pisarla
    mundo({ ...ROMA, ver: [tu, romano, aguador, roma, tina, anfora, bulto, gotas] }); amarillo(true);
    const g = 1.45, z = .34, k = ss(.35, .75, u), s0 = .8, cae = cl((u - s0) / .32), baja = ss(1.0, 1.5, u), c = [-.8 + .3 + .1 * k, .98 + .1 * k - .12 * baja, z], abre = .06 * ss(s0 - .02, s0 + .15, u);
    gente(tu, u, [{ en: [-.8, z], giro: g, inclina: .02 + .14 * k - .1 * baja, cabeza: [.14 * k, 0, 0], cara: cara('feliz', 0, { mira: [0, -.5 * k] }), manoI: asir(tu, 1, [c[0], c[1], c[2] - .2 - abre], { dedos: [1, -.25, .3], palma: [0, -.15, 1] }), manoD: asir(tu, -1, [c[0], c[1], c[2] + .2 + abre], { dedos: [1, -.25, -.3], palma: [0, -.15, -1] }) }]);
    const e = ss(1.25, 1.6, u), q = enTina(pasoEn(t), { empieza: e, piso: lerp(.1, .35, ss(1.2, 1.5, u)), z: lerp(-.08, .07, ss(1.2, 1.5, u)), mira: [.12 + .22 * ss(.8, 1, u) * (1 - ss(1.8, 2.2, u)), -.55 * (1 - ss(.8, 1.1, u))] });
    if (cae < 1) { const { C } = enPalmas(tu), f = cae; pon(bulto, [lerp(C.x, 0, f), lerp(C.y - .09, .19, f * f) + .5 * f * (1 - f), lerp(C.z, .17, f)], [-.12 * f, 1.1 * (1 - f), 0], lerp(.92, 1.2, f)); } else { ROPA_TINA(q); const m = (u - s0 - .32) / .25; if (m < 1) bulto.scale.y *= 1 - .25 * Math.sin(m * Math.PI); }
    sucia('bulto', t, cae > 0 ? 'susto' : 'enojo', { mira: [0, .8] }); vierte(u, 0, [.7, -.52]);
    if (u < 1.6) { const f = u - s0 - .3; mover(gotas, (i) => { const y = .3 + (.8 + 1.2 * az(i, 2)) * f - 3.6 * f * f; return f < 0 || y < .27 ? [0, -9, 0, 0] : [(az(i, 1) - .5) * 1.4 * f, y, .2 + (az(i, 3) - .3) * .9 * f, .9]; }); } else salpica(pasoEn(t));
    grua(u, enc([-.06, .93, .1], 'amplio', { az: 4, el: 8, d: 6.9 }), 20, 1.6);
  });
  add(TP, (t, u) => {
    mundo({ ...ROMA, ver: [romano, roma, tina, bulto, gotas] }); amarillo(true); ROPA_TINA(enTina(pasoEn(t), DE_PIE)); sucia('bulto', t, 'susto', { mira: [0, .9] }); salpica(pasoEn(t));
    golpe(u, enc([0, .46, .2], 'detalle', { az: -16, el: 37, d: 2.05 }));
  });
  add(at(3, 'tina'), (t, u) => { // sigue pisando; el del ánfora se acerca y la vuelca a sus pies
    mundo({ ...ROMA, ver: [romano, aguador, roma, tina, anfora, chorro, bulto, gotas] }); amarillo(true); const o = at(3, 'orina') - at(3, 'tina'), k = ss(o - .3, o + .3, u);
    ROPA_TINA(enTina(pasoEn(t), { ...DE_PIE, mira: [.1 + .3 * k, .3 + .2 * k] })); sucia('bulto', t, 'susto', { mira: [.6 * k, .9] });
    const b = vierte(u, k, [.7, -.2]), sale = ss(o + .15, o + .35, u); pon(chorro, [b[0], b[1] + .02, b[2]]); chorro.scale.y = (b[1] - .25) / .6; chorro.scale.x = chorro.scale.z = Math.max(.001, sale * (1 + .12 * Math.sin(u * 17)));
    if (sale > .5) mover(gotas, (i, a) => { const f = (u * 2.4 + a) % 1; return [b[0] + (az(i, 1) - .5) * .5 * f, .3 + .9 * f * (1 - f), b[2] + (az(i, 2) - .4) * .4 * f, .8]; }); else salpica(pasoEn(t));
    toma(u, enc([.3, 1.05, .1], 'medio', { az: -4, el: 6, d: 4.9 }), enc([.26, 1.06, .15], 'medio', { az: -8, el: 11, d: 4.7 }), 2.3);
    AL.f = () => titulo(u, '¡ORINA VIEJA!', 165, 120, '#ffd23f', o + .15);
  });
  add(at(4), (t, u) => { // tú, en el mismo sitio, viéndolo; detrás siguen los dos
    mundo({ ...ROMA, ver: [tu, romano, aguador, roma, tina, anfora, bulto] }); ROPA_TINA(enTina(pasoEn(t), { ...DE_PIE, mira: [.1, -.5] })); vierte(u, 0, [.7, -.52]);
    gente(tu, u, [{ en: [-.8, .34], giro: .7, cara: cara('susto', 0, { mira: [.45, -.3] }), cabeza: [.08, .15, 0] }, { t: .45, giro: .5, inclina: -.1, cabeza: [-.1, -.55, .12], cara: cara('triste', 0, { abre: .55 }), manoI: { loc: true, en: [.3, .5, .4], dedos: [0, 1, .1], palma: [0, 0, 1], pose: 'abierta' } }]);
    acercar(u, enc([-.74, 1.32, .3], 'primer', { az: -10, el: 3, d: 3.0 }), 1.2); AL.f = () => fuente(u, 'Smith, Dictionary of Antiquities: «Fullo»');
  });
  add(at(4, 'funciona'), (t, u) => {
    mundo({ ...ROMA, ver: [tu, roma, romano, tina, vapor, tunica, gotas] }); amarillo(true); pon(tina, [0, 0, .46]); gente(romano, u, [{ en: [.95, -.75], giro: -.4, cara: cara('feliz', 0, { mira: [-.6, -.2] }) }]);
    mover(gotas, (i, a) => { const f = (u * 1.3 + a) % 1; return u > 1.6 + a ? [0, -9, 0, 0] : [(az(i, 1) - .5) * .5, .42 - .14 * f, .44 + (az(i, 2) - .5) * .06, .7]; });
    tunica.ondear(t, 1); extiende(tu, u, t, tunica, [0, lerp(.92, 1.24, ss(0, .6, u)), .42], .98, [{ en: [0, -.13], giro: 0, cara: cara('susto', 0, { mira: [0, -.8] }), cabeza: [.22, 0, 0] }, { t: 1.4, cara: cara('feliz', 0, { mira: [0, -.8] }) }]);
    const k = cl((u - .4) / 3); sucia('tunica', t, u < .6 ? 'enojo' : 'susto', { k: 1 - .5 * k, suelta: k, escurre: 1 + .9 * k, gira: .05 * Math.sin(u * 38), mira: [Math.sin(u * 6) * .8, .2] });
    mover(vapor, (i) => { const f = (u * .5 + az(i, 1)) % 1; return [(az(i, 2) - .5) * .8 + .04 * Math.sin(u * 5 + i), .55 + f * .95, .56 + .14 * az(i, 3), (.3 + .7 * az(i, 4)) * Math.sin(f * Math.PI)]; });
    toma(u, enc([0, 1.06, .4], 'primer', { az: 22, el: 4, d: 2.5 }), enc([0, .96, .42], 'detalle', { az: -12, el: 0, d: 1.35 }), 3.2);
    AL.f = () => titulo(u, 'AMONÍACO', 170, 118, '#d6f26a', at(4, 'amoníaco') - at(4, 'funciona'));
  });
  add(at(4, 'pero'), (t, u) => {
    mundo({ ...ROMA, ver: [tu, roma, romano, tina, tunica, vapor] }); tunica.ondear(t, 1); pon(tina, [0, 0, .46]); gente(romano, u, [{ en: [.95, -.75], giro: -.4, cara: cara('feliz', 0, { mira: [-.6, 0] }) }]);
    extiende(tu, u, t, tunica, [0, lerp(1.08, 1.24, ss(0, .5, u)), .4], .9, [{ en: [0, 0], giro: 0, cara: cara('feliz') }, { t: .55, inclina: .08, cabeza: [.24, 0, 0], cara: cara('duda', 0, { mira: [0, -.6] }) }]);
    mover(vapor, (i) => { const f = (u * .7 + az(i, 1)) % 1; return [(az(i, 2) - .5) * .5 + .06 * Math.sin(u * 5 + i + f * 6), .8 + f * .95, .56 + .08 * az(i, 3), .5 * Math.sin(f * Math.PI)]; });
    acercar(u, enc([0, 1.2, .1], 'medio', { az: -20, el: 4, d: 3.6 }), 1.3);
  });
  add(at(4, 'huele'), (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0x7a2a1c, ver: [tu, vecina, abuela, roma, tunica, vapor] }); tunica.ondear(t, 1);
    extiende(tu, u, t, tunica, [0, 1.08, .56], .74, [{ en: [0, .15], giro: 0, cara: cara('triste') }]);
    mover(vapor, (i) => { const f = (u * .7 + az(i, 1)) % 1; return [(az(i, 2) - .5) * .5 + .06 * Math.sin(u * 5 + i + f * 6), .6 + f * .9, .72 + .06 * az(i, 3), .5 * Math.sin(f * Math.PI)]; });
    gente(vecina, u, [{ en: [-.52, -.2], giro: .35, cara: cara('susto') }, { t: .3, en: [-.62, -.3], giro: -.25, inclina: -.1, cabeza: [0, -.3, -.1], cara: cara('enojo', 0, { abre: .5 }), manoI: { ...NARIZ(1), en: [.03, .86, .29] } }]);
    gente(abuela, u, [{ en: [.54, -.15], giro: -.35, cara: cara('susto') }, { t: .5, en: [.64, -.3], giro: .25, inclina: -.1, cabeza: [0, .3, .1], cara: cara('enojo', 0, { abre: .5 }), manoD: { ...NARIZ(-1), en: [-.03, .84, .29] } }]);
    alejar(u, enc([0, 1.12, 0], 'amplio', { az: 5, el: 3, d: 5.2 }), 1);
  });
  // ---- 5 y 6 · ceniza
  add(at(5), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [tu, patio, madera, cubo, bulto, ceniza] }); pon(madera, [0, 0, .45]); pon(bulto, [0, .4, .48], [.12, 0, 0], 1.3); sucia('bulto', t, 'enojo', { mira: [0, .9] });
    const k = ss(.2, .9, u); gente(tu, u, [{ en: [-.02, -.22], giro: 0, inclina: .16, cara: cara('calma', 0, { mira: [0, -.7] }), cabeza: [.22, 0, 0], ...aLosLados(tu, [0, 1.1, .3], .165, -.1) }]);
    { const { C } = enPalmas(tu), rx = 1.85 * k, h = .2; pon(cubo, [C.x, C.y - h * Math.cos(rx), C.z - h * Math.sin(rx)], [rx, 0, 0]); }
    mover(ceniza, (i, a, b) => { const f = (u * 1.7 + a) % 1; return u < .6 ? [0, -9, 0, 0] : [(az(i, 1) - .5) * .22, 1.02 - f * .54, .5 + .05 * f + (az(i, 2) - .5) * .08, .6 + az(i, 3)]; });
    grua(u, enc([0, 1.0, .2], 'medio', { az: 26, el: 10, d: 3.7 }), -4, 1.6);
  });
  const remojo = (t, u, humor, hundido) => {
    pon(madera, [0, 0, 0]); pon(bulto, [0, .41 - hundido + .01 * Math.sin(t * 3), .03], [.12, 0, .03 * Math.sin(t * 2)], 1.3); sucia('bulto', t, humor, { k: humor === 'debil' ? .82 : 1 });
    mover(ceniza, (i, a, b) => { const r = .4 * Math.sqrt(a), g = i * 2.4 + u * .3; const q = Math.max(0, b - u * .9); return q > 0 ? [Math.cos(g) * r, .476 + .6 * q, Math.sin(g) * r, 1.1] : [Math.cos(g) * (.36 + .05 * b), .474, Math.sin(g) * (.3 + .1 * b), 1]; });
  };
  add(at(5, 'remojas'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [patio, madera, bulto, ceniza] }); remojo(t, u, 'enojo', 0);
    acercar(u, enc([0, .56, .1], 'detalle', { az: -18, el: 34, d: 1.9 }), 1.6);
  });
  add(at(6), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [patio, madera, bulto, ceniza, vapor] }); remojo(t, u + 2, 'debil', .01);
    mover(vapor, (i, a, b) => { const f = (u * .6 + a) % 1; return [(b - .5) * .6, .5 + f * .5, (a - .5) * .4, .7 * (1 - f)]; });
    toma(u, enc([0, .58, .1], 'detalle', { az: 20, el: 36, d: 1.7 }), enc([.0, .54, .12], 'detalle', { az: 12, el: 34, d: 1.4 }), 1.4);
  });
  const juntas = at(6, 'juntas'), sem2 = at(6, 'semanas', 2);
  add(juntas, (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [tu, patio, monte, bulto2] }); const k = cl(.15 + u / (sem2 - juntas)); monte.crecer(k); pon(monte, [.3, 0, -.25]);
    const f = (u * 1.4) % 1; const f1 = cl((f - .3) / .7), alza = f < .3 ? 0 : ss(.3, .42, f) * (1 - ss(.7, 1, f)); 
    { const g = .75, fx = Math.sin(g), fz = Math.cos(g), sube = f < .3 ? 0 : ss(.3, .44, f) * (1 - ss(.75, 1, f)), C0 = [-.5 + fx * .4, .98 + .42 * sube, .3 + fz * .4], lat = [Math.cos(g) * .17, -Math.sin(g) * .17], M = (l) => asir(tu, l, [C0[0] + l * lat[0], C0[1], C0[2] + l * lat[1]], { dedos: [fx - l * .2 * fz, .15, fz + l * .2 * fx], palma: [-l * fz * .5, .85, l * fx * .5], pose: 'ofrecer', q: [0, -.035, .06] });
      gente(tu, u, [{ en: [-.5, .3], giro: g, cara: cara('triste', 0, { mira: [.3, .2 + k * .5] }), inclina: .1 - .2 * sube, cabeza: [-.25 * k, .1, 0], manoI: M(1), manoD: M(-1) }]);
      const { C } = enPalmas(tu), E = v3(.3, .35 + 1.0 * k, -.15), q = f < .42 ? 0 : (f - .42) / .58, P = C.clone().add(v3(0, .0, 0)).lerp(E, q); pon(bulto2, [P.x, P.y - .04 * (1 - q) + 1.3 * q * (1 - q), P.z], [q * 5, g, 0], .8 * Math.min(1, f / .1)); }
    toma(u, enc([-.1, .95, 0], 'amplio', { az: 14, el: 16, d: 4.3 }), enc([0, 1.0, 0], 'amplio', { az: -14, el: -6, d: 5.7 }), sem2 - juntas);
    AL.f = () => titulo(0.5 + (u * 2) % .5, `SEMANA ${1 + Math.floor(k * 5)}`, 330, 120, '#ffd23f', 0);
  });
  add(sem2, (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [tu, patio, monte] }); pon(monte, [.1, 0, -1.0]);
    gente(tu, u, [{ en: [0, .2], giro: 0, cara: cara('susto', habla(t)), manoI: { loc: true, en: [.36, .6, .3], dedos: [-.15, 1, .1], palma: [-.6, 0, .8], pose: 'abierta' }, manoD: { loc: true, en: [-.36, .6, .3], dedos: [.15, 1, .1], palma: [.6, 0, .8], pose: 'abierta' }, cabeza: [0, .12 * Math.sin(u * 16), 0] }]);
    golpe(u, enc(tu, 'primer', { az: 20, el: -4, d: 2.2 }));
  });
  add(at(6, 'yo'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [patio, monte, cima, corona] }); pon(monte, [0, 0, 0]);
    const s = Math.abs(Math.sin(u * 7)) * .07, g = .22 * Math.sin(u * 7); pon(cima, [0, 1.3 + s, .1], [.35, 0, g], 1.7); cima.scale.y *= 1.25 - s * 2; sucia('cima', t, 'feliz', { mira: [Math.sin(u * 3) * .6, 0] }); cima.updateMatrixWorld(true); { const c = cima.localToWorld(v3(0, .2, -.03)); pon(corona, [c.x, c.y + .02, c.z], [.1, 0, g], 1.5); }
    orbitar(u, enc([0, 1.36, .1], 'medio', { az: -12, el: 4, d: 2.9 }), 24, 1.8);
  });
  // ---- 7 · jabón
  add(at(7), (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0x8fb0c0, ver: [tu, patio, caldero, palo, vapor] }); pon(caldero, [0, 0, .4]); caldero.arder(t);
    const a = u * 4.5, x = .12 * Math.cos(a), z = .1 * Math.sin(a), D = v3(-x * .35, 1, -.36 - z * .5).normalize(), P0 = v3(x, .6, .42 + z), en = (d) => P0.clone().addScaledVector(D, d).toArray();
    gente(tu, u, [{ en: [0, -.32], giro: 0, inclina: .08, tuerce: x * .8, cara: cara('picaro', 0, { mira: [0, -.6] }), cabeza: [.16, 0, 0], manoI: asir(tu, 1, en(.74), { dedos: [-1, 0, .5], palma: [-.5, 0, -1], pose: 'puño', q: [0, -.036, .066] }), manoD: asir(tu, -1, en(.52), { dedos: [1, 0, .5], palma: [.5, 0, -1], pose: 'puño', q: [0, -.036, .066] }) }]);
    { const A = hueco(tu, 1, [0, -.036, .066]), B = hueco(tu, -1, [0, -.036, .066]), d = A.clone().sub(B).normalize(), P = B.clone().addScaledVector(d, -.52); palo.position.copy(P); palo.quaternion.setFromUnitVectors(v3(0, 1, 0), d); palo.scale.y = .86; }
    mover(vapor, (i, e, b) => { const f = (u * .5 + e) % 1; return [(b - .5) * .4 + .06 * Math.sin(u * 3 + i), .8 + f * .9, .4, .9 * (1 - f)]; });
    acercar(u, enc([0, .98, .1], 'medio', { az: -34, el: 12, d: 4.3 }), 2);
  });
  add(at(7, 'grasa'), (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0x8fb0c0, ver: [patio, caldero, sebo, gotas] }); amarillo(true); caldero.arder(t);
    const f = cl(u / .45); pon(sebo, [0, lerp(1.35, .72, f * f) - .1 * cl((u - .45) * 2), .02], [.3 + u * 2, .4, .2], 1.2);
    mover(gotas, (i, a, b) => { const q = (u - .42) / .6; return q < 0 || q > 1 ? [0, -9, 0, 0] : [(az(i, 1) - .5) * 1.1 * q, .75 + (.5 + az(i, 2) * 1.3) * q - 1.5 * q * q, (az(i, 3) - .5) * .9 * q, .6 + .8 * az(i, 4)]; });
    toma(u, enc([0, .82, 0], 'detalle', { az: 14, el: 32, d: 2.2 }), enc([0, .78, 0], 'detalle', { az: 18, el: 36, d: 1.9 }), 1.2);
  });
  add(at(7, 'jabón'), (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0x8fb0c0, ver: [patio, caldero, jabon, espuma] }); caldero.arder(t);
    const k = back(cl(u / .4)); pon(jabon, [0, .6 + .42 * k, 0], [.5, u * 1.6, .1], 1.25);
    mover(espuma, (i, a, b) => { const g = i * 2.4 + u, r = .16 + a * .24; return [Math.cos(g) * r, .84 + ((u * .4 + b) % 1) * .5, Math.sin(g) * r, .35 + .6 * b]; });
    golpe(u, enc([0, 1.02, 0], 'detalle', { az: -14, el: 8, d: 1.8 })); AL.f = () => titulo(u, '¡JABÓN!', 350, 150, '#ff9ec2', .05);
  });
  // ---- 8 · cómo limpia: la pastilla cae en la tela, suelta un pedacito y este une el agua con la grasa
  const w8 = (p, n) => at(8, p, n) - at(8), oAgua = w8('agua'), oOtra = w8('otra'), oMi = w8('mí'), oArr = w8('arranca');
  /** Toda la acción en un solo reloj, `u` desde el inicio de la parte 8; los planos solo cambian la cámara. */
  const limpiar = (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0x8fb0c0, ver: [patio, tendida, jabon, mancha, espuma, gotas, ...pedazos, ...aguas] }); amarillo(false);
    const Y0 = .8, Z = .5, XG = .29; pon(tendida, [0, Y0, Z]);
    // la pastilla que salió del caldero cae detrás y se queda ahí
    const c = cl(u / .24), bote = u > .24 ? .07 * Math.exp(-(u - .24) * 7) * Math.abs(Math.sin((u - .24) * 13)) : 0; pon(jabon, [-.1, Y0 + .075 + .75 * (1 - c * c) + bote, Z - .27], [.35 * (1 - c), .25, .6 * (1 - c)], 1.25);
    // tirón: primero tensan, luego la grasa se despega y se va con el agua
    const tensa = ss(oMi + .15, oArr, u), sale = cl((u - oArr - .06) / .62), va = sale * sale * 1.15, hop = .12 * Math.sin(Math.PI * cl(sale * 1.15));
    const tiembla = tensa * (sale > 0 ? 0 : 1) * .006 * Math.sin(u * 55), susto = u > w8('agarra', 2) ? 1 : 0;
    // agua: rueda desde la izquierda y se queda; al final tira
    const llega = ss(.28, .85, u), agarraA = ss(.82, oAgua, u), agarraG = ss(oOtra - .05, w8('agarra', 2) + .1, u);
    const xa = lerp(-.95, -.4, llega) - .05 * tensa - va * 1.1, xp = -.09 - .025 * tensa - va, nace = back(cl((u - .24) / .3)), salto = .16 * Math.sin(Math.PI * cl((u - .24) / .4));
    const xg = XG - .035 * tensa - va + tiembla, yg = Y0 - .01 + hop;
    pon(mancha, [xg, yg, Z + .02], [0, 0, (.16 * tensa + .35 * sale) * 1], 1.0); mancha.cuerpo.children.slice(1, 5).forEach((o) => { o.visible = false; }); mancha.expresar({ humor: susto ? 'susto' : 'enojo', abre: habla(t), mira: [u < 2.2 ? -.9 : -.6, -.1] });
    mancha.cuerpo.scale.set(1 + .1 * tensa * (1 - sale) + .02 * Math.sin(t * 6), 1 - .05 * tensa + .02 * Math.sin(t * 6 + 2), 1);
    tendida.grasa(XG, .02, 1 - sale, (i) => (tensa > .15 && sale < .32 + i * .06 ? [xg + (i - 2) * .05, .06 + hop, .03] : null));
    const L_ = [[0, 0, 1], [-.05, -.13, .82], [.1, -.16, .74]]; // el de delante explica; los otros dos ayudan al tirar
    pedazos.forEach((p, i) => {
      const [dx, dz, e] = L_[i], ent = i ? back(cl((u - oMi - .05 * i) / .3)) : nace, gg = i ? ss(oMi + .1, oMi + .4, u) : agarraG, ga = i ? ss(oMi + .1, oMi + .35, u) : agarraA;
      const X = (i ? dx - .02 * tensa - va : lerp(-.14, xp, cl((u - .24) / .4))), H = i ? .2 + .1 * i + .02 * Math.sin(u * 5 + i) + hop * .7 : salto + hop * .7, za = Z + (i ? dz : lerp(-.2, .03, cl((u - .24) / .4)));
      p.grupo.visible = ent > .02; aguas[i].grupo.visible = i ? ent > .02 : true;
      const A = i ? [X - .24 * e - .03 * tensa - .1 * sale, Y0 + H + .03, za] : [xa, Y0 + .5 * hop, Z + .03]; pon(aguas[i], A, [0, 0, .25 * sale + (i ? 0 : -.5 * (1 - llega))], i ? e : 1); aguas[i].cuerpo.scale.set(1 + .12 * tensa + .03 * Math.sin(u * 9 + i), 1 - .08 * tensa + .03 * Math.sin(u * 9 + i + 1.6), 1);
      pon(p, [X, Y0 + H, za], [0, 0, .12 * tensa * (1 - sale) + .1 * Math.sin(u * 8 + i) * (1 - gg) * .4], e * Math.max(.02, ent)); p.mirar(u < oOtra - .1 && !i ? -1 : 1, .1); p.grupo.updateMatrixWorld(true);
      const quieta = p.grupo.scale.x, M0 = p.grupo.position, ida = (s) => [M0.x + s * .12 * quieta, M0.y + .12 * quieta, za + .02], da = [A[0] + .08 * e, A[1] + .085 * e, za], dg = i ? [xg - .11 + .08 * i, yg + .265 - .005 * i, Z] : [xg - .155, yg + .14, Z + .03], mez3 = (a, b, k) => a.map((v, j) => lerp(v, b[j], k));
      p.alcanza(0, mez3(ida(-1), da, ga)); p.alcanza(1, mez3(ida(1), dg, gg), gg > .5 && i ? [.3, -1, .1] : null);
    });
    mover(espuma, (i, a, b) => { const f = (u * .5 + a) % 1; return i > 15 ? [0, -9, 0, 0] : [-.1 + (az(i, 1) - .5) * .5 - va * .6, Y0 + .03 + .28 * f * cl(u * 2), Z - .3 + .1 * az(i, 2), (.3 + .5 * b) * (1 - f)]; });
    mover(gotas, (i, a) => { const f = (u - oMi) * 1.5 - a * .9; return f < 0 || f > 1 ? [0, -9, 0, 0] : [.75 - 1.7 * f, Y0 + .03 + .06 * Math.sin(f * 14 + i), Z + .13 + az(i, 1) * .2, 1.1]; });
  };
  add(at(8), (t, u) => {
    limpiar(t, u); toma(u, enc([-.03, .86, .5], 'detalle', { az: 4, el: 24, d: 3.45 }), enc([-.02, .87, .5], 'detalle', { az: -3, el: 21, d: 3.2 }), 2.6);
    AL.f = () => (u < oOtra - .05 ? titulo(u, 'UNA MANO: EL AGUA', 330, 82, '#7fd4ff', .75) : titulo(u, 'LA OTRA: LA GRASA', 330, 82, '#ffb347', oOtra));
  });
  add(at(8, 'y'), (t, u) => {
    const o = at(8, 'y') - at(8); limpiar(t, u + o); toma(u, enc([.0, .93, .5], 'detalle', { az: -15, el: 17, d: 3.15 }), enc([-.03, .93, .5], 'detalle', { az: -8, el: 17, d: 3.2 }), 1.3);
    if (u + o > oArr + .02) temblor(u + o - oArr, .25);
  });
  add(at(8, 'me', 3), (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0x8fb0c0, ver: [patio, mancha, burbuja, espuma, tu, tunica] }); const y = 1.1 + .09 * u;
    tunica.ondear(t, 1.3); extiende(tu, u, t, tunica, [-.25, lerp(.95, 1.16, back(cl(u / .35))) + .025 * Math.sin(u * 11), -.02], .8, [{ en: [-.34, -.55], giro: .1, cara: cara('risa'), cabeza: [-.06, .15, 0] }]);
    habla_(t, [.4, y - .1, .3], 'enojo', { esc: 1, rot: [0, .2 * Math.sin(u * 5), .2 * Math.sin(u * 3)] }); pon(burbuja, [.4, y + .06, .3], [0, 0, 0], 1.05 + .02 * Math.sin(u * 9));
    mover(espuma, (i, a, b) => [(a - .5) * 1.5, .5 + ((u * .4 + b) % 1) * 1.6, -.1 + b * .7, .5 + a * .6]);
    acercar(u, enc([.05, 1.08, .0], 'primer', { az: 6, el: -3, d: 4.5 }), 1.8);
  });
  // ---- 9 · tallar: de tres cuartos, él delante de la tina y la tabla recargada en el borde de enfrente
  const GT = .95, giraT = ([x, y, z]) => [x * Math.cos(GT) + z * Math.sin(GT) - .3, y, -x * Math.sin(GT) + z * Math.cos(GT)], dirT = ([x, y, z]) => [x * Math.cos(GT) + z * Math.sin(GT), y, -x * Math.sin(GT) + z * Math.cos(GT)];
  const tallar = (u, t, c, r = 11) => {
    const k = Math.sin(u * r), rx = .4, base = [0, .42, .33]; pon(tinaL, giraT([0, 0, .51])); tinaL.girar(0); tinaL.grupo.children.forEach((o) => { if (o.position.x > .5) o.visible = false; });
    tabla.position.set(...giraT(base)); tabla.quaternion.setFromEuler(new T.Euler(0, GT, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0)));
    const h = .5 + .075 * k, P = [0, base[1] + h * Math.cos(rx) + .075 * Math.sin(rx), base[2] + h * Math.sin(rx) - .085 * Math.cos(rx)], M = (l) => asir(hoy, l, giraT([l * .135, P[1], P[2]]), { dedos: dirT([-l * .3, -.45, .85]), palma: dirT([-l * .8, -.5, .1]) });
    gente(hoy, u, [{ en: giraT([0, 0, -.12]).filter((_, i) => i !== 1), giro: GT, inclina: .26 + .05 * k, cabeza: [.14, 0, 0], ...c, manoI: M(1), manoD: M(-1) }]);
    const { C } = enPalmas(hoy); bulto.position.copy(C).add(v3(...dirT([0, -.03, .0]))); bulto.quaternion.setFromEuler(new T.Euler(0, .4, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.2, 0, 0))); bulto.scale.set(.66, .6 + .08 * Math.abs(k), .6);
    mover(espuma, (i, a, b) => { const f = (u * 1.4 + a) % 1, l = i % 2 ? 1 : -1; return [...giraT([l * (.24 + .3 * f * b), .86 + .55 * f * (1 - f), .5 + (az(i, 1) - .5) * .5]), .7 * (1 - f * .6)]; });
  };
  const VT = [hoy, patio, tinaL, tabla, bulto, espuma];
  add(at(9), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: VT }); tallar(u, t, { cara: cara('calma', 0, { mira: [0, -.7] }) }, 8); sucia('bulto', t, 'enojo');
    acercar(u, enc([.05, 1.04, .2], 'medio', { az: -34, el: 14, d: 3.9 }));
  });
  add(at(9, 'tallar', 2), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: VT }); tallar(u, t, { cara: cara('enojo', 0, { mira: [0, -.7] }) }, 12); sucia('bulto', t, 'mareo');
    golpe(u, enc([.14, 1.02, .3], 'primer', { az: -30, el: 26, d: 2.7 }));
  });
  add(at(9, 'tallar', 3), (t, u) => {
    mundo({ luz: 'atardecer', fondo: 0xe0a070, ver: [...VT, gotas] }); amarillo(false); tallar(u, t, { cara: cara('triste', 0, { abre: .5, abreBoca: .05 }), tuerce: .06 * Math.sin(u * 5) }, 15); sucia('bulto', t, 'susto'); const H = hoy.cabeza.getWorldPosition(v3(0, 0, 0));
    mover(gotas, (i) => { const f = (u * 1.5 + az(i, 1)) % 1, l = i % 2 ? 1 : -1; return i > 11 ? [0, -9, 0, 0] : [H.x + l * (.2 + .25 * f), H.y + .12 + .25 * f - .7 * f * f, H.z + (az(i, 2) - .3) * .2, .5]; });
    golpe(u, enc([.06, 1.12, .2], 'primer', { az: -26, el: 12, d: 3.0 }));
  });
  // ---- 10 · el motor
  add(at(10), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xb9d4e0, ver: [hoy, patio, tinaL, espuma] }); pon(tinaL, [-.12 + (u > .45 ? .006 * Math.sin(t * 60) : 0), 0, .45]); tinaL.girar(Math.max(0, u - .5)); { const f = cl(u / .32), d = .75 * (1 - f) ** 2 + (u > .32 ? -.02 * Math.exp(-(u - .32) * 14) * Math.sin((u - .32) * 45) : 0); tinaL.grupo.children.forEach((o) => { if (o.position.x > .5) o.position.x += d; }); }
    gente(hoy, u, [{ en: [-.1, -.34], giro: .1, cara: cara('duda', 0, { mira: [.2, -.7] }), cabeza: [.2, 0, 0] }, { t: .7, inclina: -.1, cabeza: [.05, 0, 0], cara: cara('risa'), manoI: { loc: true, en: [.4, .62, .2], dedos: [.4, 1, 0], palma: [0, 0, 1], pose: 'abierta' }, manoD: { loc: true, en: [-.4, .62, .2], dedos: [-.4, 1, 0], palma: [0, 0, 1], pose: 'abierta' } }]);
    mover(espuma, (i, a, b) => { const f = (u * 1.2 + a) % 1; return [-.12 + (b - .5) * (.6 + .3 * f), .84 + .8 * f * (1 - f) + a * .06, .45 + (az(i, 1) - .5) * .5, .9 * (1 - f * .5)]; });
    if (u < .95) toma(u, enc([.42, .5, .55], 'detalle', { az: 24, el: 12, d: 2.0 }), enc([.42, .52, .55], 'detalle', { az: 18, el: 10, d: 1.7 }), .95); else toma(u - .95, enc([.35, .6, .4], 'medio', { az: 14, el: 10, d: 2.6 }), enc([.14, .95, .1], 'amplio', { az: -6, el: 6, d: 4.7 }), .6);
  });
  const enTambor = (t, a, humor) => { bulto.position.set(Math.cos(a) * .035, .44 + Math.sin(a) * .035, .02); bulto.quaternion.setFromEuler(new T.Euler(0, 0, a)).multiply(new T.Quaternion().setFromEuler(new T.Euler(.5, 0, 0))); bulto.position.add(v3(0, -.07, 0).applyAxisAngle(v3(0, 0, 1), a)); bulto.scale.set(.62, .8, .7); sucia('bulto', t, humor); };
  add(at(10, 'aprietas'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xffe9c8, ver: [hoy, cuarto, lavadora, canasta, bulto] }); pon(canasta, [-.68, 0, .1]);
    const k = ss(.1, .4, u), a = -Math.max(0, u - .55) * 5; lavadora.girar(-a / 5); enTambor(t, a, u > .55 ? 'susto' : 'enojo');
    const D = [-.62, .05, -.78], W = [.3, -.9, -.2], q = pz.conIndice([.2 + .1 * (1 - k), .82, .337 + .13 * (1 - k)], D, W, { escala: pz.escalaDe(hoy), lado: -1 });
    gente(hoy, u, [{ en: [.585, .55], giro: -2.35, cara: cara('feliz'), cabeza: [.1, -.15, 0], manoI: { en: q.toArray(), dedos: D, palma: W, pose: 'uno' } }]);
    toma(u, enc([.3, .98, .34], 'medio', { az: -34, el: 8, d: 3.9 }), enc([.14, .72, .34], 'detalle', { az: -24, el: 9, d: 2.4 }), .7);
  });
  add(at(10, 'y'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xffe9c8, ver: [hoy, cuarto, lavadora, canasta, bulto] }); pon(lavadora, [0, 0, 0]); lavadora.girar(t); pon(canasta, [-.68, 0, .05]); enTambor(t, -t * 5, 'mareo');
    camina(hoy, u, { de: [.35, .72], a: [1.6, 1.1], t0: 0, t1: 1.3 }, cara('feliz'));
    toma(u, enc([.1, .95, .2], 'amplio', { az: -6, el: 4, d: 5.0 }), enc([0, .62, .2], 'medio', { az: 0, el: 6, d: 2.9 }), 1.1);
  });
  // ---- 11 y 12 · la pregunta
  add(at(11), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xffe9c8, ver: [hoy, cuarto, lavadora, canasta, bulto2] }); pon(lavadora, [.55, 0, -.36]); pon(canasta, [-.52, 0, .25]); pon(bulto2, [-.52, .27, .25], [0, 1, 0], .85);
    gente(hoy, u, [{ en: [-.05, .1], giro: .15, cara: cara('feliz', 0, { mira: [-.2, -.4] }) }, { t: .7, cara: cara('picaro'), tuerce: -.15, cabeza: [0, -.15, .08], manoI: { loc: true, en: [.36, .55, .25], dedos: [.3, 1, .2], palma: [0, 0, 1], pose: 'abierta' }, manoD: { loc: true, en: [-.36, .55, .25], dedos: [-.3, 1, .2], palma: [0, 0, 1], pose: 'abierta' } }]);
    acercar(u, enc([0, 1.1, 0], 'medio', { az: -14, el: 4, d: 4.1 }), 2);
  });
  add(at(11, 'calzones'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xffe9c8, ver: [hoy, cuarto, lavadora, canasta, bulto2, calzones] }); calzones.caer(0, t); pon(lavadora, [.55, 0, -.36]); pon(canasta, [-.52, 0, .25]); pon(bulto2, [-.52, .27, .25], [0, 1, 0], .85); const sube = back(cl(u / .4));
    extiende(hoy, u, t, calzones, [lerp(-.26, 0, sube), lerp(.82, 1.18, sube) + .02 * Math.sin(u * 9) * cl(u - .4), .4], 1.05, [{ en: [0, 0], giro: 0, cara: cara('picaro', 0, { mira: [0, -.3] }) }]);
    golpe(u, enc([0, 1.2, .2], 'primer', { az: 16, el: 0, d: 2.7 }));
  });
  /** Una prenda en cada mano, pellizcada por el centro: calzones en su derecha, trapo en su izquierda. */
  const unaEnCada = (t, u, C, Q, clave) => {
    gente(hoy, u, [{ en: [-.2, 0], giro: 0, ...clave, manoI: canto(hoy, 1, Q, .1), manoD: canto(hoy, -1, C, .1) }]); trapo.caer(t); calzones.caer(1, t);
    for (const [p, l, e] of [[trapo, 1, .95], [calzones, -1, .9]]) { const h = hueco(hoy, l, QC); p.grupo.scale.setScalar(e); p.grupo.position.set(h.x, h.y - p.centro[1] * e, h.z); }
  };
  add(at(11, 'trapos'), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xffe9c8, ver: [hoy, cuarto, trapo, calzones] }); const k = back(cl(u / .5));
    unaEnCada(t, u, [-.42, 1.14, .42], [.04, lerp(.95, 1.16, k), .42], { cara: cara('feliz', 0, { mira: [.4, -.6] }), cabeza: [.12, .12, 0] }); sucia('trapo', t, 'feliz', { mira: [-.9, .1] });
    toma(u, enc([-.17, 1.14, .3], 'primer', { az: 10, el: 3, d: 2.7 }), enc([-.18, 1.02, .4], 'detalle', { az: 4, el: 2, d: 2.4 }), 1.5);
  });
  add(at(12), (t, u) => {
    mundo({ luz: 'manana', fondo: 0xffe9c8, ver: [hoy, hija, cuarto, calzones, trapo] });
    const j0 = at(12, 'juntos') - at(12), a0 = at(12, 'aparte') - at(12), j = ss(j0 - .15, j0 + .1, u) * (1 - ss(a0 - .05, a0 + .12, u)), s = ss(a0 - .05, a0 + .12, u);
    unaEnCada(t, u, [-.42 + .13 * j - .05 * s, 1.14 + .04 * j, .4], [.03 - .06 * j + .02 * s, 1.14 + .04 * j, .4 + .07 * j], { cara: j > .5 ? cara('feliz', 0, { mira: [0, -.6] }) : s > .5 ? cara('susto', 0, { mira: [.8, 0] }) : cara('duda'), cabeza: [.12 * j, .3 * s, 0] }); sucia('trapo', t, 'feliz', { mira: [.7 * Math.sin(u * 3), .2] });
    gente(hija, u, [{ en: [.5, -.12], giro: -.35, cara: cara('susto') }, { t: j0, cara: cara('enojo', 0, { mira: [-.6, -.4] }), inclina: .05 }, { t: a0, cara: cara('enojo', 0, { mira: [-.6, 0] }), inclina: 0, manoI: { loc: true, en: [.3, .6, .3], dedos: [.1, 1, .1], palma: [0, 0, 1], pose: 'uno' }, cabeza: [0, .1, 0] }, { t: a0 + .55, manoI: { loc: true, en: [.24, .6, .32], dedos: [-.3, 1, .1], palma: [0, 0, 1], pose: 'uno' }, cabeza: [0, -.15, .06] }]);
    toma(u, enc([0, 1.08, 0], 'amplio', { az: 5, el: 4, d: 5.4 }), enc([0, 1.1, 0], 'medio', { az: 0, el: 2, d: 5.0 }), 2);
    AL.f = () => { titulo(u, '¿JUNTOS', 270, 130, '#ffd23f', .15); titulo(u, 'O APARTE?', 405, 130, '#ff9ec2', at(12, 'aparte') - at(12)); };
  });
}
