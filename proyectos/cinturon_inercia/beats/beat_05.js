import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  acoplarCintaYCarrete,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(5);

// BEAT 05 — Regreso fluido al retractor: la tapa frontal se desliza revelando los dos seguros mecánicos
export const beat05 = {
  id: 'beat_05',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    // La tapa frontal se desliza suavemente fuera de escena hacia la derecha (nunca desaparece de golpe!)
    const pAbre = progresoTramo(progreso, 0.20, 0.68, easing.easeInOutCubic);
    o.retractor.fijarTapa(true, pAbre);
    acoplarCintaYCarrete(o.retractor, progresoTramo(progreso, 0.52, 0.95) * 1.4, { base: 0.74, factor: 0.18, max: 1.15 });

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    ctx.hud.mostrarTitularPop('DOS SEGUROS MECÁNICOS', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(1.1, 0.85, 0.2),
      'SEGURO 1: PÉNDULO',
      ventanaOpacidad(progreso, 0.52, 0.90),
      -70,
      95
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(1.45, 2.15, 0.2),
      'SEGURO 2: CENTRÍFUGO',
      ventanaOpacidad(progreso, 0.62, 0.94),
      -105,
      -85
    );
  },
};
