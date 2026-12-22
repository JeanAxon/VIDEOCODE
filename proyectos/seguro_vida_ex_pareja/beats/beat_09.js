// beat_09 — «TUS 4 PÓLIZAS» · Recorrido cinematográfico de cámara visitando 4 objetos físicos
// que se voltean en 3D simulado revelando "¿QUIÉN ESTÁ AQUÍ?".
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETAS.cielo.fondo1,
  velos: false,
  titular: { texto: 'TUS 4 PÓLIZAS', palabraAcento: '4', color: '#111827', colorAcento: '#2563EB', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'REVISA LAS 4', fondo: '#1E5AA8', color: '#FFFFFF' },
  transicion: transicionActo(9),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'cielo', 9);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    const items = [
      { x: 195, y: 495, n: '1', t: 'SEGURO DEL', s: 'TRABAJO', col: '#38E8FF' },
      { x: 525, y: 495, n: '2', t: 'CUENTA', s: 'BANCARIA', col: '#FFD93D' },
      { x: 195, y: 715, n: '3', t: 'FONDO DE', s: 'RETIRO', col: '#22C55E' },
      { x: 525, y: 715, n: '4', t: 'PÓLIZA DE', s: 'CRÉDITO', col: '#FF4D5A' },
    ].map((it) => {
      const g = svgEl('g', { transform: `translate(${it.x}, ${it.y})` }, cam.g);
      const gFlip = svgEl('g', {}, g);
      const gFrente = svgEl('g', {}, gFlip);
      crearTarjetaCine(gFrente, { w: 280, h: 192, fondo: '#0F172A', borde: it.col, rx: 20 });
      textoSeguro(gFrente, it.n, { x: -100, y: -42, fs: 34, anchoMax: 44, color: it.col });
      textoSeguro(gFrente, it.t, { x: 0, y: 6, fs: 24, anchoMax: 240, color: '#FFFFFF' });
      textoSeguro(gFrente, it.s, { x: 0, y: 42, fs: 28, anchoMax: 240, color: it.col });

      const gDorso = svgEl('g', { display: 'none' }, gFlip);
      crearTarjetaCine(gDorso, { w: 280, h: 192, fondo: '#450A0A', borde: '#FF1E42', rx: 20 });
      textoSeguro(gDorso, it.s, { x: 0, y: -32, fs: 24, anchoMax: 240, color: '#FFD93D' });
      textoSeguro(gDorso, '¿QUIÉN COBRA?', { x: 0, y: 24, fs: 24, anchoMax: 240, color: '#FFFFFF' });
      return { gFlip, gFrente, gDorso, x: it.x, y: it.y };
    });

    return { fondo, fx, cam, items };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const seg = duracion / 4.3;
    // Cámara visita cada cuadrante suavemente y al final abre al plano general
    const idx = Math.min(3, Math.floor(t / seg));
    const pAbre = ease.inOut(tramo(t, duracion - 1.1, duracion - 0.3));
    const target = o.items[idx];
    o.cam.aplicar({ x: mezcla(mezcla(360, target.x, 0.12), 360, pAbre),
      y: mezcla(mezcla(585, target.y, 0.14), 585, pAbre),
      zoom: mezcla(1.03, 0.96, pAbre), t, tImpacto: tBomba });

    o.items.forEach((it, i) => {
      const pFlip = ease.inOut(tramo(t, 0.35 + i * seg, 0.95 + i * seg));
      const cos = Math.cos(pFlip * Math.PI);
      const dorso = pFlip >= 0.5;
      it.gFrente.setAttribute('display', dorso ? 'none' : '');
      it.gDorso.setAttribute('display', dorso ? '' : 'none');
      it.gFlip.setAttribute('transform', `scale(${Math.max(0.06, Math.abs(cos)).toFixed(3)}, 1)`);
    });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#38E8FF', opacidadMax: 0.24 });
  },
});
