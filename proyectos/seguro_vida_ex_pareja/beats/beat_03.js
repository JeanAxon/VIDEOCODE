// beat_03 — «OTRO NOMBRE» · 3 planos cinematográficos:
// Toma 1 (Contraplano asesora 0..32%): asesora hablando preocupada empujando el sobre.
// Toma 2 (Plano Secuencia Detalle sobre el cheque 32..70%): cheque $100,000 sale del sobre y trazo rojo encierra "EX NOVIA".
// Toma 3 (Primer Plano Emocional 70..100%): esposa en Close-Up en shock absoluto.
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearCirculoTrazo, montarCamaraBeat, montarNotificacionFintech, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETAS.durazno.fondo1,
  velos: false,
  titular: { texto: 'OTRO NOMBRE', palabraAcento: 'NOMBRE', color: '#111827', colorAcento: '#DC2626', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'CHEQUE PARA LA EX', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(3),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'durazno', 3);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Contraplano asesora) ===
    const gToma1 = svgEl('g', {}, cam.g);
    const asesora = crearPersonajeComicArticulado(gToma1, {
      camisa: '#0F172A', camisaSombra: '#020617',
      piel: '#F0C09E', pielSombra: '#BF8862',
      pelo: '#334155', rimColor: '#38E8FF',
      peloLargo: true, lentes: true, exprInicial: 'preocupado',
    });

    // === TOMA 2 (Plano Secuencia Detalle sobre el cheque saliendo del sobre) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    svgEl('rect', { x: 85, y: 610, width: 550, height: 155, rx: 16, fill: '#1E293B', stroke: '#080B10', 'stroke-width': 6 }, gToma2);
    const gCheque = svgEl('g', {}, gToma2);
    svgEl('rect', { x: -260, y: -128, width: 520, height: 250, rx: 18, fill: '#05070C', opacity: '0.45', transform: 'translate(10,14)' }, gCheque);
    svgEl('rect', { x: -260, y: -128, width: 520, height: 250, rx: 18, fill: '#ECFDF5', stroke: '#080B10', 'stroke-width': 7 }, gCheque);
    svgEl('rect', { x: -260, y: -128, width: 520, height: 54, rx: 14, fill: '#065F46' }, gCheque);
    textoSeguro(gCheque, 'CHEQUE DE SEGURO DE VIDA', { x: 0, y: -92, fs: 22, anchoMax: 470, color: '#FFFFFF' });
    textoSeguro(gCheque, 'PÁGUESE A LA ORDEN DE:', { x: -224, y: -32, fs: 16, anchoMax: 260, color: '#475569', ancla: 'start' });
    textoSeguro(gCheque, 'EX NOVIA (HACE 12 AÑOS)', { x: -224, y: 18, fs: 29, anchoMax: 450, color: '#DC2626', ancla: 'start' });
    textoSeguro(gCheque, '$100,000', { x: 224, y: 84, fs: 40, anchoMax: 200, color: '#065F46', ancla: 'end' });
    const circ = crearCirculoTrazo(gCheque, { rx: 224, ry: 36, color: '#FF1E42', grosor: 9 });
    circ.el.setAttribute('transform', 'translate(-4, 6)');

    // === TOMA 3 (Primer Plano Emocional de la esposa en shock) ===
    const gToma3 = svgEl('g', { opacity: '0' }, cam.g);
    const esposaCU = crearPersonajeComicArticulado(gToma3, {
      camisa: '#7C3AED', camisaSombra: '#4C1D95',
      piel: '#F5C4A1', pielSombra: '#C98A63',
      pelo: '#1F1426', rimColor: '#FF2A4B',
      peloLargo: true, exprInicial: 'shock',
    });

    const notif = montarNotificacionFintech(capas.frente, {
      app: 'ASEGURADORA',
      tiempo: 'hace 1 min',
      mensaje: 'Cheque emitido a Ex Pareja',
      monto: '$100,000',
      colorAcento: '#FF4D5A',
    });
    return { fondo, fx, cam, gToma1, asesora, gToma2, gCheque, circ, gToma3, esposaCU, notif };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tToma2 = duracion * 0.30;
    const tToma3 = Math.min(Math.max(tBomba + 1.0, duracion * 0.72), duracion - 1.2);

    if (t < tToma2) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');
      o.gToma3.setAttribute('opacity', '0');
      const p1 = ease.out(tramo(t, 0, tToma2));
      o.cam.aplicar({ x: 360, y: 530, zoom: mezcla(0.98, 1.06, p1), t, tImpacto: tBomba });
      o.asesora.actualizar(t, { x: 360, y: 525, s: 1.28, expr: 'preocupado', hablando: true, sudor: true });
      o.asesora.brazoDer.ponerAngulos(-24, 18, 0);
      o.asesora.brazoDer.ponerPoseMano('abierta');
      o.asesora.brazoIzq.ponerAngulos(12, -14, 0);
    } else if (t < tToma3) {
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      o.gToma3.setAttribute('opacity', '0');
      const pSale = ease.out(tramo(t, tToma2, tToma2 + 0.85));
      const pCirc = ease.inOut(tramo(t, tToma2 + 0.65, tToma3 - 0.15));
      // Plano secuencia siguiendo la línea del beneficiario en el cheque
      o.cam.aplicar({ x: mezcla(320, 385, pCirc), y: 545, zoom: mezcla(0.98, 1.15, pCirc), t, tImpacto: tBomba });
      ponerTransform(o.gCheque, { x: 360, y: mezcla(730, 545, pSale), s: 1.02, r: mezcla(5, -2, pSale) });
      o.circ.progreso(pCirc);
    } else {
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '0');
      o.gToma3.setAttribute('opacity', '1');
      const p3 = ease.out(tramo(t, tToma3, duracion));
      o.cam.aplicar({ x: 360, y: 520, zoom: mezcla(1.02, 1.14, p3), t, tImpacto: tBomba });
      o.esposaCU.actualizar(t, { x: 360, y: 540, s: 1.46, expr: 'shock', sudor: true, temblor: t < tToma3 + 0.45 ? 6 : 0 });
      o.esposaCU.poseManosALaCabeza(1);
    }

    o.notif.actualizar(t, tToma2 + 0.45);
    o.fx.flash(tramo(t, tToma2 - 0.04, tToma2 + 0.14), { color: '#FF1E42', opacidadMax: 0.35 });
    o.fx.lineasImpacto(tramo(t, tToma3, tToma3 + 0.4), { color: '#FFD93D' });
  },
});
