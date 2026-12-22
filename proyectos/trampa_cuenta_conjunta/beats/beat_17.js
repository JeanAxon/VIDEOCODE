// beat_17 — «REGLA 90 / 10» · Bóveda grande 90 % solo a tu nombre + caja pequeña 10 % emergencias.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETAS.solucion.fondo1,
  velos: false,
  titular: { texto: 'REGLA 90 / 10', palabraAcento: '90 / 10', color: '#FFFFFF', colorAcento: '#FFD93D' },
  bomba: { texto: 'SEPARA TUS CUENTAS', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(17),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'solucion', 17);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Bóveda 90%
    const g90 = svgEl('g', {}, svgH);
    svgEl('rect', { x: -180, y: -215, width: 360, height: 430, rx: 26, fill: '#1B8A5A', stroke: '#FFD93D', 'stroke-width': 7 }, g90);
    svgEl('circle', { cx: 0, cy: -74, r: 84, fill: '#E6F4EC', stroke: '#080B10', 'stroke-width': 6 }, g90);
    textoSeguro(g90, '90%', { x: 0, y: -54, fs: 58, anchoMax: 144, color: '#1B8A5A' });
    textoSeguro(g90, 'SOLO A TU NOMBRE', { x: 0, y: 64, fs: 27, anchoMax: 320, color: '#FFFFFF' });
    svgEl('rect', { x: -140, y: 98, width: 280, height: 74, rx: 14, fill: '#14532D' }, g90);
    textoSeguro(g90, 'BENEFICIARIO DIRECTO', { x: 0, y: 130, fs: 20, anchoMax: 254, color: '#FFD93D' });
    textoSeguro(g90, 'O TESTAMENTO', { x: 0, y: 158, fs: 19, anchoMax: 254, color: '#D1FAE5' });

    // Caja 10% (capa frente)
    const g10 = svgEl('g', {}, svgFr);
    svgEl('rect', { x: -108, y: -120, width: 216, height: 240, rx: 22, fill: '#1E5AA8', stroke: '#38E8FF', 'stroke-width': 6 }, g10);
    textoSeguro(g10, '10%', { x: 0, y: -28, fs: 60, anchoMax: 180, color: '#FFD93D' });
    textoSeguro(g10, 'CUENTA CHICA', { x: 0, y: 32, fs: 24, anchoMax: 188, color: '#FFFFFF' });
    textoSeguro(g10, 'EMERGENCIAS', { x: 0, y: 66, fs: 21, anchoMax: 188, color: '#BAE6FD' });

    return { fondo, fx, g90, g10 };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const e90 = entradaPop(t, 0.08, 0.4);
    ponerTransform(o.g90, { x: 242, y: 555 + Math.sin(t * 2.2) * 5, s: (0.96 + pC * 0.04) * e90, op: e90 });

    const e10 = ease.back(tramo(t, tBomba - 0.2, tBomba + 0.2));
    ponerTransform(o.g10, { x: 562, y: 650 + Math.cos(t * 2.4) * 6, s: e10 * (1 + Math.sin(t * 5) * 0.03), r: 2, op: e10 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
