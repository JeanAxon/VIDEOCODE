import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 08: Prueba 1 (Organización 25%) — Durán saca 8,5 y arranca primero (0,00 -> 2,13).
 * Tabla desplegable visible con justificación del criterio.
 */
export const beat08 = {
  id: 'beat_08',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pAcomodo = progresoTramo(progreso, 0.0, 0.22, easing.easeInOutCubic);
    const posX = [
      mezclar(-1.15, -1.65, pAcomodo),
      mezclar(0.20, 0.0, pAcomodo),
      mezclar(1.55, 1.65, pAcomodo),
    ];

    const pDuran = progresoTramo(progreso, 0.46, 0.86, easing.easeOutBack);
    const valDur = mezclar(0.0, 2.13, pDuran);
    const subioDuran = progreso >= 0.48;

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(0.45),
      altDur: Math.max(alturaPorPuntaje(0.45), alturaPorPuntaje(valDur)),
      altAlt: alturaPorPuntaje(0.45),
      etiquetaFig: 'P1: ...',
      etiquetaDur: subioDuran ? 'P1: 8,5' : 'P1: ...',
      etiquetaAlt: 'P1: ...',
      placaFig: '0,00',
      placaDur: subioDuran ? fmt(valDur, 2.13) : '0,00',
      placaAlt: '0,00',
      estadoFig: 'neutral',
      estadoDur: subioDuran ? 'lider' : 'neutral',
      estadoAlt: 'neutral',
      emocionFig: 'neutral',
      emocionDur: subioDuran ? 'risa' : 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: subioDuran ? 'dur' : null,
      tLocal,
      posX,
    });

    const { polvoCentro, tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(1);
    const fTabla = progresoTramo(progreso, 0.22, 0.36, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    if (progreso >= 0.72 && progreso <= 0.92) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(0.0, alturaPorPuntaje(valDur) + 0.08, 0.0);
      polvoCentro.actualizar(tLocal - 4.2);
    }

    // Cámara estable y continua -> letras CATAMAYO consistentes
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 0.65, pCam), mezclar(4.6, 4.4, pCam), mezclar(9.6, 9.2, pCam));
    ctx.camaraRig.objetivo.set(0, 1.45, 0);
    ctx.camaraRig.zoom = mezclar(0.96, 1.01, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 1: ORGANIZACIÓN (25%)', 'negro', tLocal, 0.12);
  },
};
