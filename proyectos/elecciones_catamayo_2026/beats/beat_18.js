import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 18: Marcador ponderado final sobre 10.
 * Armando Figueroa 6,88/10 · Rommel Durán 6,90/10 · Juan Altamirano 7,33/10.
 */
export const beat18 = {
  id: 'beat_18',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const p1 = progreso >= 0.12;
    const p2 = progreso >= 0.36;
    const p3 = progreso >= 0.60;

    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88),
      altDur: alturaPorPuntaje(6.90),
      altAlt: alturaPorPuntaje(7.33),
      placaFig: p1 ? '6,88/10' : '...',
      placaDur: p2 ? '6,90/10' : '...',
      placaAlt: p3 ? '7,33/10' : '...',
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: p3 ? 'lider' : 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: p3 ? 'risa' : 'neutral',
      liderBrillo: p3 ? 'alt' : null,
      tLocal,
    });

    const { tablaModelo } = ctx.objetos;

    tablaModelo.actualizarTabla(5);
    const fTabla = progreso < 0.84
      ? progresoTramo(progreso, 0.10, 0.24, easing.easeOutCubic)
      : 1 - progresoTramo(progreso, 0.84, 0.98, easing.easeOutCubic);
    tablaModelo.fijarVisibilidad(fTabla);

    // Cámara continua desde beat_17 -> beat_19
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, -1.4, pCam), mezclar(4.8, 4.6, pCam), mezclar(9.4, 9.2, pCam));
    ctx.camaraRig.objetivo.set(0, mezclar(2.05, 1.95, pCam), 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.04, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.3);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PUNTAJE PONDERADO / 10', 'negro', tLocal, 0.12);
  },
};
