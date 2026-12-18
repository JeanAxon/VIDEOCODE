import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL, ANCHO_BANDA, deltaRadioPorTipo } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 08 — Travelling directo POSES[7] (vasos) -> POSES[8] (corte CAD sólido 1:20 rueda real en EST.RECTA_X)
export const beat08 = {
  id: 'beat_08',
  duracion: 6.7,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_08', tLocal, progreso, { mostrarVelo: 0.84 });
    o.parConico.posicionarSobreRieles(0, 0);

    // Corte CAD progresivo sólido (se abre suavemente al acercarse a la rueda real)
    const pCorte = progresoTramo(progreso, 0.22, 0.54, easing.easeInOutCubic);
    if (pCorte > 0.02) {
      const zPl = mezclar(0.85, 0.0, pCorte);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    // Travelling continuo POSES[7] -> POSES[8]
    aplicarCamaraSecuencia(ctx, 8, progreso, { deriva: 0.05 });

    // Flecha fina paralela EXACTAMENTE a la pendiente cónica real de la banda de rodadura (margen 0.06 debajo!)
    const delta = deltaRadioPorTipo('conica');
    const mitad = ANCHO_BANDA * 0.5;
    const xCentro = TROCHA * 0.5;
    const yInt = ALTURA_TOPE_RIEL - delta * 0.5 - 0.055;
    const yExt = ALTURA_TOPE_RIEL + delta * 0.5 - 0.055;

    const esc = progresoTramo(progreso, 0.48, 0.62, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.97, easing.easeOutCubic));
    o.flechaMacroAzul.actualizar(
      new THREE.Vector3(xCentro - mitad, yInt, 0.08),
      new THREE.Vector3(xCentro + mitad, yExt, 0.08),
      esc
    );

    ctx.hud.mostrarTitularPop('PENDIENTE DE 1 EN 20', 'negro', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xCentro, ALTURA_TOPE_RIEL + 0.02, 0.04),
      'CONICIDAD 1 : 20',
      ventanaOp(progreso, 0.44, 0.92),
      { desfaseX: -85, desfaseY: -165 }
    );
  },
};
