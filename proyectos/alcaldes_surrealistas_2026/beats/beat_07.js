import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 07 (0:35–0:41 · 6.0 s): Reflexión, estudio claro.
 * Tres barras bajas que representan el voto dividido entre muchos candidatos.
 */
export const beat07 = {
  id: 'beat_07',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const barras = ctx.objetos.barraDato;
    const colores = [0xfbbf24, 0xef4444, 0x3b82f6];

    // Tres barras bajas que suben ligeramente (voto dividido, sin mayoría)
    barras.forEach((b, i) => {
      b.visible = true;
      b.material.color.setHex(colores[i]);
      const pSube = progresoTramo(progreso, 0.10 + i * 0.10, 0.55 + i * 0.08, easing.easeOutCubic);
      const altura = mezclar(0.45, 0.75 + i * 0.10, pSube);
      b.scale.set(1.0, altura / 0.6, 1.0);
      b.position.set(b.position.x, 0.6 + (altura - 0.6) / 2, 0);
      b.rotation.z = Math.sin(tLocal * 1.5 + i) * 0.03;
    });

    // Letrero "VOTO INFORMADO" sutil de fondo
    const letrero = ctx.objetos.letreros.reflexion;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.20, 0.60, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(5.6, 2.9, pCae), -1.5);
    letrero.mesh.rotation.x = mezclar(-0.8, 0, pCae);
    letrero.mesh.scale.setScalar(0.80 + 0.20 * pCae);

    // Cámara: encuadre frontal sobre las barras
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 0.05, pCam), mezclar(3.40, 3.25, pCam), 10.2);
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.0, pCam), 1.5, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.06, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('VOTO DIVIDIDO', 'negro', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.52, 0.70, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 2.9, -1.5), 'SIN MAYORÍA CLARA', ctx.camara, {
        desfaseX: 0,
        desfaseY: -105,
        opacidad: opEtq,
      });
    }
  },
};
