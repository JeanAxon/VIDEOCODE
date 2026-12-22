// beat_07 — «EL PERMISO MUERE» · Registro digital de hora en cajero + apagón de permiso + sello DEMANDA.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'EL PERMISO MUERE', palabraAcento: 'MUERE', color: '#FFFFFF', colorAcento: '#FF2A4B' },
  bomba: { texto: 'HORA GRABADA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(7),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 7);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Reloj de registro de cajero (arriba)
    const gRel = svgEl('g', {}, svgH);
    svgEl('rect', { x: -245, y: -76, width: 490, height: 152, rx: 22, fill: '#080B10', stroke: '#FF2A4B', 'stroke-width': 6 }, gRel);
    textoSeguro(gRel, 'REGISTRO DE CAJERO AUTOMÁTICO', { x: 0, y: -28, fs: 19, anchoMax: 450, color: '#FDA4AF' });
    const txtHora = textoSeguro(gRel, '03:14:22 PM', { x: 0, y: 38, fs: 58, anchoMax: 440, color: '#FFD93D' });

    // Tarjeta apagada con tache carmesí
    const gTar = svgEl('g', {}, svgH);
    svgEl('rect', { x: -175, y: -74, width: 350, height: 148, rx: 18, fill: '#334155', stroke: '#080B10', 'stroke-width': 6 }, gTar);
    textoSeguro(gTar, 'PERMISO APAGADO', { x: 0, y: 10, fs: 28, anchoMax: 310, color: '#E2E8F0' });
    const tache = svgEl('line', { x1: -190, y1: -78, x2: 190, y2: 78, stroke: '#FF1E42', 'stroke-width': 14, 'stroke-linecap': 'round' }, gTar);

    // Sello POSIBLE DEMANDA en frente
    const sello = crearSelloImpacto(svgFr, 'POSIBLE DEMANDA', { color: '#FF1E42', w: 380, h: 78, fs: 30 });

    return { fondo, fx, gRel, txtHora, gTar, tache, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eR = entradaPop(t, 0.08, 0.36);
    const seg = Math.floor(22 + t * 2) % 60;
    o.txtHora.textContent = `03:14:${String(seg).padStart(2, '0')} PM`;
    ponerTransform(o.gRel, { x: 360, y: 405 + Math.sin(t * 2.2) * 5, s: (0.98 + pC * 0.04) * eR, op: eR });

    const eT = entradaPop(t, 0.25, 0.38);
    ponerTransform(o.gTar, { x: 360, y: 605, s: eT, r: Math.sin(t * 2) * 1.4, op: eT });
    o.tache.setAttribute('opacity', t > 0.65 ? '1' : '0');

    const eS = ease.back(tramo(t, tBomba - 0.1, tBomba + 0.22));
    ponerTransform(o.sello, { x: 360, y: 745 + (1 - eS) * -80, s: 1.3 - 0.3 * eS, r: -4, op: eS });
    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.12), { color: '#FF2A4B', opacidadMax: 0.3 });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.45), { color: '#FFD93D' });
  },
});
