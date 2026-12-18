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

const TRAMO = obtenerTramoCamara(4);

// BEAT 04 — Paneo continuo sobre la misma mesa hacia la batería 12V tachada
export const beat04 = {
  id: 'beat_04',
  duracion: 6.0,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    o.mito.cruzRoja.visible = true;
    const pCruz = progresoTramo(progreso, 0.24, 0.44, easing.easeOutBack);
    o.mito.cruzRoja.position.set(1.35, 1.05, 0.85);
    o.mito.cruzRoja.scale.setScalar(Math.max(0.001, pCruz * 0.72));

    // El retractor al fondo sigue vivo en el mismo mundo
    const pTraba = progresoTramo(progreso, 0.55, 0.75, easing.easeOutBack);
    o.retractor.fijarInclinacionPendulo(0, 0.45 * pTraba);
    o.retractor.fijarTrabaUna(pTraba);

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    ctx.hud.mostrarTitularPop('FUNCIONA SIN BATERÍA', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ESTACIONES.MITOS_X + 1.35, 1.55, 0.4),
      'SIN CORRIENTE TRABA IGUAL',
      ventanaOpacidad(progreso, 0.34, 0.90),
      -95,
      115
    );
  },
};
