// personaje2d.js — rig bipedo FK, bloqueo vertical de suela y rig facial 2.5D.
// Toda pose se calcula solo desde tSeg; admite saltos arbitrarios de fotograma.

import {
  NS_SVG,
  GRADOS_A_RAD,
  lim,
  mezcla,
  suavizarMas,
  modPositivo,
  crearElSvg,
  asegurarSvgContenedor,
  evaluarCurvaCiclica,
  mezclar3Poses,
  construirCapsulaTangente,
} from './nucleo.js';
import { CICLO_CAMINATA_FK, SECUENCIA_FACIAL_ALEGRE, PRESETS_PERSONAJE } from './presets.js';

let _contadorIdRig = 0;

const NARIZ_IZQ    = [-5.8,  5.2, -7.2, -3.8,  2.6, -5.2,  6.6, -0.2];
const NARIZ_CENTRO = [-5.4,  2.2, -3.6, -4.0,  3.6, -4.0,  5.4,  2.2];
const NARIZ_DER    = [-6.6, -0.2, -2.6, -5.2,  7.2, -3.8,  5.8,  5.2];

const ROSTRO_IZQ = [
  228, 166,  264, 144, 330, 146, 362, 170,
  382, 196,  384, 244, 374, 286,
  364, 322,  330, 348, 298, 350,
  268, 350,  234, 322, 222, 282,
  213, 246,  213, 194, 228, 166
];
const ROSTRO_CENTRO = [
  228, 166,  266, 144, 334, 144, 372, 166,
  388, 196,  388, 246, 378, 288,
  366, 324,  332, 350, 300, 352,
  268, 350,  234, 324, 222, 288,
  212, 246,  212, 196, 228, 166
];
const ROSTRO_DER = [
  238, 170,  270, 146, 336, 144, 372, 166,
  387, 194,  387, 246, 378, 282,
  366, 322,  332, 350, 302, 350,
  270, 348,  236, 322, 226, 286,
  216, 244,  218, 196, 238, 170
];

function construirTrazoNariz(giro) {
  const p = mezclar3Poses(NARIZ_IZQ, NARIZ_CENTRO, NARIZ_DER, giro);
  return `M ${p[0].toFixed(2)},${p[1].toFixed(2)} C ${p[2].toFixed(2)},${p[3].toFixed(2)} ${p[4].toFixed(2)},${p[5].toFixed(2)} ${p[6].toFixed(2)},${p[7].toFixed(2)}`;
}

function construirContornoRostro(giro, cabeceo) {
  const p = mezclar3Poses(ROSTRO_IZQ, ROSTRO_CENTRO, ROSTRO_DER, giro);
  const dy = cabeceo * 5.0;
  return [
    `M ${p[0].toFixed(1)},${(p[1] + dy * 0.5).toFixed(1)}`,
    `C ${p[2].toFixed(1)},${(p[3] + dy * 0.5).toFixed(1)} ${p[4].toFixed(1)},${(p[5] + dy * 0.5).toFixed(1)} ${p[6].toFixed(1)},${(p[7] + dy * 0.5).toFixed(1)}`,
    `C ${p[8].toFixed(1)},${(p[9] + dy * 0.7).toFixed(1)} ${p[10].toFixed(1)},${(p[11] + dy * 0.8).toFixed(1)} ${p[12].toFixed(1)},${(p[13] + dy * 0.9).toFixed(1)}`,
    `C ${p[14].toFixed(1)},${(p[15] + dy).toFixed(1)} ${p[16].toFixed(1)},${(p[17] + dy).toFixed(1)} ${p[18].toFixed(1)},${(p[19] + dy).toFixed(1)}`,
    `C ${p[20].toFixed(1)},${(p[21] + dy).toFixed(1)} ${p[22].toFixed(1)},${(p[23] + dy).toFixed(1)} ${p[24].toFixed(1)},${(p[25] + dy * 0.9).toFixed(1)}`,
    `C ${p[26].toFixed(1)},${(p[27] + dy * 0.8).toFixed(1)} ${p[28].toFixed(1)},${(p[29] + dy * 0.7).toFixed(1)} ${p[30].toFixed(1)},${(p[31] + dy * 0.5).toFixed(1)} Z`
  ].join(' ');
}

/**
 * Lip-sync determinista real amarrado a palabras alineadas (`ANCLAS.beat_NN.palabras`).
 * Devuelve estrictamente `0` en silencios/pausas y `0.12..0.96` dentro de palabras activas.
 */
export function evaluarLipSyncAnclas(tSeg, palabras = []) {
  if (!Array.isArray(palabras) || palabras.length === 0) return 0;
  for (let i = 0; i < palabras.length; i += 1) {
    const w = palabras[i];
    if (!w) continue;
    const t0 = Number(w.t0);
    const t1 = Number(w.t1);
    if (!Number.isFinite(t0) || !Number.isFinite(t1) || t1 <= t0) continue;
    if (tSeg >= t0 && tSeg <= t1) {
      const dur = t1 - t0;
      const prog = lim((tSeg - t0) / dur, 0, 1);
      const txt = String(w.txt || '').toLowerCase();
      const vocales = (txt.match(/[aeiouáéíóúü]/g) || []).length;
      const silabas = Math.max(1, Math.min(5, vocales || Math.ceil(txt.length / 3)));
      const envolvente = Math.sin(Math.min(1, prog / 0.14) * Math.PI * 0.5) *
        Math.sin(Math.min(1, (1 - prog) / 0.16) * Math.PI * 0.5);
      const pulsoSilaba = 0.30 + 0.70 * Math.abs(Math.sin(prog * Math.PI * silabas));
      return Number(lim(envolvente * pulsoSilaba * 0.92, 0.08, 0.95).toFixed(3));
    }
  }
  return 0;
}

export function evaluarEstadoFacialBase(tSeg, expresion, faseParpadeo = 0) {
  const seq = SECUENCIA_FACIAL_ALEGRE;
  const t = modPositivo(tSeg, seq.duracion);
  const tParp = modPositivo(tSeg + faseParpadeo, seq.duracion);
  let i = 0;
  while (i < seq.claves.length - 2 && t > seq.claves[i + 1].t) i++;
  const k0 = seq.claves[i];
  const k1 = seq.claves[i + 1];
  const e = suavizarMas(lim((t - k0.t) / Math.max(k1.t - k0.t, 0.0001), 0, 1));
  const est = {};
  for (const c in k0) {
    if (c !== 't') est[c] = mezcla(k0[c], k1[c], e);
  }

  let parpadeo = 0;
  for (let b = 0; b < seq.parpadeos.length; b++) {
    const pb = seq.parpadeos[b];
    if (tParp >= pb.t && tParp <= pb.t + pb.dur) {
      parpadeo = Math.max(parpadeo, Math.sin(((tParp - pb.t) / pb.dur) * Math.PI));
    }
  }
  est.parpadeo = parpadeo;

  if (expresion === 'neutral') {
    est.sonrisaOjos = 0.05;
    est.cejaAltura = 0.04;
    est.cejaAnimo = -0.05;
    est.bocaAncho = 18.0;
    est.bocaComisuraY = -0.5;
    est.bocaApertura = 0.02;
    est.bocaDientes = 0.0;
  } else if (expresion === 'sorpresa') {
    est.sonrisaOjos = -0.08;
    est.cejaAltura = 0.65;
    est.cejaAnimo = -0.20;
    est.bocaAncho = 13.5;
    est.bocaComisuraY = 0.5;
    est.bocaApertura = 0.85;
    est.bocaDientes = 0.15;
  } else if (expresion === 'seria') {
    est.sonrisaOjos = 0.0;
    est.cejaAltura = -0.18;
    est.cejaAnimo = 0.45;
    est.bocaAncho = 16.5;
    est.bocaComisuraY = 2.2;
    est.bocaApertura = 0.0;
    est.bocaDientes = 0.0;
  }

  return est;
}

/**
 * Cinemática directa (FK) exacta de una pierna respecto a su cadera (0,0).
 * +deg balancea hacia adelante (-X); rodilla flexiona siempre hacia atrás (+X).
 * Evalúa los 3 puntos inferiores del zapato (talón, planta media, punta)
 * rotados por inclPieRad para el bloqueo vertical exacto al suelo.
 */
export function calcularPiernaFK(fase, prop) {
  const musloDeg = evaluarCurvaCiclica(CICLO_CAMINATA_FK.musloGrados, fase);
  const flexRodillaDeg = Math.max(0, evaluarCurvaCiclica(CICLO_CAMINATA_FK.flexRodillaGrados, fase));
  const inclPieDeg = evaluarCurvaCiclica(CICLO_CAMINATA_FK.inclPieGrados, fase);

  const musloRad = musloDeg * GRADOS_A_RAD;
  const pantorrillaRad = musloRad - flexRodillaDeg * GRADOS_A_RAD;

  const rodX = -prop.largoMuslo * Math.sin(musloRad);
  const rodY =  prop.largoMuslo * Math.cos(musloRad);

  const tobX = rodX - prop.largoPantorrilla * Math.sin(pantorrillaRad);
  const tobY = rodY + prop.largoPantorrilla * Math.cos(pantorrillaRad);

  // En SVG, rotar +inclPieDeg en sentido horario levanta la punta (-X) y baja el talón (+X)
  const pieRad = inclPieDeg * GRADOS_A_RAD;
  const cosP = Math.cos(pieRad);
  const sinP = Math.sin(pieRad);
  const h = prop.alturaZapatilla + 1; // Borde inferior exacto de la suela

  // 3 puntos inferiores de la suela en coordenadas locales del tobillo
  const yTalon  = tobY + ( 13 * sinP + h * cosP);
  const yPlanta = tobY + (-10 * sinP + h * cosP);
  const yPunta  = tobY + (-34 * sinP + h * cosP);

  const pieMaxY = Math.max(yTalon, yPlanta, yPunta);

  return {
    rodX,
    rodY,
    tobX,
    tobY,
    inclPieDeg,
    pieMaxY
  };
}

/**
 * Calibra la velocidad horizontal del suelo (px/s) midiendo el recorrido real
 * del pie apoyado entre p = 0.08 y p = 0.42 dividido entre (0.34 * periodoPaso).
 */
export function calibrarVelocidadSueloFK(prop, periodoPaso) {
  const pInicio = calcularPiernaFK(0.08, prop);
  const pFin = calcularPiernaFK(0.42, prop);
  const recorridoPx = Math.abs(pFin.tobX - pInicio.tobX);
  return recorridoPx / (0.34 * periodoPaso);
}

function obtenerDefsEditorial(padreSvg) {
  const raizSvg = (padreSvg && padreSvg.ownerSVGElement)
    || (padreSvg && typeof padreSvg.closest === 'function' ? padreSvg.closest('svg') : null)
    || (padreSvg && padreSvg.tagName === 'svg' ? padreSvg : null);
  let defs = raizSvg ? raizSvg.querySelector('defs') : null;
  if (!defs && raizSvg) {
    defs = document.createElementNS(NS_SVG, 'defs');
    raizSvg.insertBefore(defs, raizSvg.firstChild);
  }
  return defs || padreSvg;
}

export function crearPersonajeEditorial2D(padreSvg, opciones = {}) {
  const nombrePreset = opciones.preset || 'chica_editorial';
  const preset = PRESETS_PERSONAJE[nombrePreset] || PRESETS_PERSONAJE.chica_editorial;
  const escala = opciones.escala !== undefined ? opciones.escala : 1.0;
  const direccionInicial = opciones.direccion !== undefined ? opciones.direccion : -1;
  let sueloY = opciones.sueloY !== undefined ? opciones.sueloY : 975;
  let posX = opciones.x !== undefined ? opciones.x : 360;
  const contenedorSvg = asegurarSvgContenedor(padreSvg);

  const idInstanciaSeguro = String(opciones.idInstancia || `editorial-${++_contadorIdRig}`).replace(/[^a-zA-Z0-9_-]/g, '-');
  const idUnico = idInstanciaSeguro;
  const defs = obtenerDefsEditorial(contenedorSvg);
  const col = preset.colores;
  const prop = preset.proporciones;

  const idClipOjoI = `clip-ojo-i-${idUnico}`;
  const idClipOjoD = `clip-ojo-d-${idUnico}`;
  const idClipBoca = `clip-boca-${idUnico}`;
  const idClipSueter = `clip-sueter-${idUnico}`;

  const clipOjoI = crearElSvg('clipPath', { id: idClipOjoI }, defs);
  const clipOjoIRuta = crearElSvg('path', { d: '' }, clipOjoI);
  const clipOjoD = crearElSvg('clipPath', { id: idClipOjoD }, defs);
  const clipOjoDRuta = crearElSvg('path', { d: '' }, clipOjoD);
  const clipBoca = crearElSvg('clipPath', { id: idClipBoca }, defs);
  const clipBocaRuta = crearElSvg('path', { d: '' }, clipBoca);
  const clipSueter = crearElSvg('clipPath', { id: idClipSueter }, defs);
  const clipSueterRuta = crearElSvg('path', { d: '' }, clipSueter);

  const grupo = crearElSvg('g', { class: `personaje-editorial-${preset.id}` }, contenedorSvg);

  // Sombras de contacto sobre el suelo
  const sombraGeneral = crearElSvg('ellipse', { cx: posX, cy: sueloY + 2, rx: 82, ry: 12, fill: '#1a5a40', opacity: 0.44 }, grupo);
  const sombraLejana = crearElSvg('ellipse', { cx: posX, cy: sueloY - 4, rx: 34, ry: 6.5, fill: '#1a5a40', opacity: 0.26 }, grupo);
  const sombraCercana = crearElSvg('ellipse', { cx: posX, cy: sueloY + 4, rx: 38, ry: 7.5, fill: '#1a5a40', opacity: 0.34 }, grupo);

  const raizCuerpo = crearElSvg('g', {}, grupo);

  // 1. Cabello trasero
  const gCabelloTrasero = crearElSvg('g', {}, raizCuerpo);
  const cabelloTraseroVolumen = crearElSvg('path', { fill: col.cabelloOscuro }, gCabelloTrasero);
  const cabelloTraseroBase = crearElSvg('path', { fill: col.cabello }, gCabelloTrasero);
  const cabelloTraseroReflejo = crearElSvg('path', { fill: col.cabelloReflejo, opacity: 0.55 }, gCabelloTrasero);

  // 2. Brazo lejano
  const gBrazoLejano = crearElSvg('g', {}, raizCuerpo);
  const manoLejana = crearElSvg('path', { fill: col.pielLejana }, gBrazoLejano);
  const mangaLejanaSup = crearElSvg('path', { fill: col.prendaSuperiorLejana }, gBrazoLejano);
  const mangaLejanaInf = crearElSvg('path', { fill: col.prendaSuperiorLejana }, gBrazoLejano);
  const punoLejano = crearElSvg('path', { fill: col.prendaSuperiorSombra }, gBrazoLejano);

  // 3. Pierna lejana
  const gPiernaLejana = crearElSvg('g', {}, raizCuerpo);
  const musloLejano = crearElSvg('path', { fill: col.prendaInferiorLejana }, gPiernaLejana);
  const pantorrillaLejana = crearElSvg('path', { fill: col.prendaInferiorLejana }, gPiernaLejana);
  const tobilloLejano = crearElSvg('path', { fill: col.pielLejana }, gPiernaLejana);
  const gZapatillaLejana = crearElSvg('g', {}, gPiernaLejana);
  const zapLejanaCuerpo = crearElSvg('path', { fill: col.zapatillaLejana }, gZapatillaLejana);
  const zapLejanaSuela = crearElSvg('path', { fill: col.suela }, gZapatillaLejana);
  const zapLejanaCordones = crearElSvg('path', { fill: 'none', stroke: col.cordones, 'stroke-width': 2.0, 'stroke-linecap': 'round' }, gZapatillaLejana);

  // 4. Pelvis
  const gPelvis = crearElSvg('g', {}, raizCuerpo);
  const pelvisBase = crearElSvg('path', { fill: col.prendaInferior }, gPelvis);
  const pelvisSombra = crearElSvg('path', { fill: col.prendaInferiorLejana, opacity: 0.50 }, gPelvis);

  // 5. Pierna cercana
  const gPiernaCercana = crearElSvg('g', {}, raizCuerpo);
  const musloCercano = crearElSvg('path', { fill: col.prendaInferior }, gPiernaCercana);
  const pantorrillaCercana = crearElSvg('path', { fill: col.prendaInferior }, gPiernaCercana);
  const tobilloCercano = crearElSvg('path', { fill: col.piel }, gPiernaCercana);
  const gZapatillaCercana = crearElSvg('g', {}, gPiernaCercana);
  const zapCercanaCuerpo = crearElSvg('path', { fill: col.zapatilla }, gZapatillaCercana);
  const zapCercanaSuela = crearElSvg('path', { fill: col.suela }, gZapatillaCercana);
  const zapCercanaCordones = crearElSvg('path', { fill: 'none', stroke: col.cordones, 'stroke-width': 2.1, 'stroke-linecap': 'round' }, gZapatillaCercana);

  // 6. Torso (suéter)
  const gTorso = crearElSvg('g', {}, raizCuerpo);
  const sueterBase = crearElSvg('path', { fill: col.prendaSuperior }, gTorso);
  const gSueterClip = crearElSvg('g', { 'clip-path': `url(#${idClipSueter})` }, gTorso);
  const sueterSombra = crearElSvg('path', { fill: col.prendaSuperiorSombra }, gSueterClip);
  const sueterBorde = crearElSvg('path', { fill: col.prendaSuperiorPuno }, gSueterClip);
  const sueterPliegue = crearElSvg('path', { fill: 'none', stroke: col.prendaSuperiorSombra, 'stroke-width': 2.0, 'stroke-linecap': 'round', opacity: 0.65 }, gSueterClip);
  // Detalles opcionales de traje ejecutivo (solo si el preset los activa).
  const gTrajeEjecutivo = (preset.solapas || preset.corbata) ? crearElSvg('g', {}, gTorso) : null;
  const camisaV = gTrajeEjecutivo ? crearElSvg('path', { fill: col.camisa || '#f4f6f9' }, gTrajeEjecutivo) : null;
  const solapaI = (gTrajeEjecutivo && preset.solapas) ? crearElSvg('path', { fill: col.prendaSuperiorSombra }, gTrajeEjecutivo) : null;
  const solapaD = (gTrajeEjecutivo && preset.solapas) ? crearElSvg('path', { fill: col.prendaSuperiorSombra }, gTrajeEjecutivo) : null;
  const corbataEl = (gTrajeEjecutivo && preset.corbata) ? crearElSvg('path', { fill: col.corbata || '#b83232' }, gTrajeEjecutivo) : null;

  // 7. Cuello y sombra de mentón
  const gCuello = crearElSvg('g', {}, raizCuerpo);
  const cuelloBase = crearElSvg('path', { fill: col.piel }, gCuello);
  const claviculaI = crearElSvg('path', { fill: 'none', stroke: col.pielSombra, 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.52 }, gCuello);
  const claviculaD = crearElSvg('path', { fill: 'none', stroke: col.pielSombra, 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.52 }, gCuello);
  const sombraMenton = crearElSvg('path', { fill: col.pielSombra }, gCuello);

  // 8. Cabeza y rig facial 2.5D
  const anclaCabeza = crearElSvg('g', {}, raizCuerpo);
  const gCabeza = crearElSvg('g', {}, anclaCabeza);

  const gOrejaI = crearElSvg('g', { opacity: 0 }, gCabeza);
  crearElSvg('path', { d: 'M 5,-13 C -7,-11 -10,2 -4,13 C -1,17 5,15 8,8 Z', fill: col.piel }, gOrejaI);
  const gOrejaD = crearElSvg('g', { opacity: 1 }, gCabeza);
  crearElSvg('path', { d: 'M -5,-13 C 7,-11 10,2 4,13 C 1,17 -5,15 -8,8 Z', fill: col.piel }, gOrejaD);

  const contornoRostro = crearElSvg('path', { fill: col.piel }, gCabeza);
  const gRasgos = crearElSvg('g', {}, gCabeza);

  crearElSvg('ellipse', { cx: 244, cy: 266, rx: 14, ry: 7.5, fill: col.rubor, opacity: 0.24 }, gRasgos);
  crearElSvg('ellipse', { cx: 356, cy: 266, rx: 14, ry: 7.5, fill: col.rubor, opacity: 0.24 }, gRasgos);

  const gOjoI = crearElSvg('g', {}, gRasgos);
  const ojoIEsclera = crearElSvg('path', { fill: '#F8F4EE' }, gOjoI);
  const gOjoIClip = crearElSvg('g', { 'clip-path': `url(#${idClipOjoI})` }, gOjoI);
  const gOjoIIris = crearElSvg('g', {}, gOjoIClip);
  crearElSvg('ellipse', { cx: 0, cy: 0.4, rx: 10.4, ry: 11.0, fill: col.iris }, gOjoIIris);
  crearElSvg('circle', { cx: 0, cy: 0.4, r: 5.1, fill: '#1a120f' }, gOjoIIris);
  crearElSvg('circle', { cx: -3.2, cy: -3.4, r: 2.2, fill: '#ffffff', opacity: 0.92 }, gOjoIIris);
  const ojoIPestana = crearElSvg('path', { fill: 'none', stroke: '#1e1614', 'stroke-width': 2.9, 'stroke-linecap': 'round' }, gOjoI);

  const gOjoD = crearElSvg('g', {}, gRasgos);
  const ojoDEsclera = crearElSvg('path', { fill: '#F8F4EE' }, gOjoD);
  const gOjoDClip = crearElSvg('g', { 'clip-path': `url(#${idClipOjoD})` }, gOjoD);
  const gOjoDIris = crearElSvg('g', {}, gOjoDClip);
  crearElSvg('ellipse', { cx: 0, cy: 0.4, rx: 10.6, ry: 11.2, fill: col.iris }, gOjoDIris);
  crearElSvg('circle', { cx: 0, cy: 0.4, r: 5.2, fill: '#1a120f' }, gOjoDIris);
  crearElSvg('circle', { cx: -3.2, cy: -3.4, r: 2.2, fill: '#ffffff', opacity: 0.92 }, gOjoDIris);
  const ojoDPestana = crearElSvg('path', { fill: 'none', stroke: '#1e1614', 'stroke-width': 2.9, 'stroke-linecap': 'round' }, gOjoD);

  const cejaI = crearElSvg('path', { fill: col.ceja }, gRasgos);
  const cejaD = crearElSvg('path', { fill: col.ceja }, gRasgos);

  const gNariz = crearElSvg('g', {}, gRasgos);
  const narizTrazo = crearElSvg('path', { fill: 'none', stroke: '#1e1614', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gNariz);

  const gBoca = crearElSvg('g', {}, gRasgos);
  const bocaCavidad = crearElSvg('path', { fill: col.cavidadBoca, opacity: 0 }, gBoca);
  const bocaDientes = crearElSvg('path', { fill: '#F8F4EE', opacity: 0, 'clip-path': `url(#${idClipBoca})` }, gBoca);
  const bocaInferior = crearElSvg('path', { fill: col.labioInferior }, gBoca);
  const bocaSuperior = crearElSvg('path', { fill: col.labioSuperior }, gBoca);

  // Lentes opcionales (ej. adulto_mayor): armazón limpio sobre gRasgos.
  if (preset.lentes) {
    const gLentes = crearElSvg('g', { fill: 'none', stroke: '#3a3430', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, gRasgos);
    crearElSvg('rect', { x: 230, y: 204, width: 58, height: 46, rx: 14, fill: '#eef6fc', 'fill-opacity': 0.14 }, gLentes);
    crearElSvg('rect', { x: 312, y: 204, width: 58, height: 46, rx: 14, fill: '#eef6fc', 'fill-opacity': 0.14 }, gLentes);
    crearElSvg('path', { d: 'M 288,224 Q 300,218 312,224' }, gLentes);
    crearElSvg('path', { d: 'M 230,222 L 204,228 M 370,222 L 396,228', 'stroke-width': 3.0 }, gLentes);
  }

  const gCabelloFrontal = crearElSvg('g', {}, gCabeza);
  const cabelloCoronaIzq = crearElSvg('path', { fill: col.cabello }, gCabelloFrontal);
  const cabelloMechonVol = crearElSvg('path', { fill: col.cabelloOscuro }, gCabelloFrontal);
  const cabelloMechonCore = crearElSvg('path', { fill: col.cabello }, gCabelloFrontal);

  // 9. Brazo cercano
  const gBrazoCercano = crearElSvg('g', {}, raizCuerpo);
  const manoCercana = crearElSvg('path', { fill: col.piel }, gBrazoCercano);
  const mangaCercanaSup = crearElSvg('path', { fill: col.prendaSuperior }, gBrazoCercano);
  const mangaCercanaInf = crearElSvg('path', { fill: col.prendaSuperior }, gBrazoCercano);
  const mangaCercanaSombra = crearElSvg('path', { fill: col.prendaSuperiorSombra, opacity: 0.8 }, gBrazoCercano);
  const punoCercano = crearElSvg('path', { fill: col.prendaSuperiorPuno }, gBrazoCercano);

  function dibujarZapatilla(x, y, inclPieDeg, gZap, cuerpoEl, suelaEl, cordonesEl) {
    gZap.setAttribute('transform', `translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${inclPieDeg.toFixed(2)})`);
    const h = prop.alturaZapatilla;
    cuerpoEl.setAttribute('d', `
      M 15,-6
      C 19,1 18,${(h - 5).toFixed(1)} 13,${(h - 3).toFixed(1)}
      L -33,${(h - 3).toFixed(1)}
      C -38,${(h - 4).toFixed(1)} -39,${(h - 10).toFixed(1)} -34,${(h - 14).toFixed(1)}
      C -24,${(h - 19).toFixed(1)} -13,${(h - 21).toFixed(1)} -6,-10
      C 2,-11 11,-9 15,-6 Z
    `);
    suelaEl.setAttribute('d', `
      M 15,${(h - 5).toFixed(1)}
      L -35,${(h - 5).toFixed(1)}
      C -37,${(h - 2).toFixed(1)} -35,${(h + 1).toFixed(1)} -30,${(h + 1).toFixed(1)}
      L 11,${(h + 1).toFixed(1)}
      C 16,${(h + 1).toFixed(1)} 17,${(h - 2).toFixed(1)} 15,${(h - 5).toFixed(1)} Z
    `);
    cordonesEl.setAttribute('d', 'M -17,-2 L -11,-5 M -10,0 L -4,-3');
  }

  function dibujarMano(wx, wy, angAntebrazoRad, nodoMano) {
    // Como +angAntebrazoRad apunta hacia adelante (-X), en SVG la rotación de la mano es +angAntebrazoRad
    const c = Math.cos(angAntebrazoRad);
    const s = Math.sin(angAntebrazoRad);
    const rot = (lx, ly) => `${(wx + lx * c - ly * s).toFixed(1)},${(wy + lx * s + ly * c).toFixed(1)}`;
    nodoMano.setAttribute('d', `
      M ${rot(-7.2, -2)}
      C ${rot(-11.0, 4)} ${rot(-12.8, 11)} ${rot(-9.0, 14)}
      C ${rot(-7.2, 15)} ${rot(-6.2, 12)} ${rot(-5.6, 10)}
      C ${rot(-6.0, 18)} ${rot(-3.4, 24)} ${rot(1.5, 25)}
      C ${rot(7.2, 25)} ${rot(9.2, 14)} ${rot(7.8, 4)}
      C ${rot(8.0, -2)} ${rot(-3.8, -5)} ${rot(-7.2, -2)} Z
    `);
  }

  function actualizarOjo(esDerecho, parpadeo, sonrisaOjos, escleraEl, clipEl, pestanaEl) {
    const lx = -21.0;
    const ly = 1.2;
    const rx = 21.0;
    const ry = 1.2;
    const u1y = -13.2;
    const u2y = -13.2;
    const b1y = 10.4 - sonrisaOjos * 4.2;
    const b2y = 10.4 - sonrisaOjos * 4.2;
    const cerradoY = mezcla(4.0, 2.5, sonrisaOjos);

    const sup1Y = mezcla(u1y, cerradoY, parpadeo);
    const sup2Y = mezcla(u2y, cerradoY, parpadeo);
    const inf1Y = mezcla(b1y, cerradoY, parpadeo * 0.92);
    const inf2Y = mezcla(b2y, cerradoY, parpadeo * 0.92);

    const curvaSup = `M ${lx.toFixed(1)},${ly.toFixed(1)} C -11.0,${sup1Y.toFixed(2)} 11.0,${sup2Y.toFixed(2)} ${rx.toFixed(1)},${ry.toFixed(1)}`;
    const dEsclera = `${curvaSup} C 11.0,${inf2Y.toFixed(2)} -11.0,${inf1Y.toFixed(2)} ${lx.toFixed(1)},${ly.toFixed(1)} Z`;

    escleraEl.setAttribute('d', dEsclera);
    clipEl.setAttribute('d', dEsclera);

    const dPestana = !esDerecho
      ? `M ${(lx - 2.2).toFixed(1)},${(ly + 0.5).toFixed(1)} L ${lx.toFixed(1)},${ly.toFixed(1)} C -11.0,${sup1Y.toFixed(2)} 11.0,${sup2Y.toFixed(2)} ${rx.toFixed(1)},${ry.toFixed(1)}`
      : `M ${lx.toFixed(1)},${ly.toFixed(1)} C -11.0,${sup1Y.toFixed(2)} 11.0,${sup2Y.toFixed(2)} ${rx.toFixed(1)},${ry.toFixed(1)} L ${(rx + 2.2).toFixed(1)},${(ry + 0.5).toFixed(1)}`;
    pestanaEl.setAttribute('d', dPestana);
  }

  function construirCeja(cx, cy, esDerecha, altura, animo, escalaX) {
    const dir = esDerecha ? 1 : -1;
    const g = prop.grosorCeja;
    const baseY = cy - altura * 7.8;
    const intY = baseY + animo * 5.6;
    const arcoY = baseY - 6.6 + animo * 1.5 - Math.max(0, -animo) * 1.5;
    const extY = baseY + 1.8 - animo * 3.6;

    const x0 = cx - dir * 17.4 * escalaX;
    const x1 = cx + dir * 1.8 * escalaX;
    const x2 = cx + dir * 19.6 * escalaX;
    const t0 = 4.2 * g;
    const t1 = 3.4 * g;
    const t2 = 1.2 * g;

    return [
      `M ${x0.toFixed(1)},${(intY - t0 * 0.5).toFixed(1)}`,
      `Q ${x1.toFixed(1)},${(arcoY - t1 * 0.5).toFixed(1)} ${x2.toFixed(1)},${(extY - t2 * 0.5).toFixed(1)}`,
      `Q ${(x2 + dir * 1.5).toFixed(1)},${extY.toFixed(1)} ${x2.toFixed(1)},${(extY + t2 * 0.5).toFixed(1)}`,
      `Q ${x1.toFixed(1)},${(arcoY + t1 * 0.5).toFixed(1)} ${x0.toFixed(1)},${(intY + t0 * 0.5).toFixed(1)}`,
      `Q ${(x0 - dir * 2.0).toFixed(1)},${intY.toFixed(1)} ${x0.toFixed(1)},${(intY - t0 * 0.5).toFixed(1)} Z`
    ].join(' ');
  }

  function actualizarBoca(ancho, comisuraY, apertura, dientes) {
    const Lx = -ancho;
    const Ly = comisuraY;
    const Rx = ancho;
    const Ry = comisuraY - 0.3;
    const centroY = 1.4;
    const mediaAp = apertura * 5.5;
    const intSupY = centroY - mediaAp * 0.42;
    const intInfY = centroY + mediaAp * 1.12;
    const picoSupY = intSupY - 3.9;
    const cupidoY = intSupY - 2.8;
    const bordeInfY = intInfY + 7.2;

    bocaSuperior.setAttribute('d', `
      M ${Lx.toFixed(2)},${Ly.toFixed(2)}
      Q ${(Lx * 0.42).toFixed(2)},${picoSupY.toFixed(2)} 0,${cupidoY.toFixed(2)}
      Q ${(Rx * 0.42).toFixed(2)},${picoSupY.toFixed(2)} ${Rx.toFixed(2)},${Ry.toFixed(2)}
      Q 0,${intSupY.toFixed(2)} ${Lx.toFixed(2)},${Ly.toFixed(2)} Z
    `);

    bocaInferior.setAttribute('d', `
      M ${Lx.toFixed(2)},${Ly.toFixed(2)}
      Q 0,${intInfY.toFixed(2)} ${Rx.toFixed(2)},${Ry.toFixed(2)}
      Q ${(Rx * 0.48).toFixed(2)},${bordeInfY.toFixed(2)} 0,${bordeInfY.toFixed(2)}
      Q ${(Lx * 0.48).toFixed(2)},${bordeInfY.toFixed(2)} ${Lx.toFixed(2)},${Ly.toFixed(2)} Z
    `);

    if (apertura > 0.02) {
      const dCav = `
        M ${Lx.toFixed(2)},${Ly.toFixed(2)}
        Q 0,${intSupY.toFixed(2)} ${Rx.toFixed(2)},${Ry.toFixed(2)}
        Q 0,${intInfY.toFixed(2)} ${Lx.toFixed(2)},${Ly.toFixed(2)} Z
      `;
      bocaCavidad.setAttribute('d', dCav);
      bocaCavidad.setAttribute('opacity', lim(apertura * 1.4, 0, 1).toFixed(2));
      clipBocaRuta.setAttribute('d', dCav);

      if (dientes > 0.02) {
        bocaDientes.setAttribute('d', `M ${(Lx * 0.85).toFixed(1)},${(intSupY - 1.8).toFixed(1)} L ${(Rx * 0.85).toFixed(1)},${(intSupY - 1.8).toFixed(1)} L ${(Rx * 0.85).toFixed(1)},${(intSupY + 3.0).toFixed(1)} L ${(Lx * 0.85).toFixed(1)},${(intSupY + 3.0).toFixed(1)} Z`);
        bocaDientes.setAttribute('opacity', lim(dientes * apertura * 1.2, 0, 0.92).toFixed(2));
      } else {
        bocaDientes.setAttribute('opacity', '0');
      }
    } else {
      bocaCavidad.setAttribute('opacity', '0');
      bocaDientes.setAttribute('opacity', '0');
    }
  }

  const velocidadSueloBase = calibrarVelocidadSueloFK(prop, preset.periodoPaso) * escala;
  let hashId = 0;
  for (let i = 0; i < idUnico.length; i += 1) {
    hashId = ((hashId * 31) + idUnico.charCodeAt(i)) % 997;
  }
  const faseParpadeo = (hashId / 997) * 3.8;
  const socketsMano = {
    manoDer: { x: posX, y: sueloY - 180 * escala, ang: 0, angDeg: 0, angLocalDeg: 0, flipX: direccionInicial < 0 ? 1 : -1, escala, colorPiel: col.piel },
    manoIzq: { x: posX, y: sueloY - 180 * escala, ang: 0, angDeg: 0, angLocalDeg: 0, flipX: direccionInicial < 0 ? 1 : -1, escala, colorPiel: col.pielLejana },
    manoCercana: { x: posX, y: sueloY - 180 * escala, ang: 0, angDeg: 0, angLocalDeg: 0, flipX: direccionInicial < 0 ? 1 : -1, escala, colorPiel: col.piel },
    manoLejana: { x: posX, y: sueloY - 180 * escala, ang: 0, angDeg: 0, angLocalDeg: 0, flipX: direccionInicial < 0 ? 1 : -1, escala, colorPiel: col.pielLejana },
  };

  function mezclarPierna(a, b, q) {
    return {
      rodX: mezcla(a.rodX, b.rodX, q),
      rodY: mezcla(a.rodY, b.rodY, q),
      tobX: mezcla(a.tobX, b.tobX, q),
      tobY: mezcla(a.tobY, b.tobY, q),
      inclPieDeg: mezcla(a.inclPieDeg, b.inclPieDeg, q),
      pieMaxY: mezcla(a.pieMaxY, b.pieMaxY, q),
    };
  }

  function calcularPoseIndividual(nombreAccion, tSeg, p, pOp, respiracion, balanceoPeso, nivelHabla, manoProp) {
    const esCam = nombreAccion === 'caminar';
    const esSen = nombreAccion === 'sentado';
    const pieParadoCercano = { rodX: -5, rodY: prop.largoMuslo - 2, tobX: -11, tobY: prop.largoMuslo + prop.largoPantorrilla - 5, inclPieDeg: 2, pieMaxY: prop.largoMuslo + prop.largoPantorrilla - 5 + prop.alturaZapatilla + 1 };
    const pieParadoLejano = { rodX: 4, rodY: prop.largoMuslo - 2, tobX: 9, tobY: prop.largoMuslo + prop.largoPantorrilla - 5, inclPieDeg: -1, pieMaxY: prop.largoMuslo + prop.largoPantorrilla - 5 + prop.alturaZapatilla + 1 };
    const pieSentadoCercano = { rodX: -prop.largoMuslo * 0.94, rodY: prop.largoMuslo * 0.16, tobX: -prop.largoMuslo * 0.94 + 7, tobY: prop.largoMuslo * 0.16 + prop.largoPantorrilla * 0.96, inclPieDeg: 4, pieMaxY: prop.largoMuslo * 0.16 + prop.largoPantorrilla * 0.96 + prop.alturaZapatilla + 1 };
    const pieSentadoLejano = { rodX: -prop.largoMuslo * 0.88, rodY: prop.largoMuslo * 0.20, tobX: -prop.largoMuslo * 0.88 + 16, tobY: prop.largoMuslo * 0.20 + prop.largoPantorrilla * 0.92, inclPieDeg: 6, pieMaxY: prop.largoMuslo * 0.20 + prop.largoPantorrilla * 0.92 + prop.alturaZapatilla + 1 };

    const pCercana = esCam ? calcularPiernaFK(p, prop) : (esSen ? pieSentadoCercano : pieParadoCercano);
    const pLejana = esCam ? calcularPiernaFK(pOp, prop) : (esSen ? pieSentadoLejano : pieParadoLejano);

    let brazoCerDeg = -3 + Math.sin(tSeg * 2.4 + 0.6) * 2.2 + balanceoPeso * 1.5;
    let flexCodoCerDeg = 12 + Math.sin(tSeg * 2.4 - 0.4) * 3;
    let brazoLejDeg = 4 + Math.sin(tSeg * 2.4 + 2.1) * 2 + balanceoPeso * 1.2;
    let flexCodoLejDeg = 14 + Math.sin(tSeg * 2.4 + 1.2) * 3;
    let inclGrados = esSen ? 2.2 : 1.0 + balanceoPeso * 0.35;
    let cabeceoExtra = 0;
    let ladeoExtra = 0;
    let giroCabezaExtra = 0;
    let mirarXExtra = 0;
    let mirarYExtra = 0;
    const angFase = p * Math.PI * 2;
    let reboteCabezaExtra = esCam ? -Math.sin(angFase * 2 - 0.75) * 2.4 : (esSen ? 0 : balanceoPeso * 0.7);
    let giroCadera = 0;
    let giroHombro = 0;
    let factorBalanceo = esCam || esSen ? 0 : 1;

    if (nombreAccion === 'caminar') {
      brazoCerDeg = evaluarCurvaCiclica(CICLO_CAMINATA_FK.brazoGrados, pOp);
      flexCodoCerDeg = Math.max(0, evaluarCurvaCiclica(CICLO_CAMINATA_FK.flexCodoGrados, modPositivo(pOp - 0.05, 1)));
      brazoLejDeg = evaluarCurvaCiclica(CICLO_CAMINATA_FK.brazoGrados, p);
      flexCodoLejDeg = Math.max(0, evaluarCurvaCiclica(CICLO_CAMINATA_FK.flexCodoGrados, modPositivo(p - 0.05, 1)));
      inclGrados = CICLO_CAMINATA_FK.inclinacionTorsoGrados;
      giroCadera = Math.sin(angFase) * CICLO_CAMINATA_FK.amplitudGiroCadera;
      giroHombro = -Math.sin(angFase) * CICLO_CAMINATA_FK.amplitudGiroHombro;
      // Si camina mirando/sosteniendo un celular en mano izquierda, mantener ese brazo elevado de forma natural.
      if (manoProp === 'izq') {
        brazoLejDeg = 22 + Math.sin(angFase) * 3.0;
        flexCodoLejDeg = 96 + Math.cos(angFase) * 4.0;
      }
    } else if (nombreAccion === 'saludar') {
      brazoCerDeg = 118 + Math.sin(tSeg * 4.5) * 14;
      flexCodoCerDeg = 24 + Math.sin(tSeg * 4.5 + 1) * 10;
      brazoLejDeg = manoProp === 'izq' ? (16 + respiracion * 1.4) : (8 + Math.sin(tSeg * 2.2) * 3);
      flexCodoLejDeg = manoProp === 'izq' ? 42 : 18;
      ladeoExtra = -2.2 + Math.sin(tSeg * 2.3) * 1.5;
    } else if (nombreAccion === 'senalar') {
      brazoCerDeg = 84 + Math.sin(tSeg * 3.2) * 4.0;
      flexCodoCerDeg = 10 + Math.sin(tSeg * 3.2 + 0.6) * 2.5;
      brazoLejDeg = manoProp === 'izq' ? 24 : 10;
      flexCodoLejDeg = manoProp === 'izq' ? 88 : 24;
      giroCabezaExtra = -0.18;
      mirarXExtra = -0.25;
    } else if (nombreAccion === 'firmar') {
      brazoCerDeg = 46 + Math.sin(tSeg * 9.5) * 4.0;
      flexCodoCerDeg = 68 + Math.cos(tSeg * 9.5) * 5.0;
      brazoLejDeg = 36 + respiracion * 1.2;
      flexCodoLejDeg = 62;
      inclGrados = 7.5;
      cabeceoExtra = 0.24;
      mirarYExtra = 0.35;
    } else if (nombreAccion === 'entregar') {
      brazoCerDeg = 68 + Math.sin(tSeg * 2.1) * 2.4;
      flexCodoCerDeg = 26 + Math.cos(tSeg * 2.1) * 2.2;
      brazoLejDeg = 28 + respiracion * 1.4;
      flexCodoLejDeg = 42;
      inclGrados = 5.2;
      cabeceoExtra = 0.08;
    } else if (nombreAccion === 'pensando') {
      brazoCerDeg = 48 + Math.sin(tSeg * 1.8) * 1.8;
      flexCodoCerDeg = 114 + Math.sin(tSeg * 1.8 + 0.5) * 3.0;
      // Si sostiene objeto en mano izquierda (ej. celular), lo mantiene arriba a media altura, nunca colgando suelto.
      brazoLejDeg = manoProp === 'izq' ? (26 + respiracion * 1.6) : (18 + respiracion * 1.2);
      flexCodoLejDeg = manoProp === 'izq' ? 104 : 36;
      ladeoExtra = 4.6 + Math.sin(tSeg * 1.4) * 1.4;
      mirarYExtra = -0.16;
    } else if (nombreAccion === 'mirar_celular') {
      const usarIzq = manoProp === 'izq';
      if (usarIzq) {
        brazoLejDeg = 22 + respiracion * 1.4;
        flexCodoLejDeg = 110 + Math.sin(tSeg * 2.2) * 2.0;
        brazoCerDeg = 16 + Math.sin(tSeg * 1.9 + 0.4) * 2.4;
        flexCodoCerDeg = 82 + Math.cos(tSeg * 1.9) * 3.0;
      } else {
        brazoCerDeg = 22 + respiracion * 1.4;
        flexCodoCerDeg = 112 + Math.sin(tSeg * 2.2) * 2.0;
        brazoLejDeg = 14 + respiracion * 1.2;
        flexCodoLejDeg = 28;
      }
      inclGrados = 3.5;
      cabeceoExtra = 0.34 + Math.sin(tSeg * 1.7) * 0.04;
      ladeoExtra = 2.0;
      mirarYExtra = 0.48;
      mirarXExtra = -0.20;
    } else if (nombreAccion === 'hablar_gesto') {
      const enfasis = 0.35 + nivelHabla * 0.65;
      const ondaA = Math.sin(tSeg * 4.8);
      const ondaB = Math.cos(tSeg * 3.9 + 0.7);
      brazoCerDeg = 34 + ondaA * 18 * enfasis;
      flexCodoCerDeg = 64 + ondaB * 22 * enfasis;
      brazoLejDeg = manoProp === 'izq'
        ? (24 + ondaB * 5.0 * enfasis)
        : (26 - ondaA * 14 * enfasis);
      flexCodoLejDeg = manoProp === 'izq'
        ? (96 + ondaA * 4.0)
        : (54 - ondaB * 16 * enfasis);
      inclGrados = 2.4 + nivelHabla * 2.2;
      cabeceoExtra = nivelHabla * 0.14 + Math.sin(tSeg * 3.1) * 0.04;
      ladeoExtra = Math.sin(tSeg * 2.2) * (1.8 + nivelHabla * 1.8);
    } else if (esSen) {
      brazoCerDeg = 10 + respiracion * 1.5;
      flexCodoCerDeg = 80;
      brazoLejDeg = 14 + respiracion * 1.5;
      flexCodoLejDeg = 72;
    }

    return {
      pCercana, pLejana,
      brazoCerDeg, flexCodoCerDeg, brazoLejDeg, flexCodoLejDeg,
      inclGrados, cabeceoExtra, ladeoExtra, giroCabezaExtra,
      mirarXExtra, mirarYExtra, reboteCabezaExtra,
      giroCadera, giroHombro, factorBalanceo, esSen,
    };
  }

  let ultimoTExplicito = NaN;

  function actualizar(tSeg, opc = {}) {
    // Evita que escena.actualizar(tSeg, { velocidadSuelo }) sobrescriba en el mismo frame
    // una pose explícita recién fijada por el beat (ej. saludar/parado/sentado).
    if (opc.accion === undefined && Number.isFinite(tSeg) && tSeg === ultimoTExplicito) {
      return;
    }
    if (opc.accion !== undefined) {
      ultimoTExplicito = tSeg;
    }
    const accion = opc.accion || 'caminar';
    const accionAnt = opc.accionAnterior || accion;
    const expresion = opc.expresion || 'alegre';
    const expresionAnt = opc.expresionAnterior || expresion;
    const qMezcla = opc.mezclaCambio !== undefined ? suavizarMas(lim(Number(opc.mezclaCambio), 0, 1)) : 1;
    const direccion = opc.direccion !== undefined ? opc.direccion : direccionInicial;
    const manoProp = opc.manoProp || null;
    const tPaso = Number.isFinite(Number(opc.tPaso)) ? Number(opc.tPaso) : tSeg;
    const p = (accion === 'caminar' || accionAnt === 'caminar') ? modPositivo(tPaso / preset.periodoPaso, 1) : 0.25;
    const pOp = modPositivo(p + 0.5, 1);
    const angFase = p * Math.PI * 2;
    const respiracion = Math.sin(tSeg * 2.4);
    const balanceoPeso = Math.sin(tSeg * 0.9);

    // Nivel de habla previo (sirve tanto para boca como para énfasis gestual/cabeza)
    const nbExplicito = (opc.nivelBoca !== undefined && Number.isFinite(Number(opc.nivelBoca)))
      ? lim(Number(opc.nivelBoca), 0, 1)
      : null;
    const nivelHabla = nbExplicito !== null
      ? nbExplicito
      : (opc.hablando === true ? (0.18 + 0.68 * Math.abs(Math.sin(tSeg * 11.3) * Math.cos(tSeg * 4.7 + 0.6))) : 0);

    const facialDest = evaluarEstadoFacialBase(tSeg, expresion, faseParpadeo);
    const facial = (expresionAnt !== expresion && qMezcla < 0.999)
      ? (() => {
          const facialOri = evaluarEstadoFacialBase(tSeg, expresionAnt, faseParpadeo);
          const m = {};
          for (const k in facialDest) {
            m[k] = mezcla(facialOri[k], facialDest[k], qMezcla);
          }
          return m;
        })()
      : facialDest;

    // Sobresalto físico sutil al pasar a 'sorpresa'.
    const sobresalto = (expresion === 'sorpresa' && expresionAnt !== 'sorpresa' && qMezcla < 0.999)
      ? Math.sin(qMezcla * Math.PI)
      : 0;

    const poseDest = calcularPoseIndividual(accion, tSeg, p, pOp, respiracion, balanceoPeso, nivelHabla, manoProp);
    const pose = (accionAnt !== accion && qMezcla < 0.999)
      ? (() => {
          const poseOri = calcularPoseIndividual(accionAnt, tSeg, p, pOp, respiracion, balanceoPeso, nivelHabla, manoProp);
          return {
            pCercana: mezclarPierna(poseOri.pCercana, poseDest.pCercana, qMezcla),
            pLejana: mezclarPierna(poseOri.pLejana, poseDest.pLejana, qMezcla),
            brazoCerDeg: mezcla(poseOri.brazoCerDeg, poseDest.brazoCerDeg, qMezcla),
            flexCodoCerDeg: mezcla(poseOri.flexCodoCerDeg, poseDest.flexCodoCerDeg, qMezcla),
            brazoLejDeg: mezcla(poseOri.brazoLejDeg, poseDest.brazoLejDeg, qMezcla),
            flexCodoLejDeg: mezcla(poseOri.flexCodoLejDeg, poseDest.flexCodoLejDeg, qMezcla),
            inclGrados: mezcla(poseOri.inclGrados, poseDest.inclGrados, qMezcla),
            cabeceoExtra: mezcla(poseOri.cabeceoExtra, poseDest.cabeceoExtra, qMezcla),
            ladeoExtra: mezcla(poseOri.ladeoExtra, poseDest.ladeoExtra, qMezcla),
            giroCabezaExtra: mezcla(poseOri.giroCabezaExtra, poseDest.giroCabezaExtra, qMezcla),
            mirarXExtra: mezcla(poseOri.mirarXExtra, poseDest.mirarXExtra, qMezcla),
            mirarYExtra: mezcla(poseOri.mirarYExtra, poseDest.mirarYExtra, qMezcla),
            reboteCabezaExtra: mezcla(poseOri.reboteCabezaExtra, poseDest.reboteCabezaExtra, qMezcla),
            giroCadera: mezcla(poseOri.giroCadera, poseDest.giroCadera, qMezcla),
            giroHombro: mezcla(poseOri.giroHombro, poseDest.giroHombro, qMezcla),
            factorBalanceo: mezcla(poseOri.factorBalanceo, poseDest.factorBalanceo, qMezcla),
            esSen: poseDest.esSen,
          };
        })()
      : poseDest;

    const esSentado = pose.esSen;
    let giroCabeza = opc.giroCabeza !== undefined ? opc.giroCabeza : lim(facial.giroCabeza + pose.giroCabezaExtra, -0.78, 0.78);
    let mirarX = opc.mirarX !== undefined ? opc.mirarX : lim(facial.mirarX + pose.mirarXExtra, -0.88, 0.88);
    let mirarY = opc.mirarY !== undefined ? opc.mirarY : lim(facial.mirarY + pose.mirarYExtra, -0.82, 0.85);
    const cabeceoExtra = pose.cabeceoExtra + (nivelHabla > 0.05 ? nivelHabla * 0.07 : 0) - sobresalto * 0.14;
    const ladeoExtra = pose.ladeoExtra;
    const cejaAlturaFinal = lim(facial.cejaAltura + nivelHabla * 0.14 + sobresalto * 0.28, -0.5, 1.0);

    // Lip-sync determinista estricto: si `opc.nivelBoca` se envía (p. ej. desde ANCLAS),
    // `0` cierra completamente la boca en silencios y > 0 la abre según la palabra activa.
    let bocaApertura = facial.bocaApertura;
    let bocaDientesVal = facial.bocaDientes;
    if (nbExplicito !== null) {
      bocaApertura = nbExplicito > 0.01 ? Math.max(0.08, nbExplicito) : 0;
      bocaDientesVal = nbExplicito > 0.01 ? nbExplicito * 0.65 : 0;
    } else if (opc.hablando === true) {
      bocaApertura = Math.max(facial.bocaApertura * 0.35, nivelHabla);
      bocaDientesVal = Math.max(facial.bocaDientes, nivelHabla * 0.65);
    }

    // 1. Caderas centradas bajo la pelvis (+6px cercana, -6px lejana)
    const giroCadera = pose.giroCadera;
    const giroHombro = pose.giroHombro;
    const bal = pose.factorBalanceo * balanceoPeso;

    const caderaLejanaX = -6 + giroCadera * 0.3 + bal * 2.4;
    const caderaLejanaY = -2;
    const caderaCercanaX = 6 - giroCadera * 0.3 + bal * 3.0;
    const caderaCercanaY = 2;

    // 2. Cinemática directa FK de ambas piernas (mezclada suavemente si hay transición)
    const pCercana = pose.pCercana;
    const pLejana = pose.pLejana;

    // Bloqueo vertical exacto al suelo: el punto más bajo de las dos suelas toca exactamente sueloY
    const pieCercanoMaxY = caderaCercanaY + pCercana.pieMaxY;
    const pieLejanoMaxY = caderaLejanaY + pLejana.pieMaxY;
    const maxPieY = Math.max(pieCercanoMaxY, pieLejanoMaxY);
    const socketAsiento = esSentado && opc.socketAsiento ? opc.socketAsiento : null;
    const sueloYActual = opc.sueloY !== undefined ? opc.sueloY : sueloY;
    const posXActual = socketAsiento ? socketAsiento.x : (opc.x !== undefined ? opc.x : posX);
    const raizY = (socketAsiento ? socketAsiento.y : sueloYActual - maxPieY * escala) - sobresalto * 7.5 * escala;
    const raizX = posXActual + bal * 4;
    const flipX = direccion < 0 ? 1 : -1;

    grupo.setAttribute('data-accion', accion);
    grupo.setAttribute('data-nivel-boca', nivelHabla.toFixed(3));
    grupo.setAttribute('data-x-mundo', posXActual.toFixed(2));

    raizCuerpo.setAttribute('transform', `translate(${raizX.toFixed(2)}, ${raizY.toFixed(2)}) scale(${(escala * flipX).toFixed(4)}, ${escala.toFixed(4)})`);

    const rodCX = caderaCercanaX + pCercana.rodX;
    const rodCY = caderaCercanaY + pCercana.rodY;
    const tobCX = caderaCercanaX + pCercana.tobX;
    const tobCY = caderaCercanaY + pCercana.tobY;

    const rodLX = caderaLejanaX + pLejana.rodX;
    const rodLY = caderaLejanaY + pLejana.rodY;
    const tobLX = caderaLejanaX + pLejana.tobX;
    const tobLY = caderaLejanaY + pLejana.tobY;

    // Cápsulas tangentes exactas compartiendo rRodilla en la articulación (cero huecos ni picos)
    musloLejano.setAttribute('d', construirCapsulaTangente(caderaLejanaX, caderaLejanaY, prop.radioMuslo * 0.94, rodLX, rodLY, prop.radioRodilla * 0.94));
    pantorrillaLejana.setAttribute('d', construirCapsulaTangente(rodLX, rodLY, prop.radioRodilla * 0.94, tobLX, tobLY - 6, prop.radioTobillo * 0.94));
    tobilloLejano.setAttribute('d', construirCapsulaTangente(tobLX, tobLY - 10, prop.radioTobillo * 0.70, tobLX, tobLY + 1, prop.radioTobillo * 0.66));
    dibujarZapatilla(tobLX, tobLY, pLejana.inclPieDeg, gZapatillaLejana, zapLejanaCuerpo, zapLejanaSuela, zapLejanaCordones);

    musloCercano.setAttribute('d', construirCapsulaTangente(caderaCercanaX, caderaCercanaY, prop.radioMuslo, rodCX, rodCY, prop.radioRodilla));
    pantorrillaCercana.setAttribute('d', construirCapsulaTangente(rodCX, rodCY, prop.radioRodilla, tobCX, tobCY - 6, prop.radioTobillo));
    tobilloCercano.setAttribute('d', construirCapsulaTangente(tobCX, tobCY - 10, prop.radioTobillo * 0.74, tobCX, tobCY + 1, prop.radioTobillo * 0.68));
    dibujarZapatilla(tobCX, tobCY, pCercana.inclPieDeg, gZapatillaCercana, zapCercanaCuerpo, zapCercanaSuela, zapCercanaCordones);

    // Sombras de contacto sincronizadas con la altura real de cada zapato
    const sepPies = Math.abs(tobCX - tobLX) * escala;
    sombraGeneral.setAttribute('cx', raizX.toFixed(1));
    sombraGeneral.setAttribute('rx', (62 + sepPies * 0.34).toFixed(1));

    const altLejana = Math.max(0, maxPieY - pieLejanoMaxY);
    sombraLejana.setAttribute('cx', (raizX + (tobLX - 10) * escala * flipX).toFixed(1));
    sombraLejana.setAttribute('rx', lim(34 - altLejana * 0.25, 14, 34).toFixed(1));
    sombraLejana.setAttribute('opacity', lim(0.28 - altLejana * 0.004, 0.05, 0.28).toFixed(2));

    const altCercana = Math.max(0, maxPieY - pieCercanoMaxY);
    sombraCercana.setAttribute('cx', (raizX + (tobCX - 10) * escala * flipX).toFixed(1));
    sombraCercana.setAttribute('rx', lim(38 - altCercana * 0.25, 16, 38).toFixed(1));
    sombraCercana.setAttribute('opacity', lim(0.36 - altCercana * 0.004, 0.06, 0.36).toFixed(2));

    // 3. Pelvis y torso erguido (inclinación interpolada suavemente entre acciones)
    const inclGradosBase = pose.inclGrados - sobresalto * 2.2;
    const inclRad = inclGradosBase * GRADOS_A_RAD;
    const cinturaX = -Math.sin(inclRad) * 32;
    const cinturaY = -32;
    const pechoX = -Math.sin(inclRad) * prop.largoTorso;
    const pechoY = -prop.largoTorso + respiracion * (accion === 'caminar' ? 1.3 : (esSentado ? 1.8 : 2.3)) - sobresalto * 3.0;

    const mCad = prop.anchoCadera * 0.5;
    const mCin = prop.anchoCintura * 0.5;
    pelvisBase.setAttribute('d', `
      M ${(cinturaX - mCin).toFixed(1)},${(cinturaY - 4).toFixed(1)}
      Q ${cinturaX.toFixed(1)},${(cinturaY + 5).toFixed(1)} ${(cinturaX + mCin).toFixed(1)},${(cinturaY - 3).toFixed(1)}
      C ${(mCad + 3).toFixed(1)},-8 ${mCad.toFixed(1)},20 ${(mCad * 0.72).toFixed(1)},28
      L ${(-mCad * 0.72).toFixed(1)},26
      C ${(-mCad - 3).toFixed(1)},12 ${(-mCad - 1).toFixed(1)},-10 ${(cinturaX - mCin).toFixed(1)},${(cinturaY - 4).toFixed(1)} Z
    `);
    pelvisSombra.setAttribute('d', `
      M ${(cinturaX - mCin).toFixed(1)},${(cinturaY - 4).toFixed(1)}
      L ${(cinturaX - mCin * 0.32).toFixed(1)},${(cinturaY + 2).toFixed(1)}
      L ${(-mCad * 0.22).toFixed(1)},27
      L ${(-mCad * 0.72).toFixed(1)},26
      C ${(-mCad - 3).toFixed(1)},12 ${(-mCad - 1).toFixed(1)},-10 ${(cinturaX - mCin).toFixed(1)},${(cinturaY - 4).toFixed(1)} Z
    `);

    const mHom = prop.anchoHombros * 0.5;
    const homLejX = pechoX - mHom * 1.0 + giroHombro * 0.4;
    const homLejY = pechoY + 22;
    const homCerX = pechoX + mHom * 1.0 - giroHombro * 0.4;
    const homCerY = pechoY + 24;

    const escoteIX = pechoX - prop.anchoCuello * 0.82;
    const escoteDX = pechoX + prop.anchoCuello * 0.72;
    const escoteCentroX = pechoX - 3;
    const escoteCentroY = pechoY + 26;

    const dSueter = `
      M ${escoteIX.toFixed(1)},${(pechoY - 3).toFixed(1)}
      Q ${escoteCentroX.toFixed(1)},${escoteCentroY.toFixed(1)} ${escoteDX.toFixed(1)},${(pechoY - 2).toFixed(1)}
      C ${(homCerX - 6).toFixed(1)},${(homCerY - 26).toFixed(1)} ${(homCerX + 12).toFixed(1)},${(homCerY - 14).toFixed(1)} ${(homCerX + 10).toFixed(1)},${(homCerY + 6).toFixed(1)}
      C ${(homCerX - 2).toFixed(1)},${(cinturaY - 48).toFixed(1)} ${(cinturaX + mCin + 4).toFixed(1)},${(cinturaY - 18).toFixed(1)} ${(cinturaX + mCin + 2).toFixed(1)},${(cinturaY + 5).toFixed(1)}
      Q ${cinturaX.toFixed(1)},${(cinturaY + 14).toFixed(1)} ${(cinturaX - mCin - 2).toFixed(1)},${(cinturaY + 3).toFixed(1)}
      C ${(cinturaX - mCin - 4).toFixed(1)},${(cinturaY - 20).toFixed(1)} ${(homLejX - 8).toFixed(1)},${(homLejY - 18).toFixed(1)} ${(homLejX - 8).toFixed(1)},${(homLejY + 2).toFixed(1)}
      C ${(homLejX - 12).toFixed(1)},${(homLejY - 24).toFixed(1)} ${(escoteIX - 8).toFixed(1)},${(pechoY - 3).toFixed(1)} ${escoteIX.toFixed(1)},${(pechoY - 3).toFixed(1)} Z
    `;
    sueterBase.setAttribute('d', dSueter);
    clipSueterRuta.setAttribute('d', dSueter);

    // Sombra y borde del sueter dibujados ajustados a la silueta (sin depender del recorte).
    sueterSombra.setAttribute('d', `
      M ${(escoteIX + 2).toFixed(1)},${(pechoY + 1).toFixed(1)}
      L ${(pechoX - mHom * 0.34 + giroHombro * 0.15).toFixed(1)},${(pechoY + 1).toFixed(1)}
      C ${(pechoX - mHom * 0.42).toFixed(1)},${(pechoY + 52).toFixed(1)} ${(cinturaX - mCin * 0.34).toFixed(1)},${(cinturaY - 32).toFixed(1)} ${(cinturaX - mCin * 0.28).toFixed(1)},${(cinturaY + 22).toFixed(1)}
      L ${(cinturaX - mCin + 6).toFixed(1)},${(cinturaY + 12).toFixed(1)}
      C ${(cinturaX - mCin - 2).toFixed(1)},${(cinturaY - 28).toFixed(1)} ${(escoteIX - 4).toFixed(1)},${(pechoY + 36).toFixed(1)} ${(escoteIX + 2).toFixed(1)},${(pechoY + 1).toFixed(1)} Z
    `);
    sueterBorde.setAttribute('d', `
      M ${(cinturaX - mCin + 3).toFixed(1)},${(cinturaY - 8).toFixed(1)}
      Q ${cinturaX.toFixed(1)},${cinturaY.toFixed(1)} ${(cinturaX + mCin - 3).toFixed(1)},${(cinturaY - 7).toFixed(1)}
      L ${(cinturaX + mCin - 5).toFixed(1)},${(cinturaY + 16).toFixed(1)}
      L ${(cinturaX - mCin + 5).toFixed(1)},${(cinturaY + 16).toFixed(1)} Z
    `);
    sueterPliegue.setAttribute('d', `
      M ${(cinturaX - mCin * 0.50).toFixed(1)},${(cinturaY - 30).toFixed(1)}
      Q ${(cinturaX + 2).toFixed(1)},${(cinturaY - 22).toFixed(1)} ${(cinturaX + mCin * 0.54).toFixed(1)},${(cinturaY - 34).toFixed(1)}
    `);
    if (gTrajeEjecutivo) {
      const topY = pechoY - 2;
      const escV = pechoY + 74;
      camisaV.setAttribute('d', `
        M ${(escoteIX + 6).toFixed(1)},${topY.toFixed(1)}
        L ${(escoteDX - 6).toFixed(1)},${topY.toFixed(1)}
        L ${pechoX.toFixed(1)},${escV.toFixed(1)} Z
      `);
      if (solapaI && solapaD) {
        solapaI.setAttribute('d', `M ${(escoteIX + 5).toFixed(1)},${topY.toFixed(1)} L ${(escoteIX - 12).toFixed(1)},${(pechoY + 34).toFixed(1)} L ${pechoX.toFixed(1)},${escV.toFixed(1)} Z`);
        solapaD.setAttribute('d', `M ${(escoteDX - 5).toFixed(1)},${topY.toFixed(1)} L ${(escoteDX + 12).toFixed(1)},${(pechoY + 34).toFixed(1)} L ${pechoX.toFixed(1)},${escV.toFixed(1)} Z`);
      }
      if (corbataEl) {
        corbataEl.setAttribute('d', `
          M ${(pechoX - 7).toFixed(1)},${(pechoY + 10).toFixed(1)}
          L ${(pechoX + 7).toFixed(1)},${(pechoY + 10).toFixed(1)}
          L ${(pechoX + 5).toFixed(1)},${(pechoY + 24).toFixed(1)}
          L ${(pechoX + 9).toFixed(1)},${(pechoY + 64).toFixed(1)}
          L ${pechoX.toFixed(1)},${(pechoY + 80).toFixed(1)}
          L ${(pechoX - 9).toFixed(1)},${(pechoY + 64).toFixed(1)}
          L ${(pechoX - 5).toFixed(1)},${(pechoY + 24).toFixed(1)} Z
        `);
      }
    }

    // 4. Brazos FK (fase opuesta a piernas: brazo cercano usa pOp, lejano usa p)
    // +deg hacia adelante (-X), codo flexiona siempre hacia adelante (+flexCodoRad)
    // Brazo cercano: caminata FK; saludar levanta y agita; sentado reposa hacia abajo; parado respira.
    // Sentado con socketSuperficie: IK de dos eslabones para apoyar las manos sobre la mesa.
    function ikSentado(homX, homY, largoSup, largoInf, destinoX, destinoY) {
      let dx = destinoX - homX;
      let dy = destinoY - homY;
      let distancia = Math.hypot(dx, dy);
      const distanciaMaxima = (largoSup + largoInf) * 0.98;
      if (distancia > distanciaMaxima) {
        const factor = distanciaMaxima / distancia;
        dx *= factor;
        dy *= factor;
        distancia = distanciaMaxima;
      }
      if (distancia < 0.001) return { brazoDeg: 10, flexDeg: 80 };
      const angObjetivo = Math.atan2(-dx, dy);
      const cosFlex = lim((distancia * distancia - largoSup * largoSup - largoInf * largoInf) / (2 * largoSup * largoInf), -1, 1);
      const flexRad = Math.acos(cosFlex);
      const angBrazo = angObjetivo - Math.atan2(largoInf * Math.sin(flexRad), largoSup + largoInf * Math.cos(flexRad));
      return { brazoDeg: angBrazo / GRADOS_A_RAD, flexDeg: flexRad / GRADOS_A_RAD };
    }

    let brazoCerDeg = pose.brazoCerDeg;
    let flexCodoCerDeg = pose.flexCodoCerDeg;
    if (esSentado && opc.socketSuperficie) {
      const destinoCer = ikSentado(
        homCerX, homCerY, prop.largoBrazo, prop.largoAntebrazo,
        (opc.socketSuperficie.x - raizX) / (escala * flipX) - 70,
        (opc.socketSuperficie.y - raizY) / escala + 4
      );
      brazoCerDeg = destinoCer.brazoDeg;
      flexCodoCerDeg = destinoCer.flexDeg;
    }
    // Límites anatómicos fisiológicos: evita dislocación de hombro y codo doblado hacia atrás
    brazoCerDeg = lim(brazoCerDeg, -55, 165);
    flexCodoCerDeg = lim(flexCodoCerDeg, 0, 145);
    const brazoCerRad = brazoCerDeg * GRADOS_A_RAD;
    const anteCerRad = brazoCerRad + flexCodoCerDeg * GRADOS_A_RAD;

    const codoCerX = homCerX - prop.largoBrazo * Math.sin(brazoCerRad);
    const codoCerY = homCerY + prop.largoBrazo * Math.cos(brazoCerRad);
    const munCerX = codoCerX - prop.largoAntebrazo * Math.sin(anteCerRad);
    const munCerY = codoCerY + prop.largoAntebrazo * Math.cos(anteCerRad);

    mangaCercanaSup.setAttribute('d', construirCapsulaTangente(homCerX, homCerY, prop.radioHombro * 0.85, codoCerX, codoCerY, prop.radioCodo));
    mangaCercanaInf.setAttribute('d', construirCapsulaTangente(codoCerX, codoCerY, prop.radioCodo, munCerX, munCerY, prop.radioMuneca));
    mangaCercanaSombra.setAttribute('d', construirCapsulaTangente(codoCerX + 3, codoCerY + 2, prop.radioCodo * 0.52, munCerX + 2.5, munCerY + 1, prop.radioMuneca * 0.48));
    punoCercano.setAttribute('d', construirCapsulaTangente(munCerX + Math.sin(anteCerRad) * 6, munCerY - Math.cos(anteCerRad) * 6, prop.radioMuneca, munCerX, munCerY, prop.radioMuneca * 0.96));
    dibujarMano(munCerX, munCerY, anteCerRad, manoCercana);

    let brazoLejDeg = pose.brazoLejDeg;
    let flexCodoLejDeg = pose.flexCodoLejDeg;
    if (esSentado && opc.socketSuperficie) {
      const destinoLej = ikSentado(
        homLejX, homLejY, prop.largoBrazo * 0.96, prop.largoAntebrazo * 0.96,
        (opc.socketSuperficie.x - raizX) / (escala * flipX) - 48,
        (opc.socketSuperficie.y - raizY) / escala + 6
      );
      brazoLejDeg = destinoLej.brazoDeg;
      flexCodoLejDeg = destinoLej.flexDeg;
    }
    // Límites anatómicos fisiológicos para brazo lejano
    brazoLejDeg = lim(brazoLejDeg, -55, 165);
    flexCodoLejDeg = lim(flexCodoLejDeg, 0, 145);
    const brazoLejRad = brazoLejDeg * GRADOS_A_RAD;
    const anteLejRad = brazoLejRad + flexCodoLejDeg * GRADOS_A_RAD;

    const codoLejX = homLejX - (prop.largoBrazo * 0.96) * Math.sin(brazoLejRad);
    const codoLejY = homLejY + (prop.largoBrazo * 0.96) * Math.cos(brazoLejRad);
    const munLejX = codoLejX - (prop.largoAntebrazo * 0.96) * Math.sin(anteLejRad);
    const munLejY = codoLejY + (prop.largoAntebrazo * 0.96) * Math.cos(anteLejRad);

    mangaLejanaSup.setAttribute('d', construirCapsulaTangente(homLejX, homLejY, prop.radioHombro * 0.78, codoLejX, codoLejY, prop.radioCodo * 0.92));
    mangaLejanaInf.setAttribute('d', construirCapsulaTangente(codoLejX, codoLejY, prop.radioCodo * 0.92, munLejX, munLejY, prop.radioMuneca * 0.92));
    punoLejano.setAttribute('d', construirCapsulaTangente(munLejX + Math.sin(anteLejRad) * 5, munLejY - Math.cos(anteLejRad) * 5, prop.radioMuneca * 0.92, munLejX, munLejY, prop.radioMuneca * 0.88));
    dibujarMano(munLejX, munLejY, anteLejRad, manoLejana);

    // Sockets de mano exactos en coordenadas del mundo SVG (centro real de la palma, 13 u tras la muñeca).
    const palmCerLocalX = munCerX - Math.sin(anteCerRad) * 13;
    const palmCerLocalY = munCerY + Math.cos(anteCerRad) * 13;
    const palmLejLocalX = munLejX - Math.sin(anteLejRad) * 12;
    const palmLejLocalY = munLejY + Math.cos(anteLejRad) * 12;
    const angCerMundo = (anteCerRad / GRADOS_A_RAD) * flipX;
    const angLejMundo = (anteLejRad / GRADOS_A_RAD) * flipX;
    const socketCer = {
      x: raizX + palmCerLocalX * escala * flipX,
      y: raizY + palmCerLocalY * escala,
      ang: angCerMundo,
      angDeg: angCerMundo,
      angLocalDeg: anteCerRad / GRADOS_A_RAD,
      flipX,
      escala,
      colorPiel: col.piel,
    };
    const socketLej = {
      x: raizX + palmLejLocalX * escala * flipX,
      y: raizY + palmLejLocalY * escala,
      ang: angLejMundo,
      angDeg: angLejMundo,
      angLocalDeg: anteLejRad / GRADOS_A_RAD,
      flipX,
      escala,
      colorPiel: col.pielLejana,
    };
    socketsMano.manoCercana = socketCer;
    socketsMano.manoLejana = socketLej;
    socketsMano.manoDer = socketCer;
    socketsMano.manoIzq = socketLej;

    // 5. Cuello y sombra de mentón
    const cuelloSupX = pechoX - 2;
    const cuelloSupY = pechoY - prop.largoCuello;
    const mCue = prop.anchoCuello * 0.5;

    cuelloBase.setAttribute('d', `
      M ${(cuelloSupX - mCue).toFixed(1)},${cuelloSupY.toFixed(1)}
      C ${(cuelloSupX - mCue - 2).toFixed(1)},${(pechoY - 12).toFixed(1)} ${(escoteIX - 1).toFixed(1)},${(pechoY - 7).toFixed(1)} ${(escoteIX - 1).toFixed(1)},${(pechoY - 2).toFixed(1)}
      Q ${escoteCentroX.toFixed(1)},${(escoteCentroY + 2).toFixed(1)} ${(escoteDX + 1).toFixed(1)},${(pechoY - 1).toFixed(1)}
      C ${(escoteDX - 2).toFixed(1)},${(pechoY - 9).toFixed(1)} ${(cuelloSupX + mCue + 2).toFixed(1)},${(pechoY - 12).toFixed(1)} ${(cuelloSupX + mCue).toFixed(1)},${cuelloSupY.toFixed(1)} Z
    `);
    claviculaI.setAttribute('d', `M ${(escoteCentroX - 6).toFixed(1)},${(escoteCentroY - 14).toFixed(1)} Q ${(escoteIX + 9).toFixed(1)},${(escoteCentroY - 16).toFixed(1)} ${(escoteIX + 3).toFixed(1)},${(escoteCentroY - 11).toFixed(1)}`);
    claviculaD.setAttribute('d', `M ${(escoteCentroX + 6).toFixed(1)},${(escoteCentroY - 14).toFixed(1)} Q ${(escoteDX - 8).toFixed(1)},${(escoteCentroY - 16).toFixed(1)} ${(escoteDX - 3).toFixed(1)},${(escoteCentroY - 11).toFixed(1)}`);

    const reboteCabeza = pose.reboteCabezaExtra + respiracion * 1.3;
    const pivoteCabezaX = cuelloSupX - 1;
    const pivoteCabezaY = cuelloSupY - 54 * (prop.escalaCabeza / 0.66) + reboteCabeza;

    sombraMenton.setAttribute('d', `
      M ${(cuelloSupX - mCue - 1).toFixed(1)},${(cuelloSupY + 2).toFixed(1)}
      C ${(cuelloSupX - 6 + giroCabeza * 6).toFixed(1)},${(cuelloSupY + 19 + reboteCabeza * 0.4).toFixed(1)} ${(cuelloSupX + 8 + giroCabeza * 6).toFixed(1)},${(cuelloSupY + 19 + reboteCabeza * 0.4).toFixed(1)} ${(cuelloSupX + mCue + 1).toFixed(1)},${(cuelloSupY + 5).toFixed(1)}
      L ${(cuelloSupX + mCue).toFixed(1)},${(cuelloSupY - 8).toFixed(1)} L ${(cuelloSupX - mCue).toFixed(1)},${(cuelloSupY - 8).toFixed(1)} Z
    `);

    // 6. Cabello trasero con onda secundaria (retardo de fase 0.12)
    const angPelo = (p - 0.12) * Math.PI * 2;
    const rebotePelo = accion === 'caminar' ? -Math.sin(angPelo * 2) * 5.8 : respiracion * 1.6;
    const ondeoPelo = accion === 'caminar' ? 11 + Math.sin(angPelo * 2) * 5.5 - giroCabeza * 4.5 : 4 - giroCabeza * 4;
    const hx = pivoteCabezaX;
    const hy = pivoteCabezaY;

    if (preset.estiloCabello === 'largo_doble_onda') {
      cabelloTraseroBase.setAttribute('d', `
        M ${(hx - 35).toFixed(1)},${(hy - 84).toFixed(1)}
        C ${(hx - 14).toFixed(1)},${(hy - 98).toFixed(1)} ${(hx + 4).toFixed(1)},${(hy - 93).toFixed(1)} ${(hx + 12).toFixed(1)},${(hy - 81).toFixed(1)}
        C ${(hx + 24).toFixed(1)},${(hy - 95).toFixed(1)} ${(hx + 48).toFixed(1)},${(hy - 93).toFixed(1)} ${(hx + 65).toFixed(1)},${(hy - 76).toFixed(1)}
        C ${(hx + 100).toFixed(1)},${(hy - 44).toFixed(1)} ${(hx + 110 + ondeoPelo * 0.5).toFixed(1)},${(hy + 22).toFixed(1)} ${(hx + 114 + ondeoPelo).toFixed(1)},${(hy + 112 + rebotePelo).toFixed(1)}
        C ${(hx + 116 + ondeoPelo * 1.15).toFixed(1)},${(hy + 174 + rebotePelo).toFixed(1)} ${(hx + 92 + ondeoPelo * 1.05).toFixed(1)},${(hy + 224 + rebotePelo).toFixed(1)} ${(hx + 60 + ondeoPelo * 0.85).toFixed(1)},${(hy + 248 + rebotePelo).toFixed(1)}
        C ${(hx + 18 + ondeoPelo * 0.45).toFixed(1)},${(hy + 262 + rebotePelo).toFixed(1)} ${(hx - 35).toFixed(1)},${(hy + 242 + rebotePelo).toFixed(1)} ${(hx - 62).toFixed(1)},${(hy + 204 + rebotePelo).toFixed(1)}
        C ${(hx - 78).toFixed(1)},${(hy + 140 + rebotePelo * 0.6).toFixed(1)} ${(hx - 74).toFixed(1)},${(hy + 40).toFixed(1)} ${(hx - 65).toFixed(1)},${(hy - 22).toFixed(1)}
        C ${(hx - 57).toFixed(1)},${(hy - 54).toFixed(1)} ${(hx - 47).toFixed(1)},${(hy - 72).toFixed(1)} ${(hx - 35).toFixed(1)},${(hy - 84).toFixed(1)} Z
      `);
      cabelloTraseroVolumen.setAttribute('d', `
        M ${(hx + 52 + ondeoPelo * 0.4).toFixed(1)},${(hy + 114 + rebotePelo).toFixed(1)}
        C ${(hx + 106 + ondeoPelo * 1.15).toFixed(1)},${(hy + 140 + rebotePelo).toFixed(1)} ${(hx + 120 + ondeoPelo * 1.28).toFixed(1)},${(hy + 206 + rebotePelo).toFixed(1)} ${(hx + 82 + ondeoPelo * 1.08).toFixed(1)},${(hy + 254 + rebotePelo).toFixed(1)}
        C ${(hx + 42 + ondeoPelo * 0.62).toFixed(1)},${(hy + 266 + rebotePelo).toFixed(1)} ${(hx + 4).toFixed(1)},${(hy + 250 + rebotePelo).toFixed(1)} ${(hx - 14).toFixed(1)},${(hy + 226 + rebotePelo).toFixed(1)} Z
      `);
      cabelloTraseroReflejo.setAttribute('d', `
        M ${(hx + 66 + ondeoPelo * 0.3).toFixed(1)},${(hy - 10).toFixed(1)}
        C ${(hx + 86 + ondeoPelo * 0.6).toFixed(1)},${(hy + 44).toFixed(1)} ${(hx + 88 + ondeoPelo * 0.8).toFixed(1)},${(hy + 118 + rebotePelo * 0.7).toFixed(1)} ${(hx + 68 + ondeoPelo * 0.7).toFixed(1)},${(hy + 168 + rebotePelo * 0.8).toFixed(1)}
        C ${(hx + 76 + ondeoPelo * 0.6).toFixed(1)},${(hy + 114 + rebotePelo * 0.6).toFixed(1)} ${(hx + 74 + ondeoPelo * 0.45).toFixed(1)},${(hy + 46).toFixed(1)} ${(hx + 56 + ondeoPelo * 0.2).toFixed(1)},${(hy - 4).toFixed(1)} Z
      `);
    } else {
      const rCorto = preset.estiloCabello === 'infantil_mechon' ? 74 : 70;
      cabelloTraseroBase.setAttribute('d', `
        M ${(hx - rCorto * 0.85).toFixed(1)},${(hy - rCorto * 0.75).toFixed(1)}
        C ${(hx - rCorto * 0.4).toFixed(1)},${(hy - rCorto * 1.25).toFixed(1)} ${(hx + rCorto * 0.55).toFixed(1)},${(hy - rCorto * 1.22).toFixed(1)} ${(hx + rCorto * 0.92).toFixed(1)},${(hy - rCorto * 0.65).toFixed(1)}
        C ${(hx + rCorto * 1.12).toFixed(1)},${(hy - rCorto * 0.1).toFixed(1)} ${(hx + rCorto * 0.98).toFixed(1)},${(hy + rCorto * 0.55).toFixed(1)} ${(hx + rCorto * 0.62).toFixed(1)},${(hy + rCorto * 0.72).toFixed(1)}
        L ${(hx - rCorto * 0.62).toFixed(1)},${(hy + rCorto * 0.52).toFixed(1)}
        C ${(hx - rCorto * 0.96).toFixed(1)},${(hy + rCorto * 0.2).toFixed(1)} ${(hx - rCorto * 0.98).toFixed(1)},${(hy - rCorto * 0.35).toFixed(1)} ${(hx - rCorto * 0.85).toFixed(1)},${(hy - rCorto * 0.75).toFixed(1)} Z
      `);
      cabelloTraseroVolumen.setAttribute('d', '');
      cabelloTraseroReflejo.setAttribute('d', '');
    }

    // 7. Rig facial 2.5D
    anclaCabeza.setAttribute(
      'transform',
      `translate(${pivoteCabezaX.toFixed(2)}, ${pivoteCabezaY.toFixed(2)}) scale(${prop.escalaCabeza}) translate(-300, -240)`
    );

    const ladeoPaso = facial.ladeo + ladeoExtra + (accion === 'caminar' ? Math.sin(angFase - 0.35) * 1.2 : (esSentado ? balanceoPeso * 0.3 : balanceoPeso * 0.9));
    gCabeza.setAttribute(
      'transform',
      `translate(${(giroCabeza * 6).toFixed(2)}, ${((facial.cabeceo + cabeceoExtra) * 4.5).toFixed(2)}) rotate(${ladeoPaso.toFixed(2)}, 300, 240)`
    );

    gOrejaI.setAttribute('transform', `translate(${(208 - giroCabeza * 12).toFixed(1)}, ${(230 + facial.cabeceo * 4).toFixed(1)})`);
    gOrejaD.setAttribute('transform', `translate(${(392 - giroCabeza * 12).toFixed(1)}, ${(230 + facial.cabeceo * 4).toFixed(1)})`);
    gOrejaI.setAttribute('opacity', lim((giroCabeza - 0.22) * 2.2, 0, 1).toFixed(2));
    gOrejaD.setAttribute('opacity', lim((-giroCabeza - 0.14) * 2.2, 0, 1).toFixed(2));

    contornoRostro.setAttribute('d', construirContornoRostro(giroCabeza, facial.cabeceo));
    gRasgos.setAttribute('transform', `translate(${(giroCabeza * 14.0).toFixed(2)}, ${(facial.cabeceo * 10.0).toFixed(2)})`);

    const escOjoI = lim(1 + giroCabeza * 0.17, 0.86, 1.05) * prop.escalaOjos;
    const escOjoD = lim(1 - giroCabeza * 0.17, 0.86, 1.05) * prop.escalaOjos;
    gOjoI.setAttribute('transform', `translate(259, 228) scale(${escOjoI.toFixed(3)}, ${prop.escalaOjos.toFixed(3)})`);
    gOjoD.setAttribute('transform', `translate(340, 228) scale(${escOjoD.toFixed(3)}, ${prop.escalaOjos.toFixed(3)})`);

    const gX = mirarX * 8.8;
    const gY = mirarY * 4.8;
    gOjoIIris.setAttribute('transform', `translate(${gX.toFixed(2)}, ${gY.toFixed(2)})`);
    gOjoDIris.setAttribute('transform', `translate(${gX.toFixed(2)}, ${gY.toFixed(2)})`);

    actualizarOjo(false, facial.parpadeo, facial.sonrisaOjos, ojoIEsclera, clipOjoIRuta, ojoIPestana);
    actualizarOjo(true,  facial.parpadeo, facial.sonrisaOjos, ojoDEsclera, clipOjoDRuta, ojoDPestana);

    cejaI.setAttribute('d', construirCeja(259, 202, false, cejaAlturaFinal, facial.cejaAnimo, escOjoI / prop.escalaOjos));
    cejaD.setAttribute('d', construirCeja(340, 202, true,  cejaAlturaFinal, facial.cejaAnimo, escOjoD / prop.escalaOjos));

    gNariz.setAttribute('transform', `translate(${(299 + giroCabeza * 3.2).toFixed(2)}, ${(262 + facial.cabeceo * 2.2).toFixed(2)})`);
    narizTrazo.setAttribute('d', construirTrazoNariz(giroCabeza));

    gBoca.setAttribute('transform', `translate(${(300 + giroCabeza * 1.2).toFixed(2)}, ${(297 + facial.cabeceo * 1.4).toFixed(2)})`);
    actualizarBoca(facial.bocaAncho, facial.bocaComisuraY, bocaApertura, bocaDientesVal);

    // 8. Cabello frontal
    const fhX = giroCabeza * 3.6;
    const fhY = facial.cabeceo * 2.0;
    const vaivenMechon = accion === 'caminar' ? Math.sin(angPelo * 2) * 6.2 + 6 : 3;

    if (preset.estiloCabello === 'largo_doble_onda') {
      cabelloCoronaIzq.setAttribute('d', `
        M ${(306 + fhX).toFixed(1)},${(148 + fhY).toFixed(1)}
        C ${(268 + fhX).toFixed(1)},${(144 + fhY).toFixed(1)} ${(236 + fhX).toFixed(1)},${(160 + fhY).toFixed(1)} ${(222 + fhX).toFixed(1)},${(188 + fhY).toFixed(1)}
        C ${(212 + fhX).toFixed(1)},${(212 + fhY).toFixed(1)} ${(214 + fhX).toFixed(1)},${(248 + fhY).toFixed(1)} ${(222 + fhX).toFixed(1)},${(286 + fhY).toFixed(1)}
        L ${(194 + fhX * 0.5).toFixed(1)},${(262 + fhY).toFixed(1)}
        C ${(184 + fhX * 0.4).toFixed(1)},${(206 + fhY).toFixed(1)} ${(196 + fhX * 0.5).toFixed(1)},${(150 + fhY).toFixed(1)} ${(226 + fhX * 0.6).toFixed(1)},${(116 + fhY).toFixed(1)}
        C ${(252 + fhX * 0.8).toFixed(1)},${(96 + fhY).toFixed(1)} ${(286 + fhX * 0.9).toFixed(1)},${(100 + fhY).toFixed(1)} ${(306 + fhX).toFixed(1)},${(112 + fhY).toFixed(1)} Z
      `);
      cabelloMechonVol.setAttribute('d', `
        M ${(302 + fhX).toFixed(1)},${(148 + fhY).toFixed(1)}
        C ${(338 + fhX).toFixed(1)},${(150 + fhY).toFixed(1)} ${(364 + fhX).toFixed(1)},${(164 + fhY).toFixed(1)} ${(376 + fhX).toFixed(1)},${(190 + fhY).toFixed(1)}
        C ${(388 + fhX).toFixed(1)},${(218 + fhY).toFixed(1)} ${(386 + fhX).toFixed(1)},${(268 + fhY).toFixed(1)} ${(374 + fhX).toFixed(1)},${(318 + fhY).toFixed(1)}
        C ${(362 + fhX + vaivenMechon * 0.6).toFixed(1)},${(378 + fhY).toFixed(1)} ${(376 + fhX + vaivenMechon * 1.1).toFixed(1)},${(448 + fhY).toFixed(1)} ${(408 + fhX + vaivenMechon * 1.35).toFixed(1)},${(492 + fhY).toFixed(1)}
        C ${(436 + fhX + vaivenMechon * 1.15).toFixed(1)},${(474 + fhY).toFixed(1)} ${(452 + fhX + vaivenMechon * 0.85).toFixed(1)},${(418 + fhY).toFixed(1)} ${(448 + fhX + vaivenMechon * 0.5).toFixed(1)},${(344 + fhY).toFixed(1)}
        C ${(446 + fhX * 0.5).toFixed(1)},${(252 + fhY).toFixed(1)} ${(436 + fhX * 0.5).toFixed(1)},${(174 + fhY).toFixed(1)} ${(406 + fhX * 0.6).toFixed(1)},${(130 + fhY).toFixed(1)}
        C ${(382 + fhX * 0.7).toFixed(1)},${(98 + fhY).toFixed(1)} ${(336 + fhX * 0.8).toFixed(1)},${(96 + fhY).toFixed(1)} ${(302 + fhX).toFixed(1)},${(114 + fhY).toFixed(1)} Z
      `);
      cabelloMechonCore.setAttribute('d', `
        M ${(302 + fhX).toFixed(1)},${(148 + fhY).toFixed(1)}
        C ${(338 + fhX).toFixed(1)},${(150 + fhY).toFixed(1)} ${(364 + fhX).toFixed(1)},${(164 + fhY).toFixed(1)} ${(376 + fhX).toFixed(1)},${(190 + fhY).toFixed(1)}
        C ${(388 + fhX).toFixed(1)},${(218 + fhY).toFixed(1)} ${(386 + fhX).toFixed(1)},${(268 + fhY).toFixed(1)} ${(374 + fhX).toFixed(1)},${(318 + fhY).toFixed(1)}
        C ${(364 + fhX + vaivenMechon * 0.5).toFixed(1)},${(372 + fhY).toFixed(1)} ${(380 + fhX + vaivenMechon * 0.9).toFixed(1)},${(436 + fhY).toFixed(1)} ${(402 + fhX + vaivenMechon * 1.15).toFixed(1)},${(472 + fhY).toFixed(1)}
        C ${(426 + fhX + vaivenMechon * 0.85).toFixed(1)},${(444 + fhY).toFixed(1)} ${(436 + fhX + vaivenMechon * 0.55).toFixed(1)},${(390 + fhY).toFixed(1)} ${(434 + fhX * 0.5).toFixed(1)},${(320 + fhY).toFixed(1)}
        C ${(432 + fhX * 0.4).toFixed(1)},${(238 + fhY).toFixed(1)} ${(422 + fhX * 0.5).toFixed(1)},${(170 + fhY).toFixed(1)} ${(398 + fhX * 0.6).toFixed(1)},${(132 + fhY).toFixed(1)}
        C ${(374 + fhX * 0.7).toFixed(1)},${(104 + fhY).toFixed(1)} ${(332 + fhX * 0.8).toFixed(1)},${(102 + fhY).toFixed(1)} ${(302 + fhX).toFixed(1)},${(116 + fhY).toFixed(1)} Z
      `);
    } else if (preset.estiloCabello === 'corto_lateral' || preset.estiloCabello === 'canoso_corto') {
      cabelloCoronaIzq.setAttribute('d', `
        M ${(216 + fhX).toFixed(1)},${(192 + fhY).toFixed(1)}
        C ${(218 + fhX).toFixed(1)},${(146 + fhY).toFixed(1)} ${(254 + fhX).toFixed(1)},${(116 + fhY).toFixed(1)} ${(304 + fhX).toFixed(1)},${(116 + fhY).toFixed(1)}
        C ${(352 + fhX).toFixed(1)},${(116 + fhY).toFixed(1)} ${(388 + fhX).toFixed(1)},${(146 + fhY).toFixed(1)} ${(388 + fhX).toFixed(1)},${(198 + fhY).toFixed(1)}
        C ${(374 + fhX).toFixed(1)},${(166 + fhY).toFixed(1)} ${(340 + fhX).toFixed(1)},${(152 + fhY).toFixed(1)} ${(296 + fhX).toFixed(1)},${(156 + fhY).toFixed(1)}
        C ${(262 + fhX).toFixed(1)},${(158 + fhY).toFixed(1)} ${(234 + fhX).toFixed(1)},${(172 + fhY).toFixed(1)} ${(216 + fhX).toFixed(1)},${(192 + fhY).toFixed(1)} Z
      `);
      cabelloMechonVol.setAttribute('d', '');
      cabelloMechonCore.setAttribute('d', '');
    } else {
      const reboteMechon = accion === 'caminar' ? Math.sin(angPelo * 2) * 4.2 : 0;
      cabelloCoronaIzq.setAttribute('d', `
        M ${(214 + fhX).toFixed(1)},${(194 + fhY).toFixed(1)}
        C ${(216 + fhX).toFixed(1)},${(142 + fhY).toFixed(1)} ${(254 + fhX).toFixed(1)},${(110 + fhY).toFixed(1)} ${(302 + fhX).toFixed(1)},${(112 + fhY).toFixed(1)}
        C ${(352 + fhX).toFixed(1)},${(112 + fhY).toFixed(1)} ${(390 + fhX).toFixed(1)},${(144 + fhY).toFixed(1)} ${(390 + fhX).toFixed(1)},${(198 + fhY).toFixed(1)}
        C ${(370 + fhX).toFixed(1)},${(164 + fhY).toFixed(1)} ${(336 + fhX).toFixed(1)},${(150 + fhY).toFixed(1)} ${(294 + fhX).toFixed(1)},${(156 + fhY).toFixed(1)}
        C ${(260 + fhX).toFixed(1)},${(160 + fhY).toFixed(1)} ${(232 + fhX).toFixed(1)},${(174 + fhY).toFixed(1)} ${(214 + fhX).toFixed(1)},${(194 + fhY).toFixed(1)} Z
      `);
      cabelloMechonCore.setAttribute('d', `
        M ${(252 + fhX).toFixed(1)},${(122 + fhY).toFixed(1)}
        C ${(250 + fhX).toFixed(1)},${(96 + fhY + reboteMechon).toFixed(1)} ${(268 + fhX).toFixed(1)},${(84 + fhY + reboteMechon).toFixed(1)} ${(288 + fhX).toFixed(1)},${(86 + fhY + reboteMechon).toFixed(1)}
        C ${(306 + fhX).toFixed(1)},${(88 + fhY + reboteMechon).toFixed(1)} ${(316 + fhX).toFixed(1)},${(100 + fhY).toFixed(1)} ${(314 + fhX).toFixed(1)},${(118 + fhY).toFixed(1)} Z
      `);
      cabelloMechonVol.setAttribute('d', '');
    }
  }

  return {
    grupo,
    preset,
    velocidadSueloBase,
    actualizar,
    sockets: socketsMano,
    obtenerSocketsMano() {
      return {
        manoDer: { ...socketsMano.manoDer },
        manoIzq: { ...socketsMano.manoIzq },
        manoCercana: { ...socketsMano.manoCercana },
        manoLejana: { ...socketsMano.manoLejana },
      };
    },
    get zSuelo() { return sueloY; },
    get ySuelo() { return sueloY; },
    get sueloY() { return sueloY; },
    fijarSuelo(nuevoSueloY) {
      sueloY = nuevoSueloY;
    },
    fijarX(nuevoX) {
      posX = nuevoX;
    }
  };
}
