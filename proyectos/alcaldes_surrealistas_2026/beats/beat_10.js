import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 10 (0:52–0:57 · 5.0 s): Cierre, estudio claro.
 * Letrero "COMENTA Y COMPARTE" y llamado final.
 */
export const beat10 = {
  id: 'beat_10',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    // Letrero "COMENTA Y COMPARTE" con pulso final
    const letrero = ctx.objetos.letreros.cierre;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.10, 0.45, easing.easeOutBack);
    const pulso = 1.0 + 0.06 * Math.sin(tLocal * 5.0);
    letrero.mesh.position.set(0, mezclar(5.8, 2.9, pCae), -1.5);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar((0.85 + 0.15 * pCae) * pulso);

    // Cámara: encuadre frontal estable
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 0.05, pCam), mezclar(3.40, 3.25, pCam), 10.2);
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.0, pCam), 1.7, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.06, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    // Titular final rojo (llamado a la acción)
    ctx.hud.mostrarTitularPop('¿CUÁL ES MÁS SURREALISTA?', 'rojo', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.50, 0.68, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 2.9, -1.5), 'COMENTA Y COMPARTE', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
