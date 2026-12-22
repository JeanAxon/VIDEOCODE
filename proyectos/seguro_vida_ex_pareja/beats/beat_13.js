// beat_13 — «GASTOS NO ESPERAN» · Plano Secuencia de recibos cayendo sobre reloj acelerado ->
// Corte a Plano Medio tenso de confrontación familiar señalándose.
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'GASTOS NO ESPERAN', palabraAcento: 'ESPERAN', color: '#FFFFFF', colorAcento: '#FF1E42', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'PELEAS FAMILIARES', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(13),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 13);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgF = asegurarLienzoSvg(capas.frente, 'svg-frente');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Plano Secuencia): Reloj gigante acelerado + recibos cayendo con gravedad ===
    const gToma1 = svgEl('g', {}, cam.g);
    const gReloj = svgEl('g', { transform: 'translate(360, 520)' }, gToma1);
    svgEl('circle', { cx: 0, cy: 0, r: 120, fill: '#0F172A', stroke: '#FFD93D', 'stroke-width': 9 }, gReloj);
    const manecilla = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -86, stroke: '#FF2A4B', 'stroke-width': 8, 'stroke-linecap': 'round' }, gReloj);
    const recibos = ['RENTA · VENCE HOY', 'COMIDA', 'ESCUELA'].map((txt) => {
      const g = svgEl('g', {}, gToma1);
      svgEl('rect', { x: -165, y: -38, width: 330, height: 76, rx: 14, fill: '#FFFDF7', stroke: '#FF1E42', 'stroke-width': 6 }, g);
      textoSeguro(g, txt, { x: 0, y: 10, fs: 24, anchoMax: 290, color: '#DC2626' });
      return g;
    });

    // === TOMA 2 (Corte a Plano Medio tenso de confrontación familiar) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    const fam1 = crearPersonajeComicArticulado(gToma2, { camisa: '#1D4E89', exprInicial: 'enojado', rimColor: '#38E8FF', barba: true });
    const fam2 = crearPersonajeComicArticulado(gToma2, { camisa: '#B45309', camisaSombra: '#78350F', exprInicial: 'enojado', rimColor: '#FF2A4B' });

    const sello = crearSelloImpacto(svgF, 'DUELO + PLEITO', { color: '#FF1E42', w: 320, h: 60, fs: 26 });
    return { fondo, fx, cam, gToma1, manecilla, recibos, gToma2, fam1, fam2, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tCorte = Math.min(Math.max(tBomba - 0.35, duracion * 0.48), duracion - 1.5);

    if (t < tCorte) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');
      o.manecilla.setAttribute('transform', `rotate(${(t * 360).toFixed(1)})`);
      o.cam.aplicar({ x: 360, y: 545, zoom: mezcla(1.06, 0.96, tramo(t, 0, tCorte)) });
      o.recibos.forEach((r, i) => {
        const p = ease.back(tramo(t, 0.25 + i * 0.55, 0.75 + i * 0.55));
        ponerTransform(r, { x: 360, y: mezcla(180, 675 - i * 86, p), s: 1, r: (i - 1) * 4, op: p });
      });
      ponerTransform(o.sello, { x: 360, y: 816, s: 0, op: 0 });
    } else {
      // Corte seco a confrontación familiar!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      const p2 = ease.out(tramo(t, tCorte, duracion));
      o.cam.aplicar({ x: 360, y: 545, zoom: mezcla(0.98, 1.1, p2), t, tImpacto: tBomba });
      o.fam1.actualizar(t, { x: 185, y: 550, s: 0.96, expr: 'enojado', inclinacionTorso: 9, hablando: true });
      o.fam1.brazoDer.ponerAngulos(-62, -24 + Math.sin(t * 8) * 8, 0);
      o.fam1.brazoDer.ponerPoseMano('senala');
      o.fam1.brazoIzq.ponerAngulos(10, -12, 0);

      o.fam2.actualizar(t, { x: 535, y: 550, s: 0.96, flipX: -1, expr: 'enojado', inclinacionTorso: 9, hablando: true });
      o.fam2.brazoDer.ponerAngulos(-62, -24 + Math.cos(t * 8) * 8, 0);
      o.fam2.brazoDer.ponerPoseMano('senala');
      o.fam2.brazoIzq.ponerAngulos(10, -12, 0);

      const eS = ease.back(tramo(t, tCorte + 0.15, tCorte + 0.55));
      ponerTransform(o.sello, { x: 360, y: 816, s: eS, op: eS });
    }

    o.fx.flash(tramo(t, tCorte - 0.04, tCorte + 0.14), { color: '#FF1E42', opacidadMax: 0.32 });
  },
});
