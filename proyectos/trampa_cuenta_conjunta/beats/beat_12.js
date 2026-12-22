// beat_12 — «FAMILIAS ROTAS» · Personajes articulados: hijo cuidador en shock vs hermano y abogado con carpeta de demanda.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'FAMILIAS ROTAS', palabraAcento: 'ROTAS', color: '#FFFFFF', colorAcento: '#FF2A4B' },
  bomba: { texto: 'LLEGAN CON ABOGADO', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(12),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 12);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const grieta = svgEl('line', { x1: 318, y1: 245, x2: 318, y2: 820, stroke: '#FF2A4B', 'stroke-width': 8, 'stroke-dasharray': '22 14' }, svgH);

    const cuidador = crearPersonajeComicArticulado(svgH, {
      camisa: '#1D4E89', exprInicial: 'preocupado', rimColor: '#38E8FF', barba: true,
    });
    const lblIzq = textoSeguro(svgH, 'QUIEN LA CUIDÓ', { x: 165, y: 785, fs: 22, anchoMax: 250, color: '#7DD3FC' });

    const hermano = crearPersonajeComicArticulado(svgH, {
      camisa: '#475569', camisaSombra: '#1E293B', pelo: '#4A2C2A',
      exprInicial: 'enojado', rimColor: '#FF4D5A',
    });
    const abogado = crearPersonajeComicArticulado(svgH, {
      camisa: '#182026', camisaSombra: '#080B10', pelo: '#374151',
      exprInicial: 'neutro', lentes: true, corbata: true, rimColor: '#FFD93D',
    });
    // Carpeta de DEMANDA en la mano derecha del abogado
    const gCarpeta = svgEl('g', {}, abogado.socketManoDer);
    svgEl('rect', { x: -34, y: -24, width: 68, height: 50, rx: 7, fill: '#FEF3C7', stroke: '#080B10', 'stroke-width': 4 }, gCarpeta);
    svgEl('rect', { x: -24, y: -12, width: 48, height: 10, rx: 3, fill: '#FF1E42' }, gCarpeta);

    const lblDer = textoSeguro(svgH, 'HERMANOS + ABOGADO', { x: 525, y: 785, fs: 22, anchoMax: 300, color: '#FF8FA3' });
    const sello = crearSelloImpacto(svgFr, 'DEMANDA', { color: '#FF1E42', w: 280, h: 68, fs: 30 });

    return { fondo, fx, grieta, cuidador, hermano, abogado, lblIzq, lblDer, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eC = entradaPop(t, 0.06, 0.36);
    const pShock = ease.out(tramo(t, tBomba, tBomba + 0.5));

    o.cuidador.actualizar(t, {
      x: 165, y: 540, s: 0.90 * eC, op: eC,
      expr: t >= tBomba ? 'shock' : 'preocupado',
      sudor: true,
      miradaX: 4,
      temblor: t > tBomba && t < tBomba + 0.6 ? 5 : 0,
    });
    if (t >= tBomba) {
      o.cuidador.poseManosALaCabeza(pShock);
    } else {
      o.cuidador.poseRelajada(t);
    }

    const eDer = ease.back(tramo(t, tBomba - 0.35, tBomba + 0.1));
    o.hermano.actualizar(t, {
      x: 448 + (1 - eDer) * 180, y: 545, s: 0.84, flipX: -1, op: eDer,
      expr: 'enojado', inclinacionTorso: 7, miradaX: 4, hablando: t > tBomba,
    });
    o.hermano.brazoDer.ponerAngulos(-78, -32 + Math.sin(t * 8) * 10, 0);
    o.hermano.brazoDer.ponerPoseMano('senala');
    o.hermano.brazoIzq.ponerAngulos(14, 18, 0);

    o.abogado.actualizar(t, {
      x: 592 + (1 - eDer) * 220, y: 535, s: 0.88 + pC * 0.03, flipX: -1, op: eDer,
      expr: 'neutro', miradaX: 4,
    });
    o.abogado.brazoDer.apuntarA(148, 128);
    o.abogado.brazoDer.ponerPoseMano('puno');
    o.abogado.brazoIzq.ponerAngulos(12, 16, 0);

    const eS = ease.back(tramo(t, tBomba - 0.08, tBomba + 0.22));
    ponerTransform(o.sello, { x: 515, y: 382 + (1 - eS) * -60, s: 1.2 - 0.25 * eS, r: 5, op: eS });
    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.12), { color: '#FF1E42', opacidadMax: 0.32 });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.45), { color: '#FFD93D' });
  },
});
