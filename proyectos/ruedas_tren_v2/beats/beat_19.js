import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 19 — Frontal rasante: cota limpia mostrando la holgura de 6 a 10 mm entre pestaña y riel
export const beat19 = {
  id: 'beat_19',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;
    o.parConico.resaltarPestanas(true);

    // Rodadura muy suave en sitio para que no sea foto fija
    const zPos = mezclar(-0.4, 0.4, progreso);
    o.parConico.grupo.position.set(0, o.parConico.alturaCentroY, zPos);
    o.parConico.girar(zPos * 1.4);

    // Cámara frontal rasante al riel derecho
    fijarCamara(
      ctx,
      [TROCHA * 0.5 - 0.12, 0.72, zPos + 4.4],
      [TROCHA * 0.5 - 0.12, ALTURA_TOPE_RIEL - 0.02, zPos],
      3.05,
      0.22
    );

    // Dos flechas técnicas opuestas acotando el hueco libre
    const esc = progresoTramo(progreso, 0.18, 0.32, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.52, ALTURA_TOPE_RIEL - 0.05, zPos + 0.2),
      new THREE.Vector3(TROCHA * 0.5 - 0.22, ALTURA_TOPE_RIEL - 0.05, zPos + 0.2),
      esc
    );
    o.flechaTecnica2.actualizar(
      new THREE.Vector3(TROCHA * 0.5 + 0.28, ALTURA_TOPE_RIEL - 0.05, zPos + 0.2),
      new THREE.Vector3(TROCHA * 0.5 - 0.04, ALTURA_TOPE_RIEL - 0.05, zPos + 0.2),
      esc
    );

    ctx.hud.mostrarTitularPop('HOLGURA DE 6 A 10 MM', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5 - 0.14, ALTURA_TOPE_RIEL - 0.02, zPos),
      '6 A 10 MM LIBRES',
      ventanaOpacidad(progreso, 0.22, 0.90),
      -40,
      -115
    );
  },
};
