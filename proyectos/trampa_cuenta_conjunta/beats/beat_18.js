// beat_18 — «HOJA DE FIRMAS» · Lupa escaneando la hoja de firmas + 3 checks verdes de respaldo.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETAS.infografia.fondo1,
  velos: false,
  titular: { texto: 'HOJA DE FIRMAS', palabraAcento: 'FIRMAS', color: '#FFFFFF', colorAcento: '#38E8FF' },
  bomba: { texto: 'TU ÚNICO ESCUDO', fondo: '#1E5AA8', color: '#FFFFFF' },
  transicion: transicionActo(18),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'infografia', 18);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const gDoc = crearTarjetaCine(svgH, { w: 420, h: 460, fondo: '#FFFDF7', borde: '#38E8FF', rx: 22 });
    textoSeguro(gDoc, 'HOJA DE FIRMAS', { x: 0, y: -162, fs: 30, anchoMax: 370, color: '#0B132B' });
    svgEl('line', { x1: -160, y1: -136, x2: 160, y2: -136, stroke: '#CBD5E0', 'stroke-width': 5 }, gDoc);

    const filas = ['1. TIPO DE CUENTA', '2. COMPROBANTES', '3. BENEFICIARIOS'].map((txt, i) => {
      const g = svgEl('g', {}, gDoc);
      const y = -82 + i * 96;
      svgEl('rect', { x: -168, y: y - 34, width: 336, height: 68, rx: 14, fill: '#E6F4EC', stroke: '#1B8A5A', 'stroke-width': 4 }, g);
      textoSeguro(g, txt, { x: 0, y: y + 9, fs: 24, anchoMax: 306, color: '#14532D' });
      return g;
    });

    // Lupa viva en capa frente recorriendo las 3 filas
    const gLupa = svgEl('g', {}, svgFr);
    svgEl('circle', { cx: 0, cy: 0, r: 82, fill: '#38E8FF', 'fill-opacity': '0.28', stroke: '#FFD93D', 'stroke-width': 11 }, gLupa);
    svgEl('line', { x1: 60, y1: 60, x2: 132, y2: 132, stroke: '#FFD93D', 'stroke-width': 20, 'stroke-linecap': 'round' }, gLupa);

    return { fondo, fx, gDoc, filas, gLupa };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eD = entradaPop(t, 0.06, 0.36);
    ponerTransform(o.gDoc, { x: 315, y: 560, s: (0.96 + pC * 0.04) * eD, op: eD });

    o.filas.forEach((f, i) => {
      const e = entradaPop(t, 0.35 + i * 0.55, 0.34);
      f.setAttribute('opacity', e.toFixed(3));
    });

    const lx = 475 + Math.sin(t * 2.1) * 45;
    const ly = 455 + Math.cos(t * 1.7) * 95;
    ponerTransform(o.gLupa, { x: lx, y: ly, s: 1.0, r: Math.sin(t * 2) * 8 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#38E8FF', opacidadMax: 0.22 });
  },
});
