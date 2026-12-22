// beat_10 — «HIJO MENOR» · Plano Secuencia de entrega -> Corte a Plano Detalle Contrapicado
// del cheque gigante cayendo pesado frente al niño pequeño.
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETAS.papel.fondo1,
  velos: false,
  titular: { texto: 'HIJO MENOR', palabraAcento: 'MENOR', color: '#111827', colorAcento: '#DC2626', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'ERROR #2', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(10),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'papel', 10);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgF = asegurarLienzoSvg(capas.frente, 'svg-frente');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Plano Secuencia General): Padre entregando cheque al hijo ===
    const gToma1 = svgEl('g', {}, cam.g);
    const padre = crearPersonajeComicArticulado(gToma1, { camisa: '#1D4E89', exprInicial: 'feliz', rimColor: '#38E8FF', barba: true });
    const hijo = crearPersonajeComicArticulado(gToma1, { camisa: '#22C55E', camisaSombra: '#15803D', exprInicial: 'feliz', rimColor: '#FFD93D' });
    const gCheq1 = svgEl('g', {}, gToma1);
    svgEl('rect', { x: -105, y: -48, width: 210, height: 96, rx: 12, fill: '#ECFDF5', stroke: '#080B10', 'stroke-width': 6 }, gCheq1);
    textoSeguro(gCheq1, '$100,000', { x: 0, y: 10, fs: 30, anchoMax: 186, color: '#065F46' });

    // === TOMA 2 (Corte a Plano Contrapicado: cheque gigante cayendo pesado frente al niño) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    const gCheqGig = svgEl('g', {}, gToma2);
    svgEl('rect', { x: -255, y: -120, width: 510, height: 240, rx: 20, fill: '#ECFDF5', stroke: '#FF1E42', 'stroke-width': 8 }, gCheqGig);
    textoSeguro(gCheqGig, '$100,000', { x: 0, y: -14, fs: 62, anchoMax: 450, color: '#065F46' });
    textoSeguro(gCheqGig, 'BLOQUEADO PARA MENORES', { x: 0, y: 58, fs: 24, anchoMax: 450, color: '#DC2626' });

    const sello = crearSelloImpacto(svgF, 'PASA LO CONTRARIO', { color: '#FF1E42', w: 360, h: 62, fs: 25 });
    return { fondo, fx, cam, gToma1, padre, hijo, gCheq1, gToma2, gCheqGig, sello };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tCorte = Math.min(Math.max(tBomba, duracion * 0.58), duracion - 1.3);

    if (t < tCorte) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');
      const pPasa = ease.inOut(tramo(t, 0.25, tCorte - 0.15));
      o.cam.aplicar({ x: mezcla(330, 395, pPasa), y: 545, zoom: mezcla(0.95, 1.06, pPasa), t, tImpacto: tBomba });
      o.padre.actualizar(t, { x: 195, y: 490, s: 0.92, expr: 'feliz', inclinacionTorso: 8 * pPasa });
      o.padre.brazoDer.ponerAngulos(-32 - pPasa * 16, -24, 0);
      o.padre.brazoDer.ponerPoseMano('puno');
      o.padre.brazoIzq.ponerAngulos(10, -12, 0);
      o.hijo.actualizar(t, { x: 520, y: 550, s: 0.68, flipX: -1, expr: 'feliz' });
      o.hijo.brazoDer.ponerAngulos(-34, -22, 0);
      o.hijo.brazoDer.ponerPoseMano('abierta');
      o.hijo.brazoIzq.ponerAngulos(10, -12, 0);
      ponerTransform(o.gCheq1, { x: mezcla(305, 445, pPasa), y: 585, s: 0.96 });
      ponerTransform(o.sello, { x: 360, y: 816, s: 0, op: 0 });
    } else {
      // Corte seco a Plano Detalle Contrapicado del cheque gigante cayendo!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      const pCae = ease.back(tramo(t, tCorte, tCorte + 0.55));
      o.cam.aplicar({ x: 360, y: 555, zoom: mezcla(0.98, 1.1, tramo(t, tCorte, duracion)) });
      ponerTransform(o.gCheqGig, { x: 360, y: mezcla(260, 560, pCae), s: 1, r: -4 });
      ponerTransform(o.sello, { x: 360, y: 816, s: pCae, op: pCae });
    }

    o.fx.flash(tramo(t, tCorte - 0.04, tCorte + 0.14), { color: '#FF1E42', opacidadMax: 0.34 });
  },
});
