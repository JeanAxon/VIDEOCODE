// beat_09 — «BLOQUEO TOTAL» · Si falta 1 firma en cuenta Y, el banco congela el 100 % durante meses.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearLlaveOro, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETAS.infografia.fondo1,
  velos: false,
  titular: { texto: 'BLOQUEO TOTAL', palabraAcento: 'TOTAL', color: '#FFFFFF', colorAcento: '#38E8FF' },
  bomba: { texto: 'CONGELADA MESES', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(9),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'infografia', 9);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Llave 1 tachada (falta firma) + Llave 2 sola
    const ll1 = crearLlaveOro(svgH, { color: '#64748B', colorBorde: '#475569', tachada: true });
    const ll2 = crearLlaveOro(svgH, { color: '#FFD93D' });
    const lbl1 = textoSeguro(svgH, 'FALTA 1 FIRMA', { x: 185, y: 472, fs: 21, anchoMax: 220, color: '#FF8FA3' });
    const lbl2 = textoSeguro(svgH, 'NO ALCANZA SOLA', { x: 535, y: 472, fs: 21, anchoMax: 220, color: '#FFD93D' });

    // Bóveda atrapada en bloque de hielo cristalino (capa frente!)
    const gBov = svgEl('g', {}, svgFr);
    svgEl('rect', { x: -215, y: -125, width: 430, height: 250, rx: 28, fill: '#38E8FF', 'fill-opacity': '0.32', stroke: '#38E8FF', 'stroke-width': 7 }, gBov);
    svgEl('rect', { x: -175, y: -88, width: 350, height: 176, rx: 18, fill: '#0F172A', stroke: '#FFFFFF', 'stroke-width': 4 }, gBov);
    textoSeguro(gBov, 'CONGELADA', { x: 0, y: -12, fs: 42, anchoMax: 310, color: '#FFFFFF' });
    textoSeguro(gBov, 'MESES O AÑOS', { x: 0, y: 42, fs: 28, anchoMax: 310, color: '#FFD93D' });

    return { fondo, fx, ll1, ll2, lbl1, lbl2, gBov };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const e1 = entradaPop(t, 0.08, 0.35);
    ponerTransform(o.ll1, { x: 185, y: 395, s: 1.05 * e1, r: -10, op: e1 });
    ponerTransform(o.ll2, { x: 535, y: 395, s: 1.05 * e1, r: Math.sin(t * 9) * 10, op: e1 });

    const eB = ease.back(tramo(t, tBomba - 0.2, tBomba + 0.18));
    const shake = t > tBomba && t < tBomba + 0.4 ? Math.sin(t * 50) * 8 : 0;
    ponerTransform(o.gBov, { x: 360 + shake, y: 650 + Math.sin(t * 2) * 5, s: (0.5 + 0.5 * eB) * (1 + pC * 0.05), op: eB });
    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.14), { color: '#38E8FF', opacidadMax: 0.30 });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.45), { color: '#38E8FF' });
  },
});
