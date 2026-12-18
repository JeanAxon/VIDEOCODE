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

const TRAMO = obtenerTramoCamara(22);

// BEAT 22 — Regreso panorámico al retractor ensamblándose pieza por pieza en el taller vivo
export const beat22 = {
  id: 'beat_22',
  duracion: 6.3,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    const pEnsamble = progresoTramo(progreso, 0.18, 0.84, easing.easeInOutCubic);
    o.retractor.fijarExplosion((1 - pEnsamble) * 0.55);
    acoplarCintaYCarrete(o.retractor, progresoTramo(progreso, 0.18, 1.0) * 2.2, { base: 0.72, factor: 0.18, max: 1.15 });
    o.retractor.fijarInclinacionPendulo(0, Math.sin(progreso * Math.PI) * 0.20);

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    ctx.hud.mostrarTitularPop('CARRETE + ENGRANE + PÉNDULO', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 1.25, 0.25),
      'TODO ENCAJA CON PRECISIÓN',
      ventanaOpacidad(progreso, 0.38, 0.90),
      -100,
      115
    );
  },
};
