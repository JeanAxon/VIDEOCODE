import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n) {
  return n.toFixed(2).replace('.', ',');
}

/**
 * Beat 14: "Prueba cuatro: qué tanto rechazo tiene cada uno.
 * Por tener más desgaste, Figueroa y Durán se frenan, y Durán pasa primero por poquito."
 * Suben poco en vivo Figueroa (5,08 -> 5,88 · P4: 4,0) y Durán (4,90 -> 6,00 · P4: 5,5, #1 dorado).
 */
export const beat14 = {
  id: 'beat_14',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pPaso = progresoTramo(progreso, 0.25, 0.72, easing.easeOutCubic);
    const valFig = mezclar(5.08, 5.88, pPaso);
    const valDur = mezclar(4.90, 6.00, pPaso);

    const pasoHecho = progreso >= 0.62;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(valFig),
      altDur: alturaPorPuntaje(valDur),
      altAlt: alturaPorPuntaje(3.93),
      etiquetaFig: 'P4: 4,0',
      etiquetaDur: 'P4: 5,5',
      etiquetaAlt: 'P4: ...',
      placaFig: fmt(valFig),
      placaDur: fmt(valDur),
      placaAlt: '3,93',
      estadoFig: 'tension',
      estadoDur: pasoHecho ? 'lider' : 'neutral',
      estadoAlt: 'neutral',
      emocionFig: 'llanto',
      emocionDur: pasoHecho ? 'risa' : 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: pasoHecho ? 'dur' : null,
      tLocal,
    });

    const { tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(4);
    const fTabla = progresoTramo(progreso, 0.14, 0.28, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-0.55, 0.45, pCam), 4.6, 9.2);
    ctx.camaraRig.objetivo.set(0.0, mezclar(1.65, 1.72, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.02, 1.01, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 4: MENOR RECHAZO (20%)', 'negro', tLocal, 0.12);
  },
};
