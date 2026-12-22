// beat_10 — «LETRA O: SACA SOLO» · 1 sola llave vacía el 100 % sin avisar (billetes volando!).
import { ease, tramo, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearTarjetaCine, crearLlaveOro, entradaPop, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETAS.infografia.fondo3,
  velos: false,
  titular: { texto: 'CUENTA LETRA O', palabraAcento: 'O', color: '#FFFFFF', colorAcento: '#FF4D5A' },
  bomba: { texto: 'VACÍA EL 100 %', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(10),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'infografia', 10);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    // Tarjeta carmesí principal (textos 100 % holgados!)
    const gCard = crearTarjetaCine(svgH, { w: 636, h: 430, fondo: '#5B0E24', borde: '#FF4D5A', rx: 28 });
    svgEl('rect', { x: -286, y: -182, width: 120, height: 120, rx: 22, fill: '#FF4D5A', stroke: '#080B10', 'stroke-width': 5 }, gCard);
    textoSeguro(gCard, 'O', { x: -226, y: -96, fs: 86, anchoMax: 100, color: '#FFFFFF' });
    textoSeguro(gCard, 'TÚ  «O»  TU FAMILIAR', { x: -140, y: -134, fs: 34, anchoMax: 410, color: '#FFFFFF', ancla: 'start' });
    textoSeguro(gCard, 'CUALQUIERA SACA EL 100% SOLO', { x: -140, y: -92, fs: 21, anchoMax: 410, color: '#FDA4AF', ancla: 'start' });

    const ll1 = crearLlaveOro(svgFr, { color: '#FFD93D' });
    textoSeguro(gCard, '→', { x: -65, y: 78, fs: 54, anchoMax: 50, color: '#FFD93D' });

    const gRes = svgEl('g', {}, svgFr);
    svgEl('rect', { x: -158, y: -62, width: 316, height: 124, rx: 18, fill: '#0B132B', stroke: '#FFD93D', 'stroke-width': 4 }, gRes);
    textoSeguro(gRes, 'VACÍA EL 100%', { x: 0, y: -8, fs: 32, anchoMax: 280, color: '#FFD93D' });
    textoSeguro(gRes, 'SIN PEDIR PERMISO', { x: 0, y: 32, fs: 20, anchoMax: 280, color: '#FDA4AF' });

    // Billetes volando en capa frente
    const billetes = [];
    for (let i = 0; i < 4; i += 1) {
      const b = svgEl('g', {}, svgFr);
      svgEl('rect', { x: -46, y: -22, width: 92, height: 44, rx: 8, fill: '#22C55E', stroke: '#080B10', 'stroke-width': 3.5 }, b);
      textoSeguro(b, '$', { x: 0, y: 9, fs: 24, anchoMax: 40, color: '#080B10' });
      billetes.push(b);
    }

    textoSeguro(gCard, 'AQUÍ EXPLOTAN LOS PLEITOS FAMILIARES', { x: 0, y: 174, fs: 21, anchoMax: 580, color: '#FFD93D' });

    return { fondo, fx, gCard, ll1, gRes, billetes };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pC = tramo(t, 0, duracion);
    const eC = entradaPop(t, 0.06, 0.38);
    ponerTransform(o.gCard, { x: 360, y: 555, s: (0.96 + pC * 0.04) * eC, op: eC });

    const eL = entradaPop(t, 0.28, 0.36);
    ponerTransform(o.ll1, { x: 175, y: 615, s: 1.08 * eL, r: Math.sin(t * 4) * 12, op: eL });

    const eR = ease.back(tramo(t, tBomba - 0.15, tBomba + 0.2));
    ponerTransform(o.gRes, { x: 485, y: 615, s: eR * (1 + Math.sin(t * 5) * 0.025), op: eR });

    o.billetes.forEach((b, i) => {
      const f = ((t * 1.4 + i * 0.45) % 1.8) / 1.8;
      ponerTransform(b, {
        x: 360 + (i - 1.5) * 110 + Math.sin(t * 3 + i) * 24,
        y: 780 - f * 480,
        s: 0.85,
        r: (f * 360 - 180) * (i % 2 === 0 ? 1 : -1) * 0.25,
        op: t > tBomba - 0.1 ? Math.sin(f * Math.PI) : 0,
      });
    });

    o.fx.flash(tramo(t, tBomba - 0.05, tBomba + 0.12), { color: '#FF4D5A', opacidadMax: 0.28 });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.45), { color: '#FFD93D' });
  },
});
