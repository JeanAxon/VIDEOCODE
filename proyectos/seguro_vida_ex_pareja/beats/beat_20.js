// beat_20 — «PROTEGE A TU FAMILIA» · Cierre ritual cálido con protagonista articulado + 3 pasos clave.
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETAS.solucion.fondo1,
  velos: false,
  titular: { texto: 'PROTEGE A TU FAMILIA', palabraAcento: 'FAMILIA', color: '#FFFFFF', colorAcento: '#22C55E', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'BENEFICIARIOS AL DÍA', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(20),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'solucion', 20);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const prota = crearPersonajeComicArticulado(svgH, {
      camisa: '#1D4E89', exprInicial: 'feliz', rimColor: '#22C55E', barba: true,
    });

    const pasos = ['1. 4 LUGARES', '2. SUSTITUTO', '3. MENORES'].map((txt) => {
      const g = svgEl('g', {}, svgFr);
      svgEl('rect', { x: -96, y: -52, width: 192, height: 104, rx: 18, fill: '#1B8A5A', stroke: '#FFD93D', 'stroke-width': 5 }, g);
      textoSeguro(g, txt, { x: 0, y: 9, fs: 22, anchoMax: 168, color: '#FFFFFF' });
      return g;
    });

    const sello = crearSelloImpacto(svgFr, 'FAMILIA BLINDADA', { color: '#14532D', w: 340, h: 62, fs: 25, borde: '#FFD93D' });
    return { fondo, fx, prota, pasos, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eP = entradaPop(t, 0.06, 0.36);

    o.prota.actualizar(t, { x: 360, y: 525, s: (0.96 + pC * 0.04) * eP, op: eP, expr: 'feliz', hablando: t < duracion - 0.35 });
    o.prota.brazoIzq.ponerAngulos(26, -20, 0);
    o.prota.brazoIzq.ponerPoseMano('abierta');
    o.prota.brazoDer.ponerAngulos(-26, 20, 0);
    o.prota.brazoDer.ponerPoseMano('abierta');

    o.pasos.forEach((c, i) => {
      const e = entradaPop(t, 0.25 + i * 0.35, 0.36);
      ponerTransform(c, { x: 145 + i * 215, y: 760, s: e, op: e });
    });

    const eS = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.sello, { x: 360, y: 392, s: eS, r: -2, op: eS });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
