import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL, ANCHO_BANDA } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 19 — Empalma desde beat_18 (corte CAD) cerrándolo suave mientras orbita rasante POSES[18] -> POSES[19],
// acotando con COTA CAD MILIMÉTRICA el hueco exacto de 6 a 10 mm!
export const beat19 = {
  id: 'beat_19',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_19', tLocal, progreso, { mostrarVelo: 0.84 });
    o.parConico.resaltarPestanas(true);

    // Cierre suave del corte CAD heredado de beat_18
    const pCierre = progresoTramo(progreso, 0.0, 0.20, easing.easeInOutCubic);
    if (pCierre < 0.98) {
      const zPl = mezclar(0.0, 0.90, pCierre);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    const zPos = mezclar(0.0, 0.65, progresoTramo(progreso, 0.16, 1.0, easing.easeInOutCubic));
    o.parConico.posicionarSobreRieles(0, zPos);
    o.parConico.girar(zPos * 1.65 + progreso * 2.4);

    // Pulso azul en el hueco exacto
    const xCaraPestana = TROCHA * 0.5 - ANCHO_BANDA * 0.5; // 0.82
    const xCaraRiel = TROCHA * 0.5 - 0.075;                 // 0.925
    const xCentroHueco = (xCaraPestana + xCaraRiel) * 0.5;

    o.anilloPulso.actualizar((progreso * 1.6) % 1, {
      inicio: 0.05, duracion: 0.85,
      x: xCentroHueco, y: ALTURA_TOPE_RIEL + 0.02, z: zPos + 0.16,
      escalaMin: 0.35, escalaMax: 1.0, intensidad: 0.85,
    });

    // Órbita rasante continua POSES[18] -> POSES[19]
    aplicarCamaraSecuencia(ctx, 19, progreso, { deriva: 0.06 });

    // Cota CAD exacta con topes perpendiculares entre la pestaña (0.82) y el acero del riel (0.925)
    const esc = progresoTramo(progreso, 0.20, 0.34, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.97, easing.easeOutCubic));
    o.cotaAzul.actualizar(
      new THREE.Vector3(xCaraPestana, ALTURA_TOPE_RIEL - 0.02, zPos + 0.24),
      new THREE.Vector3(xCaraRiel, ALTURA_TOPE_RIEL - 0.02, zPos + 0.24),
      esc
    );
    o.flechaMacroAzul.actualizar(
      new THREE.Vector3(xCentroHueco - 0.36, ALTURA_TOPE_RIEL + 0.24, zPos + 0.24),
      new THREE.Vector3(xCentroHueco - 0.02, ALTURA_TOPE_RIEL + 0.02, zPos + 0.24),
      esc
    );

    ctx.hud.mostrarTitularPop('HOLGURA DE 6 A 10 MM', 'negro', tLocal, 0.12);

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xCentroHueco, ALTURA_TOPE_RIEL + 0.14, zPos + 0.20),
      '6 A 10 MM LIBRES',
      ventanaOp(progreso, 0.22, 0.90),
      { desfaseX: -85, desfaseY: -195 }
    );
  },
};
