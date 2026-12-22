// beat_19 — «ENVÍALO HOY» · Pareja articulada compartiendo el video + avión de envío.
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
  fondo: PALETAS.cielo.fondo1,
  velos: false,
  titular: { texto: 'ENVÍALO HOY', palabraAcento: 'HOY', color: '#111827', colorAcento: '#2563EB', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'GUARDA Y COMPARTE', fondo: '#1E5AA8', color: '#FFFFFF' },
  transicion: transicionActo(19),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'cielo', 19);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const p1 = crearPersonajeComicArticulado(svgH, {
      camisa: '#1D4E89', exprInicial: 'feliz', rimColor: '#38E8FF', barba: true,
    });
    const p2 = crearPersonajeComicArticulado(svgH, {
      camisa: '#7C3AED', camisaSombra: '#4C1D95', piel: '#F5C4A1',
      pelo: '#1F1426', peloLargo: true, exprInicial: 'feliz', rimColor: '#FFD93D',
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
    const pVuelo = ease.inOut(tramo(t, 0.35, 1.85));

    o.p1.actualizar(t, { x: 175, y: 540, s: 0.9 * eP, op: eP, expr: 'feliz', miradaX: 4, hablando: t < duracion - 0.3 });
    o.p1.brazoDer.ponerAngulos(-48 - Math.sin(pVuelo * Math.PI) * 20, -24, 0);
    o.p1.brazoDer.ponerPoseMano('abierta');
    o.p1.brazoIzq.ponerAngulos(10, -12, 0);

    o.p2.actualizar(t, { x: 545, y: 540, s: 0.9 * eP, flipX: -1, op: eP, expr: 'feliz', miradaX: 4 });
    o.p2.brazoDer.ponerAngulos(-54, -28, 0);
    o.p2.brazoDer.ponerPoseMano('abierta');
    o.p2.brazoIzq.ponerAngulos(10, -12, 0);

    ponerTransform(o.gAvion, { x: 205 + pVuelo * 300, y: 400 - Math.sin(pVuelo * Math.PI) * 90, s: 0.92, r: -14 + pVuelo * 22 });
    const eS = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.sello, { x: 360, y: 760, s: eS, op: eS });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { color: '#38E8FF', opacidadMax: 0.22 });
  },
});
