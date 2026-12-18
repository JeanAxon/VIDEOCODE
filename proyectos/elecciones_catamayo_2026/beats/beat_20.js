import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 20 (1:36–1:41.5 · 5.5 s): Revelación #1 con zoom tenso al rostro.
 * Armando Figueroa (ADN): ~25,7%.
 */
export const beat20 = {
  id: 'beat_20',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const destapado = progreso >= 0.30;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88),
      altDur: alturaPorPuntaje(6.90),
      altAlt: alturaPorPuntaje(7.33),
      placaFig: destapado ? '~25,7%' : '??%',
      placaDur: '??%',
      placaAlt: '??%',
      estadoFig: destapado ? 'saludo' : 'neutral',
      estadoDur: 'neutral',
      estadoAlt: 'neutral',
      tLocal,
    });

    const { polvoIzq } = ctx.objetos;
    if (progreso >= 0.28 && progreso <= 0.56) {
      polvoIzq.grupo.visible = true;
      polvoIzq.grupo.position.set(-1.65, 2.38, 0.3);
      polvoIzq.actualizar(tLocal - 1.54);
    }

    // Cámara continua desde beat_19 -> acercamiento a Figueroa -> beat_21
    const pCam = progresoTramo(progreso, 0.0, 0.55, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, -1.65, pCam), mezclar(4.4, 3.7, pCam), mezclar(9.2, 6.6, pCam));
    ctx.camaraRig.objetivo.set(mezclar(0.0, -1.65, pCam), mezclar(1.95, 2.65, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.06, 1.62, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop(
      destapado ? 'ARMANDO FIGUEROA (ADN): ~25,7%' : 'DESTAPANDO EL RESULTADO...',
      'negro',
      destapado ? tLocal - 1.65 : tLocal,
      0.12
    );
  },
};
