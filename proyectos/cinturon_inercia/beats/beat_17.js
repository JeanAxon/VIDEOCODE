import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  reboteAmortiguado,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(17);

// BEAT 17 — Enganche del tambor exterior y clic instantáneo con rebote elástico amortiguado
export const beat17 = {
  id: 'beat_17',
  duracion: 6.1,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    // Secuencia causa-efecto clarísima en 3 pasos:
    // 1) 0.00..0.34: pesas abiertas enganchan el diente rojo interno del anillo exterior
    // 2) 0.34..0.52: ese enganche arrastra el anillo exterior 20° -> su leva inferior empuja la uña roja
    // 3) 0.52..1.00: la uña calza exactamente en el valle del trinquete -> ¡CLIC! todo frena con rebote elástico!
    const anguloParada = o.retractor.alinearAValleTrinquete(2.4);
    const pGiro = progresoTramo(progreso, 0.0, 0.48, easing.easeOutCubic);
    const pArrastre = progresoTramo(progreso, 0.32, 0.50, easing.easeOutCubic);
    const pClic = progresoTramo(progreso, 0.40, 0.54, easing.easeOutCubic);
    const reb = reboteAmortiguado(Math.max(0, (progreso - 0.50) * 3.0), 34, 9.0);

    o.retractor.fijarAnguloCarrete(pGiro * anguloParada + reb * 0.045);
    o.retractor.fijarExtensionCinta(0.75);
    o.retractor.fijarAperturaCentrifuga(1.0, pArrastre);
    o.retractor.fijarTrabaUna(Math.min(1, pClic + Math.max(0, reb * 0.05)));

    if (progreso >= 0.48 && progreso <= 0.86) {
      o.polvoClic.grupo.visible = true;
      o.polvoClic.actualizar((progreso - 0.48) * 1.6);
    }

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    ctx.hud.mostrarTitularPop('¡ENGANCHA Y CLAVA LA UÑA!', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(1.15, 1.55, 0.35),
      'ANILLO GIRA → EMPUJA LA UÑA → ¡CLIC!',
      ventanaOpacidad(progreso, 0.36, 0.92),
      -120,
      115
    );
  },
};
