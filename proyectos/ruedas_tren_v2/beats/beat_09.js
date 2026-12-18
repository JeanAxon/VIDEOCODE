import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 09 — Primer plano detalle lateral 3/4: diámetro interior mayor vs exterior menor
export const beat09 = {
  id: 'beat_09',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Rodadura suave constante para mantener dinamismo mecánico
    const zAvance = mezclar(-0.8, 0.8, progreso);
    o.parConico.grupo.position.set(0, o.parConico.alturaCentroY, zAvance);
    o.parConico.girar(zAvance * 1.5);

    // Cámara 3/4 detalle sobre rueda derecha
    fijarCamara(
      ctx,
      [TROCHA * 0.5 + 2.6, 2.35, zAvance + 3.8],
      [TROCHA * 0.5 - 0.05, o.parConico.alturaCentroY - 0.1, zAvance],
      1.95,
      0.35
    );

    // Dos flechas técnicas comparando radio interior vs exterior
    const escInt = progresoTramo(progreso, 0.18, 0.30, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    const escExt = progresoTramo(progreso, 0.44, 0.56, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));

    o.flechaTecnica1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.16, o.parConico.alturaCentroY, zAvance),
      new THREE.Vector3(TROCHA * 0.5 - 0.16, ALTURA_TOPE_RIEL + 0.02, zAvance),
      escInt
    );
    o.flechaTecnica2.actualizar(
      new THREE.Vector3(TROCHA * 0.5 + 0.16, o.parConico.alturaCentroY, zAvance),
      new THREE.Vector3(TROCHA * 0.5 + 0.16, ALTURA_TOPE_RIEL + 0.10, zAvance),
      escExt
    );

    ctx.hud.mostrarTitularPop('MÁS ANCHA POR DENTRO', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5 - 0.16, o.parConico.alturaCentroY + 0.45, zAvance),
      'INTERIOR ANCHO',
      ventanaOpacidad(progreso, 0.20, 0.86),
      -95,
      -90
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5 + 0.18, ALTURA_TOPE_RIEL + 0.15, zAvance),
      'EXTERIOR ANGOSTO',
      ventanaOpacidad(progreso, 0.46, 0.88),
      -30,
      115
    );
  },
};
