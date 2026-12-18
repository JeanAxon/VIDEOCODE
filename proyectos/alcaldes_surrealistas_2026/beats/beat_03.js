import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 03 (0:10–0:16 · 6.0 s): Caso 1, oficina.
 * Alcalde que ganó sin pisar su cantón: pantalla de videollamada sobre el escritorio.
 */
export const beat03 = {
  id: 'beat_03',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'oficina', cintillo: false });

    const { oficina, pantallaVideo } = ctx.objetos;

    oficina.grupo.visible = true;
    oficina.grupo.position.set(0, 0, 0);
    oficina.grupo.rotation.y = Math.sin(tLocal * 0.4) * 0.02;

    // Pantalla de videollamada (ya existe, hija de oficina) se enciende y rota sutil
    pantallaVideo.visible = true;
    pantallaVideo.rotation.y = Math.sin(tLocal * 2.0) * 0.15;

    // Letrero "NUNCA PISÓ SU CANTÓN" aparece con rebote
    const letrero = ctx.objetos.letreros.casoCantón;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.12, 0.48, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(5.8, 3.30, pCae), -1.4);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar(0.82 + 0.18 * pCae);

    // Cámara: plano medio, leve acercamiento a la pantalla
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(0.0, -0.25, pCam),
      mezclar(3.30, 3.00, pCam),
      9.8
    );
    ctx.camaraRig.objetivo.set(mezclar(0.0, -0.10, pCam), 1.85, 0.4);
    ctx.camaraRig.zoom = mezclar(0.98, 1.12, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.4);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('CAMPAÑA DESDE VIDEOLLAMADA', 'negro', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.52, 0.72, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 3.30, -1.4), 'AUSENTE PERO GANADOR', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
