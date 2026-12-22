// beat_14 — «DEUDAS AJENAS» · Disparador #3: caen FISCO / DEMANDA / DIVORCIO y barrotes sobre tus ahorros.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'DEUDAS AJENAS', palabraAcento: 'AJENAS', color: '#FFFFFF', colorAcento: '#FF2A4B' },
  bomba: { texto: 'RETENCIÓN TOTAL', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(14),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 14);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const fichas = ['FISCO', 'DEMANDA', 'DIVORCIO'].map((txt) => {
      const g = svgEl('g', {}, svgH);
      svgEl('rect', { x: -98, y: -50, width: 196, height: 100, rx: 16, fill: '#FF1E42', stroke: '#FFFFFF', 'stroke-width': 4 }, g);
      textoSeguro(g, txt, { x: 0, y: 10, fs: 28, anchoMax: 168, color: '#FFFFFF' });
      return g;
    });

    // Bóveda con barrotes cayendo encima (capa frente)
    const gBov = crearTarjetaCine(svgH, { w: 540, h: 240, fondo: '#1E3A5F', borde: '#FF4D5A', rx: 24 });
    textoSeguro(gBov, 'TUS AHORROS', { x: 0, y: -22, fs: 44, anchoMax: 480, color: '#FFFFFF' });
    textoSeguro(gBov, 'RETENIDOS POR JUEZ', { x: 0, y: 36, fs: 28, anchoMax: 480, color: '#FFD93D' });

    const gRejas = svgEl('g', {}, svgFr);
    for (let i = -2; i <= 2; i += 1) {
      svgEl('rect', { x: i * 95 - 8, y: -120, width: 16, height: 240, rx: 4, fill: '#94A3B8', stroke: '#080B10', 'stroke-width': 3 }, gRejas);
    }

    return { fondo, fx, fichas, gBov, gRejas };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);

    o.fichas.forEach((f, i) => {
      const e = entradaPop(t, 0.15 + i * 0.45, 0.34);
      ponerTransform(f, { x: 145 + i * 215, y: 375 + (1 - e) * -120 + Math.sin(t * 3 + i) * 5, s: e, r: (i - 1) * 3, op: e });
    });

    const eB = entradaPop(t, 0.1, 0.35);
    ponerTransform(o.gBov, { x: 360, y: 665, s: (0.96 + pC * 0.04) * eB, op: eB });

    // Barrotes metálicos caen con impacto en tBomba
    const pR = ease.back(tramo(t, tBomba - 0.12, tBomba + 0.18));
    ponerTransform(o.gRejas, { x: 360, y: 665 + (1 - pR) * -280, s: 0.96 + pC * 0.04, op: pR > 0.02 ? 0.85 : 0 });
    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.12), { color: '#FF1E42', opacidadMax: 0.34 });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.45), { color: '#FFD93D' });
  },
});
