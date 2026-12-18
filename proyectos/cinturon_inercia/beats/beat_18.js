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

const TRAMO = obtenerTramoCamara(18);

// BEAT 18 — Travelling continuo a la carretera: la calle se inclina en subida empinada
export const beat18 = {
  id: 'beat_18',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    const pCuesta = progresoTramo(progreso, 0.18, 0.70, easing.easeInOutCubic);
    const angRampa = mezclar(0, 0.34, pCuesta);
    o.auto.fijarEstado({
      xAuto: 0,
      inclinacionRampa: angRampa,
      anguloPendulo: -angRampa * 1.45,
      mostrarIndicador: true,
      inclinacionManiquies: 0.14 * progresoTramo(progreso, 0.52, 0.75, easing.easeOutCubic),
      latigazoCabeza: 0.06 * progresoTramo(progreso, 0.52, 0.75, easing.easeOutCubic),
      elevacionBrazos: 0.15 * progresoTramo(progreso, 0.52, 0.75, easing.easeOutCubic),
      cinturonTenso: progreso >= 0.45,
    });

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    // Flecha roja flotando limpiamente encima del aro indicador inclinado (cero penetración)
    const escF = progresoTramo(progreso, 0.48, 0.60, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    o.flechaRoja.actualizar(
      new THREE.Vector3(ESTACIONES.AUTO_X - 0.85, 4.75, 0.85),
      new THREE.Vector3(ESTACIONES.AUTO_X - 0.85, 4.10, 0.85),
      escF
    );

    ctx.hud.mostrarTitularPop('POR ESO SE TRABA EN SUBIDAS', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.AUTO_X - 0.35, 2.2, 0.25),
      'INCLINACIÓN ACTIVA EL SEGURO',
      ventanaOpacidad(progreso, 0.45, 0.90),
      -105,
      115
    );
  },
};
