import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n) {
  return n.toFixed(2).replace('.', ',');
}

/**
 * Beat 16: "Prueba cinco y última: el deseo de cambio de la gente.
 * Aquí Altamirano vuelve a sacar la mejor nota: ocho coma cinco."
 * Tabla desplegable de Prueba 5 VISIBLE desde el inicio.
 * Figueroa (5,88 -> 6,88 · P5: 5,0) y Durán (6,00 -> 6,90 · P5: 4,5) suben primero;
 * Altamirano (5,63 -> 6,86 · P5: 8,5) remonta con fuerza listo para rebasar en beat_17!
 */
export const beat16 = {
  id: 'beat_16',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pRivales = progresoTramo(progreso, 0.12, 0.48, easing.easeOutCubic);
    const pAlt = progresoTramo(progreso, 0.42, 0.90, easing.easeOutCubic);

    const valFig = mezclar(5.88, 6.88, pRivales);
    const valDur = mezclar(6.00, 6.90, pRivales);
    const valAlt = mezclar(5.63, 6.86, pAlt);

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(valFig),
      altDur: alturaPorPuntaje(valDur),
      altAlt: alturaPorPuntaje(valAlt),
      etiquetaFig: 'P5: 5,0',
      etiquetaDur: 'P5: 4,5',
      etiquetaAlt: progreso >= 0.42 ? 'P5: 8,5' : 'P5: ...',
      placaFig: fmt(valFig),
      placaDur: fmt(valDur),
      placaAlt: fmt(valAlt),
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: progreso >= 0.42 ? 'subiendo' : 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: progreso >= 0.42 ? 'risa' : 'neutral',
      liderBrillo: null,
      tLocal,
    });

    const { tablaModelo } = ctx.objetos;
    tablaModelo.actualizarTabla(5);
    const fTabla = progresoTramo(progreso, 0.14, 0.28, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.70, 0.35, pCam), mezclar(4.6, 4.7, pCam), 9.2);
    ctx.camaraRig.objetivo.set(0.0, mezclar(1.85, 2.00, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.02, 1.00, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 5: DESEO DE CAMBIO (20%)', 'negro', tLocal, 0.12);
  },
};
