// beat_14 — «PASO 1: TESTAMENTO» · Acto 4 (Modo Oscuro Esmeralda Stupy Doo).
// 0.0–2.4 s ("hacer un testamento ante notario"): pluma dorada firma testamento + sello notarial verde.
// 2.4–4.8 s ("Cuesta mucho menos que un juicio"): comparativa visual gigante JUICIO $$$$$ vs TESTAMENTO $.
// 4.8–8.0 s ("deja reglas claras y se puede cambiar"): lista REGLAS CLARAS + flechas giratorias 100 % CAMBIABLE.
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
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarFirmaTestamento(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -205, -162, 410, 324, 22, 8, 10);
  svgEl('rect', { x: -205, y: -162, width: 410, height: 324, rx: 22, fill: C_CASA.papel, stroke: C_CASA.verde, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -178, y: -136, width: 356, height: 52, rx: 12, fill: C_CASA.verde }, g);
  textoSvg(g, 'TESTAMENTO NOTARIAL', { x: 0, y: -100, fs: 25, color: C_CASA.blanco });
  for (let i = 0; i < 3; i += 1) {
    svgEl('rect', { x: -162, y: -56 + i * 32, width: 290 - i * 30, height: 14, rx: 7, fill: C_CASA.grisClaro }, g);
  }
  const firma = svgEl('path', {
    d: 'M -145 86 Q -95 45 -55 88 T 35 76 T 115 84',
    fill: 'none', stroke: C_CASA.azul, 'stroke-width': 8, 'stroke-linecap': 'round',
    'stroke-dasharray': '360', 'stroke-dashoffset': '360',
  }, g);
  const sello = svgEl('g', { transform: 'translate(120, 78)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 44, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 5 }, sello);
  textoSvg(sello, 'OK', { x: 0, y: 16, fs: 44, color: C_CASA.tinta });
  return { g, firma, sello };
}

function armarComparativaCosto(padre) {
  const g = grupoPapel(padre, 360, 610);
  // Base suelo
  svgEl('line', { x1: -260, y1: 125, x2: 260, y2: 125, stroke: C_CASA.grisClaro, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  // Barra alta roja: JUICIO
  const bJuicio = svgEl('g', { transform: 'translate(-125, 125)' }, g);
  svgEl('rect', { x: -85, y: -270, width: 170, height: 270, rx: 16, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 6 }, bJuicio);
  textoSvg(bJuicio, 'JUICIO', { x: 0, y: -215, fs: 26, color: C_CASA.blanco });
  textoSvg(bJuicio, '$$$$$', { x: 0, y: -115, fs: 38, color: C_CASA.oroClaro, mono: true });

  // Barra baja verde: TESTAMENTO
  const bTest = svgEl('g', { transform: 'translate(125, 125)' }, g);
  svgEl('rect', { x: -85, y: -96, width: 170, height: 96, rx: 16, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 6 }, bTest);
  textoSvg(bTest, 'TESTAMENTO', { x: 0, y: -116, fs: 22, color: C_CASA.verdeClaro });
  textoSvg(bTest, '$', { x: 0, y: -32, fs: 46, color: C_CASA.blanco, mono: true });
  return { g, bJuicio, bTest };
}

function armarReversible(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Aro giratorio de actualización
  const aro = svgEl('g', {}, g);
  svgEl('circle', { cx: 0, cy: 0, r: 175, fill: 'none', stroke: C_CASA.verde, 'stroke-width': 12, 'stroke-dasharray': '110 42', 'stroke-linecap': 'round' }, aro);
  svgEl('polygon', { points: '175,-20 202,20 148,20', fill: C_CASA.verde }, aro);
  svgEl('polygon', { points: '-175,20 -202,-20 -148,-20', fill: C_CASA.verde }, aro);

  sombraPapel(g, -135, -96, 270, 192, 20, 6, 8);
  svgEl('rect', { x: -135, y: -96, width: 270, height: 192, rx: 20, fill: C_CASA.papel, stroke: C_CASA.verde, 'stroke-width': 6 }, g);
  textoSvg(g, 'REGLAS CLARAS', { x: 0, y: -34, fs: 24, color: C_CASA.tinta });
  svgEl('rect', { x: -112, y: -2, width: 224, height: 64, rx: 14, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, g);
  textoSvg(g, 'CAMBIABLE OK', { x: 0, y: 40, fs: 26, color: C_CASA.blanco });
  return { g, aro };
}

export const beat14 = montarBeatPlanoSecuencia({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[14].fondo,
  velos: { color: C_CASA.mentaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PASO 1: TESTAMENTO',
    palabraAcento: 'TESTAMENTO',
    colorAcento: C_CASA.verde,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'MENOS COSTO',
    fondo: C_CASA.verde,
    color: C_CASA.tinta,
  },
  transicion: transicionBeatNumero(14),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 1.75, amp: 0.06 },
        { t: 3.56, amp: 0.08 },
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 14, { semilla: 114 });
    const firma = armarFirmaTestamento(capas.heroe);
    const comp = armarComparativaCosto(capas.heroe);
    const rev = armarReversible(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, firma, comp, rev, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.55 s): Firma animada y sello notarial
    const q1Out = tramo(t, 2.38, 2.68, ease.in);
    ponerGrupo(o.firma.g, { x: mezcla(360, -380, q1Out), y: 595, op: 1 - q1Out });
    const qF = tramo(t, 0.45, 1.55, ease.out);
    o.firma.firma.setAttribute('stroke-dashoffset', String((360 * (1 - qF)).toFixed(1)));
    const qS = llegadaConPeso(tramo(t, 1.55, 1.98, ease.lineal), 0.18);
    o.firma.sello.setAttribute('transform', `translate(120, 78) scale(${mezcla(0.01, 1.0, qS).toFixed(3)})`);

    // SUB-ESCENA 2 (2.55 -> 4.95 s): Barras JUICIO $$$$$ vs TESTAMENTO $
    const q2In = llegadaConPeso(tramo(t, 2.52, 3.05, ease.lineal), 0.14);
    const q2Out = tramo(t, 4.78, 5.08, ease.in);
    ponerGrupo(o.comp.g, {
      x: 360,
      y: 615,
      op: tramo(t, 2.52, 2.70, ease.out) * (1 - q2Out),
    });
    o.comp.bJuicio.setAttribute('transform', `translate(-125, 125) scale(1, ${mezcla(0.05, 1.0, q2In).toFixed(3)})`);
    const qB2 = llegadaConPeso(tramo(t, 3.10, 3.60, ease.lineal), 0.16);
    o.comp.bTest.setAttribute('transform', `translate(125, 125) scale(1, ${mezcla(0.05, 1.0, qB2).toFixed(3)})`);

    // SUB-ESCENA 3 (4.95 -> 8.0 s): REGLAS CLARAS + CAMBIABLE girando continuamente
    const q3In = llegadaConPeso(tramo(t, 4.95, 5.45, ease.lineal), 0.14);
    ponerGrupo(o.rev.g, {
      x: 360,
      y: mezcla(860, 600, q3In),
      s: mezcla(0.72, 1.0, q3In),
      op: tramo(t, 4.95, 5.12, ease.out),
    });
    o.rev.aro.setAttribute('transform', `rotate(${((t - 5.0) * 65).toFixed(1)})`);

    o.anillo.poner(t, 3.56, { x: 485, y: 690, r0: 35, r1: 215, dur: 0.42, col: C_CASA.verde });
    o.fx.flash(t / duracion, { inicio: 3.54 / duracion, duracion: 0.04, color: '#D6FFE8' });
  },
});
