import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 23: "Mira qué cerca están: solo 1,7 puntos separan al primero del tercero."
 * Sin flecha roja ni letreros tapando pilares.
 */
export const beat23 = {
  id: 'beat_23',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88),
      altDur: alturaPorPuntaje(6.90),
      altAlt: alturaPorPuntaje(7.33),
      placaFig: '~25,7%',
      placaDur: '~25,8%',
      placaAlt: '~27,4%',
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: null,
      tLocal,
    });

    // Cámara retrocede suavemente desde Altamirano (beat_22) hacia plano abierto -> beat_24
    const pCam = progresoTramo(progreso, 0.0, 0.75, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(1.65, 0.0, pCam), mezclar(3.7, 4.2, pCam), mezclar(6.6, 9.2, pCam));
    ctx.camaraRig.objetivo.set(mezclar(1.65, 0.0, pCam), mezclar(2.75, 2.05, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.62, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.3);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('DIFERENCIA: SOLO 1,7 PUNTOS', 'rojo', tLocal, 0.12);
  },
};
