import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras } from '../utileria/estadoEscena.js';

/**
 * Beat 03: Bucle abierto de tensión en el Parque Central.
 * Sin flechas sobrantes, sin brillo #1 prematuro, sin caras lloronas/risa aún, sin letreros tapando pilares.
 */
export const beat03 = {
  id: 'beat_03',
  duracion: 4.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parque', cintillo: false });

    const osc = Math.sin(tLocal * 5.0) * 0.04;
    montarTop3EnBarras(ctx, {
      altFig: 1.32 + osc,
      altDur: 1.35 - osc * 0.6,
      altAlt: 1.38 + osc * 0.4,
      placaFig: '??%',
      placaDur: '??%',
      placaAlt: '??%',
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: null,
      tLocal,
      escalaPersonaje: 0.96,
      zBase: 0.05,
    });

    // Cámara continua desde beat_02
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-0.55, 1.55, pCam), mezclar(3.15, 2.95, pCam), mezclar(10.0, 9.2, pCam));
    ctx.camaraRig.objetivo.set(0, 1.85, 0);
    ctx.camaraRig.zoom = mezclar(1.12, 1.22, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('MENOS DE 2 PUNTOS', 'rojo', tLocal, 0.12);
  },
};
