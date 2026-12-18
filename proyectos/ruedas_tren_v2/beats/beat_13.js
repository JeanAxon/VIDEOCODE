import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 13 — 3/4 picada dinámico: autocentrado puro sin volante ni sensores
export const beat13 = {
  id: 'beat_13',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // El eje oscila suavemente amortiguándose hasta quedar perfectamente centrado
    const zPos = mezclar(-2.2, 2.2, progreso);
    const amplitud = mezclar(0.18, 0.01, progresoTramo(progreso, 0, 0.85, easing.easeOutCubic));
    const xPos = Math.sin(progreso * Math.PI * 3.0) * amplitud;
    o.parConico.grupo.position.set(xPos, o.parConico.alturaCentroY, zPos);
    o.parConico.girar(zPos * 1.8);

    // Cámara 3/4 picada haciendo tracking lineal con el eje
    fijarCamara(
      ctx,
      [4.6, 4.1, zPos + 5.6],
      [0, 0.9, zPos],
      1.15,
      0.45
    );

    const esc = progresoTramo(progreso, 0.25, 0.40, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.80, 0.90, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(0, o.parConico.alturaCentroY + 0.6, zPos - 0.5),
      new THREE.Vector3(0, o.parConico.alturaCentroY + 0.6, zPos + 0.85),
      esc
    );

    ctx.hud.mostrarTitularPop('AUTOCENTRADO PURO', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, o.parConico.alturaCentroY + 0.5, zPos),
      'SIN VOLANTE',
      ventanaOpacidad(progreso, 0.22, 0.86),
      0,
      -115
    );
  },
};
