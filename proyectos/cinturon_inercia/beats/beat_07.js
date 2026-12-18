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

const TRAMO = obtenerTramoCamara(7);

// BEAT 07 — Órbita frontal amplia hacia el costado derecho: rueda de trinquete soldada al carrete
export const beat07 = {
  id: 'beat_07',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 2 de construcción progresiva: la rueda de trinquete entra físicamente deslizándose al eje!
    const pEntra = progresoTramo(progreso, 0.12, 0.42, easing.easeOutBack);
    o.retractor.fijarEtapaConstruccion({ trinquete: pEntra, una: 0, pendulo: 0, centrifugo: 0 });

    const pGiro = progresoTramo(progreso, 0.38, 1.0, easing.easeInOutCubic);
    acoplarCintaYCarrete(o.retractor, pGiro * 3.0, { base: 0.68, factor: 0.12, max: 1.02 });

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha roja flotando limpiamente afuera y arriba del trinquete (cero penetración)
    const escF = progresoTramo(progreso, 0.42, 0.54, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaRoja.actualizar(
      new THREE.Vector3(2.25, 3.25, 1.15),
      new THREE.Vector3(1.55, 2.75, 0.78),
      escF
    );

    ctx.hud.mostrarTitularPop('EL ENGRANE TRINQUETE', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 2.15, 0.35),
      'RUEDA DE TRINQUETE',
      ventanaOpacidad(progreso, 0.28, 0.88),
      -95,
      115
    );
  },
};
