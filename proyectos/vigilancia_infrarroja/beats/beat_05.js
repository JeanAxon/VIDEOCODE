import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 05 — Cuatro cámaras en las esquinas cruzando sus conos de cobertura
export const beat05 = {
  id: 'beat_05',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');
    const cams = [o.camFrente, o.camDer, o.camAtras, o.camIzq];
    const inicios = [0.0, 0.2, 0.42, 0.62];
    const colores = [0x38bdf8, 0xa855f7, 0x22c55e, 0xf59e0b];

    for (let i = 0; i < cams.length; i++) {
      const f = progresoTramo(progreso, inicios[i], inicios[i] + 0.18, easing.easeOutBack);
      cams[i].grupo.visible = progreso >= inicios[i];
      cams[i].grupo.scale.setScalar(0.01 + f * 0.99);
      cams[i].fijarCono(progreso >= inicios[i] + 0.08, 0.22 * f, colores[i]);
    }

    moverCamara(ctx, [9.2, 12.2, 9.6], [-8.8, 12.4, 9.2], [0.0, 0.6, -0.3], [0.0, 0.6, -0.3], progreso);

    ctx.hud.mostrarTitularPop('COBERTURA SIN HUECOS', 'negro', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(-1.8, 2.8, -3.1), '4 ÁNGULOS SOLAPADOS', ventanaOpacidad(progreso, 0.46, 0.92), 60, -45);
  },
};
