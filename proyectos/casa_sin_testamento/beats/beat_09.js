// beat_09 — «CONFIANZA SIN PAPEL» · Acto 3 (Modo Oscuro Stupy Doo).
// 0.0–3.0 s ("hijo de confianza la va a cuidar"): halo dorado de confianza + hijo cuidando la casita.
// 3.0–5.4 s ("y después la repartirá entre sus hermanos"): burbuja punteada de 3 partes iguales que ESTALLA.
// 5.4–8.2 s ("pero en el papel esa casa ya es solo suya"): sello 100 % SUYA encierra la casa en su caja personal.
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
  dibujarPersonaBusto,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarHaloConfianza(padre) {
  const g = grupoPapel(padre, 360, 595);
  svgEl('circle', { cx: 0, cy: -18, r: 190, fill: '#2B2314', stroke: C_CASA.oro, 'stroke-width': 6, 'stroke-dasharray': '14 10' }, g);
  dibujarPersonaBusto(g, { x: 0, y: -45, s: 1.45, camisa: C_CASA.verde, expresion: 'feliz' });
  // Aureola dorada
  svgEl('ellipse', { cx: 0, cy: -135, rx: 48, ry: 12, fill: 'none', stroke: C_CASA.oroClaro, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -170, y: 74, width: 340, height: 60, rx: 14, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'DE CONFIANZA', { x: 0, y: 114, fs: 30, color: C_CASA.blanco });
  return g;
}

function armarBurbujaReparto(padre) {
  const g = grupoPapel(padre, 360, 595);
  svgEl('rect', { x: -275, y: -156, width: 550, height: 312, rx: 32, fill: '#182433', stroke: C_CASA.azulClaro, 'stroke-width': 6, 'stroke-dasharray': '14 10' }, g);
  textoSvg(g, 'LA PROMESA DE PALABRA', { x: 0, y: -108, fs: 24, color: C_CASA.azulClaro });
  for (const [cx, lbl, col] of [[-160, '1/3', C_CASA.azul], [0, '1/3', C_CASA.verde], [160, '1/3', C_CASA.ambar]]) {
    svgEl('rect', { x: cx - 64, y: -62, width: 128, height: 156, rx: 16, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
    dibujarPersonaBusto(g, { x: cx, y: -10, s: 0.72, camisa: col, expresion: 'feliz' });
    textoSvg(g, lbl, { x: cx, y: 76, fs: 28, color: col, mono: true });
  }
  return g;
}

function armarRealidadPapel(padre) {
  const g = grupoPapel(padre, 360, 600);
  // Caja fuerte personal 100 % SUYA a la izquierda
  sombraPapel(g, -278, -162, 370, 326, 22, 8, 10);
  svgEl('rect', { x: -278, y: -162, width: 370, height: 326, rx: 22, fill: C_CASA.papel, stroke: C_CASA.carmesi, 'stroke-width': 7 }, g);
  const gMiniC = svgEl('g', { transform: 'translate(-92, -32) scale(0.72)' }, g);
  dibujarCasaBase(gMiniC, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  svgEl('rect', { x: -250, y: 74, width: 314, height: 64, rx: 14, fill: C_CASA.carmesi, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, '100 % SUYA', { x: -93, y: 117, fs: 34, color: C_CASA.blanco });

  // Hermanos fuera de la caja a la derecha (0 %)
  const gFuera = svgEl('g', { transform: 'translate(192, -10)' }, g);
  dibujarPersonaBusto(gFuera, { x: 0, y: -58, s: 0.92, camisa: C_CASA.gris, expresion: 'sorpresa' });
  dibujarPersonaBusto(gFuera, { x: 0, y: 68, s: 0.92, camisa: C_CASA.gris, expresion: 'sorpresa' });
  svgEl('rect', { x: -64, y: 132, width: 128, height: 42, rx: 10, fill: '#2B151B', stroke: C_CASA.carmesi, 'stroke-width': 4 }, gFuera);
  textoSvg(gFuera, '0 % PAPEL', { x: 0, y: 160, fs: 20, color: C_CASA.rojoClaro, mono: true });
  return { g, gFuera };
}

export const beat09 = montarBeatPlanoSecuencia({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[9].fondo,
  velos: { color: C_CASA.pergamino, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CONFIANZA SIN PAPEL',
    palabraAcento: 'SIN PAPEL',
    colorAcento: C_CASA.ambar,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: '100 % DE ÉL',
    fondo: C_CASA.carmesi,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(9),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 3.40, amp: 0.05 },
        { t: 5.82, amp: 0.09 },
      ],
      sacudidas: [[5.82, 0.18, 9]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 9, { semilla: 109 });
    const halo = armarHaloConfianza(capas.heroe);
    const burbuja = armarBurbujaReparto(capas.heroe);
    const realidad = armarRealidadPapel(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.carmesi, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, halo, burbuja, realidad, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 3.05 s): Hijo de confianza con aureola
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.58, ease.lineal), 0.12);
    const q1Out = tramo(t, 2.85, 3.15, ease.in);
    ponerGrupo(o.halo, {
      x: mezcla(360, -360, q1Out),
      y: 595 + Math.sin(t * 2.5) * 6,
      s: mezcla(0.84, 1.0, q1In),
      op: 1 - q1Out,
    });

    // SUB-ESCENA 2 (3.05 -> 5.55 s): Burbuja de promesa 1/3 1/3 1/3 que estalla
    const q2In = llegadaConPeso(tramo(t, 3.00, 3.45, ease.lineal), 0.14);
    const qPop = tramo(t, 5.30, 5.62, ease.in);
    ponerGrupo(o.burbuja, {
      x: 360,
      y: 595,
      s: mezcla(0.65, 1.0, q2In) * mezcla(1.0, 1.25, qPop),
      op: tramo(t, 3.00, 3.18, ease.out) * (1 - qPop),
    });

    // SUB-ESCENA 3 (5.55 -> 8.23 s): En el papel 100 % SUYA + hermanos fuera (0 %)
    const q3In = llegadaConPeso(tramo(t, 5.58, 6.08, ease.lineal), 0.16);
    ponerGrupo(o.realidad.g, {
      x: 360,
      y: mezcla(860, 600, q3In),
      s: mezcla(0.82, 1.0, q3In),
      op: tramo(t, 5.58, 5.75, ease.out),
    });
    const vibF = t > 6.1 ? Math.sin(t * 6) * 5 : 0;
    o.realidad.gFuera.setAttribute('transform', `translate(${(192 + vibF).toFixed(1)}, -10)`);

    o.anillo.poner(t, 5.82, { x: 265, y: 600, r0: 45, r1: 245, dur: 0.42, col: C_CASA.carmesi });
    o.fx.flash(t / duracion, { inicio: 5.80 / duracion, duracion: 0.04, color: '#FFE5E5' });
  },
});
