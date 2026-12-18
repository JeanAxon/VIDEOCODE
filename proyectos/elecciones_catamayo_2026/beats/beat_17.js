import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 17: "Con esa última prueba, Altamirano pasa a los dos y toma el primer lugar."
 * Altamirano completa el rebase en vivo (6,86 -> 7,33 · P5: 8,5) y enciende su pilar dorado #1!
 */
export const beat17 = {
  id: 'beat_17',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pRebase = progresoTramo(progreso, 0.10, 0.56, easing.easeOutBack);
    const valAlt = mezclar(6.86, 7.33, pRebase);
    const paso = progreso >= 0.38;

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88),
      altDur: alturaPorPuntaje(6.90),
      altAlt: alturaPorPuntaje(valAlt),
      etiquetaFig: 'P5: 5,0',
      etiquetaDur: 'P5: 4,5',
      etiquetaAlt: 'P5: 8,5',
      placaFig: '6,88',
      placaDur: '6,90',
      placaAlt: fmt(valAlt, 7.33),
      estadoFig: 'tension',
      estadoDur: 'tension',
      estadoAlt: paso ? 'lider' : 'subiendo',
      emocionFig: paso ? 'llanto' : 'neutral',
      emocionDur: paso ? 'llanto' : 'neutral',
      emocionAlt: 'risa',
      liderBrillo: paso ? 'alt' : null,
      tLocal,
    });

    const { polvoDer, tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(5);
    const fTabla = progreso < 0.86 ? 1.0 : 1 - progresoTramo(progreso, 0.86, 0.98, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    if (progreso >= 0.38 && progreso <= 0.68) {
      polvoDer.grupo.visible = true;
      polvoDer.grupo.position.set(1.65, alturaPorPuntaje(valAlt) + 0.08, 0);
      polvoDer.actualizar(tLocal - 2.0);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.35, 0.0, pCam), mezclar(4.7, 4.8, pCam), mezclar(9.2, 9.4, pCam));
    ctx.camaraRig.objetivo.set(0.0, mezclar(2.00, 2.05, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.00, 0.98, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¡ALTAMIRANO TOMA EL #1!', 'rojo', tLocal, 0.12);
  },
};
