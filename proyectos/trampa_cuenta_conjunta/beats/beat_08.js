// beat_08 — «LETRA Y: DOS FIRMAS» · Explicación visual cristalina: TÚ + TU FAMILIAR (2 llaves obligatorias).
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, crearLlaveOro, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETAS.infografia.fondo1,
  velos: false,
  titular: { texto: 'CUENTA LETRA Y', palabraAcento: 'Y', color: '#FFFFFF', colorAcento: '#38E8FF' },
  bomba: { texto: 'EXIGE 2 FIRMAS', fondo: '#1E5AA8', color: '#FFFFFF' },
  transicion: transicionActo(8),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'infografia', 8);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Tarjeta principal azul eléctrico
    const gCard = crearTarjetaCine(svgH, { w: 636, h: 430, fondo: '#102542', borde: '#38E8FF', rx: 28 });
    svgEl('rect', { x: -286, y: -182, width: 120, height: 120, rx: 22, fill: '#38E8FF', stroke: '#080B10', 'stroke-width': 5 }, gCard);
    textoSeguro(gCard, 'Y', { x: -226, y: -96, fs: 86, anchoMax: 100, color: '#0B192C' });
    textoSeguro(gCard, 'TÚ  +  TU FAMILIAR', { x: -140, y: -134, fs: 34, anchoMax: 410, color: '#FFFFFF', ancla: 'start' });
    textoSeguro(gCard, 'EXIGE LAS DOS FIRMAS JUNTAS', { x: -140, y: -92, fs: 22, anchoMax: 410, color: '#7DD3FC', ancla: 'start' });

    // Diagrama animado: 2 llaves doradas entrando al candado doble
    const ll1 = crearLlaveOro(svgFr, { color: '#FFD93D' });
    const ll2 = crearLlaveOro(svgFr, { color: '#38E8FF', colorBorde: '#0284C7' });

    const gRes = svgEl('g', {}, svgFr);
    svgEl('rect', { x: -92, y: -56, width: 184, height: 112, rx: 18, fill: '#1B8A5A', stroke: '#FFFFFF', 'stroke-width': 4 }, gRes);
    textoSeguro(gRes, 'ABRE', { x: 0, y: 12, fs: 36, anchoMax: 160, color: '#FFFFFF' });

    textoSeguro(gCard, '+', { x: -85, y: 74, fs: 48, anchoMax: 40, color: '#38E8FF' });
    textoSeguro(gCard, '=', { x: 102, y: 74, fs: 48, anchoMax: 40, color: '#38E8FF' });
    textoSeguro(gCard, 'NINGUNO PUEDE SACAR DINERO SOLO', { x: 0, y: 174, fs: 22, anchoMax: 580, color: '#FFD93D' });

    return { fondo, fx, gCard, ll1, ll2, gRes };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eC = entradaPop(t, 0.06, 0.4);
    ponerTransform(o.gCard, { x: 360, y: 555, s: (0.96 + pC * 0.04) * eC, op: eC });

    const eL1 = entradaPop(t, 0.3, 0.36);
    const eL2 = entradaPop(t, 0.55, 0.36);
    ponerTransform(o.ll1, { x: 175 + Math.sin(t * 3) * 6, y: 615, s: 0.92 * eL1, r: Math.sin(t * 2.5) * 6, op: eL1 });
    ponerTransform(o.ll2, { x: 365 - Math.sin(t * 3) * 6, y: 615, s: 0.92 * eL2, r: -Math.sin(t * 2.5) * 6, op: eL2 });

    const eR = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    const pulso = t > tBomba ? 1 + Math.sin((t - tBomba) * 6) * 0.04 : 1;
    ponerTransform(o.gRes, { x: 560, y: 615, s: eR * pulso, op: eR });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#38E8FF', opacidadMax: 0.22 });
  },
});
