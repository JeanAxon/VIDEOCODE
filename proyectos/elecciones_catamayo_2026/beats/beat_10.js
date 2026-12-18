import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

function fmt(n, maxVal) {
  const v = maxVal !== undefined ? Math.min(maxVal, Math.max(0, n)) : Math.max(0, n);
  return v.toFixed(2).replace('.', ',');
}

/**
 * Beat 10: "Prueba dos: voto fiel, o sea la gente que siempre vota por ese partido.
 * Aquí Figueroa saca nueve y pasa al primer lugar."
 * Sube Figueroa en vivo de 2,00 -> 3,80 (P2: 9,0) y toma el #1 dorado!
 */
export const beat10 = {
  id: 'beat_10',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pFig = progresoTramo(progreso, 0.42, 0.82, easing.easeOutBack);
    const valFig = mezclar(2.00, 3.80, pFig);

    const sorpasoHecho = progreso >= 0.62;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(valFig),
      altDur: alturaPorPuntaje(2.13),
      altAlt: alturaPorPuntaje(1.63),
      etiquetaFig: progreso >= 0.42 ? 'P2: 9,0' : 'P2: ...',
      etiquetaDur: 'P2: ...',
      etiquetaAlt: 'P2: ...',
      placaFig: fmt(valFig, 3.80),
      placaDur: '2,13',
      placaAlt: '1,63',
      estadoFig: sorpasoHecho ? 'lider' : progreso >= 0.42 ? 'subiendo' : 'neutral',
      estadoDur: sorpasoHecho ? 'tension' : 'neutral',
      estadoAlt: 'neutral',
      emocionFig: sorpasoHecho ? 'risa' : 'neutral',
      emocionDur: sorpasoHecho ? 'llanto' : 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: sorpasoHecho ? 'fig' : null,
      tLocal,
    });

    const { polvoIzq, tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(2);
    const fTabla = progresoTramo(progreso, 0.14, 0.28, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    if (progreso >= 0.62 && progreso <= 0.86) {
      polvoIzq.grupo.visible = true;
      polvoIzq.grupo.position.set(-1.65, alturaPorPuntaje(valFig) + 0.08, 0);
      polvoIzq.actualizar(tLocal - 3.6);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.35, -0.65, pCam), 4.4, 9.2);
    ctx.camaraRig.objetivo.set(0.0, mezclar(1.45, 1.52, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.02, 1.01, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.2);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop(
      sorpasoHecho ? '¡FIGUEROA PASA AL #1!' : 'PRUEBA 2: VOTO FIEL (20%)',
      sorpasoHecho ? 'rojo' : 'negro',
      sorpasoHecho ? tLocal - 3.7 : tLocal,
      0.12
    );
  },
};
