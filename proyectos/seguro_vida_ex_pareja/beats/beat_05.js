// beat_05 — «DE QUIÉN ES CULPA» · 3 planos cinematográficos:
// Toma 1 (Plano Secuencia General 0..34%): balanza física oscilando entre la Ex y Él.
// Toma 2 (Contraplano Primer Plano de la Ex 34..66%): ella feliz sosteniendo el cheque $$$.
// Toma 3 (Contraplano Primer Plano de Él 66..100%): él en shock con hojas de calendario volando.
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'DE QUIÉN ES CULPA', palabraAcento: 'CULPA', color: '#FFFFFF', colorAcento: '#FFD93D', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'DEBATE REAL', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(5),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 5);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgF = asegurarLienzoSvg(capas.frente, 'svg-frente');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Plano General con Balanza) ===
    const gToma1 = svgEl('g', {}, cam.g);
    const gBarra = svgEl('g', { transform: 'translate(360, 710)' }, gToma1);
    svgEl('polygon', { points: '-32,68 32,68 0,0', fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 5 }, gBarra);
    const gViga = svgEl('g', {}, gBarra);
    svgEl('rect', { x: -255, y: -12, width: 510, height: 24, rx: 10, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 5 }, gViga);
    const ex1 = crearPersonajeComicArticulado(gToma1, { camisa: '#DC2626', camisaSombra: '#7F1D1D', piel: '#F5C4A1', pielSombra: '#C98A63', pelo: '#3B2322', rimColor: '#FFD93D', peloLargo: true, exprInicial: 'feliz' });
    const el1 = crearPersonajeComicArticulado(gToma1, { camisa: '#1D4E89', camisaSombra: '#12263A', piel: '#F2B892', pielSombra: '#C4845C', pelo: '#141824', rimColor: '#38E8FF', barba: true, exprInicial: 'shock' });

    // === TOMA 2 (Contraplano Primer Plano de la Ex) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    const exCU = crearPersonajeComicArticulado(gToma2, { camisa: '#DC2626', camisaSombra: '#7F1D1D', piel: '#F5C4A1', pielSombra: '#C98A63', pelo: '#3B2322', rimColor: '#FFD93D', peloLargo: true, exprInicial: 'feliz' });
    const gCheq = svgEl('g', {}, exCU.socketManoDer);
    svgEl('rect', { x: -42, y: -22, width: 84, height: 44, rx: 8, fill: '#22C55E', stroke: '#080B10', 'stroke-width': 4.5 }, gCheq);
    textoSeguro(gCheq, '$100K', { x: 0, y: 8, fs: 20, anchoMax: 70, color: '#052E16' });
    textoSeguro(gToma2, '¿CULPA DE LA EX?', { x: 360, y: 790, fs: 34, anchoMax: 560, color: '#FF8FA3' });

    // === TOMA 3 (Contraplano Primer Plano de Él) ===
    const gToma3 = svgEl('g', { opacity: '0' }, cam.g);
    const elCU = crearPersonajeComicArticulado(gToma3, { camisa: '#1D4E89', camisaSombra: '#12263A', piel: '#F2B892', pielSombra: '#C4845C', pelo: '#141824', rimColor: '#38E8FF', barba: true, exprInicial: 'shock' });
    textoSeguro(gToma3, '¿O CULPA DE ÉL?', { x: 360, y: 790, fs: 34, anchoMax: 560, color: '#7DD3FC' });

    const selloVS = crearSelloImpacto(svgF, 'VS', { color: '#FFD93D', w: 88, h: 60, fs: 30, borde: '#080B10' });
    return { fondo, fx, cam, gToma1, gViga, ex1, el1, gToma2, exCU, gToma3, elCU, selloVS };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tT2 = duracion * 0.32;
    const tT3 = Math.min(Math.max(tBomba, duracion * 0.64), duracion - 1.3);

    if (t < tT2) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');
      o.gToma3.setAttribute('opacity', '0');
      const ang = Math.sin(t * 4) * 10;
      o.gViga.setAttribute('transform', `rotate(${ang.toFixed(2)})`);
      o.cam.aplicar({ x: 360, y: 550, zoom: 0.96 + tramo(t, 0, tT2) * 0.08 });
      o.ex1.actualizar(t, { x: 180, y: 520 - ang * 3, s: 0.88, expr: 'feliz', miradaX: 3 });
      o.ex1.poseRelajada(t);
      o.el1.actualizar(t, { x: 540, y: 520 + ang * 3, s: 0.88, flipX: -1, expr: 'shock', sudor: true });
      o.el1.poseManosALaCabeza(1);
      ponerTransform(o.selloVS, { x: 360, y: 525, s: 1 });
    } else if (t < tT3) {
      // Corte a Primer Plano de la Ex!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      o.gToma3.setAttribute('opacity', '0');
      const p2 = ease.out(tramo(t, tT2, tT3));
      o.cam.aplicar({ x: 360, y: 530, zoom: mezcla(1.0, 1.1, p2), t, tImpacto: tBomba });
      o.exCU.actualizar(t, { x: 340, y: 530, s: 1.34, expr: 'feliz', miradaX: 3 });
      o.exCU.brazoDer.ponerAngulos(-56 + Math.sin(t * 4) * 6, -34, 0);
      o.exCU.brazoDer.ponerPoseMano('puno');
      o.exCU.brazoIzq.ponerAngulos(10, -12, 0);
      ponerTransform(o.selloVS, { x: 360, y: 525, s: 0, op: 0 });
    } else {
      // Corte a Contraplano de Él en shock!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '0');
      o.gToma3.setAttribute('opacity', '1');
      const p3 = ease.out(tramo(t, tT3, duracion));
      o.cam.aplicar({ x: 360, y: 530, zoom: mezcla(1.0, 1.12, p3), t, tImpacto: tBomba });
      o.elCU.actualizar(t, { x: 360, y: 535, s: 1.36, expr: 'shock', sudor: true });
      o.elCU.poseManosALaCabeza(1);
      ponerTransform(o.selloVS, { x: 360, y: 525, s: 0, op: 0 });
    }

    o.fx.flash(tramo(t, tT3 - 0.04, tT3 + 0.14), { color: '#FFD93D', opacidadMax: 0.28 });
  },
});
