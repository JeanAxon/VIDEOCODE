import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 08 (0:41–0:46 · 5.0 s): Dato, estudio claro.
 * Una sola barra baja con el letrero "MENOS DEL 30 %".
 */
export const beat08 = {
  id: 'beat_08',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const barra = ctx.objetos.barraDato[0];
    barra.visible = true;
    barra.material.color.setHex(0xef4444);

    // Altura de la barra representa el 30 % (baja)
    const pSube = progresoTramo(progreso, 0.10, 0.55, easing.easeOutCubic);
    const altura = mezclar(0.45, 0.60, pSube); // ~30 % de referencia visual
    barra.scale.set(1.0, altura / 0.6, 1.0);
    barra.position.set(0, 0.6 + (altura - 0.6) / 2, 0);
    barra.rotation.z = Math.sin(tLocal * 1.2) * 0.02;

    // Letrero "MENOS DEL 30 %"
    const letrero = ctx.objetos.letreros.datoTres;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.14, 0.50, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(5.8, 3.0, pCae), -1.5);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar(0.80 + 0.20 * pCae);

    // Cámara: encuadre centrado en la barra
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 0.0, pCam), mezclar(3.40, 3.15, pCam), 10.0);
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.0, pCam), 1.4, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('MENOS DEL 30 %', 'negro', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.50, 0.68, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 3.0, -1.5), 'VOTOS VÁLIDOS', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
