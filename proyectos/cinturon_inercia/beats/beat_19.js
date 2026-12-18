import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(19);

// BEAT 19 — Regreso continuo al retractor inclinado: la gravedad hace rodar la bolita y sube la uña
export const beat19 = {
  id: 'beat_19',
  duracion: 6.0,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Retractor completo inclinado por la cuesta (jamás oculta piezas)
    o.retractor.fijarExtensionCinta(0.62);
    o.retractor.fijarAnguloCarrete(o.retractor.alinearAValleTrinquete(0.5));

    const pTilt = progresoTramo(progreso, 0.18, 0.62, easing.easeInOutCubic);
    o.retractor.grupo.rotation.x = mezclar(0, 0.26, pTilt);
    o.retractor.fijarAcoplePenduloYUna(progresoTramo(progreso, 0.34, 0.64, easing.easeOutCubic));

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    ctx.hud.mostrarTitularPop('LA GRAVEDAD INCLINA EL PÉNDULO', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 0.95, 0.25),
      'NO ESTÁ ROTO: ES GRAVEDAD',
      ventanaOpacidad(progreso, 0.38, 0.90),
      -105,
      100
    );
  },
};
