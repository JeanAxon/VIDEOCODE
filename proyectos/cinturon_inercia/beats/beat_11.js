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

const TRAMO = obtenerTramoCamara(11);

// BEAT 11 — Travelling continuo a la carretera: conducción constante, gravedad mantiene la bolita vertical
export const beat11 = {
  id: 'beat_11',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    const xRel = mezclar(-1.8, 1.6, progresoTramo(progreso, 0.14, 1.0));
    o.auto.fijarEstado({
      xAuto: xRel,
      cabeceoAuto: 0,
      anguloPendulo: 0,
      mostrarIndicador: true,
      inclinacionManiquies: 0.02,
      latigazoCabeza: 0,
      elevacionBrazos: 0,
      cinturonTenso: false,
    });

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.lineal) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    // Flecha azul flotando limpiamente encima del aro del indicador (cero penetración)
    const xMundo = ESTACIONES.AUTO_X + xRel;
    const escF = progresoTramo(progreso, 0.32, 0.44, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.80, 0.90, easing.easeOutCubic));
    o.flechaAzul.actualizar(
      new THREE.Vector3(xMundo - 0.18, 3.65, 0.55),
      new THREE.Vector3(xMundo - 0.18, 3.05, 0.55),
      escF
    );

    ctx.hud.mostrarTitularPop('PÉNDULO DE INERCIA', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(xMundo - 0.18, 2.25, 0.25),
      'GRAVEDAD LA MANTIENE QUIETA',
      ventanaOpacidad(progreso, 0.32, 0.88),
      -105,
      115
    );
  },
};
