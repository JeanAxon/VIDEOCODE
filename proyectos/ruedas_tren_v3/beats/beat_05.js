import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 05 — Grúa ascendente y vuelo continuo POSES[4] (vía recta) -> POSES[5] (cenital perfecto sobre la curva)
export const beat05 = {
  id: 'beat_05',
  duracion: 6.6,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_05', tLocal, progreso, { mostrarVelo: 0.90 });

    // Par en vía recta continúa suavemente mientras la locomotora despeja el centro de la curva para medir los arcos
    o.parConico.posicionarSobreRieles(0, mezclar(0.8, 0.0, progreso));
    o.locomotora.fijarEnViaCurva(o.viaCurva, mezclar(0.76, 0.96, progreso), {
      desfaseRadial: 0.04,
      giroRad: progreso * 6.0,
    });

    o.flujoExterior.malla.visible = progreso > 0.16;
    o.flujoInterior.malla.visible = progreso > 0.16;

    // Vuelo en grúa continuo POSES[4] -> POSES[5]
    aplicarCamaraSecuencia(ctx, 5, progreso, { deriva: 0.06 });

    ctx.hud.mostrarTitularPop('LA TRAMPA DE LA CURVA', 'rojo', tLocal, 0.12);

    const pExt = o.viaCurva.puntoEnCurva(0.56, 1.0);
    const pInt = o.viaCurva.puntoEnCurva(0.36, -1.0);
    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(pExt.x, 0.55, pExt.z),
      'RIEL MÁS LARGO',
      ventanaOp(progreso, 0.28, 0.90),
      { desfaseX: 85, desfaseY: -105 }
    );
    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(pInt.x, 0.55, pInt.z),
      'RIEL MÁS CORTO',
      ventanaOp(progreso, 0.40, 0.90),
      { desfaseX: -85, desfaseY: 55 }
    );
  },
};
