import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
  instantePalabra,
} from '../utileria/escenaTrenV3.js';

// BEAT 02 — Travelling continuo POSES[1] (bogie curva) -> POSES[2] (macro limpio vía recta),
// midiendo con COTA CAD EXACTA el espacio de aire libre (x = 0.82 .. 0.925) entre pestaña y riel!
export const beat02 = {
  id: 'beat_02',
  duracion: 6.4,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_02', tLocal, progreso, { mostrarVelo: 0.84 });
    const { durReal, tReal } = o;
    const tPreg = instantePalabra('beat_02', 'ENTONCES', 0.56, durReal);

    // La locomotora continúa saliendo suave en curva mientras el par montado de vía recta rueda vivo
    const opCarr = mezclar(0.22, 1.0, progresoTramo(progreso, 0.0, 0.35, easing.easeInOutCubic));
    o.locomotora.fijarEnViaCurva(o.viaCurva, mezclar(0.56, 0.72, progreso), {
      desfaseRadial: 0.03,
      giroRad: 11.5 + progreso * 8.0,
      opacidadCarroceria: opCarr,
    });

    const zPar = mezclar(-0.6, 0.0, progresoTramo(progreso, 0.15, 0.92, easing.easeOutCubic));
    o.parConico.posicionarSobreRieles(0, zPar);
    o.parConico.girar(zPar * 1.65 + progreso * 2.4);
    o.parConico.resaltarPestanas(true);

    // Pulso azul sutil exactamente en el hueco libre (x = 0.8725, y = ALTURA_TOPE_RIEL + 0.02)
    const xHueco = TROCHA * 0.5 - 0.128;
    if (progreso > 0.30) {
      o.anilloPulso.actualizar((progreso - 0.30) / 0.65, {
        inicio: 0.02, duracion: 0.85,
        x: xHueco, y: ALTURA_TOPE_RIEL + 0.02, z: zPar + 0.16,
        escalaMin: 0.35, escalaMax: 1.05, intensidad: 0.9,
      });
    }

    // Travelling continuo POSES[1] -> POSES[2] (CERO cortes!)
    aplicarCamaraSecuencia(ctx, 2, progreso, { deriva: 0.06 });

    // Cota CAD doble exacta entre la cara externa de la pestaña (x=0.82) y cara interna del riel (x=0.925)!
    const escCota = progresoTramo(progreso, 0.36, 0.52, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.98, easing.easeOutCubic));
    o.cotaAzul.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.18, ALTURA_TOPE_RIEL - 0.02, zPar + 0.22),
      new THREE.Vector3(TROCHA * 0.5 - 0.075, ALTURA_TOPE_RIEL - 0.02, zPar + 0.22),
      escCota
    );
    // Flecha fina diagonal indicando claramente ese hueco desde el espacio interior libre
    o.flechaMacroAzul.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.48, ALTURA_TOPE_RIEL + 0.24, zPar + 0.22),
      new THREE.Vector3(xHueco - 0.02, ALTURA_TOPE_RIEL + 0.02, zPar + 0.22),
      escCota
    );

    if (tReal < tPreg) {
      ctx.hud.mostrarTitularPop('FLOTA EN EL AIRE', 'negro', tReal, 0.12);
    } else {
      ctx.hud.mostrarTitularPop('¿QUÉ EVITA QUE SE SALGA?', 'rojo', tReal - tPreg, 0.10);
    }

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xHueco, ALTURA_TOPE_RIEL + 0.10, zPar + 0.18),
      'AIRE LIBRE',
      ventanaOp(progreso, 0.36, 0.92),
      { desfaseX: -105, desfaseY: -155 }
    );
  },
};
