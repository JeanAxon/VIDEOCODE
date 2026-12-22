// beat_13 — «EMBARGO EN VIDA» · Dos cotitulares articulados unidos por puente rojo 50/50.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETAS.infografia.fondo1,
  velos: false,
  titular: { texto: 'EMBARGO EN VIDA', palabraAcento: 'EN VIDA', color: '#FFFFFF', colorAcento: '#FF2A4B' },
  bomba: { texto: 'PRESUNCIÓN 50 / 50', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(13),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'infografia', 13);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const p1 = crearPersonajeComicArticulado(svgH, {
      camisa: '#1D4E89', exprInicial: 'preocupado', rimColor: '#38E8FF', barba: true,
    });
    const p2 = crearPersonajeComicArticulado(svgH, {
      camisa: '#2F6F4E', camisaSombra: '#1A432E', pelo: '#4A2C2A',
      exprInicial: 'neutro', rimColor: '#FF4D5A',
    });

    const gPuente = svgEl('g', {}, svgFr);
    svgEl('line', { x1: -155, y1: 0, x2: 155, y2: 0, stroke: '#FF2A4B', 'stroke-width': 14 }, gPuente);
    svgEl('rect', { x: -94, y: -38, width: 188, height: 76, rx: 14, fill: '#FF1E42', stroke: '#FFFFFF', 'stroke-width': 4 }, gPuente);
    textoSeguro(gPuente, '50% / 50%', { x: 0, y: 11, fs: 30, anchoMax: 164, color: '#FFFFFF' });

    const gCard = crearTarjetaCine(svgFr, { w: 580, h: 176, fondo: '#0F172A', borde: '#FFD93D', rx: 22 });
    textoSeguro(gCard, 'ANTE ACREEDORES Y JUECES', { x: 0, y: -26, fs: 23, anchoMax: 520, color: '#7DD3FC' });
    textoSeguro(gCard, 'TU DINERO = SU DINERO', { x: 0, y: 32, fs: 40, anchoMax: 520, color: '#FFD93D' });

    return { fondo, fx, p1, p2, gPuente, gCard };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const e1 = entradaPop(t, 0.08, 0.36);
    const pShock = ease.out(tramo(t, tBomba, tBomba + 0.5));

    o.p1.actualizar(t, {
      x: 160, y: 465, s: 0.84 * e1, op: e1,
      expr: t >= tBomba ? 'shock' : 'preocupado',
      sudor: t >= tBomba,
      miradaX: 4,
    });
    if (t >= tBomba) {
      o.p1.poseManosALaCabeza(pShock);
    } else {
      o.p1.brazoDer.ponerAngulos(-48, -32, 0);
      o.p1.brazoDer.ponerPoseMano('abierta');
      o.p1.brazoIzq.ponerAngulos(14, 18, 0);
    }

    o.p2.actualizar(t, {
      x: 560, y: 465, s: 0.84 * e1, flipX: -1, op: e1,
      expr: 'neutro', miradaX: 3,
    });
    o.p2.brazoDer.ponerAngulos(-38 + Math.sin(t * 4) * 8, -46, 0);
    o.p2.brazoDer.ponerPoseMano('abierta');
    o.p2.brazoIzq.ponerAngulos(38, 46, 0);

    const eP = ease.back(tramo(t, 0.45, 0.85));
    ponerTransform(o.gPuente, { x: 360, y: 455, sx: eP, sy: eP * (1 + Math.sin(t * 6) * 0.04), op: eP });

    const eC = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.gCard, { x: 360, y: 715 + Math.sin(t * 2.4) * 5, s: (0.96 + pC * 0.04) * eC, op: eC });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#FF2A4B', opacidadMax: 0.25 });
  },
});
