import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  ESTACIONES,
  prepararFrameVivo,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(3);

// BEAT 03 — Travelling panorámico por la pradera hasta la mesa de madera: desmentido del chip
export const beat03 = {
  id: 'beat_03',
  duracion: 6.1,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    o.mito.cruzRoja.visible = true;
    const pCruz = progresoTramo(progreso, 0.40, 0.58, easing.easeOutBack);
    o.mito.cruzRoja.position.set(-1.35, mezclar(2.5, 1.15, pCruz), 0.15);
    o.mito.cruzRoja.rotation.set(-0.38, 0, 0);
    o.mito.cruzRoja.scale.setScalar(Math.max(0.001, pCruz * 0.82));

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.92 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.08;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    ctx.hud.mostrarTitularPop('NO USA COMPUTADORA NI CHIPS', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.MITOS_X - 1.35, 0.75, 0),
      'CERO CABLES ADENTRO',
      ventanaOpacidad(progreso, 0.44, 0.90),
      -80,
      115
    );
  },
};
