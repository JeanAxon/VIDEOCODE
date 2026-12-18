import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(15);

// BEAT 15 — Acercamiento continuo al embrague centrífugo (pesita verde + resorte diminuto)
export const beat15 = {
  id: 'beat_15',
  duracion: 6.4,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Vista frontal directa al embrague centrífugo: giro lento, pesas verdes cerradas retenidas por los resortes azules!
    o.retractor.fijarExtensionCinta(0.62);
    o.retractor.fijarAnguloCarrete(progreso * 2.2);
    o.retractor.fijarAperturaCentrifuga(0.06, 0);

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha verde flotando limpiamente afuera del tambor (cero penetración)
    const escF = progresoTramo(progreso, 0.24, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaVerde.actualizar(
      new THREE.Vector3(2.45, 3.35, 1.05),
      new THREE.Vector3(1.95, 2.95, 0.65),
      escF
    );

    ctx.hud.mostrarTitularPop('EMBRAGUE CENTRÍFUGO', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(1.24, 2.24, 0.15),
      '2 PESAS + RESORTES + DIENTES INTERNOS',
      ventanaOpacidad(progreso, 0.26, 0.88),
      -120,
      120
    );
  },
};
