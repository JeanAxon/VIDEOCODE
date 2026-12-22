// beat_12 — «CASILLA EN BLANCO» · Lupa recorre la casilla vacía -> cae el mazo ->
// pila creciente de expedientes judiciales aplasta el cheque!
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearMazoJuez, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETAS.durazno.fondo1,
  velos: false,
  titular: { texto: 'CASILLA EN BLANCO', palabraAcento: 'BLANCO', color: '#111827', colorAcento: '#DC2626', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'JUICIO DE HERENCIA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(12),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'durazno', 12);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    const gDoc = svgEl('g', { transform: 'translate(360, 560)' }, cam.g);
    svgEl('rect', { x: -210, y: -185, width: 420, height: 370, rx: 20, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 7 }, gDoc);
    textoSeguro(gDoc, 'BENEFICIARIO', { x: 0, y: -118, fs: 28, anchoMax: 360, color: '#0F172A' });
    svgEl('rect', { x: -165, y: -74, width: 330, height: 84, rx: 12, fill: '#F1F5F9', stroke: '#FF1E42', 'stroke-width': 5, 'stroke-dasharray': '12 10' }, gDoc);
    textoSeguro(gDoc, '( VACÍO )', { x: 0, y: -22, fs: 30, anchoMax: 280, color: '#94A3B8' });

    // Lupa inspeccionando la casilla vacía
    const gLupa = svgEl('g', {}, cam.g);
    svgEl('line', { x1: 38, y1: 38, x2: 88, y2: 88, stroke: '#92400E', 'stroke-width': 14, 'stroke-linecap': 'round' }, gLupa);
    svgEl('circle', { cx: 0, cy: 0, r: 52, fill: '#38E8FF', 'fill-opacity': '0.22', stroke: '#FFD93D', 'stroke-width': 8 }, gLupa);

    // Pila de 4 carpetas judiciales cayendo encima en Fase B/C
    const carpetas = ['EXPEDIENTE 1', 'EXPEDIENTE 2', 'JUICIO LARGO', 'MESES / AÑOS'].map((txt, i) => {
      const g = svgEl('g', {}, cam.g);
      svgEl('rect', { x: -175, y: -26, width: 350, height: 52, rx: 10, fill: i % 2 === 0 ? '#FEF3C7' : '#E2E8F0', stroke: '#080B10', 'stroke-width': 5 }, g);
      textoSeguro(g, txt, { x: 0, y: 8, fs: 20, anchoMax: 310, color: '#0F172A' });
      return g;
    });

    const mazo = crearMazoJuez(cam.g);
    return { fondo, fx, cam, gLupa, carpetas, mazo };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pLupa = ease.inOut(tramo(t, 0.2, tBomba - 0.4));
    const pM = ease.in(tramo(t, tBomba - 0.45, tBomba));

    o.cam.aplicar({ x: 360, y: 555, zoom: 0.96 + ease.out(tramo(t, tBomba, tBomba + 0.6)) * 0.1 });
    ponerTransform(o.gLupa, {
      x: mezcla(230, 465, pLupa),
      y: 525 + Math.sin(pLupa * Math.PI * 2) * 18,
      s: 1, op: t < tBomba ? 1 : 0,
    });
    ponerTransform(o.mazo, { x: 560, y: 515, s: 1.05, r: -60 + pM * 72, op: 1 });

    o.carpetas.forEach((c, i) => {
      const pC = ease.back(tramo(t, tBomba + i * 0.22, tBomba + 0.35 + i * 0.22));
      ponerTransform(c, { x: 360, y: mezcla(220, 705 - i * 48, pC), s: 1, r: (i - 1.5) * 2.5, op: pC });
    });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FF1E42', opacidadMax: 0.32 });
  },
});
