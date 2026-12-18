import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 06 (0:28–0:35 · 7.0 s): Caso 4, celda.
 * Alcalde de Manabí, preso en Panamá: dos letreros opuestos y polvo de impacto entre ellos.
 */
export const beat06 = {
  id: 'beat_06',
  duracion: 7.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'celda', cintillo: false });

    const { celda, polvoCentro } = ctx.objetos;

    celda.grupo.visible = true;
    celda.grupo.position.set(0, 0, 0);
    celda.grupo.rotation.y = Math.sin(tLocal * 0.3) * 0.02;

    // Letrero MANABÍ (izquierda)
    const lManabi = ctx.objetos.letreros.casoManabi;
    lManabi.mesh.visible = true;
    const pManabi = progresoTramo(progreso, 0.10, 0.45, easing.easeOutBack);
    lManabi.mesh.position.set(-2.15, mezclar(5.0, 2.6, pManabi), -1.2);
    lManabi.mesh.rotation.x = mezclar(-0.7, 0, pManabi);
    lManabi.mesh.scale.setScalar(0.80 + 0.20 * pManabi);

    // Letrero PANAMÁ (derecha)
    const lPanama = ctx.objetos.letreros.casoPanama;
    lPanama.mesh.visible = true;
    const pPanama = progresoTramo(progreso, 0.18, 0.53, easing.easeOutBack);
    lPanama.mesh.position.set(2.15, mezclar(5.0, 2.6, pPanama), -1.2);
    lPanama.mesh.rotation.x = mezclar(-0.7, 0, pPanama);
    lPanama.mesh.scale.setScalar(0.80 + 0.20 * pPanama);

    // Polvo de impacto entre ambos (representa el traslado surrealista)
    if (progreso >= 0.40 && progreso <= 0.75) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(0, 1.1, -1.2);
      polvoCentro.actualizar(tLocal - 2.90);
    }

    // Cámara: encuadre amplio que abarca ambos letreros
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(0.0, 0.0, pCam),
      mezclar(3.40, 3.25, pCam),
      10.4
    );
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.0, pCam), 1.6, 0);
    ctx.camaraRig.zoom = mezclar(0.95, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    // Titular superior rojo (énfasis del caso central)
    ctx.hud.mostrarTitularPop('ALCALDE DE MANABÍ EN PANAMÁ', 'rojo', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.55, 0.72, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 2.6, -1.2), 'SURREALISMO PÚRO', ctx.camara, {
        desfaseX: 0,
        desfaseY: -110,
        opacidad: opEtq,
      });
    }
  },
};
