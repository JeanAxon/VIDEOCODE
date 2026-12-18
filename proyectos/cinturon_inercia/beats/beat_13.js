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

const TRAMO = obtenerTramoCamara(13);

// BEAT 13 — Travelling continuo al auto estacionado (velocidad cero, bolita completamente quieta)
export const beat13 = {
  id: 'beat_13',
  duracion: 6.0,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Humor cotidiano: el conductor da dos jaloncitos impacientes contra el cinturón trabado y niega con la cabeza!
    const tiron1 = Math.sin(progresoTramo(progreso, 0.28, 0.46) * Math.PI);
    const tiron2 = Math.sin(progresoTramo(progreso, 0.52, 0.70) * Math.PI);
    const incl = (tiron1 + tiron2) * 0.22;
    const negacion = Math.sin(progresoTramo(progreso, 0.70, 0.94) * Math.PI * 3) * 0.35;
    o.auto.fijarEstado({
      xAuto: 0,
      cabeceoAuto: 0,
      anguloPendulo: 0,
      mostrarIndicador: true,
      inclinacionManiquies: incl,
      latigazoCabeza: incl * 0.4,
      giroCabezaY: negacion,
      elevacionBrazos: (tiron1 + tiron2) * 0.22,
      cinturonTenso: incl > 0.08,
    });

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.92 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.08;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    ctx.hud.mostrarTitularPop('¿Y SI ESTÁS ESTACIONADO?', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.AUTO_X - 0.18, 2.25, 0.2),
      'AUTO QUIETO = BOLITA QUIETA',
      ventanaOpacidad(progreso, 0.32, 0.90),
      -105,
      115
    );
  },
};
