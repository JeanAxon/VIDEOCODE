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

// BEAT 08 — CORTE TRANSVERSAL #3: Perfil frontal puro de la rueda con pendiente cónica 1:20
export const beat08 = {
  id: 'beat_08',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Corte transversal progresivo por el centro de la rueda derecha y el riel (z = 0)
    const pCorte = progresoTramo(progreso, 0.06, 0.38, easing.easeInOutCubic);
    const zPlano = mezclar(0.8, 0.0, pCorte);
    const planoCorte = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPlano);
    o.parConico.aplicarPlanoCorte(planoCorte);
    o.viaRecta.aplicarPlanoCorteRieles(planoCorte);

    // Cámara frontal ortográfica pura enfocada en la rueda derecha y su contacto con el riel
    const pZoom = progresoTramo(progreso, 0.15, 0.70, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [TROCHA * 0.5 - 0.05, o.parConico.alturaCentroY - 0.08, 6.2],
      [TROCHA * 0.5 - 0.05, o.parConico.alturaCentroY - 0.14, 0],
      mezclar(2.35, 2.85, pZoom),
      0.22
    );

    // Flecha técnica azul señalando la pendiente 1:20 de la banda de rodadura
    const esc = progresoTramo(progreso, 0.34, 0.48, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.18, ALTURA_TOPE_RIEL - 0.10, 0.08),
      new THREE.Vector3(TROCHA * 0.5 + 0.24, ALTURA_TOPE_RIEL - 0.02, 0.08),
      esc
    );

    ctx.hud.mostrarTitularPop('PENDIENTE DE 1 EN 20', 'negro', tLocal, 0.12);

    const op = ventanaOpacidad(progreso, 0.32, 0.90);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5, ALTURA_TOPE_RIEL + 0.02, 0),
      'INCLINACIÓN 1:20',
      op,
      -55,
      125
    );
  },
};
