import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 03 — La grabadora NVR con disco duro interno
export const beat03 = {
  id: 'beat_03',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.rack.grupo.visible = true;

    const entraNvr = progresoTramo(progreso, 0.12, 0.36, easing.easeOutBack);
    o.rack.fijarComponentes({
      mostrarNvr: progreso > 0.1,
      mostrarDisco: progreso > 0.25 && progreso < 0.72,
      mostrarUps: false,
      mostrarAlarma: false,
      energiaActiva: true,
    }, tLocal);
    o.rack.nvr.scale.setScalar(0.01 + entraNvr * 0.99);
    // El disco duro baja hacia adentro del NVR
    const bajaDisco = progresoTramo(progreso, 0.26, 0.62, easing.easeInOutCubic);
    o.rack.discoDuro.position.y = 0.72 - bajaDisco * 0.52;

    o.rack.dibujarPantalla('grabacion', progreso);

    moverCamara(ctx, [30.3, 1.95, 7.4], [29.8, 1.65, 6.7], [30.0, 1.45, -0.05], [29.9, 1.35, -0.05], progreso);

    ctx.hud.mostrarTitularPop('LA GRABADORA (NVR)', 'negro', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(29.38, 0.25, 0.25), 'DISCO DURO INTERNO', ventanaOpacidad(progreso, 0.24, 0.92), 85, -36);
  },
};
