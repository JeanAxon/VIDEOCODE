import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 12 — Cenital seguimiento: la rueda derecha avanza más y dobla el eje hacia el centro
export const beat12 = {
  id: 'beat_12',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Trayectoria correctiva: inicia corrido a +X y gira suave hacia el centro (x=0)
    const pCorr = progresoTramo(progreso, 0.08, 0.92, easing.easeInOutCubic);
    const xPos = mezclar(0.24, 0.0, pCorr);
    const zPos = mezclar(-1.6, 1.8, progreso);
    const yaw = Math.sin(pCorr * Math.PI) * 0.14; // leve giro hacia la izquierda (-X)

    o.parConico.grupo.position.set(xPos, o.parConico.alturaCentroY, zPos);
    o.parConico.grupo.rotation.y = yaw;
    o.parConico.girar(zPos * 1.7);

    // Cámara cenital siguiendo el avance
    fijarCamara(
      ctx,
      [0.0, 10.5, zPos + 0.8],
      [0.0, 0.5, zPos],
      1.18,
      0.28
    );

    // Flecha larga en rueda derecha vs flecha corta en rueda izquierda
    const esc = progresoTramo(progreso, 0.18, 0.32, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(xPos + TROCHA * 0.5, 1.15, zPos + 0.35),
      new THREE.Vector3(xPos + TROCHA * 0.5 - 0.15, 1.15, zPos + 1.65),
      esc
    );
    o.flechaTecnica2.actualizar(
      new THREE.Vector3(xPos - TROCHA * 0.5, 1.15, zPos + 0.35),
      new THREE.Vector3(xPos - TROCHA * 0.5 - 0.05, 1.15, zPos + 1.05),
      esc
    );

    ctx.hud.mostrarTitularPop('GIRO AUTOMÁTICO', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(xPos + TROCHA * 0.5, 1.1, zPos + 0.9),
      'AVANZA MÁS',
      ventanaOpacidad(progreso, 0.24, 0.86),
      -55,
      -95
    );
  },
};
