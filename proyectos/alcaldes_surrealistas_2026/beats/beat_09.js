import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 09 (0:46–0:52 · 6.0 s): Reflexión final, oficina.
 * Silla del alcalde vacía: un alcalde ausente no resuelve nada.
 */
export const beat09 = {
  id: 'beat_09',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'oficina', cintillo: false });

    const { oficina, sillaVacia } = ctx.objetos;

    oficina.grupo.visible = true;
    oficina.grupo.position.set(0, 0, 0);
    oficina.grupo.rotation.y = Math.sin(tLocal * 0.3) * 0.02;

    // Silla vacía (sin alcalde)
    sillaVacia.visible = true;
    sillaVacia.position.set(0, 0.42, -0.3);
    sillaVacia.rotation.y = Math.sin(tLocal * 0.8) * 0.05;

    // Letrero "VOTO INFORMADO"
    const letrero = ctx.objetos.letreros.reflexion;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.14, 0.50, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(5.8, 3.0, pCae), -1.5);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar(0.80 + 0.20 * pCae);

    // Cámara: plano medio de la oficina con la silla vacía
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(0.0, 0.0, pCam),
      mezclar(3.30, 3.05, pCam),
      9.6
    );
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.0, pCam), 1.55, -0.1);
    ctx.camaraRig.zoom = mezclar(0.98, 1.10, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.4);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('UN ALCALDE AUSENTE', 'negro', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.52, 0.70, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 3.0, -1.5), 'VOTO INFORMADO', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
