// beat_19 — «ENVÍALO HOY» · Pareja/familia articulada lanzando y recibiendo avión de compartir.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform,
  construirFondoCine, crearSelloImpacto, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETAS.banco.fondo1,
  velos: false,
  titular: { texto: 'ENVÍALO HOY', palabraAcento: 'HOY', color: '#FFFFFF', colorAcento: '#FFD93D' },
  bomba: { texto: 'GUARDA Y COMPARTE', fondo: '#1E5AA8', color: '#FFFFFF' },
  transicion: transicionActo(19),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'banco', 19);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const p1 = crearPersonajeComicArticulado(svgH, {
      camisa: '#1D4E89', exprInicial: 'feliz', rimColor: '#38E8FF', barba: true,
    });
    const p2 = crearPersonajeComicArticulado(svgH, {
      camisa: '#E07A5F', camisaSombra: '#9A3F2B', piel: '#EBB48A',
      pelo: '#3B2322', peloLargo: true, exprInicial: 'feliz', rimColor: '#FFD93D',
    });

    const gAvion = svgEl('g', {}, svgFr);
    svgEl('polygon', { points: '-68,22 78,-34 18,64 -12,24', fill: '#38E8FF', stroke: '#080B10', 'stroke-width': 6 }, gAvion);
    svgEl('line', { x1: -12, y1: 24, x2: 78, y2: -34, stroke: '#080B10', 'stroke-width': 4 }, gAvion);

    const sello = crearSelloImpacto(svgFr, 'GUARDA Y COMPARTE', { color: '#1E5AA8', w: 420, h: 74, fs: 28, borde: '#FFD93D' });

    return { fondo, fx, p1, p2, gAvion, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eP = entradaPop(t, 0.06, 0.36);
    const f = (t * 0.55) % 1;

    o.p1.actualizar(t, {
      x: 175, y: 540, s: 0.90 * eP, op: eP,
      expr: 'feliz', miradaX: 4, miradaY: -2,
      inclinacionTorso: 6 * Math.sin(f * Math.PI),
      hablando: t < duracion - 0.3,
    });
    // Brazo derecho realiza gesto limpio de lanzamiento en arco
    o.p1.brazoDer.ponerAngulos(-68 - Math.sin(f * Math.PI) * 32, -32, 0);
    o.p1.brazoDer.ponerPoseMano('abierta');
    o.p1.brazoIzq.ponerAngulos(14, 18, 0);

    o.p2.actualizar(t, {
      x: 545, y: 540, s: 0.90 * eP, flipX: -1, op: eP,
      expr: 'feliz', miradaX: 4, miradaY: -2,
    });
    // Saludo feliz recibiendo el mensaje
    o.p2.brazoDer.ponerAngulos(-86 + Math.sin(t * 7) * 14, -44, 0);
    o.p2.brazoDer.ponerPoseMano('abierta');
    o.p2.brazoIzq.ponerAngulos(14, 18, 0);

    const ax = 205 + f * 310;
    const ay = 400 - Math.sin(f * Math.PI) * 105;
    ponerTransform(o.gAvion, { x: ax, y: ay, s: 0.92, r: -14 + f * 24 });

    const eS = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.sello, { x: 360, y: 760 + Math.sin(t * 3) * 4, s: eS * (1 + pC * 0.04), op: eS });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#38E8FF', opacidadMax: 0.22 });
  },
});
