import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 19: Conversión de notas sobre 10 a porcentajes.
 * Sin tubo-serpiente ni etiquetas tapando cabezas: lluvia limpia de papeletas electorales
 * mientras los puntajes pasan a ??%.
 */
export const beat19 = {
  id: 'beat_19',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_oscuro', cintillo: false });

    const vibra = Math.sin(tLocal * 12.0) * 0.015 * progresoTramo(progreso, 0.45, 0.95);
    const mostrarIncognita = progreso >= 0.38;

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88) + vibra,
      altDur: alturaPorPuntaje(6.90) - vibra,
      altAlt: alturaPorPuntaje(7.33) + vibra * 0.8,
      placaFig: mostrarIncognita ? '??%' : '6,88',
      placaDur: mostrarIncognita ? '??%' : '6,90',
      placaAlt: mostrarIncognita ? '??%' : '7,33',
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: null,
      tLocal,
    });

    const { lluviaPapeletas } = ctx.objetos;
    if (progreso >= 0.20) {
      lluviaPapeletas.malla.visible = true;
      lluviaPapeletas.actualizar(tLocal - 1.0);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-1.4, 0.0, pCam), mezclar(4.6, 4.4, pCam), 9.2);
    ctx.camaraRig.objetivo.set(0, 1.95, 0);
    ctx.camaraRig.zoom = mezclar(1.04, 1.06, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.3);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('CONVERSIÓN A PORCENTAJES', 'negro', tLocal, 0.12);
  },
};
