// beat_01 — Gancho H3 cinematográfico (Plano Secuencia + Corte a Plano Detalle Macro):
// Toma 1 (Plano Secuencia 0..60%): protagonista sostiene Acta de Boda y Testamento -> ambos se tachan y caen con gravedad.
// Toma 2 (Corte a Plano Detalle Macro 60..100%): encuadre cerrado inclinado sobre la póliza donde un trazo rojo encierra "EX PAREJA".
import {
  lim, ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearCirculoTrazo, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETAS.papel.fondo1,
  velos: false,
  titular: { texto: 'TU EX COBRA TODO', palabraAcento: 'EX', color: '#111827', colorAcento: '#DC2626', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'UN SOLO PAPEL DECIDE', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(1),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'papel', 1);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Plano Secuencia): Protagonista + Acta de Boda + Testamento + Póliza al fondo ===
    const gToma1 = svgEl('g', {}, cam.g);
    const gPolizaFondo = svgEl('g', { transform: 'translate(465, 550) scale(0.82)' }, gToma1);
    svgEl('rect', { x: -175, y: -200, width: 350, height: 400, rx: 18, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 7 }, gPolizaFondo);
    svgEl('rect', { x: -175, y: -200, width: 350, height: 60, rx: 14, fill: '#1E3A5F' }, gPolizaFondo);
    textoSeguro(gPolizaFondo, 'SEGURO DE VIDA', { x: 0, y: -162, fs: 24, anchoMax: 310, color: '#FFFFFF' });
    svgEl('rect', { x: -145, y: -60, width: 290, height: 72, rx: 12, fill: '#FFE4E6', stroke: '#FF1E42', 'stroke-width': 5 }, gPolizaFondo);
    textoSeguro(gPolizaFondo, 'EX PAREJA', { x: 0, y: -14, fs: 32, anchoMax: 250, color: '#991B1B' });

    const prota = crearPersonajeComicArticulado(gToma1, {
      camisa: '#1D4E89', camisaSombra: '#12263A',
      piel: '#F2B892', pielSombra: '#C4845C',
      pelo: '#141824', rimColor: '#FF2A4B',
      barba: true, exprInicial: 'preocupado',
    });

    const gActa = svgEl('g', {}, gToma1);
    svgEl('rect', { x: -64, y: -76, width: 128, height: 152, rx: 12, fill: '#FFFDF7', stroke: '#FFD93D', 'stroke-width': 5 }, gActa);
    svgEl('circle', { cx: -14, cy: -18, r: 18, fill: 'none', stroke: '#FFD93D', 'stroke-width': 6 }, gActa);
    svgEl('circle', { cx: 14, cy: -18, r: 18, fill: 'none', stroke: '#F59E0B', 'stroke-width': 6 }, gActa);
    textoSeguro(gActa, 'BODA', { x: 0, y: 38, fs: 22, anchoMax: 108, color: '#0F172A' });
    const xBoda = svgEl('path', { d: 'M-48,-52 L48,52 M48,-52 L-48,52', stroke: '#FF1E42', 'stroke-width': 10, 'stroke-linecap': 'round' }, gActa);

    const gTest = svgEl('g', {}, gToma1);
    svgEl('rect', { x: -64, y: -76, width: 128, height: 152, rx: 12, fill: '#FEF3C7', stroke: '#080B10', 'stroke-width': 5 }, gTest);
    textoSeguro(gTest, 'TESTA-', { x: 0, y: -12, fs: 20, anchoMax: 108, color: '#0F172A' });
    textoSeguro(gTest, 'MENTO', { x: 0, y: 16, fs: 20, anchoMax: 108, color: '#0F172A' });
    const xTest = svgEl('path', { d: 'M-48,-52 L48,52 M48,-52 L-48,52', stroke: '#FF1E42', 'stroke-width': 10, 'stroke-linecap': 'round' }, gTest);

    // === TOMA 2 (Corte a Plano Detalle Macro oblicuo de la póliza) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    const gMacro = svgEl('g', { transform: 'translate(360, 602) rotate(-3)' }, gToma2);
    svgEl('rect', { x: -270, y: -230, width: 540, height: 460, rx: 24, fill: '#05070C', opacity: '0.5', transform: 'translate(14,18)' }, gMacro);
    svgEl('rect', { x: -270, y: -230, width: 540, height: 460, rx: 24, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 8 }, gMacro);
    svgEl('rect', { x: -270, y: -230, width: 540, height: 74, rx: 20, fill: '#1E3A5F' }, gMacro);
    textoSeguro(gMacro, 'PÓLIZA DE SEGURO DE VIDA', { x: 0, y: -182, fs: 28, anchoMax: 480, color: '#FFFFFF' });
    textoSeguro(gMacro, 'ÚNICO BENEFICIARIO LEGAL:', { x: -225, y: -96, fs: 20, anchoMax: 440, color: '#475569', ancla: 'start' });
    svgEl('rect', { x: -230, y: -68, width: 460, height: 112, rx: 16, fill: '#FFE4E6', stroke: '#FF1E42', 'stroke-width': 6 }, gMacro);
    textoSeguro(gMacro, 'EX PAREJA', { x: 0, y: 4, fs: 52, anchoMax: 410, color: '#991B1B' });
    const circEx = crearCirculoTrazo(gMacro, { rx: 238, ry: 66, color: '#FF1E42', grosor: 11 });
    circEx.el.setAttribute('transform', 'translate(0, -12)');
    textoSeguro(gMacro, 'MONTO A COBRAR: 100%', { x: 0, y: 124, fs: 30, anchoMax: 450, color: '#0F172A' });
    textoSeguro(gMacro, 'PAPEL OLVIDADO · VIGENTE', { x: 0, y: 174, fs: 20, anchoMax: 450, color: '#DC2626' });

    return { fondo, fx, cam, gToma1, gToma2, prota, gActa, xBoda, gTest, xTest, circEx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tCaeBoda = duracion * 0.2;
    const tCaeTest = duracion * 0.44;
    const tCorteMacro = Math.min(Math.max(tBomba, duracion * 0.62), duracion - 1.35);

    if (t < tCorteMacro) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');

      const pBoda = ease.in(tramo(t, tCaeBoda, tCaeBoda + 0.6));
      const pTest = ease.in(tramo(t, tCaeTest, tCaeTest + 0.6));
      const pSeq = ease.inOut(tramo(t, 0, tCorteMacro));

      // Plano secuencia continuo haciendo dolly-in hacia el conflicto
      o.cam.aplicar({ x: mezcla(335, 395, pSeq), y: 550, zoom: mezcla(0.95, 1.08, pSeq), t, tImpacto: tBomba });

      o.prota.actualizar(t, {
        x: 205, y: 545, s: 0.92,
        expr: t >= tCaeTest ? 'shock' : 'preocupado',
        miradaX: 4, hablando: true, sudor: t >= tCaeTest,
      });
      o.prota.brazoIzq.ponerAngulos(28 - pBoda * 16, -20 + pBoda * 8, 0);
      o.prota.brazoIzq.ponerPoseMano('abierta');
      o.prota.brazoDer.ponerAngulos(-28 + pTest * 16, 20 - pTest * 8, 0);
      o.prota.brazoDer.ponerPoseMano('abierta');

      ponerTransform(o.gActa, {
        x: 118 - pBoda * 40, y: 445 + pBoda * pBoda * 520,
        s: 0.92, r: -10 - pBoda * 48, op: lim(1 - pBoda * 0.85, 0, 1),
      });
      o.xBoda.setAttribute('opacity', tramo(t, tCaeBoda - 0.2, tCaeBoda).toFixed(2));

      ponerTransform(o.gTest, {
        x: 295 + pTest * 35, y: 445 + pTest * pTest * 520,
        s: 0.92, r: 8 + pTest * 45, op: lim(1 - pTest * 0.85, 0, 1),
      });
      o.xTest.setAttribute('opacity', tramo(t, tCaeTest - 0.2, tCaeTest).toFixed(2));
    } else {
      // Corte seco a Plano Detalle Macro sobre la póliza con micro push-in tenso
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      const pM = ease.out(tramo(t, tCorteMacro, duracion));
      o.cam.aplicar({ x: 360, y: 555, zoom: mezcla(1.0, 1.12, pM), t, tImpacto: tBomba });
      o.circEx.progreso(ease.inOut(tramo(t, tCorteMacro + 0.1, tCorteMacro + 0.85)));
    }

    o.fx.flash(tramo(t, tCorteMacro - 0.04, tCorteMacro + 0.16), { color: '#FF1E42', opacidadMax: 0.36 });
    o.fx.lineasImpacto(tramo(t, tCorteMacro, tCorteMacro + 0.45), { color: '#FFD93D' });
  },
});
