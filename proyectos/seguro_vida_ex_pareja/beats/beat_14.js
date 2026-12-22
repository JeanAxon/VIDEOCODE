// beat_14 — «CINCO MINUTOS» · Barra de progreso de 30 AÑOS llenándose en verde ->
// se vacía en 1 segundo hacia "PERSONA EQUIVOCADA" junto a un cronómetro de 5 MIN!
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETAS.cielo.fondo1,
  velos: false,
  titular: { texto: 'CINCO MINUTOS', palabraAcento: 'MINUTOS', color: '#111827', colorAcento: '#EA580C', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'NO LO DEJES PASAR', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(14),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'cielo', 14);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // Medidor de 30 años de esfuerzo
    textoSeguro(cam.g, '30 AÑOS DE ESFUERZO', { x: 360, y: 405, fs: 28, anchoMax: 560, color: '#38E8FF' });
    svgEl('rect', { x: 80, y: 428, width: 560, height: 64, rx: 16, fill: '#0F172A', stroke: '#38E8FF', 'stroke-width': 5 }, cam.g);
    const barra = svgEl('rect', { x: 90, y: 438, width: 0, height: 44, rx: 10, fill: '#22C55E' }, cam.g);

    // Cronómetro de 5 minutos girando abajo
    const gCrono = svgEl('g', { transform: 'translate(215, 650)' }, cam.g);
    svgEl('circle', { cx: 0, cy: 0, r: 84, fill: '#0F172A', stroke: '#FFD93D', 'stroke-width': 8 }, gCrono);
    const aguja = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -60, stroke: '#FFD93D', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCrono);
    textoSeguro(gCrono, '5 MIN', { x: 0, y: 42, fs: 24, anchoMax: 120, color: '#FFFFFF' });

    // Destino rojo a la derecha que absorbe la barra!
    const gDest = svgEl('g', { transform: 'translate(505, 650)' }, cam.g);
    svgEl('rect', { x: -135, y: -82, width: 270, height: 164, rx: 20, fill: '#450A0A', stroke: '#FF1E42', 'stroke-width': 6 }, gDest);
    textoSeguro(gDest, 'PERSONA', { x: 0, y: -12, fs: 28, anchoMax: 230, color: '#FFD93D' });
    textoSeguro(gDest, 'EQUIVOCADA', { x: 0, y: 30, fs: 28, anchoMax: 230, color: '#FFFFFF' });

    return { fondo, fx, cam, barra, aguja, gDest };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pLlena = ease.out(tramo(t, 0.2, tBomba - 0.6));
    const pVacia = ease.in(tramo(t, tBomba, tBomba + 0.9));
    const ancho = 540 * pLlena * (1 - pVacia);
    o.barra.setAttribute('width', ancho.toFixed(1));
    o.barra.setAttribute('fill', t >= tBomba ? '#FF1E42' : '#22C55E');

    o.aguja.setAttribute('transform', `rotate(${(t * 210).toFixed(1)})`);
    ponerTransform(o.gDest, { x: 505, y: 650, s: 0.94 + pVacia * 0.14 });
    o.cam.aplicar({ x: mezcla(360, 415, pVacia), y: 555, zoom: mezcla(0.96, 1.12, pVacia), t, tImpacto: tBomba });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FFD93D', opacidadMax: 0.28 });
  },
});
