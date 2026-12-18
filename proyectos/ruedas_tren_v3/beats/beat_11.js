import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL, HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 11 — Dolly-in continuo POSES[10] -> POSES[11] sobre el MISMO eje desplazado de beat_10,
// abriendo corte CAD sólido con COTAS CAD milimétricas midiendo R MAYOR vs R MENOR!
export const beat11 = {
  id: 'beat_11',
  duracion: 7.5,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_11', tLocal, progreso, { mostrarVelo: 0.84 });

    // Permanencia exacta: hereda el desplazamiento +X de beat_10 sin saltar!
    const xDesp = HOLGURA_MAX * 0.86;
    const kin = o.parConico.posicionarSobreRieles(xDesp, 0);

    // Corte CAD entra suavemente (0.06..0.30) y se cierra suavemente al final (0.86..1.0) para empalmar con beat_12!
    const pAbre = progresoTramo(progreso, 0.05, 0.30, easing.easeInOutCubic);
    const pCierra = progresoTramo(progreso, 0.86, 0.99, easing.easeInOutCubic);
    const pCorte = pAbre * (1 - pCierra);
    if (pCorte > 0.02) {
      const zPl = mezclar(0.85, 0.0, pCorte);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    // Dolly-in continuo POSES[10] -> POSES[11]
    aplicarCamaraSecuencia(ctx, 11, progreso, { deriva: 0.04 });

    // Dos COTAS CAD EXACTAS frente al corte (z = 0.08) desde el centro inclinado del eje hasta el tope del riel!
    const escDer = progresoTramo(progreso, 0.24, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    const escIzq = progresoTramo(progreso, 0.48, 0.62, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));

    const yCentroDer = kin.yCentro + Math.sin(kin.rollZ) * (TROCHA * 0.5);
    const yCentroIzq = kin.yCentro - Math.sin(kin.rollZ) * (TROCHA * 0.5);

    o.cotaAzul.actualizar(
      new THREE.Vector3(TROCHA * 0.5, yCentroDer, 0.12),
      new THREE.Vector3(TROCHA * 0.5, ALTURA_TOPE_RIEL, 0.12),
      escDer
    );
    o.cotaRoja.actualizar(
      new THREE.Vector3(-TROCHA * 0.5, yCentroIzq, 0.12),
      new THREE.Vector3(-TROCHA * 0.5, ALTURA_TOPE_RIEL, 0.12),
      escIzq
    );

    ctx.hud.mostrarTitularPop('RADIOS DISTINTOS AL INSTANTE', 'rojo', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(TROCHA * 0.5, yCentroDer + 0.30, 0.10),
      'RADIO +',
      ventanaOp(progreso, 0.26, 0.88),
      { desfaseX: -10, desfaseY: -160 }
    );
    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(-TROCHA * 0.5, yCentroIzq + 0.30, 0.10),
      'RADIO −',
      ventanaOp(progreso, 0.50, 0.88),
      { desfaseX: 10, desfaseY: -160 }
    );
  },
};
