import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 05 — Diagrama cenital comparativo: riel exterior más largo que el interior en curva
export const beat05 = {
  id: 'beat_05',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaCurva.grupo.visible = true;
    o.flujoExterior.malla.visible = true;
    o.flujoInterior.malla.visible = true;

    // Cámara cenital pura (esquema comparativo) con leve zoom-in funcional
    const pZoom = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [-0.6, 13.5, 0.4],
      [-0.6, 0.2, 0.0],
      mezclar(0.76, 0.90, pZoom),
      0.3
    );

    ctx.hud.mostrarTitularPop('RIEL EXTERIOR MÁS LARGO', 'rojo', tLocal, 0.12);

    const op1 = ventanaOpacidad(progreso, 0.18, 0.88);
    const op2 = ventanaOpacidad(progreso, 0.34, 0.88);
    const pExt = o.viaCurva.puntoEnCurva(0.55, 1.0);
    const pInt = o.viaCurva.puntoEnCurva(0.45, -1.0);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(pExt.x, 0.5, pExt.z),
      'CAMINO LARGO',
      op1,
      45,
      -100
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(pInt.x, 0.5, pInt.z),
      'CAMINO CORTO',
      op2,
      -55,
      110
    );
  },
};
