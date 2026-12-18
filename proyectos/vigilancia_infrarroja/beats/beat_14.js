import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 14 — De noche la pantalla se queda negra: sin luz la cámara no ve
export const beat14 = {
  id: 'beat_14',
  duracion: 6.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'noche');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'noche');
    o.entorno.grupo.visible = false;
    o.rack.grupo.visible = true;
    o.rack.nvr.scale.setScalar(1);
    o.rack.ups.scale.setScalar(1);
    o.rack.fijarComponentes({ mostrarNvr: true, mostrarUps: true, mostrarAlarma: true, energiaActiva: true, cargaUps: 4 }, tLocal);
    o.rack.dibujarPantalla('noche_negra', progreso);

    moverCamara(ctx, [30.0, 2.3, 7.0], [30.0, 2.2, 6.2], [30.0, 2.0, -0.05], [30.0, 2.0, -0.05], progreso);

    ctx.hud.mostrarTitularPop('DE NOCHE TODO ES NEGRO', 'blanco', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(30.0, 1.85, 0.12), 'SIN LUZ = SIN IMAGEN', ventanaOpacidad(progreso, 0.32, 0.92), 65, 72);
  },
};
