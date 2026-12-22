// beat_20 — «BLINDA TUS AHORROS» · Cierre ritual cálido con protagonista articulado presentando 3 pasos clave.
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
  titular: { texto: 'BLINDA TUS AHORROS', palabraAcento: 'BLINDA', color: '#FFFFFF', colorAcento: '#22C55E' },
  bomba: { texto: 'AHORROS PROTEGIDOS', fondo: '#1B8A5A', color: '#FFFFFF' },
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

    const candados = ['1. CONTRATO', '2. REGLA 90/10', '3. RECIBOS'].map((txt) => {
      const g = svgEl('g', {}, svgFr);
      svgEl('rect', { x: -96, y: -52, width: 192, height: 104, rx: 18, fill: '#1B8A5A', stroke: '#FFD93D', 'stroke-width': 5 }, g);
      textoSeguro(g, txt, { x: 0, y: 9, fs: 22, anchoMax: 168, color: '#FFFFFF' });
      return g;
    });

    const sello = crearSelloImpacto(svgFr, '3 PASOS CLAVE', { color: '#14532D', w: 320, h: 62, fs: 25, borde: '#FFD93D' });

    return { fondo, fx, prota, candados, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eP = entradaPop(t, 0.06, 0.36);

    o.prota.actualizar(t, {
      x: 360, y: 525, s: (0.96 + pC * 0.04) * eP, op: eP,
      expr: 'feliz', hablando: t < duracion - 0.35,
    });
    // Brazos abiertos presentando los 3 pasos con seguridad y ritmo cálido
    o.prota.brazoIzq.ponerAngulos(46 + Math.sin(t * 3.2) * 8, 38, 0);
    o.prota.brazoIzq.ponerPoseMano('abierta');
    o.prota.brazoDer.ponerAngulos(-46 - Math.cos(t * 3.2) * 8, -38, 0);
    o.prota.brazoDer.ponerPoseMano('abierta');

    o.candados.forEach((c, i) => {
      const e = entradaPop(t, 0.25 + i * 0.35, 0.36);
      ponerTransform(c, { x: 145 + i * 215, y: 760 + Math.sin(t * 2.6 + i) * 6, s: e, op: e });
    });

    const eS = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.sello, { x: 360, y: 392 + Math.sin(t * 3) * 4, s: eS * (1 + Math.sin(t * 5) * 0.025), r: -2, op: eS });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#22C55E', opacidadMax: 0.24 });
  },
});
