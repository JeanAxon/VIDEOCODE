import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 13: "Si solo contara tener partido grande, ya estaría decidido...
 * pero faltan dos pruebas que valen 40% y cambian todo."
 */
export const beat13 = {
  id: 'beat_13',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    const giro = progreso >= 0.46;
    configurarEstadoEscena(ctx, {
      fondo: giro ? 'estudio_oscuro' : 'estudio_claro',
      cintillo: false,
    });

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(5.08),
      altDur: alturaPorPuntaje(4.90),
      altAlt: alturaPorPuntaje(3.93),
      placaFig: '5,08',
      placaDur: '4,90',
      placaAlt: '3,93',
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: giro ? 'subiendo' : 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: null,
      tLocal,
    });

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.55, -0.55, pCam), mezclar(4.5, 4.6, pCam), 9.2);
    ctx.camaraRig.objetivo.set(0, mezclar(1.62, 1.65, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.00, 1.02, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    if (!giro) {
      ctx.hud.mostrarTitularPop('SI SOLO CONTARA EL PARTIDO...', 'negro', tLocal, 0.12);
    } else {
      ctx.hud.mostrarTitularPop('PERO FALTAN 2 PRUEBAS (40%)', 'rojo', tLocal - 2.30, 0.12);
    }
  },
};
