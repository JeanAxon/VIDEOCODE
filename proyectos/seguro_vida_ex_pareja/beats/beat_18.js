// beat_18 — «REGLA DE REVISIÓN» · Ruleta/brújula de vida girando hacia cada uno de los 4 hitos
// (BODA, DIVORCIO, HIJO, EMPLEO) iluminando un check verde en cada parada.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETAS.menta.fondo1,
  velos: false,
  titular: { texto: 'REGLA DE REVISIÓN', palabraAcento: 'REVISIÓN', color: '#111827', colorAcento: '#D97706', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'ESA MISMA SEMANA', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(18),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'menta', 18);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // Aro central con aguja señaladora que gira de hito en hito
    svgEl('circle', { cx: 360, cy: 580, r: 86, fill: '#0F2E24', stroke: '#FFD93D', 'stroke-width': 6 }, cam.g);
    const aguja = svgEl('polygon', { points: '-12,10 12,10 0,-70', fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 3 }, cam.g);

    const hitos = [
      { x: 180, y: 455, t: 'BODA', col: '#FFD93D', ang: -45 },
      { x: 540, y: 455, t: 'DIVORCIO', col: '#FF4D5A', ang: 45 },
      { x: 540, y: 705, t: 'NUEVO EMPLEO', col: '#38E8FF', ang: 135 },
      { x: 180, y: 705, t: 'NUEVO HIJO', col: '#22C55E', ang: 225 },
    ].map((h) => {
      const g = svgEl('g', {}, cam.g);
      crearTarjetaCine(g, { w: 268, h: 124, fondo: '#0F2E24', borde: h.col, rx: 18 });
      textoSeguro(g, h.t, { x: 0, y: 10, fs: 26, anchoMax: 230, color: h.col });
      return { g, x: h.x, y: h.y, ang: h.ang };
    });

    return { fondo, fx, cam, aguja, hitos };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const seg = (duracion - 0.8) / 4;
    const idx = Math.min(3, Math.floor(t / seg));
    const angObjetivo = -45 + idx * 90;
    const pGiro = ease.out(tramo(t, idx * seg, idx * seg + 0.45));
    const angPrev = -45 + Math.max(0, idx - 1) * 90;
    const ang = angPrev + (angObjetivo - angPrev) * pGiro;
    ponerTransform(o.aguja, { x: 360, y: 580, s: 1, r: ang });

    o.hitos.forEach((h, i) => {
      const activo = i <= idx;
      const p = ease.back(tramo(t, i * seg, i * seg + 0.4));
      ponerTransform(h.g, { x: h.x, y: h.y, s: activo ? (i === idx ? 1.06 : 0.96) : 0.88 * p, op: Math.max(0.4, p) });
    });
    o.cam.aplicar({ x: 360, y: 550, zoom: 0.96 + ease.out(tramo(t, tBomba, tBomba + 0.5)) * 0.08 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#22C55E', opacidadMax: 0.22 });
  },
});
