import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 15: "En cambio, Altamirano tiene mucho menos rechazo, saca ocho coma cinco y casi los alcanza de un salto."
 * Altamirano sube de golpe en vivo de 3,93 -> 5,63 (P4: 8,5) pegándoseles atrás!
 */
export const beat15 = {
  id: 'beat_15',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pSube = progresoTramo(progreso, 0.14, 0.68, easing.easeOutBack);
    const valAlt = mezclar(3.93, 5.63, pSube);

    const alcanzo = progreso >= 0.62;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(5.88),
      altDur: alturaPorPuntaje(6.00),
      altAlt: alturaPorPuntaje(valAlt),
      etiquetaFig: 'P4: 4,0',
      etiquetaDur: 'P4: 5,5',
      etiquetaAlt: 'P4: 8,5',
      placaFig: '5,88',
      placaDur: '6,00',
      placaAlt: fmt(valAlt, 5.63),
      estadoFig: 'tension',
      estadoDur: 'neutral',
      estadoAlt: alcanzo ? 'saludo' : 'subiendo',
      emocionFig: 'llanto',
      emocionDur: 'neutral',
      emocionAlt: 'risa',
      liderBrillo: null,
      tLocal,
    });

    const { polvoDer, tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(4);
    const fTabla = progreso < 0.86 ? 1.0 : 1 - progresoTramo(progreso, 0.86, 0.98, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    if (progreso >= 0.60 && progreso <= 0.86) {
      polvoDer.grupo.visible = true;
      polvoDer.grupo.position.set(1.65, alturaPorPuntaje(valAlt) + 0.08, 0);
      polvoDer.actualizar(tLocal - 3.0);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.45, 0.70, pCam), 4.6, 9.2);
    ctx.camaraRig.objetivo.set(0.0, mezclar(1.72, 1.85, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.01, 1.02, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRUEBA 4: ALTAMIRANO 8,5', 'rojo', tLocal, 0.12);
  },
};
