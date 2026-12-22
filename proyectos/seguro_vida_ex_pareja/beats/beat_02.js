// beat_02 — «LA ASEGURADORA» · 3 planos cinematográficos reales:
// Toma 1 (Plano Secuencia 0..34%): esposa llegando al escritorio con el acta.
// Toma 2 (Corte a Plano Cenital / Top-Down 34..66%): vista desde arriba del escritorio con acta, teclado y pantalla pasando a rojo.
// Toma 3 (Corte a Primer Plano / Contraplano 66..100%): rostro grande de la asesora iluminado de rojo quedándose helada!
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, montarNotificacionFintech, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETAS.banco.fondo1,
  velos: false,
  titular: { texto: 'LA ASEGURADORA', palabraAcento: 'ASEGURADORA', color: '#FFFFFF', colorAcento: '#38E8FF', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'SE QUEDÓ HELADA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(2),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'banco', 2);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // === TOMA 1 (Plano Secuencia General): Esposa y Asesora en oficina ===
    const gToma1 = svgEl('g', {}, cam.g);
    const esposa = crearPersonajeComicArticulado(gToma1, {
      camisa: '#7C3AED', camisaSombra: '#4C1D95',
      piel: '#F5C4A1', pielSombra: '#C98A63',
      pelo: '#1F1426', rimColor: '#38E8FF',
      peloLargo: true, exprInicial: 'preocupado',
    });
    const asesora1 = crearPersonajeComicArticulado(gToma1, {
      camisa: '#0F172A', camisaSombra: '#020617',
      piel: '#F0C09E', pielSombra: '#BF8862',
      pelo: '#334155', rimColor: '#FFD93D',
      peloLargo: true, lentes: true, exprInicial: 'neutro',
    });
    svgEl('rect', { x: 14, y: 638, width: 692, height: 180, rx: 18, fill: '#3B1E12', stroke: '#080B10', 'stroke-width': 7 }, gToma1);
    const gActa1 = svgEl('g', {}, gToma1);
    svgEl('rect', { x: -64, y: -38, width: 128, height: 76, rx: 10, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 5 }, gActa1);
    textoSeguro(gActa1, 'ACTA BODA', { x: 0, y: 8, fs: 18, anchoMax: 110, color: '#0F172A' });

    // === TOMA 2 (Corte a Plano Cenital / Top-Down del escritorio!) ===
    const gToma2 = svgEl('g', { opacity: '0' }, cam.g);
    svgEl('rect', { x: 30, y: 270, width: 660, height: 550, rx: 24, fill: '#4A2511', stroke: '#080B10', 'stroke-width': 8 }, gToma2);
    // Teclado visto desde arriba
    svgEl('rect', { x: 190, y: 540, width: 340, height: 112, rx: 14, fill: '#1E293B', stroke: '#080B10', 'stroke-width': 5 }, gToma2);
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        svgEl('rect', { x: 208 + c * 39, y: 556 + r * 30, width: 30, height: 20, rx: 4, fill: '#64748B' }, gToma2);
      }
    }
    // Acta vista desde arriba deslizándose
    const gActaTop = svgEl('g', {}, gToma2);
    svgEl('rect', { x: -120, y: -84, width: 240, height: 168, rx: 12, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 5 }, gActaTop);
    textoSeguro(gActaTop, 'ACTA DE MATRIMONIO', { x: 0, y: -30, fs: 18, anchoMax: 210, color: '#1E3A5F' });
    svgEl('line', { x1: -85, y1: 6, x2: 85, y2: 6, stroke: '#94A3B8', 'stroke-width': 6 }, gActaTop);
    svgEl('line', { x1: -85, y1: 36, x2: 45, y2: 36, stroke: '#CBD5E1', 'stroke-width': 6 }, gActaTop);

    // Monitor visto desde arriba/ángulo alto mostrando la carga -> ALERTA ROJA (debajo de bomba)
    const gMonTop = svgEl('g', { transform: 'translate(360, 445)' }, gToma2);
    svgEl('rect', { x: -220, y: -88, width: 440, height: 176, rx: 16, fill: '#0F172A', stroke: '#38E8FF', 'stroke-width': 6 }, gMonTop);
    const panTop = svgEl('rect', { x: -204, y: -72, width: 408, height: 144, rx: 10, fill: '#091426' }, gMonTop);
    textoSeguro(gMonTop, 'EXPEDIENTE SEGURO #409', { x: 0, y: -32, fs: 22, anchoMax: 370, color: '#94A3B8' });
    const barra = svgEl('rect', { x: -165, y: -6, width: 0, height: 22, rx: 6, fill: '#38E8FF' }, gMonTop);
    const txtRed = textoSeguro(gMonTop, 'BENEFICIARIO: OTRO NOMBRE', { x: 0, y: 48, fs: 24, anchoMax: 380, color: '#FF2A4B' });

    // === TOMA 3 (Corte a Primer Plano / Contraplano del rostro de la asesora helada!) ===
    const gToma3 = svgEl('g', { opacity: '0' }, cam.g);
    // Resplandor rojo desde abajo (luz del monitor en su cara)
    svgEl('ellipse', { cx: 360, cy: 760, rx: 320, ry: 220, fill: '#FF1E42', opacity: '0.28' }, gToma3);
    const asesoraCU = crearPersonajeComicArticulado(gToma3, {
      camisa: '#0F172A', camisaSombra: '#020617',
      piel: '#F0C09E', pielSombra: '#BF8862',
      pelo: '#334155', rimColor: '#FF2A4B',
      peloLargo: true, lentes: true, exprInicial: 'shock',
    });

    const notif = montarNotificacionFintech(capas.frente, {
      app: 'SISTEMA DE PÓLIZAS',
      tiempo: 'ahora',
      mensaje: 'Beneficiario registrado: OTRO NOMBRE',
      monto: 'ALERTA',
      colorAcento: '#FF4D5A',
    });

    return {
      fondo, fx, cam, gToma1, esposa, asesora1, gActa1,
      gToma2, gActaTop, panTop, barra, txtRed,
      gToma3, asesoraCU, notif,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tToma2 = duracion * 0.34;
    const tToma3 = Math.min(Math.max(tBomba, duracion * 0.64), duracion - 1.3);

    if (t < tToma2) {
      o.gToma1.setAttribute('opacity', '1');
      o.gToma2.setAttribute('opacity', '0');
      o.gToma3.setAttribute('opacity', '0');

      const p = ease.inOut(tramo(t, 0, tToma2));
      // Plano secuencia haciendo dolly-in suave sobre la llegada
      o.cam.aplicar({ x: mezcla(330, 365, p), y: 550, zoom: mezcla(0.94, 1.04, p), t, tImpacto: tBomba });
      o.esposa.actualizar(t, { x: mezcla(115, 185, p), y: 455, s: 0.92, expr: 'preocupado', miradaX: 4, hablando: true, sudor: true });
      o.esposa.brazoDer.ponerAngulos(-26, -16, 0);
      o.esposa.brazoDer.ponerPoseMano('abierta');
      o.esposa.brazoIzq.ponerAngulos(10, -12, 0);

      o.asesora1.actualizar(t, { x: 540, y: 452, s: 0.92, flipX: -1, expr: 'neutro', miradaX: 4 });
      o.asesora1.poseRelajada(t);
      ponerTransform(o.gActa1, { x: mezcla(170, 265, p), y: 690, s: 1, r: -6 });
    } else if (t < tToma3) {
      // Corte seco a Plano Cenital del escritorio!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '1');
      o.gToma3.setAttribute('opacity', '0');

      const p2 = ease.inOut(tramo(t, tToma2, tToma3));
      o.cam.aplicar({ x: 360, y: mezcla(580, 505, p2), zoom: mezcla(0.96, 1.08, p2), t, tImpacto: tBomba });
      ponerTransform(o.gActaTop, { x: mezcla(180, 260, p2), y: 725, s: 0.92, r: mezcla(-14, -4, p2) });
      o.barra.setAttribute('width', (330 * p2).toFixed(1));
      const alerta = p2 > 0.72;
      o.barra.setAttribute('fill', alerta ? '#FF1E42' : '#38E8FF');
      o.panTop.setAttribute('fill', alerta ? '#450A0A' : '#091426');
      o.txtRed.setAttribute('opacity', alerta ? '1' : '0');
    } else {
      // Corte seco a Primer Plano (Close-Up) de la asesora helada!
      o.gToma1.setAttribute('opacity', '0');
      o.gToma2.setAttribute('opacity', '0');
      o.gToma3.setAttribute('opacity', '1');

      const p3 = ease.out(tramo(t, tToma3, duracion));
      o.cam.aplicar({ x: 360, y: 520, zoom: mezcla(1.02, 1.14, p3), t, tImpacto: tBomba });
      o.asesoraCU.actualizar(t, {
        x: 360, y: 540, s: 1.48,
        expr: 'shock', miradaY: 3, sudor: true,
        temblor: t < tToma3 + 0.55 ? 7 : 0,
      });
      o.asesoraCU.poseManosALaCabeza(ease.out(tramo(t, tToma3, tToma3 + 0.4)));
    }

    o.notif.actualizar(t, tToma3 + 0.12);
    o.fx.flash(tramo(t, tToma3 - 0.04, tToma3 + 0.16), { color: '#FF1E42', opacidadMax: 0.36 });
  },
});
