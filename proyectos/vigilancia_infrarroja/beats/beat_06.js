import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 06 — Las cámaras son mudas: en el monitor quad el ladrón ya se fue
export const beat06 = {
  id: 'beat_06',
  duracion: 6.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.rack.grupo.visible = true;
    o.rack.nvr.scale.setScalar(1);
    o.rack.fijarComponentes({ mostrarNvr: true, mostrarUps: false, mostrarAlarma: false }, tLocal);
    o.rack.dibujarPantalla('cuadricula', progreso);

    moverCamara(ctx, [29.6, 2.1, 7.3], [30.4, 1.95, 6.6], [30.0, 1.65, -0.05], [30.0, 1.65, -0.05], progreso);

    ctx.hud.mostrarTitularPop('LAS CÁMARAS NO AVISAN', 'rojo', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(30.0, 2.15, 0.1), 'SOLO GRABAN EN SILENCIO', ventanaOpacidad(progreso, 0.28, 0.9), -85, -44);
  },
};
