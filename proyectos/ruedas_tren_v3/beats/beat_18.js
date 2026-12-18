import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL, ANCHO_BANDA, GROSOR_PESTANA } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 18 — Travelling de regreso POSES[17] (viaducto) -> POSES[18] (corte CAD sólido de la pestaña en vía recta)
export const beat18 = {
  id: 'beat_18',
  duracion: 6.7,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_18', tLocal, progreso, { mostrarVelo: 0.84 });
    o.parConico.posicionarSobreRieles(0, 0);
    o.parConico.resaltarPestanas(true);

    // Corte CAD entra suave al llegar a la rueda
    const pCorte = progresoTramo(progreso, 0.24, 0.56, easing.easeInOutCubic);
    if (pCorte > 0.02) {
      const zPl = mezclar(0.85, 0.0, pCorte);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    // Travelling continuo POSES[17] -> POSES[18]
    aplicarCamaraSecuencia(ctx, 18, progreso, { deriva: 0.05 });

    // Flecha fina macro apuntando EXACTAMENTE a la punta inferior de la pestaña vertical (cero traspaso!)
    const xPestanaCentro = TROCHA * 0.5 - ANCHO_BANDA * 0.5 - GROSOR_PESTANA * 0.5;
    const esc = progresoTramo(progreso, 0.44, 0.58, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.97, easing.easeOutCubic));
    o.flechaMacroRoja.actualizar(
      new THREE.Vector3(xPestanaCentro - 0.36, ALTURA_TOPE_RIEL + 0.28, 0.08),
      new THREE.Vector3(xPestanaCentro - 0.05, ALTURA_TOPE_RIEL - 0.05, 0.08),
      esc
    );

    ctx.hud.mostrarTitularPop('¿PARA QUÉ SIRVE LA PESTAÑA?', 'rojo', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xPestanaCentro, ALTURA_TOPE_RIEL + 0.06, 0.06),
      'PESTAÑA VERTICAL',
      ventanaOp(progreso, 0.42, 0.92),
      { desfaseX: -95, desfaseY: -185 }
    );
  },
};
