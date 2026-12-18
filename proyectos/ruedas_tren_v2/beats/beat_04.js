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

// BEAT 04 — Diagrama 3/4 opuesto (-X): ambas ruedas giran a las mismas revoluciones
export const beat04 = {
  id: 'beat_04',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Rotación mecánica sincronizada visible mediante las marcas blancas/azules de las ruedas
    const zAvance = mezclar(-1.4, 1.4, progreso);
    o.parConico.grupo.position.set(0, o.parConico.alturaCentroY, zAvance);
    o.parConico.girar(progreso * Math.PI * 3.5);

    // Cámara 3/4 opuesta en X (-X) manteniendo cuarta pared abierta
    fijarCamara(
      ctx,
      [-4.8, 3.8, zAvance + 5.8],
      [0, o.parConico.alturaCentroY, zAvance],
      1.22,
      0.45
    );

    // Dos flechas técnicas paralelas mostrando igual velocidad angular
    const esc = progresoTramo(progreso, 0.2, 0.34, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(-TROCHA * 0.5, o.parConico.alturaCentroY + 0.82, zAvance - 0.2),
      new THREE.Vector3(-TROCHA * 0.5, o.parConico.alturaCentroY + 0.82, zAvance + 0.65),
      esc
    );
    o.flechaTecnica2.actualizar(
      new THREE.Vector3(TROCHA * 0.5, o.parConico.alturaCentroY + 0.82, zAvance - 0.2),
      new THREE.Vector3(TROCHA * 0.5, o.parConico.alturaCentroY + 0.82, zAvance + 0.65),
      esc
    );

    ctx.hud.mostrarTitularPop('MISMAS REVOLUCIONES', 'negro', tLocal, 0.12);

    const op = ventanaOpacidad(progreso, 0.22, 0.88);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(-TROCHA * 0.5, o.parConico.alturaCentroY + 0.4, zAvance),
      'GIRO IZQ = DER',
      op,
      -40,
      -120
    );
  },
};
