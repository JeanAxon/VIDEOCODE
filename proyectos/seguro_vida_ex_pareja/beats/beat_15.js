// beat_15 — «PASO 1: LISTA» · Pluma dorada física recorre y palomea en vivo
// cada uno de los 4 lugares en la libreta (stroke-dashoffset real en cada check).
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETAS.menta.fondo1,
  velos: false,
  titular: { texto: 'PASO 1: LISTA', palabraAcento: 'PASO 1', color: '#111827', colorAcento: '#15803D', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'ANOTA TUS 4 LUGARES', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(15),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'menta', 15);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    const filas = [
      '1. SEGURO DE VIDA',
      '2. SEGURO DEL TRABAJO',
      '3. CUENTAS BANCARIAS',
      '4. FONDO DE RETIRO',
    ].map((txt, i) => {
      const y = 440 + i * 108;
      const g = svgEl('g', { transform: `translate(360, ${y})` }, cam.g);
      crearTarjetaCine(g, { w: 560, h: 92, fondo: '#0F2E24', borde: '#22C55E', rx: 16 });
      svgEl('rect', { x: -250, y: -22, width: 44, height: 44, rx: 10, fill: '#052E16', stroke: '#22C55E', 'stroke-width': 4 }, g);
      // Palomita dibujada en vivo con stroke-dashoffset
      const check = svgEl('path', {
        d: 'M-240,0 L-230,12 L-214,-12',
        fill: 'none', stroke: '#4ADE80', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'stroke-dasharray': 50, 'stroke-dashoffset': 50,
      }, g);
      textoSeguro(g, txt, { x: -186, y: 9, fs: 25, anchoMax: 430, color: '#FFFFFF', ancla: 'start' });
      return { g, check, y };
    });

    // Pluma dorada animada que viaja de fila en fila marcando cada check!
    const gPluma = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -7, y: -90, width: 14, height: 78, rx: 6, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 4, transform: 'rotate(28)' }, gPluma);
    svgEl('polygon', { points: '-6,-12 6,-12 0,4', fill: '#0F172A', stroke: '#080B10', 'stroke-width': 3, transform: 'rotate(28)' }, gPluma);

    return { fondo, fx, cam, filas, gPluma };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const paso = (duracion - 1.2) / 4;
    let plumaY = 440;

    o.filas.forEach((f, i) => {
      const tIni = 0.25 + i * paso;
      const pCheck = ease.out(tramo(t, tIni, tIni + 0.45));
      f.check.setAttribute('stroke-dashoffset', (50 * (1 - pCheck)).toFixed(1));
      if (t >= tIni) plumaY = mezcla(plumaY, f.y, ease.inOut(tramo(t, tIni - 0.2, tIni + 0.25)));
    });

    ponerTransform(o.gPluma, { x: 145 + Math.sin(t * 14) * 5, y: plumaY, s: 1.15 });
    o.cam.aplicar({ x: 360, y: mezcla(545, 585, ease.inOut(tramo(t, 0.2, duracion - 0.6))), zoom: 0.98 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
