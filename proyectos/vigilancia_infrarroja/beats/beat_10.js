import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 10 — Montaje del sensor PIR con cúpula Fresnel en la esquina alta del local
export const beat10 = {
  id: 'beat_10',
  duracion: 7.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');
    const entraPir = progresoTramo(progreso, 0.12, 0.42, easing.easeOutBack);
    o.pir.grupo.visible = progreso > 0.1;
    o.pir.grupo.scale.setScalar(0.01 + entraPir * 0.99);
    o.pir.fijarFranjas(progreso > 0.48, -1, false);

    moverCamara(ctx, [1.6, 4.4, 2.2], [-0.4, 3.4, 0.4], [-2.95, 2.5, -2.55], [-2.95, 2.55, -2.55], progreso);

    ctx.hud.mostrarTitularPop('LA CAJITA CON CUADRITOS', 'negro', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(-2.95, 2.55, -2.55), 'LENTE FRESNEL', ventanaOpacidad(progreso, 0.35, 0.92), 85, -35);
  },
};
