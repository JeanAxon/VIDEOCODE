import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  acoplarCintaYCarrete,
  reboteAmortiguado,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(23);

// BEAT 23 — Demostración final integrada: carrete + centrífugo + péndulo + uña trabando con rebote real
export const beat23 = {
  id: 'beat_23',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    const anguloParada = o.retractor.alinearAValleTrinquete(3.2);
    const pGiro = progresoTramo(progreso, 0.0, 0.46, easing.easeOutCubic);
    const pTraba = progresoTramo(progreso, 0.44, 0.58, easing.easeOutCubic);
    const reb = reboteAmortiguado(Math.max(0, (progreso - 0.50) * 3.0), 32, 9.0);
    acoplarCintaYCarrete(o.retractor, pGiro * anguloParada + reb * 0.045, { base: 0.68, factor: 0.20, max: 1.38 });
    o.retractor.fijarAperturaCentrifuga(pTraba);
    o.retractor.fijarAcoplePenduloYUna(Math.min(1, pTraba + Math.max(0, reb * 0.05)));

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    ctx.hud.mostrarTitularPop('CERO ELECTRICIDAD, CERO FALLA', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 1.75, 0.35),
      'PURA FÍSICA MECÁNICA',
      ventanaOpacidad(progreso, 0.45, 0.90),
      -95,
      115
    );
  },
};
