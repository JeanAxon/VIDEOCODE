// beat_11 — «PARTE DE LA HERENCIA» · Fajo $20,000 partiéndose en dos: TU PARTE vs HERENCIA RECLAMABLE.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETAS.banco.fondo1,
  velos: false,
  titular: { texto: 'ENTRA A HERENCIA', palabraAcento: 'HERENCIA', color: '#FFFFFF', colorAcento: '#FFD93D' },
  bomba: { texto: 'SALDO DIVIDIDO', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(11),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'banco', 11);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Fajo superior $20,000 con línea de corte roja
    const gFajo = svgEl('g', {}, svgH);
    svgEl('rect', { x: -175, y: -70, width: 350, height: 140, rx: 20, fill: '#1B8A5A', stroke: '#FFD93D', 'stroke-width': 6 }, gFajo);
    textoSeguro(gFajo, '$20,000', { x: 0, y: 18, fs: 56, anchoMax: 300, color: '#FFFFFF' });
    const lineaCorte = svgEl('line', { x1: 0, y1: -92, x2: 0, y2: 92, stroke: '#FF2A4B', 'stroke-width': 10, 'stroke-dasharray': '16 10' }, gFajo);

    // Dos mitades abajo (capa frente)
    const gIzq = crearTarjetaCine(svgFr, { w: 286, h: 190, fondo: '#0F172A', borde: '#22C55E', rx: 20 });
    textoSeguro(gIzq, 'TU PARTE', { x: 0, y: -22, fs: 26, anchoMax: 245, color: '#FFFFFF' });
    textoSeguro(gIzq, '50 %', { x: 0, y: 40, fs: 52, anchoMax: 245, color: '#22C55E' });

    const gDer = crearTarjetaCine(svgFr, { w: 286, h: 190, fondo: '#5B0E24', borde: '#FF4D5A', rx: 20 });
    textoSeguro(gDer, 'HERENCIA', { x: 0, y: -22, fs: 26, anchoMax: 245, color: '#FDA4AF' });
    textoSeguro(gDer, 'RECLAMABLE', { x: 0, y: 36, fs: 30, anchoMax: 245, color: '#FFD93D' });

    return { fondo, fx, gFajo, lineaCorte, gIzq, gDer };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eF = entradaPop(t, 0.08, 0.36);
    ponerTransform(o.gFajo, { x: 360, y: 410 + Math.sin(t * 2.5) * 5, s: (0.96 + pC * 0.04) * eF, op: eF });

    const pDiv = ease.back(tramo(t, tBomba - 0.18, tBomba + 0.22));
    o.lineaCorte.setAttribute('opacity', pDiv > 0.05 ? '1' : '0');
    ponerTransform(o.gIzq, { x: 196 - (1 - pDiv) * 80, y: 675 + Math.sin(t * 2.2) * 5, s: pDiv, r: -2, op: pDiv });
    ponerTransform(o.gDer, { x: 524 + (1 - pDiv) * 80, y: 675 + Math.cos(t * 2.2) * 5, s: pDiv * (1 + Math.sin(t * 6) * 0.025), r: 2, op: pDiv });

    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.12), { color: '#FF2A4B', opacidadMax: 0.26 });
  },
});
