import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearResorte } from '@libreria/mecanismos.js';
import { PALETA_CINTURON } from './paletaCinturon.js';
import { obtenerTexturasCinturon } from './texturasCinturon.js';

const DIENTES_TRINQUETE = 14;
const RADIO_INTERNO = 0.68;
const RADIO_EXTERNO = 0.90;
const PASO_DIENTE = (Math.PI * 2) / DIENTES_TRINQUETE;

/**
 * Engrane trinquete 3D con dientes asimétricos exactos (radioInterno 0.68, radioExterno 0.90).
 */
function crearGeometriaTrinquete({
  dientes = DIENTES_TRINQUETE,
  radioInterno = RADIO_INTERNO,
  radioExterno = RADIO_EXTERNO,
  grosor = 0.20,
} = {}) {
  const forma = new THREE.Shape();
  const paso = (Math.PI * 2) / dientes;

  for (let i = 0; i < dientes; i++) {
    const a0 = i * paso;
    const aPunta = a0 + paso * 0.70;
    const aBase = a0 + paso * 0.86;

    const x0 = Math.cos(a0) * radioInterno;
    const y0 = Math.sin(a0) * radioInterno;
    const xPunta = Math.cos(aPunta) * radioExterno;
    const yPunta = Math.sin(aPunta) * radioExterno;
    const xBase = Math.cos(aBase) * radioInterno;
    const yBase = Math.sin(aBase) * radioInterno;

    if (i === 0) forma.moveTo(x0, y0);
    else forma.lineTo(x0, y0);
    forma.lineTo(xPunta, yPunta);
    forma.lineTo(xBase, yBase);
  }
  forma.closePath();

  const orificio = new THREE.Path();
  orificio.absarc(0, 0, 0.20, 0, Math.PI * 2, true);
  forma.holes.push(orificio);

  const geo = new THREE.ExtrudeGeometry(forma, {
    depth: grosor,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

function crearResorteEspiral3D({
  vueltas = 3.5,
  radioMin = 0.20,
  radioMax = 0.70,
  anchoCinta = 0.14,
  grosor = 0.028,
  textura = null,
} = {}) {
  const puntos = [];
  const pasos = 90;
  for (let i = 0; i <= pasos; i++) {
    const f = i / pasos;
    const ang = f * Math.PI * 2 * vueltas;
    const r = radioMin + (radioMax - radioMin) * f;
    puntos.push(new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, 0));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);
  const geo = new THREE.TubeGeometry(curva, 96, grosor, 6, false);
  geo.scale(1, 1, anchoCinta / (grosor * 2));
  const mat = crearMaterialToon(0xffffff, textura);
  const malla = new THREE.Mesh(geo, mat);
  malla.castShadow = true;
  malla.receiveShadow = true;
  agregarAristasNegras(malla, { umbralAngulo: 34 });
  return { malla, material: mat };
}

/**
 * Retractor 3D con matemática exacta de cero traspaso entre trinquete, uña roja y péndulo:
 * - Eje en ALTURA_EJE = 2.24
 * - Trinquete: radioExterno = 0.90 (punta más baja y = 1.34), radioInterno = 0.68 (valle y = 1.56)
 * - Pivote uña roja en y = 1.12, z = +0.62; punta diente en z = +0.02:
 *     * En reposo (nivel=0): tope del diente en y = 1.24 -> 0.10 m DE LUZ LIBRE bajo las puntas (1.34)!
 *     * Trabada (nivel=1, rotX=+0.34 rad): tope sube +0.20 m -> y = 1.44 (calza limpio en el valle 1.34..1.56!)
 * - Péndulo de inercia debajo: copita y=0.42..0.60, bolita r=0.18 en y=0.71, empujador en y=0.89..1.05
 *   (2 cm de holgura bajo brazoUna y=1.07; al inclinarse la bolita, empuja físicamente brazoUna hacia arriba).
 * - Soporta entrada física progresiva (pieza a pieza deslizándose desde fuera de cámara, jamás desaparece de golpe).
 */
export function crearRetractor3D() {
  const tex = obtenerTexturasCinturon();
  const grupo = new THREE.Group();
  grupo.name = 'retractor_cinturon_3d';

  const ALTURA_EJE = 2.24;
  const RADIO_ROLLO = 0.60;

  // 1. Pedestal de madera con vetas apoyado exactamente en y = 0..0.26
  const matPedestal = crearMaterialToon(0xffffff, tex.madera);
  const basePedestal = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, 2.4), matPedestal);
  basePedestal.position.set(0.05, 0.13, 0);
  basePedestal.castShadow = true;
  basePedestal.receiveShadow = true;
  agregarAristasNegras(basePedestal);
  grupo.add(basePedestal);

  // 2. Carcasa en U abierta al frente (+Z)
  const grupoCarcasa = new THREE.Group();
  grupoCarcasa.name = 'carcasa_u';
  const matCarcasa = crearMaterialToon(0xffffff, tex.plastico);
  const matCarcasaInt = crearMaterialToon(0xffffff, tex.plasticoInt);

  const placaInf = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.16, 1.72), matCarcasa);
  placaInf.position.set(0.05, 0.34, -0.04);
  placaInf.castShadow = true;
  placaInf.receiveShadow = true;
  agregarAristasNegras(placaInf);
  grupoCarcasa.add(placaInf);

  const paredTrasera = new THREE.Mesh(new THREE.BoxGeometry(3.08, 2.90, 0.14), matCarcasaInt);
  paredTrasera.position.set(0.05, 1.87, -0.84);
  paredTrasera.castShadow = true;
  paredTrasera.receiveShadow = true;
  agregarAristasNegras(paredTrasera);
  grupoCarcasa.add(paredTrasera);

  const soporteIzq = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.12, 1.12), matCarcasa);
  soporteIzq.position.set(-1.38, 1.48, -0.20);
  soporteIzq.castShadow = true;
  agregarAristasNegras(soporteIzq);
  grupoCarcasa.add(soporteIzq);

  // Soporte derecho delgado y atrasado (z = -0.64) para que jamás tape la vista del embrague centrífugo
  const soporteDer = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.12, 0.36), matCarcasa);
  soporteDer.position.set(1.48, 1.48, -0.64);
  soporteDer.castShadow = true;
  agregarAristasNegras(soporteDer);
  grupoCarcasa.add(soporteDer);

  // Guía superior con ranura real centrada en la tangente z = +0.60 (rodillos en z=0.48 y z=0.72)
  const rodilloGuiaA = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.10), matCarcasa);
  rodilloGuiaA.position.set(0, 3.30, 0.48);
  rodilloGuiaA.castShadow = true;
  agregarAristasNegras(rodilloGuiaA);
  const rodilloGuiaB = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.10), matCarcasa);
  rodilloGuiaB.position.set(0, 3.30, 0.72);
  rodilloGuiaB.castShadow = true;
  agregarAristasNegras(rodilloGuiaB);
  grupoCarcasa.add(rodilloGuiaA, rodilloGuiaB);

  // Tapa frontal deslizable (se desliza fuera de cámara hacia -X/-Z de forma coherente, nunca desaparece en pop)
  const tapaPlastica = new THREE.Group();
  tapaPlastica.name = 'tapa_plastica';
  const matTapa = crearMaterialToon(0xffffff, tex.plastico);
  const frenteTapa = new THREE.Mesh(new THREE.BoxGeometry(3.08, 2.82, 0.10), matTapa);
  frenteTapa.position.set(0.05, 1.84, 1.06);
  frenteTapa.castShadow = true;
  agregarAristasNegras(frenteTapa);
  tapaPlastica.add(frenteTapa);
  tapaPlastica.visible = false;
  grupoCarcasa.add(tapaPlastica);

  grupo.add(grupoCarcasa);

  // 3. Eje central y carrete giratorio
  const grupoCarrete = new THREE.Group();
  grupoCarrete.name = 'carrete_giratorio';
  grupoCarrete.position.set(0, ALTURA_EJE, 0);

  const matAcero = crearMaterialToon(0xffffff, tex.acero);
  const matAceroOsc = crearMaterialToon(0xffffff, tex.aceroOsc);

  const ejeGeo = new THREE.CylinderGeometry(0.16, 0.16, 2.98, 20);
  ejeGeo.rotateZ(Math.PI / 2);
  const eje = new THREE.Mesh(ejeGeo, matAceroOsc);
  eje.position.x = 0.05;
  eje.castShadow = true;
  agregarAristasNegras(eje);
  grupoCarrete.add(eje);

  const matCinta = crearMaterialToon(0xffffff, tex.cinta);
  const matCintaBorde = crearMaterialToon(PALETA_CINTURON.cintaBorde);
  const rolloGeo = new THREE.CylinderGeometry(RADIO_ROLLO, RADIO_ROLLO, 0.94, 28);
  rolloGeo.rotateZ(Math.PI / 2);
  const rolloCinta = new THREE.Mesh(rolloGeo, matCinta);
  rolloCinta.castShadow = true;
  rolloCinta.receiveShadow = true;
  agregarAristasNegras(rolloCinta);
  grupoCarrete.add(rolloCinta);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const marca = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.04), matCintaBorde);
    marca.position.set(0, Math.cos(ang) * (RADIO_ROLLO + 0.01), Math.sin(ang) * (RADIO_ROLLO + 0.01));
    marca.rotation.x = -ang;
    grupoCarrete.add(marca);
  }

  const bridaGeo = new THREE.CylinderGeometry(0.78, 0.78, 0.08, 28);
  bridaGeo.rotateZ(Math.PI / 2);
  const bridaIzq = new THREE.Mesh(bridaGeo, matAcero);
  bridaIzq.position.x = -0.55;
  agregarAristasNegras(bridaIzq);
  const bridaDer = new THREE.Mesh(bridaGeo, matAcero);
  bridaDer.position.x = 0.55;
  agregarAristasNegras(bridaDer);
  grupoCarrete.add(bridaIzq, bridaDer);

  grupo.add(grupoCarrete);

  // 4. Cinta desplegable tangente exacta en z = +0.60
  const grupoCintaLibre = new THREE.Group();
  grupoCintaLibre.name = 'cinta_desplegable';
  const tramoCinta = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.0, 0.042), matCinta);
  tramoCinta.position.set(0, 0.5, 0);
  tramoCinta.castShadow = true;
  agregarAristasNegras(tramoCinta);
  grupoCintaLibre.add(tramoCinta);

  const hebilla = new THREE.Group();
  const marcoHebilla = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.20, 0.09), matAcero);
  agregarAristasNegras(marcoHebilla);
  const lengueta = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.30, 0.06), matAceroOsc);
  lengueta.position.set(0, 0.20, 0);
  agregarAristasNegras(lengueta);
  hebilla.add(marcoHebilla, lengueta);
  hebilla.position.set(0, 1.0, 0);
  grupoCintaLibre.add(hebilla);

  grupoCintaLibre.position.set(0, ALTURA_EJE, RADIO_ROLLO);
  grupo.add(grupoCintaLibre);

  // 5. Resorte espiral izquierdo (x = -1.02)
  const grupoResorte = new THREE.Group();
  grupoResorte.name = 'resorte_espiral';
  grupoResorte.position.set(-1.02, ALTURA_EJE, 0);
  grupoResorte.rotation.y = -Math.PI / 2;
  const resorteObj = crearResorteEspiral3D({
    vueltas: 3.5,
    radioMin: 0.20,
    radioMax: 0.70,
    anchoCinta: 0.14,
    grosor: 0.028,
    textura: tex.resorteAzul,
  });
  grupoResorte.add(resorteObj.malla);
  grupo.add(grupoResorte);

  // 6. Rueda de trinquete derecha (x = +0.88, y = 2.24, radioExterno = 0.90 -> punta baja en y = 1.34)
  const grupoTrinquete = new THREE.Group();
  grupoTrinquete.name = 'rueda_trinquete';
  grupoTrinquete.position.set(0.88, ALTURA_EJE, 0);
  grupoTrinquete.rotation.y = Math.PI / 2;

  const geoTrinquete = crearGeometriaTrinquete();
  const matTrinquete = crearMaterialToon(0xffffff, tex.acero);
  const mallaTrinquete = new THREE.Mesh(geoTrinquete, matTrinquete);
  mallaTrinquete.castShadow = true;
  mallaTrinquete.receiveShadow = true;
  agregarAristasNegras(mallaTrinquete, { umbralAngulo: 24 });
  grupoTrinquete.add(mallaTrinquete);
  grupo.add(grupoTrinquete);

  // 7. Uña metálica roja (pivote en y = 1.12, z = +0.62)
  // En reposo (rotX = 0): tope del diente en y = 1.24 -> 0.10 m LIBRES debajo de las puntas del trinquete (1.34)!
  // Trabada (rotX = +0.34 rad): diente sube a y = 1.44 -> calza EXACTAMENTE en el hueco del diente (1.34..1.56)!
  const pivoteUna = new THREE.Group();
  pivoteUna.name = 'pivote_una_trinquete';
  pivoteUna.position.set(0.88, 1.12, 0.62);

  const matUna = crearMaterialToon(0xffffff, tex.unaRoja);
  const brazoUna = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.62), matUna);
  brazoUna.position.set(0, 0.0, -0.31);
  brazoUna.castShadow = true;
  agregarAristasNegras(brazoUna);

  const dienteUna = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.11), matUna);
  dienteUna.position.set(0, 0.05, -0.58);
  dienteUna.castShadow = true;
  agregarAristasNegras(dienteUna);

  const pernoUna = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.26, 14), matAceroOsc);
  pernoUna.rotation.z = Math.PI / 2;
  agregarAristasNegras(pernoUna);

  pivoteUna.add(brazoUna, dienteUna, pernoUna);
  grupo.add(pivoteUna);

  // 8. Péndulo de inercia (y = 0.42..1.05: empujador besa brazoUna y=1.07 sin atravesarlo jamás)
  const grupoPenduloBase = new THREE.Group();
  grupoPenduloBase.name = 'modulo_pendulo_inercia';
  grupoPenduloBase.position.set(0.88, 0.42, 0.22);

  const matCopa = crearMaterialToon(0xffffff, tex.plasticoInt);
  const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.18, 20), matCopa);
  copa.position.set(0, 0.09, 0);
  copa.castShadow = true;
  agregarAristasNegras(copa);
  grupoPenduloBase.add(copa);

  const pivoteBolita = new THREE.Group();
  pivoteBolita.position.set(0, 0.14, 0);

  const matBolita = crearMaterialToon(0xffffff, tex.laton);
  const bolita = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 18), matBolita);
  bolita.position.set(0, 0.18, 0);
  bolita.castShadow = true;
  agregarAristasNegras(bolita, { umbralAngulo: 38 });

  // Sombrerete empujador plano (tope en y_mundo = 0.42 + 0.14 + 0.49 = 1.05 -> 2 cm bajo brazoUna y=1.07)
  const sombrerete = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.10, 14), matAcero);
  sombrerete.position.set(0, 0.42, 0);
  agregarAristasNegras(sombrerete);

  pivoteBolita.add(bolita, sombrerete);
  grupoPenduloBase.add(pivoteBolita);
  grupo.add(grupoPenduloBase);

  // 9. Embrague centrífugo súper didáctico (x = +1.24):
  //    - Anillo exterior móvil con 8 dientes internos rojos visibles + leva inferior que conecta con la uña
  //    - Rotor interior con DOS pesas verdes simétricas con pivote y resortes azules visibles:
  //      * Giro lento -> resortes retienen las pesas cerradas adentro (lejos de los dientes internos)
  //      * Jalón rápido -> fuerza centrífuga abre las 2 pesas hacia afuera -> enganchan un diente interno ->
  //        el anillo gira 20° y su leva levanta la uña roja!
  const grupoCentrifugo = new THREE.Group();
  grupoCentrifugo.name = 'embrague_centrifugo';
  grupoCentrifugo.position.set(1.24, ALTURA_EJE, 0);
  grupoCentrifugo.rotation.y = Math.PI / 2;

  const anilloExterior = new THREE.Group();
  anilloExterior.name = 'anillo_exterior_centrifugo';
  const matTambor = crearMaterialToon(0xffffff, tex.aceroOsc);
  const aroTambor = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.055, 10, 32), matTambor);
  agregarAristasNegras(aroTambor, { umbralAngulo: 34 });
  anilloExterior.add(aroTambor);

  // 8 dientes/topes internos en rojo oscuro apuntando hacia el centro (dejan claro en qué se enganchan las pesas!)
  const matTope = crearMaterialToon(0xffffff, tex.unaRoja);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const tope = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.12), matTope);
    tope.position.set(Math.cos(ang) * 0.66, Math.sin(ang) * 0.66, 0.02);
    tope.rotation.z = ang;
    agregarAristasNegras(tope);
    anilloExterior.add(tope);
  }

  // Pequeña leva roja abajo del anillo exterior que empuja la uña al girar el anillo
  const levaAnillo = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.10), matTope);
  levaAnillo.position.set(0, -0.84, 0.02);
  agregarAristasNegras(levaAnillo);
  anilloExterior.add(levaAnillo);
  grupoCentrifugo.add(anilloExterior);

  // Rotor interior (gira con el carrete) con 2 pesas verdes simétricas y 2 resortes azules
  const rotorCentrifugo = new THREE.Group();
  const discoCent = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 22), matAcero);
  discoCent.rotation.x = Math.PI / 2;
  agregarAristasNegras(discoCent);
  rotorCentrifugo.add(discoCent);

  const matPesita = crearMaterialToon(0xffffff, tex.centrifugoVerde);
  const pivotesPesas = [];
  const resortesPesas = [];

  for (const signo of [1, -1]) {
    const piv = new THREE.Group();
    piv.position.set(signo * -0.18, signo * 0.18, 0.065);
    const pesa = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.09), matPesita);
    pesa.position.set(signo * 0.16, 0, 0);
    pesa.castShadow = true;
    agregarAristasNegras(pesa);
    // Punta enganchadora en el extremo de cada pesa
    const garra = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.10, 0.09), matPesita);
    garra.position.set(signo * 0.32, signo * 0.06, 0);
    agregarAristasNegras(garra);
    piv.add(pesa, garra);
    rotorCentrifugo.add(piv);
    pivotesPesas.push({ piv, signo });

    const res = crearResorte({
      vueltas: 5,
      radio: 0.036,
      radioAlambre: 0.011,
      longitudBase: 0.22,
      colorHex: PALETA_CINTURON.resorteAzul,
      nombre: `resorte_centrifugo_${signo > 0 ? 'a' : 'b'}`,
    });
    res.grupo.position.set(signo * 0.04, signo * 0.06, 0.065);
    res.grupo.rotation.z = signo > 0 ? 0.3 : Math.PI + 0.3;
    rotorCentrifugo.add(res.grupo);
    resortesPesas.push(res);
  }

  grupoCentrifugo.add(rotorCentrifugo);
  grupo.add(grupoCentrifugo);

  // --- API cinemática exacta + construcción progresiva pieza a pieza ---
  function fijarAnguloCarrete(rad) {
    grupoCarrete.rotation.x = rad;
    grupoTrinquete.rotation.x = rad;
    rotorCentrifugo.rotation.z = -rad;
    const factorEsc = Math.max(0.80, Math.min(1.10, 1.0 - rad * 0.032));
    resorteObj.malla.scale.set(factorEsc, factorEsc, 1);
    resorteObj.malla.rotation.z = -rad * 0.35;
  }

  /**
   * Calcula el ángulo exacto del valle más cercano para que la uña roja encaje en el hueco
   * entre dientes sin jamás atravesar un diente sólido.
   */
  function alinearAValleTrinquete(rad) {
    return (Math.round(rad / PASO_DIENTE) + 0.34) * PASO_DIENTE;
  }

  function fijarExtensionCinta(longitud = 0.78) {
    const L = Math.max(0.55, Math.min(2.0, longitud));
    tramoCinta.scale.y = L;
    tramoCinta.position.y = L * 0.5;
    hebilla.position.y = L;
  }

  /**
   * Acople físico 1:1 bolita -> empujador -> uña roja:
   * - nivel = 0: bolita vertical, empujador en y=1.05, uña en reposo (diente en y=1.24, 10 cm libres bajo trinquete)
   * - nivel = 1: bolita inclinada 0.42 rad, empujador sube +0.16 m y levanta físicamente la uña a +0.34 rad
   *   (diente en y=1.44, calzando limpio en el valle 1.34..1.56 del trinquete!).
   */
  function fijarAcoplePenduloYUna(nivel = 0, { soloPendulo = false } = {}) {
    const f = Math.max(0, Math.min(1, nivel));
    pivoteBolita.rotation.x = f * 0.42;
    pivoteBolita.position.y = 0.14 + f * 0.12;
    if (!soloPendulo) {
      pivoteUna.rotation.x = f * 0.34;
    }
  }

  function fijarInclinacionPendulo(radZ = 0, radX = 0) {
    pivoteBolita.rotation.z = radZ;
    pivoteBolita.rotation.x = radX;
    const mag = Math.min(1, Math.hypot(radZ, radX) / 0.42);
    pivoteBolita.position.y = 0.14 + mag * 0.12;
  }

  function fijarTrabaUna(nivel = 0) {
    const f = Math.max(0, Math.min(1, nivel));
    pivoteUna.rotation.x = f * 0.34;
  }

  function fijarAperturaCentrifuga(nivel = 0, arrastreAnillo = 0) {
    const f = Math.max(0, Math.min(1, nivel));
    // 0 = pesas cerradas pegadas al centro (lejos de los 8 topes rojos internos)
    // 1 = pesas abiertas hacia afuera enganchando los topes rojos internos del anillo exterior!
    for (const { piv } of pivotesPesas) {
      piv.rotation.z = f * 0.54;
    }
    for (const res of resortesPesas) {
      res.fijarCompresion(-f * 0.40);
    }
    anilloExterior.rotation.z = -Math.max(0, Math.min(1, arrastreAnillo)) * 0.36;
  }

  /**
   * Desliza la tapa frontal de forma física y coherente hacia un costado (+X/+Z) fuera de cuadro
   * en lugar de hacerla desaparecer mágicamente.
   */
  function fijarTapa(visible = false, progresoApertura = 0) {
    tapaPlastica.visible = visible;
    const p = Math.max(0, Math.min(1, progresoApertura));
    tapaPlastica.position.set(p * 6.5, 0, p * 1.8);
    tapaPlastica.rotation.y = p * 0.35;
  }

  /**
   * Construcción progresiva real (Stupy Doo): cada pieza se desliza físicamente a su sitio
   * (0 = aún no instalada / fuera de escena, 1 = instalada en su posición exacta).
   */
  function fijarEtapaConstruccion({
    trinquete = 1,
    una = 1,
    pendulo = 1,
    centrifugo = 1,
  } = {}) {
    const t = Math.max(0, Math.min(1, trinquete));
    const u = Math.max(0, Math.min(1, una));
    const p = Math.max(0, Math.min(1, pendulo));
    const c = Math.max(0, Math.min(1, centrifugo));

    grupoTrinquete.visible = t > 0.001;
    grupoTrinquete.position.set(0.88 + (1 - t) * 4.2, ALTURA_EJE, 0);

    pivoteUna.visible = u > 0.001;
    pivoteUna.position.set(0.88, 1.12, 0.62 + (1 - u) * 3.8);

    grupoPenduloBase.visible = p > 0.001;
    grupoPenduloBase.position.set(0.88, 0.42, 0.22 + (1 - p) * 3.8);

    grupoCentrifugo.visible = c > 0.001;
    grupoCentrifugo.position.set(1.22 + (1 - c) * 4.5, ALTURA_EJE, 0);
  }

  function fijarExplosion(nivel = 0) {
    const f = Math.max(0, Math.min(1, nivel));
    grupoResorte.position.x = -1.02 - f * 0.55;
    grupoTrinquete.position.x = 0.88 + f * 0.35;
    grupoCentrifugo.position.x = 1.22 + f * 0.80;
    pivoteUna.position.x = 0.88 + f * 0.35;
    grupoPenduloBase.position.x = 0.88 + f * 0.35;
  }

  function fijarVisibilidadPartes({
    carcasa = true,
    carrete = true,
    cinta = true,
    resorte = true,
    trinquete = true,
    una = true,
    pendulo = true,
    centrifugo = true,
  } = {}) {
    grupoCarcasa.visible = carcasa;
    grupoCarrete.visible = carrete;
    grupoCintaLibre.visible = cinta;
    grupoResorte.visible = resorte;
    grupoTrinquete.visible = trinquete;
    pivoteUna.visible = una;
    grupoPenduloBase.visible = pendulo;
    grupoCentrifugo.visible = centrifugo;
  }

  function reiniciar() {
    grupo.position.set(0, 0, 0);
    grupo.rotation.set(0, 0, 0);
    grupo.scale.set(1, 1, 1);
    fijarAnguloCarrete(0);
    fijarExtensionCinta(0.78);
    fijarInclinacionPendulo(0, 0);
    fijarTrabaUna(0);
    fijarAperturaCentrifuga(0);
    fijarTapa(false, 0);
    fijarExplosion(0);
    fijarEtapaConstruccion({ trinquete: 1, una: 1, pendulo: 1, centrifugo: 1 });
    fijarVisibilidadPartes();
  }

  reiniciar();

  return {
    grupo,
    ALTURA_EJE,
    RADIO_ROLLO,
    grupoCarrete,
    grupoResorte,
    grupoTrinquete,
    pivoteUna,
    grupoPenduloBase,
    pivoteBolita,
    grupoCentrifugo,
    grupoCintaLibre,
    fijarAnguloCarrete,
    alinearAValleTrinquete,
    fijarExtensionCinta,
    fijarAcoplePenduloYUna,
    fijarInclinacionPendulo,
    fijarTrabaUna,
    fijarAperturaCentrifuga,
    fijarTapa,
    fijarEtapaConstruccion,
    fijarExplosion,
    fijarVisibilidadPartes,
    reiniciar,
  };
}
