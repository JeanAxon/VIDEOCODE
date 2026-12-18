import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 20 — Cierre heroico: diorama completo con las 4 cámaras, PIR y cobertura perimetral activa
export const beat20 = {
  id: 'beat_20',
  duracion: 6.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');
    const cams = [
      [o.camFrente, 0x38bdf8],
      [o.camDer, 0xa855f7],
      [o.camAtras, 0x22c55e],
      [o.camIzq, 0xf59e0b],
    ];
    for (const [cam, col] of cams) {
      cam.grupo.visible = true;
      cam.grupo.scale.setScalar(1);
      cam.fijarCono(true, 0.22, col);
      cam.fijarLedsIR(true, 0);
    }
    o.pir.grupo.visible = true;
    o.pir.grupo.scale.setScalar(1);
    o.pir.fijarFranjas(true, -1, false);

    // Órbita limpia alrededor del local completo
    const ang = 0.55 + progreso * 0.95;
    const radio = 13.5;
    moverCamara(
      ctx,
      [Math.sin(0.55) * radio, 10.6, Math.cos(0.55) * radio],
      [Math.sin(ang) * radio, 10.2, Math.cos(ang) * radio],
      [0, 0.8, -0.3],
      [0, 0.8, -0.3],
      progreso
    );

    ctx.hud.mostrarTitularPop('SISTEMA PROFESIONAL LISTO', 'negro', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(1.15, 2.8, 2.6), '4 CÁMARAS + PIR + NVR + UPS', ventanaOpacidad(progreso, 0.22, 0.92), -95, -50);
  },
};
