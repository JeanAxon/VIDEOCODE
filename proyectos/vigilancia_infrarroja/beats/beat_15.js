import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 15 — Los foquitos rojos alrededor del lente: LEDs infrarrojos en acción nocturna
export const beat15 = {
  id: 'beat_15',
  duracion: 7.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'noche');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'noche');
    const enciende = progreso > 0.25;
    const fHalo = progresoTramo(progreso, 0.25, 0.6, easing.easeOutCubic);

    o.camFrente.grupo.scale.setScalar(1);
    o.camFrente.fijarLedsIR(enciende, fHalo * 0.26);

    // Intruso en la acera iluminado por el cono IR
    o.intruso.grupo.visible = true;
    o.intruso.grupo.position.set(0.8 + progreso * 1.4, 0.14, 4.6);
    o.intruso.grupo.rotation.y = Math.PI / 2;
    o.intruso.animarPaso(progreso * 3);

    // Encuadre frontal directo al lente para ver el anillo de 8 foquitos rojos encenderse
    moverCamara(ctx, [0.15, 2.35, 5.2], [0.45, 2.48, 4.35], [1.05, 2.66, 2.92], [1.05, 2.66, 2.92], progreso);

    ctx.hud.mostrarTitularPop('LOS FOQUITOS INFRARROJOS', 'rojo', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(1.05, 2.72, 3.08), 'ANILLO DE LEDS IR', ventanaOpacidad(progreso, 0.26, 0.94), -95, -48);
  },
};
