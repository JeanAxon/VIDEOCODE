import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 04 (0:16–0:22 · 6.0 s): Caso 2, estudio claro.
 * Puente imaginario desde la ciudad al espacio exterior que sube hacia el destino.
 */
export const beat04 = {
  id: 'beat_04',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const { puente, destino } = ctx.objetos.espacio;
    puente.visible = true;
    destino.visible = true;

    // El puente sube y se inclina hacia el destino
    const pSube = progresoTramo(progreso, 0.10, 0.55, easing.easeOutCubic);
    puente.position.set(mezclar(0, 0.15, pSube), mezclar(1.4, 2.9, pSube), 0);
    puente.rotation.z = mezclar(-0.62, -0.30, pSube);
    puente.scale.setScalar(0.7 + 0.3 * pSube);

    // El destino (astro) se acerca y late
    const pDestino = progresoTramo(progreso, 0.45, 0.90, easing.easeOutBack);
    destino.visible = progreso >= 0.45;
    destino.position.set(2.9, mezclar(5.6, 4.2, pDestino), 0);
    destino.scale.setScalar(0.5 + 0.5 * pDestino);
    destino.rotation.y = tLocal * 1.2;

    // Letrero "PUENTE AL ESPACIO EXTERIOR"
    const letrero = ctx.objetos.letreros.casoPuente;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.14, 0.50, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(6.0, 3.10, pCae), -1.5);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar(0.80 + 0.20 * pCae);

    // Cámara: encuadre que sigue el puente hacia arriba
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(0.0, 0.45, pCam),
      mezclar(3.40, 3.70, pCam),
      10.6
    );
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.30, pCam), mezclar(1.7, 2.5, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.10, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.4);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PROPUESTA IMPOSIBLE', 'negro', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.50, 0.70, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 3.10, -1.5), 'PROMETIÓ Y GANARÓ', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
