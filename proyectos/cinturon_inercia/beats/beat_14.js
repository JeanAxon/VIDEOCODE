import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  acoplarCintaYCarrete,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(14);

// BEAT 14 — Regreso continuo al retractor: jalón rápido acciona el segundo seguro en el eje
export const beat14 = {
  id: 'beat_14',
  duracion: 6.3,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 5 de construcción progresiva: el embrague centrífugo entra físicamente al eje derecho!
    const pEntra = progresoTramo(progreso, 0.16, 0.44, easing.easeOutBack);
    o.retractor.fijarEtapaConstruccion({ trinquete: 1, una: 1, pendulo: 1, centrifugo: pEntra });

    const pJalon = progresoTramo(progreso, 0.42, 0.76, easing.easeOutCubic);
    acoplarCintaYCarrete(o.retractor, pJalon * 4.2, { base: 0.70, factor: 0.13, max: 1.22 });
    o.retractor.fijarAperturaCentrifuga(progresoTramo(progreso, 0.56, 0.80, easing.easeOutBack));

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    // Flecha verde flotando limpiamente afuera del tambor (x = +2.65 -> +2.05, cero penetración)
    const escF = progresoTramo(progreso, 0.52, 0.64, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.96, easing.easeOutCubic));
    o.flechaVerde.actualizar(
      new THREE.Vector3(2.65, 3.25, 1.05),
      new THREE.Vector3(2.05, 2.75, 0.72),
      escF
    );

    ctx.hud.mostrarTitularPop('EL SEGUNDO SEGURO', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(1.55, 2.05, 0.2),
      'SEGURO EN EL CARRETE',
      ventanaOpacidad(progreso, 0.50, 0.92),
      -95,
      115
    );
  },
};
