import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 02 (0:05–0:10 · 5.0 s): Intro en estudio claro.
 * Letrero "LOS MÁS SURREALISTAS DE 2026" entra con whoosh.
 */
export const beat02 = {
  id: 'beat_02',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const letrero = ctx.objetos.letreros.titulo2026;
    letrero.mesh.visible = true;

    // Entrada con whoosh: escala y opacidad tipo pop
    const pEntra = progresoTramo(progreso, 0.08, 0.42, easing.easeOutBack);
    letrero.mesh.position.set(0, mezclar(5.2, 2.9, pEntra), -1.5);
    letrero.mesh.rotation.z = Math.sin(tLocal * 1.8) * 0.04;
    letrero.mesh.scale.setScalar(0.80 + 0.20 * pEntra);
    letrero.mesh.material.opacity = mezclar(0, 1, pEntra);

    // Cámara: encuadre frontal estable con deriva sutil
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 0.10, pCam), mezclar(3.40, 3.20, pCam), 10.4);
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.05, pCam), 1.7, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('GANADORES SURREALISTAS 2026', 'negro', tLocal, 0.12);
  },
};
