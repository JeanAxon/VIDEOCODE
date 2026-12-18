import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 15 — Travelling continuo POSES[14] (vía recta) -> POSES[15] (Locomotora rayos X entrando a la curva real)
export const beat15 = {
  id: 'beat_15',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_15', tLocal, progreso, { mostrarVelo: 0.82 });

    const u = mezclar(0.28, 0.66, progreso);
    const desfase = mezclar(0.0, HOLGURA_MAX * 0.88, progresoTramo(progreso, 0.18, 0.72, easing.easeInOutCubic));
    const opCarr = mezclar(0.95, 0.24, progresoTramo(progreso, 0.14, 0.48, easing.easeInOutCubic));
    const pt = o.locomotora.fijarEnViaCurva(o.viaCurva, u, {
      desfaseRadial: desfase,
      giroRad: progreso * 10.5,
      opacidadCarroceria: opCarr,
    });

    // Travelling continuo POSES[14] -> POSES[15]
    aplicarCamaraSecuencia(ctx, 15, progreso, { deriva: 0.08 });

    // Flecha fina radial alineada EXACTAMENTE con el vector normal centrífugo de la curva!
    const esc = progresoTramo(progreso, 0.26, 0.40, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    o.flechaEscenaAzul1.actualizar(
      new THREE.Vector3(pt.x - pt.normalX * 0.35, 1.35, pt.z - pt.normalZ * 0.35),
      new THREE.Vector3(pt.x + pt.normalX * 0.85, 1.35, pt.z + pt.normalZ * 0.85),
      esc
    );

    ctx.hud.mostrarTitularPop('INERCIA EN LA CURVA', 'negro', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(pt.x + pt.normalX * 0.55, 1.35, pt.z + pt.normalZ * 0.55),
      'EMPUJE DE INERCIA',
      ventanaOp(progreso, 0.28, 0.88),
      { desfaseX: -45, desfaseY: -120 }
    );
  },
};
