import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(8);

// BEAT 08 — Acercamiento continuo a los dientes asimétricos del trinquete (aletas de tiburón)
export const beat08 = {
  id: 'beat_08',
  duracion: 6.0,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Trinquete ya montado (aún sin uña, péndulo ni centrífugo; cinta recogida al ras)
    o.retractor.fijarEtapaConstruccion({ trinquete: 1, una: 0, pendulo: 0, centrifugo: 0 });
    o.retractor.fijarExtensionCinta(0.62);
    o.retractor.fijarAnguloCarrete(progreso * 2.4);
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha azul flotando arriba del perfil de dientes (y = 3.65 -> 3.30, radio diente llega a 3.14 -> cero choque)
    const escF = progresoTramo(progreso, 0.22, 0.34, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaAzul.actualizar(
      new THREE.Vector3(1.55, 3.65, 0.95),
      new THREE.Vector3(1.18, 3.30, 0.55),
      escF
    );

    ctx.hud.mostrarTitularPop('DIENTES EN UN SOLO SENTIDO', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 2.92, 0.12),
      'PERFIL ASIMÉTRICO',
      ventanaOpacidad(progreso, 0.25, 0.88),
      -100,
      115
    );
  },
};
