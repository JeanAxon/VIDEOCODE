// beat_16 — «BENEFICIARIO DIRECTO» · La opción limpia en ventanilla: 0 % acceso en vida, cobra directo si faltas.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETAS.solucion.fondo1,
  velos: false,
  titular: { texto: 'BENEFICIARIO DIRECTO', palabraAcento: 'BENEFICIARIO', color: '#FFFFFF', colorAcento: '#22C55E' },
  bomba: { texto: '0 % ACCESO EN VIDA', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(16),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'solucion', 16);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const gCard = crearTarjetaCine(svgH, { w: 580, h: 460, fondo: '#FFFDF7', borde: '#22C55E', rx: 26 });
    svgEl('rect', { x: -290, y: -230, width: 580, height: 86, rx: 20, fill: '#1B8A5A' }, gCard);
    textoSeguro(gCard, 'BENEFICIARIO DIRECTO', { x: 0, y: -176, fs: 32, anchoMax: 520, color: '#FFFFFF' });

    const gRow1 = svgEl('g', {}, svgFr);
    svgEl('rect', { x: -245, y: -62, width: 490, height: 124, rx: 18, fill: '#E6F4EC', stroke: '#1B8A5A', 'stroke-width': 5 }, gRow1);
    textoSeguro(gRow1, 'EN VIDA: 0 % ACCESO', { x: 0, y: -10, fs: 30, anchoMax: 450, color: '#14532D' });
    textoSeguro(gRow1, 'SUS DEUDAS NO TE TOCAN', { x: 0, y: 32, fs: 22, anchoMax: 450, color: '#1B8A5A' });

    const gRow2 = svgEl('g', {}, svgFr);
    svgEl('rect', { x: -245, y: -62, width: 490, height: 124, rx: 18, fill: '#FEF9C3', stroke: '#080B10', 'stroke-width': 5 }, gRow2);
    textoSeguro(gRow2, 'SI FALTAS: COBRA DIRECTO', { x: 0, y: -10, fs: 29, anchoMax: 450, color: '#0B132B' });
    textoSeguro(gRow2, '(SEGÚN LEY DE TU REGIÓN)', { x: 0, y: 32, fs: 21, anchoMax: 450, color: '#92400E' });

    return { fondo, fx, gCard, gRow1, gRow2 };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eC = entradaPop(t, 0.06, 0.36);
    ponerTransform(o.gCard, { x: 360, y: 555, s: (0.96 + pC * 0.04) * eC, op: eC });

    const e1 = entradaPop(t, 0.35, 0.38);
    ponerTransform(o.gRow1, { x: 360, y: 515 + Math.sin(t * 2.4) * 4, s: e1, op: e1 });

    const e2 = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.gRow2, { x: 360, y: 675 + Math.cos(t * 2.4) * 4, s: e2 * (1 + Math.sin(t * 5) * 0.025), op: e2 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
