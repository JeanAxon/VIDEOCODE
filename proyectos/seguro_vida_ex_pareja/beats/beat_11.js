// beat_11 — «DINERO CONGELADO» · Plano Secuencia de jaula de hielo + mazo ->
// Corte a Primer Plano de la Ex pareja girando la llave dorada frente a cámara!
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearMazoJuez, crearLlaveOro, montarCamaraBeat, montarNotificacionFintech, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETAS.infografia.fondo1,
  velos: false,
  titular: { texto: 'DINERO CONGELADO', palabraAcento: 'CONGELADO', color: '#FFFFFF', colorAcento: '#38E8FF', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'TUTOR = TU EX', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(11),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'infografia', 11);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Plano Secuencia): Jaula de hielo encerrando cheque + mazo judicial ===
    const gToma1 = svgEl('g', {}, cam.g);
    const gCheq = svgEl('g', { transform: 'translate(360, 585)' }, gToma1);
    svgEl('rect', { x: -135, y: -70, width: 270, height: 140, rx: 14, fill: '#ECFDF5', stroke: '#080B10', 'stroke-width': 6 }, gCheq);
    textoSeguro(gCheq, '$100,000', { x: 0, y: 14, fs: 40, anchoMax: 230, color: '#065F46' });

    const gJaula = svgEl('g', {}, gToma1);
    svgEl('rect', { x: -165, y: -135, width: 330, height: 270, rx: 20, fill: '#38E8FF', 'fill-opacity': '0.24', stroke: '#38E8FF', 'stroke-width': 7 }, gJaula);
    for (let x = -110; x <= 110; x += 55) {
      svgEl('line', { x1: x, y1: -135, x2: x, y2: 135, stroke: '#BAE6FD', 'stroke-width': 6 }, gJaula);
    }
    textoSeguro(gJaula, 'CONGELADO', { x: 0, y: 98, fs: 28, anchoMax: 270, color: '#FFFFFF' });
    const mazo = crearMazoJuez(gToma1);

    // === TOMA 2 (Corte a Primer Plano / Contraplano de la Ex con la llave dorada) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    const exCU = crearPersonajeComicArticulado(gToma2, {
      camisa: '#DC2626', camisaSombra: '#7F1D1D',
      piel: '#F5C4A1', pielSombra: '#C98A63',
      pelo: '#3B2322', rimColor: '#FFD93D',
      peloLargo: true, exprInicial: 'feliz',
    });
    const llave = crearLlaveOro(exCU.socketManoDer);
    ponerTransform(llave, { x: 14, y: 8, s: 0.85, r: -18 });
    textoSeguro(gToma2, 'ADMINISTRA TU EX', { x: 360, y: 790, fs: 34, anchoMax: 560, color: '#FFD93D' });

    const notif = montarNotificacionFintech(capas.frente, {
      app: 'CONTROL JUDICIAL',
      tiempo: 'ahora',
      mensaje: 'Tutor legal designado: Ex Pareja',
      monto: 'BLOQUEO',
      colorAcento: '#38E8FF',
    });

    return { fondo, fx, cam, gToma1, gJaula, mazo, gToma2, exCU, notif };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tCorte = Math.min(Math.max(tBomba, duracion * 0.58), duracion - 1.3);

    if (t < tCorte) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');
      const pJaula = ease.back(tramo(t, 0.25, 0.95));
      const pM = ease.in(tramo(t, tCorte - 0.65, tCorte - 0.1));
      o.cam.aplicar({ x: 360, y: 565, zoom: mezcla(0.95, 1.08, tramo(t, 0, tCorte)) });
      ponerTransform(o.gJaula, { x: 360, y: mezcla(210, 585, pJaula), s: 1 });
      ponerTransform(o.mazo, { x: 540, y: 455, s: 1.05, r: -55 + pM * 68, op: 1 });
    } else {
      // Corte seco a Primer Plano de la Ex girando la llave dorada!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      const p2 = ease.out(tramo(t, tCorte, duracion));
      o.cam.aplicar({ x: 360, y: 530, zoom: mezcla(1.02, 1.14, p2), t, tImpacto: tBomba });
      o.exCU.actualizar(t, { x: 340, y: 535, s: 1.36, expr: 'feliz', miradaX: 2 });
      o.exCU.brazoDer.ponerAngulos(-56 + Math.sin(t * 5) * 6, -34, 0);
      o.exCU.brazoDer.ponerPoseMano('puno');
      o.exCU.brazoIzq.ponerAngulos(10, -12, 0);
    }

    o.notif.actualizar(t, tCorte + 0.15);
    o.fx.flash(tramo(t, tCorte - 0.04, tCorte + 0.14), { color: '#38E8FF', opacidadMax: 0.3 });
  },
});
