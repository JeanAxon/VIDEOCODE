import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL, ANCHO_BANDA, deltaRadioPorTipo } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 09 — Órbita fluida POSES[8] (corte CAD) -> POSES[9] (3/4 rueda derecha) cerrando suave el corte
// y midiendo con COTAS CAD exactas el radio interior (mayor) vs exterior (menor)!
export const beat09 = {
  id: 'beat_09',
  duracion: 6.4,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_09', tLocal, progreso, { mostrarVelo: 0.80 });

    // Cierre suave del corte CAD heredado de beat_08
    const pCierre = progresoTramo(progreso, 0.0, 0.20, easing.easeInOutCubic);
    if (pCierre < 0.98) {
      const zPl = mezclar(0.0, 0.90, pCierre);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    const zAv = mezclar(0.0, 0.4, progresoTramo(progreso, 0.18, 1.0, easing.easeInOutCubic));
    o.parConico.posicionarSobreRieles(0, zAv);
    o.parConico.girar(zAv * 1.65 + progreso * 1.8);

    // Órbita continua POSES[8] -> POSES[9]
    aplicarCamaraSecuencia(ctx, 9, progreso, { deriva: 0.06 });

    // Dos cotas CAD limpias por FUERA de los bordes de la rueda (z + 0.72) sin atravesar geometría!
    const delta = deltaRadioPorTipo('conica');
    const mitad = ANCHO_BANDA * 0.5;
    const xDer = TROCHA * 0.5;
    const yC = o.parConico.alturaCentroY;

    const escInt = progresoTramo(progreso, 0.24, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    const escExt = progresoTramo(progreso, 0.48, 0.62, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));

    o.cotaAzul.actualizar(
      new THREE.Vector3(xDer - mitad - 0.12, yC, zAv + 0.70),
      new THREE.Vector3(xDer - mitad - 0.12, ALTURA_TOPE_RIEL - delta * 0.5, zAv + 0.70),
      escInt
    );
    o.cotaRoja.actualizar(
      new THREE.Vector3(xDer + mitad + 0.12, yC, zAv + 0.70),
      new THREE.Vector3(xDer + mitad + 0.12, ALTURA_TOPE_RIEL + delta * 0.5, zAv + 0.70),
      escExt
    );

    ctx.hud.mostrarTitularPop('ANCHA ADENTRO, FINA AFUERA', 'negro', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xDer - mitad - 0.12, yC + 0.08, zAv + 0.68),
      'INTERIOR +',
      ventanaOp(progreso, 0.26, 0.88),
      { desfaseX: -110, desfaseY: -115 }
    );
    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xDer + mitad + 0.12, ALTURA_TOPE_RIEL + 0.24, zAv + 0.68),
      'EXTERIOR −',
      ventanaOp(progreso, 0.50, 0.88),
      { desfaseX: 55, desfaseY: -105 }
    );
  },
};
