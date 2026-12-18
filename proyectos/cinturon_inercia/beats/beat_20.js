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

const TRAMO = obtenerTramoCamara(20);

// BEAT 20 — Cómo se destraba: soltar la cinta gira atrás el diente, la uña baja y la bolita vuelve al centro
export const beat20 = {
  id: 'beat_20',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Retractor completo: inicia trabado en valle exacto, retrocede un poco la cinta, uña baja y bolita cae
    const angTraba = o.retractor.alinearAValleTrinquete(1.0);
    const pSuelta = progresoTramo(progreso, 0.26, 0.58, easing.easeInOutCubic);
    const pLibre = progresoTramo(progreso, 0.62, 0.96, easing.easeOutCubic);
    const ang = mezclar(angTraba, angTraba - 0.55, pSuelta) + pLibre * 1.6;
    acoplarCintaYCarrete(o.retractor, ang, { base: 0.64, factor: 0.18, max: 1.15 });
    o.retractor.fijarAcoplePenduloYUna(1 - pSuelta);

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha verde flotando limpiamente delante de la cinta (z = +1.25, cero penetración)
    const escF = progresoTramo(progreso, 0.26, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.72, 0.84, easing.easeOutCubic));
    o.flechaVerde.actualizar(
      new THREE.Vector3(0.0, 3.65, 1.25),
      new THREE.Vector3(0.0, 2.85, 1.25),
      escF
    );

    ctx.hud.mostrarTitularPop('¿CÓMO SE DESTRABA?', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 1.25, 0.25),
      'SUELTA UN POCO Y LIBERA',
      ventanaOpacidad(progreso, 0.34, 0.90),
      -100,
      105
    );
  },
};
