import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  ESTACIONES,
  prepararFrameVivo,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(21);

// BEAT 21 — Travelling panorámico hasta los 3 primos mecánicos en la pradera
export const beat21 = {
  id: 'beat_21',
  duracion: 6.3,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    o.primos.items.forEach((it, idx) => {
      it.engrane.fijarAngulo(ctx.tGlobal * (1.2 + idx * 0.35));
      // La uña salta orgánicamente cada vez que pasa un diente del engrane
      const dientes = 10;
      const faseDiente = ((ctx.tGlobal * (1.2 + idx * 0.35)) * dientes) / (Math.PI * 2);
      const clic = Math.pow(faseDiente - Math.floor(faseDiente), 2);
      it.una.rotation.z = 0.42 + clic * 0.16;
    });

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    ctx.hud.mostrarTitularPop('EL MISMO TRUCO EN TODO', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.PRIMOS_X - 2.0, 1.35, 0.2),
      'CARRETES',
      ventanaOpacidad(progreso, 0.26, 0.88),
      -40,
      105
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.PRIMOS_X, 1.35, 0.2),
      'GRÚAS',
      ventanaOpacidad(progreso, 0.40, 0.90),
      -20,
      -95
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.PRIMOS_X + 2.0, 1.35, 0.2),
      'ESCALADA',
      ventanaOpacidad(progreso, 0.54, 0.94),
      -85,
      105
    );
  },
};
