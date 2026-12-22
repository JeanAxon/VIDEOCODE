// beat_15 — «PROBAR TU DINERO» · Protagonista abrumado + pila creciente de roles de pago, facturas y estados.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETAS.banco.fondo1,
  velos: false,
  titular: { texto: 'PROBAR TU DINERO', palabraAcento: 'PROBAR', color: '#FFFFFF', colorAcento: '#38E8FF' },
  bomba: { texto: 'AÑOS DE RECIBOS', fondo: '#1E5AA8', color: '#FFFFFF' },
  transicion: transicionActo(15),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'banco', 15);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Reloj de trámites girando (izquierda)
    const gReloj = svgEl('g', {}, svgH);
    svgEl('circle', { cx: 0, cy: 0, r: 96, fill: '#0F172A', stroke: '#FFD93D', 'stroke-width': 8 }, gReloj);
    svgEl('circle', { cx: 0, cy: 0, r: 80, fill: '#FFFDF7' }, gReloj);
    const aguja = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -56, stroke: '#FF1E42', 'stroke-width': 8, 'stroke-linecap': 'round' }, gReloj);
    svgEl('line', { x1: 0, y1: 0, x2: 36, y2: 14, stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gReloj);
    svgEl('circle', { cx: 0, cy: 0, r: 9, fill: '#080B10' }, gReloj);
    textoSeguro(gReloj, 'MESES', { x: 0, y: 132, fs: 24, anchoMax: 180, color: '#FFD93D' });

    const docsSpec = [
      { txt: 'ROLES DE PAGO', fill: '#FFFDF7', col: '#0B132B', rot: -4, y: 405 },
      { txt: 'FACTURAS', fill: '#FEF9C3', col: '#713F12', rot: 3, y: 540 },
      { txt: 'ESTADOS DE CUENTA', fill: '#E0F2FE', col: '#0C4A6E', rot: -2, y: 675 },
    ];
    const docs = docsSpec.map((d) => {
      const g = svgEl('g', {}, svgFr);
      svgEl('rect', { x: -165, y: -50, width: 330, height: 100, rx: 14, fill: '#05070C', opacity: '0.4', transform: 'translate(8,10)' }, g);
      svgEl('rect', { x: -165, y: -50, width: 330, height: 100, rx: 14, fill: d.fill, stroke: '#080B10', 'stroke-width': 5 }, g);
      textoSeguro(g, d.txt, { x: 0, y: 10, fs: 26, anchoMax: 290, color: d.col });
      return { g, ...d };
    });

    return { fondo, fx, gReloj, aguja, docs };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eR = entradaPop(t, 0.08, 0.36);
    ponerTransform(o.gReloj, { x: 175, y: 545 + Math.sin(t * 2.5) * 6, s: 0.96 * eR, op: eR });
    o.aguja.setAttribute('transform', `rotate(${(t * 160).toFixed(1)})`);

    o.docs.forEach((d, i) => {
      const e = entradaPop(t, 0.25 + i * 0.55, 0.38);
      ponerTransform(d.g, { x: 488, y: d.y + (1 - e) * -140 + Math.sin(t * 2.4 + i) * 5, s: (0.96 + pC * 0.04) * e, r: d.rot + Math.sin(t * 1.8 + i) * 1.2, op: e });
    });

    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#38E8FF', opacidadMax: 0.22 });
  },
});
