import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 09: "Armando Figueroa saca ocho y le pisa los talones, mientras Juan Altamirano arranca tercero."
 * Sube Figueroa (0,00 -> 2,00 · P1: 8,0) y luego Altamirano (0,00 -> 1,63 · P1: 6,5).
 */
export const beat09 = {
  id: 'beat_09',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pFig = progresoTramo(progreso, 0.08, 0.46, easing.easeOutBack);
    const pAlt = progresoTramo(progreso, 0.44, 0.80, easing.easeOutBack);

    const valFig = mezclar(0.0, 2.00, pFig);
    const valAlt = mezclar(0.0, 1.63, pAlt);

    montarTop3EnBarras(ctx, {
      altFig: Math.max(alturaPorPuntaje(0.45), alturaPorPuntaje(valFig)),
      altDur: alturaPorPuntaje(2.13),
      altAlt: Math.max(alturaPorPuntaje(0.45), alturaPorPuntaje(valAlt)),
      etiquetaFig: progreso >= 0.08 ? 'P1: 8,0' : 'P1: ...',
      etiquetaDur: 'P1: 8,5',
      etiquetaAlt: progreso >= 0.44 ? 'P1: 6,5' : 'P1: ...',
      placaFig: fmt(valFig, 2.00),
      placaDur: '2,13',
      placaAlt: fmt(valAlt, 1.63),
      estadoFig: progreso >= 0.08 ? 'subiendo' : 'neutral',
      estadoDur: 'lider',
      estadoAlt: progreso >= 0.55 ? 'tension' : 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'risa',
      emocionAlt: progreso >= 0.55 ? 'llanto' : 'neutral',
      liderBrillo: 'dur',
      tLocal,
    });

    const { tablaModelo } = ctx.objetos;
    tablaModelo.actualizarTabla(1);
    const fTabla = progreso < 0.86 ? 1.0 : 1 - progresoTramo(progreso, 0.86, 0.98, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.65, 0.35, pCam), 4.4, 9.2);
    ctx.camaraRig.objetivo.set(0.0, 1.45, 0);
    ctx.camaraRig.zoom = mezclar(1.01, 1.02, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 1: DURÁN 8,5 · FIGUEROA 8,0', 'negro', tLocal, 0.12);
  },
};
