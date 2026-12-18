import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  acoplarCintaYCarrete,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(6);

// BEAT 06 — Órbita frontal hacia el costado izquierdo: el resorte espiral enrollándose con la cinta
export const beat06 = {
  id: 'beat_06',
  duracion: 6.1,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 1: carrete + cinta + resorte espiral (construcción progresiva)
    o.retractor.fijarEtapaConstruccion({ trinquete: 0, una: 0, pendulo: 0, centrifugo: 0 });

    const pCiclo = Math.sin(progreso * Math.PI);
    acoplarCintaYCarrete(o.retractor, pCiclo * 2.8, { base: 0.74, factor: 0.18, max: 1.25 });

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha azul flotando fuera del soporte izquierdo (x = -2.4..-1.75, cero penetración)
    const escF = progresoTramo(progreso, 0.25, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.80, 0.90, easing.easeOutCubic));
    o.flechaAzul.actualizar(
      new THREE.Vector3(-2.45, 3.15, 0.95),
      new THREE.Vector3(-1.72, 2.55, 0.65),
      escF
    );

    ctx.hud.mostrarTitularPop('EL RESORTE ESPIRAL', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(-1.15, 2.05, 0.25),
      'SOLO RECOGE LA CINTA',
      ventanaOpacidad(progreso, 0.28, 0.88),
      -65,
      110
    );
  },
};
