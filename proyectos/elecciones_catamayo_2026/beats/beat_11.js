import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 11: "Con eso Durán baja al segundo puesto y Altamirano sigue tercero."
 * Suben en vivo Durán (2,13 -> 3,63 · P2: 7,5) y Altamirano (1,63 -> 3,03 · P2: 7,0).
 */
export const beat11 = {
  id: 'beat_11',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pDur = progresoTramo(progreso, 0.08, 0.48, easing.easeOutBack);
    const pAlt = progresoTramo(progreso, 0.42, 0.80, easing.easeOutBack);

    const valDur = mezclar(2.13, 3.63, pDur);
    const valAlt = mezclar(1.63, 3.03, pAlt);

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(3.80),
      altDur: alturaPorPuntaje(valDur),
      altAlt: alturaPorPuntaje(valAlt),
      etiquetaFig: 'P2: 9,0',
      etiquetaDur: 'P2: 7,5',
      etiquetaAlt: progreso >= 0.42 ? 'P2: 7,0' : 'P2: ...',
      placaFig: '3,80',
      placaDur: fmt(valDur, 3.63),
      placaAlt: fmt(valAlt, 3.03),
      estadoFig: 'lider',
      estadoDur: 'neutral',
      estadoAlt: 'tension',
      emocionFig: 'risa',
      emocionDur: 'neutral',
      emocionAlt: 'llanto',
      liderBrillo: 'fig',
      tLocal,
    });

    const { tablaModelo } = ctx.objetos;
    tablaModelo.actualizarTabla(2);
    const fTabla = progreso < 0.86 ? 1.0 : 1 - progresoTramo(progreso, 0.86, 0.98, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-0.65, -0.35, pCam), 4.4, 9.2);
    ctx.camaraRig.objetivo.set(0.0, mezclar(1.52, 1.58, pCam), 0);
    ctx.camaraRig.zoom = 1.01;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 2: FIGUEROA #1', 'negro', tLocal, 0.12);
  },
};
