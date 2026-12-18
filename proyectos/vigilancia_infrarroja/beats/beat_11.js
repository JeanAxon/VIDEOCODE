import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 11 — El intruso cruza las franjas infrarrojas térmicas del sensor PIR y dispara la alarma
export const beat11 = {
  id: 'beat_11',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');
    o.entorno.fijarRoturaVentana(1);
    o.pir.grupo.visible = true;
    o.pir.grupo.scale.setScalar(1);

    // Intruso caminando por el salón interior cruzando las franjas
    o.intruso.grupo.visible = true;
    const xInt = 2.4 - progreso * 3.4;
    const zInt = -0.2 + progreso * 1.4;
    o.intruso.grupo.position.set(xInt, 0.26, zInt);
    o.intruso.grupo.rotation.y = -Math.PI * 0.65;
    o.intruso.animarPaso(progreso * 4);

    const franjaActiva = Math.min(4, Math.floor(progreso * 5));
    const disparo = progreso > 0.56;
    o.pir.fijarFranjas(true, franjaActiva, disparo);

    moverCamara(ctx, [3.2, 7.6, 5.2], [1.4, 6.8, 4.4], [-0.4, 1.1, -0.5], [-0.6, 1.1, -0.3], progreso);

    ctx.hud.mostrarTitularPop(
      disparo ? 'EL SENSOR DE MOVIMIENTO' : 'DETECTA CALOR AL CRUZAR',
      disparo ? 'rojo' : 'negro',
      tLocal,
      0.12
    );
    etiquetaSegura(ctx, new THREE.Vector3(xInt, 1.65, zInt), disparo ? '¡ALARMA DISPARADA!' : 'CRUCE TÉRMICO', ventanaOpacidad(progreso, 0.28, 0.92), 75, -52);
  },
};
