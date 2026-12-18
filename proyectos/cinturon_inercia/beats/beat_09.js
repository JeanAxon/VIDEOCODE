import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(9);

// BEAT 09 — Grúa descendente hacia la uña metálica roja pivoteando libremente debajo del engrane
export const beat09 = {
  id: 'beat_09',
  duracion: 6.1,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 3 de construcción progresiva: la uña metálica roja entra físicamente a su perno!
    const pEntra = progresoTramo(progreso, 0.10, 0.36, easing.easeOutBack);
    o.retractor.fijarEtapaConstruccion({ trinquete: 1, una: pEntra, pendulo: 0, centrifugo: 0 });
    o.retractor.fijarExtensionCinta(0.62);

    // El trinquete gira suave por encima con 10 cm reales de luz libre sobre la uña en reposo (cero traspaso!)
    o.retractor.fijarAnguloCarrete(progreso * 3.4);
    o.retractor.fijarTrabaUna(0.0);

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha roja flotando limpiamente afuera y delante de la uña (z = +1.55 -> +1.15, cero penetración)
    const escF = progresoTramo(progreso, 0.38, 0.50, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaRoja.actualizar(
      new THREE.Vector3(1.95, 0.95, 1.55),
      new THREE.Vector3(1.32, 1.08, 1.05),
      escF
    );

    ctx.hud.mostrarTitularPop('LA UÑA METÁLICA', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 0.96, 0.38),
      'UÑA DE ACERO LIBRE',
      ventanaOpacidad(progreso, 0.24, 0.88),
      -95,
      90
    );
  },
};
