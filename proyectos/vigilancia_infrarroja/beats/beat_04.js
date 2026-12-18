import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 04 — El intruso rodea el local por el callejón trasero (punto ciego)
export const beat04 = {
  id: 'beat_04',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');
    o.camFrente.grupo.scale.setScalar(1);
    o.camFrente.fijarCono(true, 0.24, 0x38bdf8);

    // Intruso camina por el costado derecho hacia la pared trasera fuera del cono azul
    o.intruso.grupo.visible = true;
    const xInt = progreso < 0.45 ? 4.4 : 4.4 - ((progreso - 0.45) / 0.55) * 4.8;
    const zInt = progreso < 0.45 ? 2.4 - (progreso / 0.45) * 6.4 : -4.0;
    o.intruso.grupo.position.set(xInt, 0.14, zInt);
    o.intruso.grupo.rotation.y = progreso < 0.45 ? Math.PI : -Math.PI / 2;
    o.intruso.animarPaso(progreso * 4.5);

    moverCamara(ctx, [8.8, 10.6, 9.2], [7.2, 11.2, -7.8], [0.0, 0.8, -0.3], [0.0, 0.8, -1.2], progreso);

    ctx.hud.mostrarTitularPop('EL PUNTO CIEGO TRASERO', 'rojo', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(xInt, 1.5, zInt), 'ZONA SIN CÁMARA', ventanaOpacidad(progreso, 0.35, 0.92), -75, -55);
  },
};
