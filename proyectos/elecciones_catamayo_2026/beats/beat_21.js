import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 21 (1:41.5–1:47 · 5.5 s): Revelación #2 con zoom tenso al rostro.
 * Rommel Durán (Catamayo Unido): ~25,8% (prácticamente empatado con Figueroa).
 */
export const beat21 = {
  id: 'beat_21',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const destapado = progreso >= 0.30;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88),
      altDur: alturaPorPuntaje(6.90),
      altAlt: alturaPorPuntaje(7.33),
      placaFig: '~25,7%',
      placaDur: destapado ? '~25,8%' : '??%',
      placaAlt: '??%',
      estadoFig: 'neutral',
      estadoDur: destapado ? 'saludo' : 'neutral',
      estadoAlt: 'neutral',
      tLocal,
    });

    const { polvoCentro } = ctx.objetos;
    if (progreso >= 0.28 && progreso <= 0.56) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(0.0, 2.39, 0.3);
      polvoCentro.actualizar(tLocal - 1.54);
    }

    // Paneo continuo desde Figueroa (beat_20) -> Durán (beat_21) -> beat_22
    const pCam = progresoTramo(progreso, 0.0, 0.55, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-1.65, 0.0, pCam), 3.7, 6.6);
    ctx.camaraRig.objetivo.set(mezclar(-1.65, 0.0, pCam), 2.65, 0);
    ctx.camaraRig.zoom = mezclar(1.62, 1.64, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop(
      destapado ? 'ROMMEL DURÁN (LISTA 107): ~25,8%' : '¿Y ROMMEL DURÁN?',
      'negro',
      destapado ? tLocal - 1.65 : tLocal,
      0.12
    );
  },
};
