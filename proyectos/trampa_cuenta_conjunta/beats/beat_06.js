// beat_06 — «SOLO PERMISO» · Tarjeta adicional + escudo esmeralda 100 % TUYO.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETAS.solucion.fondo1,
  velos: false,
  titular: { texto: 'SOLO PERMISO', palabraAcento: 'PERMISO', color: '#FFFFFF', colorAcento: '#22C55E' },
  bomba: { texto: '100 % TUYO', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(6),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'solucion', 6);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Tarjeta adicional izquierda
    const gTar = svgEl('g', {}, svgH);
    svgEl('rect', { x: -150, y: -96, width: 300, height: 192, rx: 20, fill: '#05070C', opacity: '0.48', transform: 'translate(10,14)' }, gTar);
    svgEl('rect', { x: -150, y: -96, width: 300, height: 192, rx: 20, fill: '#1E3A5F', stroke: '#38E8FF', 'stroke-width': 6 }, gTar);
    svgEl('rect', { x: -120, y: -42, width: 58, height: 42, rx: 6, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 3 }, gTar);
    textoSeguro(gTar, 'TARJETA ADICIONAL', { x: 0, y: 58, fs: 22, anchoMax: 264, color: '#FFFFFF' });

    // Escudo esmeralda 100% TUYO (derecha, capa frente)
    const gEsc = svgEl('g', {}, svgFr);
    svgEl('path', { d: 'M0,-145 L132,-92 L132,22 C132,102 0,156 0,156 C0,156 -132,102 -132,22 L-132,-92 Z', fill: '#1B8A5A', stroke: '#FFD93D', 'stroke-width': 7 }, gEsc);
    textoSeguro(gEsc, '100%', { x: 0, y: -14, fs: 56, anchoMax: 210, color: '#FFFFFF' });
    textoSeguro(gEsc, 'TUYO', { x: 0, y: 34, fs: 30, anchoMax: 200, color: '#FFD93D' });
    textoSeguro(gEsc, 'DEUDAS AJENAS NO ENTRAN', { x: 0, y: 74, fs: 16, anchoMax: 190, color: '#D1FAE5' });

    return { fondo, fx, gTar, gEsc };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eT = entradaPop(t, 0.08, 0.4);
    ponerTransform(o.gTar, { x: 215, y: 560 + Math.sin(t * 2.5) * 7, s: 0.96 * eT, r: -4 + Math.sin(t * 1.8) * 1.5, op: eT });

    const eE = ease.back(tramo(t, tBomba - 0.25, tBomba + 0.18));
    const pulso = t > tBomba ? 1 + Math.sin((t - tBomba) * 5) * 0.04 : 1;
    ponerTransform(o.gEsc, { x: 510, y: 560 + Math.cos(t * 2.4) * 6, s: (0.4 + 0.6 * eE) * pulso * (1 + pC * 0.04), op: eE });
    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.12), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
