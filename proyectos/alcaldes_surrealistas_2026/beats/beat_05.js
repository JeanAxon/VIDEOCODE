import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 05 (0:22–0:28 · 6.0 s): Caso 3, celda.
 * Alcalde que gobierna por teléfono desde prisión domiciliaria.
 */
export const beat05 = {
  id: 'beat_05',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'celda', cintillo: false });

    const { celda, telefonoCelda } = ctx.objetos;

    celda.grupo.visible = true;
    celda.grupo.position.set(0, 0, 0);
    celda.grupo.rotation.y = Math.sin(tLocal * 0.3) * 0.02;

    // Teléfono en la celda (ya existe, hija de celda) se enciende y vibra sutil
    telefonoCelda.visible = true;
    telefonoCelda.position.set(3.45, 0.75 + Math.sin(tLocal * 4.0) * 0.03, -2.85);
    telefonoCelda.rotation.z = 0.35 + Math.sin(tLocal * 3.0) * 0.04;

    // Letrero "GOBIERNA POR TELÉFONO" aparece con rebote
    const letrero = ctx.objetos.letreros.casoTelefono;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.12, 0.48, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(5.8, 3.30, pCae), -1.4);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar(0.82 + 0.18 * pCae);

    // Cámara: plano medio de la celda con el teléfono
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(0.0, 1.10, pCam),
      mezclar(3.30, 3.05, pCam),
      9.6
    );
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.85, pCam), 1.6, -2.0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.14, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.4);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PRISIÓN DOMICILIARIA', 'negro', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.52, 0.72, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 3.30, -1.4), 'ORDENES A DISTANCIA', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
