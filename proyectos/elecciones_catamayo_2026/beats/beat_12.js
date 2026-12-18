import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 12: "Prueba tres: fuerza de alianza. Durán y Figueroa sacan 8,5 y se escapan muy arriba,
 * mientras Altamirano queda atrás."
 * Suben en vivo Figueroa (3,80 -> 5,08 · P3: 8,5), Durán (3,63 -> 4,90 · P3: 8,5) y Altamirano (3,03 -> 3,93 · P3: 6,0).
 */
export const beat12 = {
  id: 'beat_12',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pTop2 = progresoTramo(progreso, 0.22, 0.62, easing.easeOutBack);
    const pAlt = progresoTramo(progreso, 0.54, 0.84, easing.easeOutCubic);

    const valFig = mezclar(3.80, 5.08, pTop2);
    const valDur = mezclar(3.63, 4.90, pTop2);
    const valAlt = mezclar(3.03, 3.93, pAlt);

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(valFig),
      altDur: alturaPorPuntaje(valDur),
      altAlt: alturaPorPuntaje(valAlt),
      etiquetaFig: 'P3: 8,5',
      etiquetaDur: 'P3: 8,5',
      etiquetaAlt: progreso >= 0.54 ? 'P3: 6,0' : 'P3: ...',
      placaFig: fmt(valFig, 5.08),
      placaDur: fmt(valDur, 4.90),
      placaAlt: fmt(valAlt, 3.93),
      estadoFig: 'lider',
      estadoDur: 'subiendo',
      estadoAlt: 'tension',
      emocionFig: 'risa',
      emocionDur: 'risa',
      emocionAlt: 'llanto',
      liderBrillo: null,
      tLocal,
    });

    const { polvoCentro, polvoIzq, tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(3);
    const fTabla = progreso < 0.86
      ? progresoTramo(progreso, 0.14, 0.28, easing.easeOutCubic)
      : 1 - progresoTramo(progreso, 0.86, 0.98, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    if (progreso >= 0.54 && progreso <= 0.78) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(0.0, alturaPorPuntaje(valDur) + 0.08, 0);
      polvoCentro.actualizar(tLocal - 3.24);
      polvoIzq.grupo.visible = true;
      polvoIzq.grupo.position.set(-1.65, alturaPorPuntaje(valFig) + 0.08, 0);
      polvoIzq.actualizar(tLocal - 3.24);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-0.35, 0.55, pCam), mezclar(4.4, 4.5, pCam), 9.2);
    ctx.camaraRig.objetivo.set(0, mezclar(1.58, 1.62, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.01, 1.00, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 3: ALIANZA (15%)', 'negro', tLocal, 0.12);
  },
};
