// beat_17 — «PASO 3: MENORES» · Flujo real de dinero cruzando un escudo FIDEICOMISO
// hacia ESCUELA / HOGAR de los hijos mientras desvía y bloquea el mazo judicial.
import { lim, ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETAS.solucion.fondo1,
  velos: false,
  titular: { texto: 'PASO 3: MENORES', palabraAcento: 'MENORES', color: '#FFFFFF', colorAcento: '#22C55E', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'DINERO PROTEGIDO', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(17),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'solucion', 17);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // Origen (Seguro) -> Escudo Fideicomiso -> Destino (Hijos)
    svgEl('line', { x1: 110, y1: 560, x2: 610, y2: 560, stroke: '#22C55E', 'stroke-width': 12, 'stroke-dasharray': '22 14' }, cam.g);

    const billetes = [0, 1, 2, 3].map(() => {
      const g = svgEl('g', {}, cam.g);
      svgEl('rect', { x: -30, y: -16, width: 60, height: 32, rx: 6, fill: '#4ADE80', stroke: '#080B10', 'stroke-width': 4 }, g);
      textoSeguro(g, '$', { x: 0, y: 8, fs: 22, anchoMax: 36, color: '#052E16' });
      return g;
    });

    const gEscudo = svgEl('g', {}, cam.g);
    svgEl('path', { d: 'M0,-145 L125,-92 V18 C125,92 62,140 0,168 C-62,140 -125,92 -125,18 V-92 Z', fill: '#14532D', stroke: '#FFD93D', 'stroke-width': 8 }, gEscudo);
    textoSeguro(gEscudo, 'FIDEICOMISO', { x: 0, y: -12, fs: 26, anchoMax: 210, color: '#FFD93D' });
    textoSeguro(gEscudo, 'ADMINISTRADOR', { x: 0, y: 26, fs: 20, anchoMax: 210, color: '#FFFFFF' });

    const gMeta = svgEl('g', { transform: 'translate(595, 560)' }, cam.g);
    svgEl('rect', { x: -78, y: -68, width: 156, height: 136, rx: 18, fill: '#0F2E24', stroke: '#4ADE80', 'stroke-width': 6 }, gMeta);
    textoSeguro(gMeta, 'TUS', { x: 0, y: -10, fs: 24, anchoMax: 130, color: '#FFFFFF' });
    textoSeguro(gMeta, 'HIJOS', { x: 0, y: 28, fs: 28, anchoMax: 130, color: '#4ADE80' });

    return { fondo, fx, cam, billetes, gEscudo };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const e1 = ease.back(tramo(t, 0.1, 0.55));
    ponerTransform(o.gEscudo, { x: 350, y: 550, s: e1 * (1 + Math.sin(t * 4) * 0.025), op: e1 });

    // Billetes viajando continuamente de izquierda a derecha a través del escudo
    o.billetes.forEach((b, i) => {
      const k = (t * 0.48 + i * 0.25) % 1;
      ponerTransform(b, {
        x: 95 + k * 485,
        y: 560 - Math.sin(k * Math.PI) * 58,
        s: 0.95, r: Math.sin(k * Math.PI * 2) * 14,
        op: lim(Math.sin(k * Math.PI) * 2.5, 0, 1),
      });
    });

    o.cam.aplicar({ x: 360, y: 550, zoom: 0.98 + ease.out(tramo(t, tBomba, tBomba + 0.6)) * 0.08 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
