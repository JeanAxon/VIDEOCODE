// beat_06 — «AÑOS DE JUICIO» · Acto 2.
// 4 micro-escenas dinámicas en 9.1 s (cero frames repetidos):
// 0.0–2.0 s ("Mientras no haya acuerdo"): contrato ACUERDO se rasga por la mitad.
// 2.0–3.9 s ("el caso cae en un juzgado"): casa cae sobre estrado + mazo de juez golpea con fuerza.
// 3.9–6.4 s ("Llegan avalúos, citatorios y honorarios"): 3 tarjetas grandes golpean al compás de cada palabra.
// 6.4–9.1 s ("que se comen años y parte del valor de la casa"): calendario 2026→2029 vuela + barra valor baja de 100 % a 65 %.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CASA,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCasa,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarCasaBase,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarAcuerdoRoto(padre) {
  const g = grupoPapel(padre, 360, 595);
  const izq = svgEl('g', {}, g);
  sombraPapel(izq, -180, -135, 178, 270, 16, 6, 8);
  svgEl('path', { d: 'M -180 -135 L 0 -135 L -16 -60 L 12 10 L -14 75 L 0 135 L -180 135 Z', fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6 }, izq);
  textoSvg(izq, 'ACU', { x: -72, y: 12, fs: 42, color: C_CASA.azul });

  const der = svgEl('g', {}, g);
  sombraPapel(der, 4, -135, 178, 270, 16, 6, 8);
  svgEl('path', { d: 'M 0 -135 L 180 -135 L 180 135 L 0 135 L -14 75 L 12 10 L -16 -60 Z', fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6 }, der);
  textoSvg(der, 'ERDO', { x: 84, y: 12, fs: 42, color: C_CASA.rojo });
  return { g, izq, der };
}

function armarJuzgadoMazo(padre) {
  const g = grupoPapel(padre, 360, 610);
  // Estrado de madera
  sombraPapel(g, -260, 56, 520, 96, 18, 8, 10);
  svgEl('rect', { x: -260, y: 56, width: 520, height: 96, rx: 18, fill: C_CASA.madera, stroke: C_CASA.tinta, 'stroke-width': 7 }, g);
  textoSvg(g, 'JUZGADO', { x: 0, y: 118, fs: 34, color: C_CASA.oroClaro });

  // Casa cayendo sobre el estrado
  const gCasaJ = svgEl('g', { transform: 'translate(-110, -32) scale(0.76)' }, g);
  dibujarCasaBase(gCasaJ, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });

  // Mazo gigante de juez articulado
  const gMazo = svgEl('g', { transform: 'translate(145, 36)' }, g);
  svgEl('rect', { x: -16, y: -175, width: 32, height: 185, rx: 12, fill: C_CASA.maderaClara, stroke: C_CASA.tinta, 'stroke-width': 6 }, gMazo);
  svgEl('rect', { x: -78, y: -210, width: 156, height: 74, rx: 16, fill: C_CASA.madera, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, gMazo);
  svgEl('rect', { x: -72, y: -206, width: 22, height: 66, rx: 6, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 4 }, gMazo);
  svgEl('rect', { x: 50, y: -206, width: 22, height: 66, rx: 6, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 4 }, gMazo);
  return { g, gCasaJ, gMazo };
}

function armarTarjetasGastos(padre) {
  const g = grupoPapel(padre, 360, 595);
  const crearCard = (y, titulo, sub, col) => {
    const cg = svgEl('g', { transform: `translate(0, ${y})` }, g);
    sombraPapel(cg, -245, -48, 490, 96, 18, 7, 9);
    svgEl('rect', { x: -245, y: -48, width: 490, height: 96, rx: 18, fill: col, stroke: C_CASA.tinta, 'stroke-width': 6 }, cg);
    textoSvg(cg, titulo, { x: -215, y: 12, fs: 32, color: C_CASA.blanco, ancla: 'start' });
    svgEl('rect', { x: 96, y: -28, width: 126, height: 56, rx: 12, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, cg);
    textoSvg(cg, sub, { x: 159, y: 11, fs: 26, color: C_CASA.rojo, mono: true });
    return cg;
  };
  const c1 = crearCard(-126, '1. AVALÚOS', '$$$', C_CASA.azul);
  const c2 = crearCard(0, '2. CITATORIOS', 'MESES', C_CASA.madera);
  const c3 = crearCard(126, '3. HONORARIOS', '$$$$', C_CASA.rojo);
  return { g, c1, c2, c3 };
}

function armarValorComido(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Calendario gigante a la izquierda cambiando de año
  const gCal = svgEl('g', { transform: 'translate(-155, -24)' }, g);
  sombraPapel(gCal, -110, -110, 220, 220, 20, 7, 9);
  svgEl('rect', { x: -110, y: -110, width: 220, height: 220, rx: 20, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, gCal);
  svgEl('rect', { x: -110, y: -110, width: 220, height: 62, rx: 16, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 6 }, gCal);
  textoSvg(gCal, 'AÑOS', { x: 0, y: -68, fs: 28, color: C_CASA.blanco });
  const txtAnio = textoSvg(gCal, '2026', { x: 0, y: 52, fs: 64, color: C_CASA.tinta, mono: true });

  // Derecha: casa con barra vertical de VALOR cayendo de 100 % a 65 %
  const gVal = svgEl('g', { transform: 'translate(145, -18)' }, g);
  sombraPapel(gVal, -125, -126, 250, 260, 20, 7, 9);
  svgEl('rect', { x: -125, y: -126, width: 250, height: 260, rx: 20, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, gVal);
  const gCasaV = svgEl('g', { transform: 'translate(0, -18) scale(0.62)' }, gVal);
  dibujarCasaBase(gCasaV, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  // Barra de valor debajo
  svgEl('rect', { x: -96, y: 68, width: 192, height: 34, rx: 10, fill: C_CASA.grisClaro, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, gVal);
  const barraValor = svgEl('rect', { x: -92, y: 72, width: 184, height: 26, rx: 7, fill: C_CASA.rojo }, gVal);
  const txtVal = textoSvg(gVal, 'VALOR ↓', { x: 0, y: -90, fs: 26, color: C_CASA.rojo });

  // Hoja voladora del calendario
  const hojaVol = svgEl('rect', { x: -72, y: -48, width: 144, height: 96, rx: 12, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  return { g, gCal, txtAnio, gVal, gCasaV, barraValor, txtVal, hojaVol };
}

export const beat06 = montarBeatPlanoSecuencia({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[6].fondo,
  velos: { color: C_CASA.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'AÑOS DE JUICIO',
    palabraAcento: 'JUICIO',
    colorAcento: C_CASA.rojo,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'PIERDE VALOR',
    fondo: C_CASA.ambar,
    color: C_CASA.tinta,
  },
  transicion: transicionBeatNumero(6),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 2.86, amp: 0.09 },
        { t: 5.80, amp: 0.07 },
        { t: 7.52, amp: 0.08 },
      ],
      sacudidas: [
        [2.86, 0.18, 10],
        [7.52, 0.16, 8],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 6, { semilla: 106 });
    const acuerdo = armarAcuerdoRoto(capas.heroe);
    const juzgado = armarJuzgadoMazo(capas.heroe);
    const gastos = armarTarjetasGastos(capas.frente);
    const valor = armarValorComido(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.ambar, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, acuerdo, juzgado, gastos, valor, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.0 s): Contrato ACUERDO se rasga por la mitad
    const qRota = llegadaConPeso(tramo(t, 0.68, 1.35, ease.lineal), 0.14);
    const q1Out = tramo(t, 1.85, 2.15, ease.in);
    ponerGrupo(o.acuerdo.g, { x: 360, y: 595, op: 1 - q1Out });
    o.acuerdo.izq.setAttribute('transform', `translate(${(-42 * qRota).toFixed(1)}, ${(14 * qRota).toFixed(1)}) rotate(${(-12 * qRota).toFixed(1)})`);
    o.acuerdo.der.setAttribute('transform', `translate(${(42 * qRota).toFixed(1)}, ${(14 * qRota).toFixed(1)}) rotate(${(12 * qRota).toFixed(1)})`);

    // SUB-ESCENA 2 (2.0 -> 3.9 s): Casa cae en el JUZGADO + golpe de mazo (2.86 s)
    const q2In = llegadaConPeso(tramo(t, 1.98, 2.52, ease.lineal), 0.14);
    const q2Out = tramo(t, 3.78, 4.08, ease.in);
    ponerGrupo(o.juzgado.g, {
      x: mezcla(360, -400, q2Out),
      y: 615,
      op: tramo(t, 1.98, 2.15, ease.out) * (1 - q2Out),
    });
    o.juzgado.gCasaJ.setAttribute('transform', `translate(-110, ${mezcla(-360, -32, q2In).toFixed(1)}) scale(0.76)`);
    const qMazo = llegadaConPeso(tramo(t, 2.55, 2.95, ease.lineal), 0.18);
    o.juzgado.gMazo.setAttribute('transform', `translate(145, 36) rotate(${mezcla(34, -48, qMazo).toFixed(1)})`);

    // SUB-ESCENA 3 (3.9 -> 6.45 s): 3 tarjetas de gastos golpean al ritmo de cada palabra
    const q3Out = tramo(t, 6.28, 6.58, ease.in);
    ponerGrupo(o.gastos.g, { x: 360, y: 600, op: tramo(t, 3.95, 4.10, ease.out) * (1 - q3Out) });
    const qC1 = llegadaConPeso(tramo(t, 4.08, 4.48, ease.lineal), 0.14);
    const qC2 = llegadaConPeso(tramo(t, 4.96, 5.36, ease.lineal), 0.14);
    const qC3 = llegadaConPeso(tramo(t, 5.74, 6.14, ease.lineal), 0.16);
    o.gastos.c1.setAttribute('transform', `translate(${mezcla(-680, 0, qC1).toFixed(1)}, -126)`);
    o.gastos.c2.setAttribute('transform', `translate(${mezcla(680, 0, qC2).toFixed(1)}, 0)`);
    o.gastos.c3.setAttribute('transform', `translate(${mezcla(-680, 0, qC3).toFixed(1)}, 126)`);

    // SUB-ESCENA 4 (6.45 -> 9.1 s): Años volando (2026→2029) + valor de la casa cayendo
    const q4In = llegadaConPeso(tramo(t, 6.42, 6.85, ease.lineal), 0.14);
    ponerGrupo(o.valor.g, {
      x: 360,
      y: mezcla(860, 600, q4In),
      op: tramo(t, 6.42, 6.60, ease.out),
    });
    const anio = Math.min(2029, 2026 + Math.floor(Math.max(0, t - 6.6) * 1.6));
    o.valor.txtAnio.textContent = String(anio);
    const qBaja = tramo(t, 7.1, 8.7, ease.out);
    o.valor.barraValor.setAttribute('width', String(mezcla(184, 96, qBaja).toFixed(1)));
    o.valor.gCasaV.setAttribute('transform', `translate(0, -18) scale(${mezcla(0.68, 0.48, qBaja).toFixed(3)})`);

    // Hoja de calendario volando en bucle sin pisar VALOR ↓
    const cic = ((t * 1.35) % 1);
    o.valor.hojaVol.setAttribute('transform', `translate(${(-155 - cic * 105).toFixed(1)}, ${(-75 - Math.sin(cic * Math.PI) * 95).toFixed(1)}) rotate(${(-cic * 110).toFixed(1)}) scale(0.76)`);
    o.valor.hojaVol.style.opacity = String(tramo(t, 6.65, 6.85, ease.out) * Math.sin(cic * Math.PI));

    o.anillo.poner(t, 2.86, { x: 420, y: 590, r0: 40, r1: 230, dur: 0.4, col: C_CASA.ambar });
    o.fx.flash(t / duracion, { inicio: 2.84 / duracion, duracion: 0.04, color: '#FFF6DC' });
  },
});
