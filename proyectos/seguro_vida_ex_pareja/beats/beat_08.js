// beat_08 — «TRES LUGARES MÁS» · 3 puertas metálicas que se abren físicamente en secuencia
// revelando luz roja de alerta adentro, con cámara haciendo whip-pan suave de izq a der.
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETAS.durazno.fondo1,
  velos: false,
  titular: { texto: 'TRES LUGARES MÁS', palabraAcento: 'TRES', color: '#111827', colorAcento: '#EA580C', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'LA MISMA TRAMPA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(8),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'durazno', 8);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    const puertas = [
      { x: 155, n: '1', t: 'TRABAJO' },
      { x: 360, n: '2', t: 'BANCO' },
      { x: 565, n: '3', t: 'RETIRO' },
    ].map((p) => {
      const g = svgEl('g', { transform: `translate(${p.x}, 590)` }, cam.g);
      // Interior iluminado en rojo alarma
      svgEl('rect', { x: -84, y: -128, width: 168, height: 256, rx: 16, fill: '#450A0A', stroke: '#FF1E42', 'stroke-width': 6 }, g);
      textoSeguro(g, p.t, { x: 0, y: -12, fs: 24, anchoMax: 146, color: '#FFD93D' });
      textoSeguro(g, 'TRAMPA', { x: 0, y: 28, fs: 20, anchoMax: 146, color: '#FCA5A5' });
      // Hoja de puerta metálica que se abre en bisagra (pivote en borde izq -84)
      const gHoja = svgEl('g', { transform: 'translate(-84, 0)' }, g);
      svgEl('rect', { x: 0, y: -128, width: 168, height: 256, rx: 14, fill: '#1E293B', stroke: '#38E8FF', 'stroke-width': 6 }, gHoja);
      textoSeguro(gHoja, p.n, { x: 84, y: 22, fs: 72, anchoMax: 120, color: '#38E8FF' });
      svgEl('circle', { cx: 144, cy: 0, r: 9, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 3 }, gHoja);
      return { gHoja };
    });

    return { fondo, fx, cam, puertas };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pPan = ease.inOut(tramo(t, 0.3, duracion - 0.6));
    o.cam.aplicar({ x: mezcla(295, 425, pPan), y: 565, zoom: 1.04, t, tImpacto: tBomba });

    o.puertas.forEach((pt, i) => {
      const pAbre = ease.back(tramo(t, 0.6 + i * 0.95, 1.3 + i * 0.95));
      const sx = Math.max(0.08, 1 - pAbre * 0.88);
      pt.gHoja.setAttribute('transform', `translate(-84, 0) scale(${sx.toFixed(3)}, 1)`);
    });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FFD93D', opacidadMax: 0.24 });
  },
});
