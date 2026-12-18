// criaturas2d.js — criaturas editoriales cuadrupedas con el mismo motor FK ciclico.
// Coordenadas locales: origen en el suelo bajo el cuerpo; la criatura mira hacia -X.

import {
  crearElSvg,
  asegurarSvgContenedor,
  modPositivo,
  construirCapsulaTangente,
  evaluarCurvaCiclica,
  GRADOS_A_RAD
} from './nucleo.js';
import { CICLO_CAMINATA_FK } from './presets.js';

let contadorPerro = 0;

const LARGO_PATA_SUP = 46;
const LARGO_PATA_INF = 42;

function calcularPataPerro(fase, esTrasera) {
  const balanceo = evaluarCurvaCiclica(CICLO_CAMINATA_FK.musloGrados, fase) * 0.72 * (esTrasera ? 0.85 : 1);
  const flex = Math.max(0, evaluarCurvaCiclica(CICLO_CAMINATA_FK.flexRodillaGrados, fase)) * (esTrasera ? 0.75 : 0.5);
  const angRad = balanceo * GRADOS_A_RAD;
  const angInfRad = angRad - flex * GRADOS_A_RAD;
  return {
    rodillaX: -LARGO_PATA_SUP * Math.sin(angRad),
    rodillaY: LARGO_PATA_SUP * Math.cos(angRad),
    tobilloX: -LARGO_PATA_SUP * Math.sin(angRad) - LARGO_PATA_INF * Math.sin(angInfRad),
    tobilloY: LARGO_PATA_SUP * Math.cos(angRad) + LARGO_PATA_INF * Math.cos(angInfRad)
  };
}

export function crearPerroEditorial2D(padreSvg, opciones = {}) {
  const idInstancia = String(opciones.idInstancia || `perro-${++contadorPerro}`).replace(/[^a-zA-Z0-9_-]/g, '-');
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const colorPelaje = opciones.colorPelaje || (opciones.paleta && opciones.paleta.pelaje) || '#b07a4f';
  const direccionInicial = opciones.direccion !== undefined ? opciones.direccion : -1;
  const periodoTrote = opciones.periodoTrote !== undefined ? opciones.periodoTrote : 0.66;
  let posX = opciones.x !== undefined ? opciones.x : 520;
  let sueloY = opciones.sueloY !== undefined
    ? opciones.sueloY
    : (opciones.zSuelo !== undefined ? opciones.zSuelo : (opciones.ySuelo !== undefined ? opciones.ySuelo : 975));

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: `perro-editorial-${idInstancia}` }, contenedor);
  const sombra = crearElSvg('ellipse', { cx: posX, cy: sueloY + 3, rx: 78, ry: 10, fill: '#1e4634', opacity: 0.34 }, grupo);
  const raiz = crearElSvg('g', {}, grupo);

  function crearPata(padre) {
    const sup = crearElSvg('path', { fill: colorPelaje }, padre);
    const inf = crearElSvg('path', { fill: colorPelaje }, padre);
    const pata = crearElSvg('ellipse', { cx: 0, cy: 0, rx: 13, ry: 6, fill: colorPelaje }, padre);
    return { sup, inf, pata };
  }

  const gTraseraLejana = crearElSvg('g', { opacity: 0.82 }, raiz);
  const pataTraseraLejana = crearPata(gTraseraLejana);
  const gDelanteraLejana = crearElSvg('g', { opacity: 0.82 }, raiz);
  const pataDelanteraLejana = crearPata(gDelanteraLejana);

  const gInclinado = crearElSvg('g', {}, raiz);
  const gCola = crearElSvg('g', {}, gInclinado);
  const cola = crearElSvg('path', {
    d: 'M 70,-112 C 96,-140 108,-150 122,-146 C 110,-128 96,-112 78,-104 Z',
    fill: colorPelaje
  }, gCola);
  crearElSvg('ellipse', { cx: 0, cy: -108, rx: 82, ry: 38, fill: colorPelaje }, gInclinado);
  crearElSvg('ellipse', { cx: 8, cy: -92, rx: 62, ry: 22, fill: '#000000', opacity: 0.13 }, gInclinado);
  crearElSvg('ellipse', { cx: -12, cy: -126, rx: 52, ry: 16, fill: '#ffffff', opacity: 0.13 }, gInclinado);

  const collar = crearElSvg('rect', { x: -86, y: -140, width: 20, height: 36, rx: 8, fill: '#b55242' }, gInclinado);
  collar.setAttribute('transform', 'rotate(18 -76 -122)');

  const gCabeza = crearElSvg('g', {}, gInclinado);
  crearElSvg('ellipse', { cx: -92, cy: -132, rx: 36, ry: 29, fill: colorPelaje }, gCabeza);
  crearElSvg('ellipse', { cx: -88, cy: -118, rx: 26, ry: 18, fill: colorPelaje }, gCabeza);
  crearElSvg('ellipse', { cx: -122, cy: -122, rx: 24, ry: 15, fill: colorPelaje }, gCabeza);
  crearElSvg('ellipse', { cx: -122, cy: -122, rx: 24, ry: 15, fill: '#ffffff', opacity: 0.2 }, gCabeza);
  crearElSvg('circle', { cx: -143, cy: -128, r: 7, fill: '#2b2320' }, gCabeza);
  const lengua = crearElSvg('ellipse', { cx: -132, cy: -110, rx: 10, ry: 6, fill: '#e88a96', opacity: 0.6 }, gCabeza);
  crearElSvg('path', { d: 'M -138,-112 Q -124,-106 -112,-112', fill: 'none', stroke: '#2b2320', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gCabeza);
  crearElSvg('circle', { cx: -104, cy: -140, r: 5.5, fill: '#241b17' }, gCabeza);
  crearElSvg('circle', { cx: -106, cy: -142, r: 1.8, fill: '#ffffff', opacity: 0.9 }, gCabeza);
  const gOreja = crearElSvg('g', {}, gCabeza);
  crearElSvg('path', {
    d: 'M -78,-158 C -62,-160 -54,-142 -60,-118 C -64,-102 -78,-100 -84,-114 C -88,-128 -86,-148 -78,-158 Z',
    fill: colorPelaje
  }, gOreja);
  crearElSvg('path', {
    d: 'M -78,-158 C -62,-160 -54,-142 -60,-118 C -64,-102 -78,-100 -84,-114 C -88,-128 -86,-148 -78,-158 Z',
    fill: '#000000', opacity: 0.16
  }, gOreja);

  const gTraseraCercana = crearElSvg('g', {}, raiz);
  const pataTraseraCercana = crearPata(gTraseraCercana);
  const gDelanteraCercana = crearElSvg('g', {}, raiz);
  const pataDelanteraCercana = crearPata(gDelanteraCercana);
  const ancaSentada = crearElSvg('ellipse', { cx: 44, cy: -32, rx: 34, ry: 28, fill: colorPelaje, opacity: 0 }, raiz);
  const colaSentada = crearElSvg('path', {
    d: 'M 58,-42 C 88,-30 108,-18 116,-8 C 100,-2 74,-4 56,-14 C 50,-24 52,-36 58,-42 Z',
    fill: colorPelaje, opacity: 0
  }, raiz);

  function dibujarPata(pata, caderaX, caderaY, local, radio) {
    const rodX = caderaX + local.rodillaX;
    const rodY = caderaY + local.rodillaY;
    const tobX = caderaX + local.tobilloX;
    const tobY = caderaY + local.tobilloY;
    pata.sup.setAttribute('d', construirCapsulaTangente(caderaX, caderaY, radio, rodX, rodY, radio * 0.68));
    pata.inf.setAttribute('d', construirCapsulaTangente(rodX, rodY, radio * 0.68, tobX, tobY - 4, radio * 0.55));
    pata.pata.setAttribute('cx', (tobX - 4).toFixed(1));
    pata.pata.setAttribute('cy', (tobY + 2).toFixed(1));
  }

  const inicioTrote = calcularPataPerro(0.08, false);
  const finTrote = calcularPataPerro(0.42, false);
  const velocidadSueloBase = Math.abs(finTrote.tobilloX - inicioTrote.tobilloX) / (0.34 * periodoTrote) * escala;

  function actualizar(tSeg, opc = {}) {
    const accion = opc.accion || 'caminar';
    const direccion = opc.direccion !== undefined ? opc.direccion : direccionInicial;
    const sentado = accion === 'sentado';
    const posXActual = opc.x !== undefined ? opc.x : posX;
    const sueloActual = opc.sueloY !== undefined ? opc.sueloY : sueloY;
    const fase = sentado ? 0.25 : modPositivo(tSeg / periodoTrote, 1);
    const bob = sentado ? Math.sin(tSeg * 2.2) * 1.2 : Math.sin(fase * Math.PI * 4) * 3;
    const flipX = direccion < 0 ? 1 : -1;

    raiz.setAttribute('transform', `translate(${posXActual.toFixed(2)}, ${(sueloActual - bob).toFixed(2)}) scale(${(escala * flipX).toFixed(4)}, ${escala.toFixed(4)})`);
    sombra.setAttribute('cx', posXActual.toFixed(1));
    sombra.setAttribute('rx', (sentado ? 74 : 78 + Math.abs(bob) * 2).toFixed(1));

    const inclinacion = sentado ? 38 : Math.sin(fase * Math.PI * 4 - 0.6) * 1.4;
    gInclinado.setAttribute('transform', `rotate(${inclinacion.toFixed(2)}, 52, -40)`);

    if (sentado) {
      // Sentado: ancas dobladas en el suelo, delanteras rectas y verticales, cola apoyada meneando.
      const pataDelanteraSentada = { rodillaX: -3, rodillaY: 42, tobilloX: -5, tobilloY: 80 };
      dibujarPata(pataDelanteraCercana, -18, -84, pataDelanteraSentada, 13);
      dibujarPata(pataDelanteraLejana, -10, -82, pataDelanteraSentada, 12);
      const pataTraseraSentada = { rodillaX: 18, rodillaY: 20, tobilloX: -24, tobilloY: 34 };
      dibujarPata(pataTraseraCercana, 40, -36, pataTraseraSentada, 15);
      dibujarPata(pataTraseraLejana, 46, -34, pataTraseraSentada, 14);
      ancaSentada.setAttribute('opacity', '1');
      colaSentada.setAttribute('opacity', '1');
      colaSentada.setAttribute('transform', `rotate(${(Math.sin(tSeg * 3.2) * 7).toFixed(2)}, 58, -30)`);
      cola.setAttribute('opacity', '0');
    } else {
      ancaSentada.setAttribute('opacity', '0');
      colaSentada.setAttribute('opacity', '0');
      cola.setAttribute('opacity', '1');
      const faseOpuesta = modPositivo(fase + 0.5, 1);
      dibujarPata(pataDelanteraCercana, -52, -90, calcularPataPerro(fase, false), 13);
      dibujarPata(pataTraseraLejana, 52, -92, calcularPataPerro(fase, true), 15);
      dibujarPata(pataDelanteraLejana, -52, -90, calcularPataPerro(faseOpuesta, false), 12);
      dibujarPata(pataTraseraCercana, 52, -92, calcularPataPerro(faseOpuesta, true), 14);
    }

    const vaivenCola = Math.sin(tSeg * (sentado ? 3.2 : 7.8)) * (sentado ? 14 : 20);
    gCola.setAttribute('transform', `rotate(${vaivenCola.toFixed(2)}, 76, -118)`);
    const aleteoOreja = Math.sin(tSeg * 2.4 + fase * 6) * (sentado ? 5 : 8);
    gOreja.setAttribute('transform', `rotate(${aleteoOreja.toFixed(2)}, -76, -154)`);
    const cabeceo = sentado ? Math.sin(tSeg * 2.2) * 1.5 : Math.sin(fase * Math.PI * 4 - 0.9) * 2.5;
    gCabeza.setAttribute('transform', `translate(0, ${cabeceo.toFixed(2)}) rotate(${sentado ? -16 : 0}, -92, -132)`);
    lengua.setAttribute('opacity', sentado ? '0.75' : '0.55');
  }

  return {
    grupo,
    actualizar,
    velocidadSueloBase,
    idInstancia,
    get zSuelo() { return sueloY; },
    get ySuelo() { return sueloY; },
    get sueloY() { return sueloY; },
    fijarSuelo(nuevoSueloY) { sueloY = nuevoSueloY; },
    fijarX(nuevoX) { posX = nuevoX; }
  };
}
