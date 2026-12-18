import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 24 (1:58.5–2:04 · 5.5 s): Veredicto del modelo en plano general heroico.
 * TRIPLE EMPATE TÉCNICO EN CATAMAYO.
 */
export const beat24 = {
  id: 'beat_24',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const pulso = Math.sin(tLocal * 4.5) * 0.015;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88) + pulso,
      altDur: alturaPorPuntaje(6.90) - pulso,
      altAlt: alturaPorPuntaje(7.33) + pulso * 0.5,
      placaFig: '~25,7%',
      placaDur: '~25,8%',
      placaAlt: '~27,4%',
      estadoFig: 'saludo',
      estadoDur: 'saludo',
      estadoAlt: 'lider',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: 'neutral',
      liderBrillo: null,
      tLocal,
    });

    // Sello 3D "EMPATE TÉCNICO" en la base delantera del piso (sin tapar los números de los pilares)
    const { selloEmpate } = ctx.objetos;
    const pSello = progresoTramo(progreso, 0.24, 0.54, easing.easeOutBack);
    selloEmpate.visible = pSello > 0.02;
    selloEmpate.position.set(0, mezclar(1.8, 0.42, pSello), 1.45);
    selloEmpate.rotation.set(0, 0, -0.05);
    selloEmpate.scale.setScalar(0.85 * Math.max(0.05, pSello));

    // Cámara continua desde beat_23
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 1.8, pCam), mezclar(4.2, 4.4, pCam), mezclar(9.2, 9.6, pCam));
    ctx.camaraRig.objetivo.set(0, mezclar(2.05, 1.98, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.08, 1.00, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.3);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('TRIPLE EMPATE TÉCNICO', 'rojo', tLocal, 0.12);
  },
};
