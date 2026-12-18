import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 01 (0:00–0:05 · 5.0 s): Gancho constructivo en la oficina del alcalde.
 * Escritorio con documentos y letrero "ALCALDE DESDE PANAMÁ" que cae con rebote.
 */
export const beat01 = {
  id: 'beat_01',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'oficina', cintillo: false });

    const { oficina, polvoCentro } = ctx.objetos;

    // Oficina visible desde el inicio
    oficina.grupo.visible = true;
    oficina.grupo.position.set(0, 0, 0);
    oficina.grupo.rotation.y = Math.sin(tLocal * 0.5) * 0.02;

    // Letrero "ALCALDE DESDE PANAMÁ" cae con rebote físico
    const letrero = ctx.objetos.letreros.tituloPanama;
    letrero.mesh.visible = true;
    const pCae = progresoTramo(progreso, 0.10, 0.45, easing.easeOutBounce);
    letrero.mesh.position.set(0, mezclar(5.6, 2.6, pCae), -1.2);
    letrero.mesh.rotation.x = mezclar(-0.9, 0, pCae);
    letrero.mesh.scale.setScalar(0.85 + 0.15 * pCae);

    // Polvo de impacto cuando el letrero toca la "mesa"
    if (progreso >= 0.42 && progreso <= 0.72) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(0, 0.55, -1.2);
      polvoCentro.actualizar(tLocal - 2.10);
    }

    // Cámara: plano medio de la oficina con micro-desplazamiento
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(0.0, 0.35, pCam),
      mezclar(3.30, 3.05, pCam),
      10.2
    );
    ctx.camaraRig.objetivo.set(mezclar(0.0, 0.10, pCam), 1.6, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.06, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.4);
    ctx.camaraRig.aplicar();

    // Titular superior con énfasis rojo (gancho)
    ctx.hud.mostrarTitularPop('ALCALDE DESDE PANAMÁ', 'rojo', tLocal, 0.12);

    // Etiqueta 3D sobre el letrero
    const opEtq = progresoTramo(progreso, 0.50, 0.70, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 2.6, -1.2), 'GANADOR SURREALISTA', ctx.camara, {
        desfaseX: 0,
        desfaseY: -110,
        opacidad: opEtq,
      });
    }
  },
};
