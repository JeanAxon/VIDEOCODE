import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  reboteAmortiguado,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(10);

// BEAT 10 — Acercamiento bajo a la bolita pesada de metal cayendo en su copita con rebote físico
export const beat10 = {
  id: 'beat_10',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 4 de construcción progresiva: copita y bolita de latón entran físicamente bajo la uña!
    const pEntra = progresoTramo(progreso, 0.10, 0.38, easing.easeOutBack);
    o.retractor.fijarEtapaConstruccion({ trinquete: 1, una: 1, pendulo: pEntra, centrifugo: 0 });
    o.retractor.fijarExtensionCinta(0.62);

    const osc = reboteAmortiguado(Math.max(0, (progreso - 0.38) * 2.4), 14, 3.2) * 0.18;
    o.retractor.fijarInclinacionPendulo(0, osc);

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha azul flotando limpiamente frente a la bolita (cero penetración)
    const escF = progresoTramo(progreso, 0.42, 0.54, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaAzul.actualizar(
      new THREE.Vector3(1.95, 0.90, 1.35),
      new THREE.Vector3(1.38, 0.78, 0.78),
      escF
    );

    ctx.hud.mostrarTitularPop('EL SECRETO: UNA BOLITA', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 0.90, 0.12),
      'BOLITA EN SU COPITA',
      ventanaOpacidad(progreso, 0.36, 0.90),
      -95,
      95
    );
  },
};
