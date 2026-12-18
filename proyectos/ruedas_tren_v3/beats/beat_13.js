import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 13 — Vuelo continuo POSES[12] (curva) -> POSES[13] (cenital vía recta): la rueda derecha avanza más y centra el eje
export const beat13 = {
  id: 'beat_13',
  duracion: 7.4,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_13', tLocal, progreso, { mostrarVelo: 0.88 });

    // Permanencia: arranca desde xDesp = +0.86*HOLGURA_MAX heredado de beats 10-12 y se corrige hacia x = 0!
    const pCorr = progresoTramo(progreso, 0.14, 0.92, easing.easeInOutCubic);
    const xDesp = mezclar(HOLGURA_MAX * 0.86, 0.0, pCorr);
    const zPos = mezclar(-0.8, 1.0, progreso);
    const yaw = Math.sin(pCorr * Math.PI) * 0.10;

    o.parConico.posicionarSobreRieles(xDesp, zPos);
    o.parConico.grupo.rotation.y = yaw;
    o.parConico.girar(zPos * 1.65);

    // Vuelo continuo POSES[12] -> POSES[13]
    aplicarCamaraSecuencia(ctx, 13, progreso, { deriva: 0.06 });

    // Flechas finas precisas encima de cada rueda (derecha larga vs izquierda corta)
    const esc = progresoTramo(progreso, 0.24, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    const yF = o.parConico.alturaCentroY + 0.72;
    o.flechaEscenaAzul1.actualizar(
      new THREE.Vector3(xDesp + TROCHA * 0.5, yF, zPos + 0.22),
      new THREE.Vector3(xDesp + TROCHA * 0.5 - 0.14, yF, zPos + 1.52),
      esc
    );
    o.flechaEscenaAzul2.actualizar(
      new THREE.Vector3(xDesp - TROCHA * 0.5, yF, zPos + 0.22),
      new THREE.Vector3(xDesp - TROCHA * 0.5 - 0.03, yF, zPos + 0.88),
      esc
    );

    ctx.hud.mostrarTitularPop('SE AUTOCENTRA SOLO', 'negro', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xDesp + TROCHA * 0.5, yF, zPos + 0.95),
      'AVANZA MÁS',
      ventanaOp(progreso, 0.28, 0.88),
      { desfaseX: -65, desfaseY: -135 }
    );
  },
};
