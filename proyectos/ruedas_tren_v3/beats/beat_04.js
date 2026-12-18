import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 04 — Empalma desde el corte CAD de beat_03 (POSES[3]) cerrándolo suavemente mientras orbita a 3/4 (POSES[4])
export const beat04 = {
  id: 'beat_04',
  duracion: 6.8,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_04', tLocal, progreso, { mostrarVelo: 0.80 });

    // Cierre suave del corte CAD heredado de beat_03 en los primeros 18% (continuidad total!)
    const pCierreCorte = progresoTramo(progreso, 0.0, 0.18, easing.easeInOutCubic);
    if (pCierreCorte < 0.98) {
      const zPl = mezclar(0.0, 0.90, pCierreCorte);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    const zAv = mezclar(0.0, 0.8, progresoTramo(progreso, 0.15, 1.0, easing.easeInOutCubic));
    const vueltas = progreso * 2.0;
    o.parConico.posicionarSobreRieles(0, zAv);
    o.parConico.girar(vueltas * Math.PI * 2);

    // Órbita fluida POSES[3] -> POSES[4]
    aplicarCamaraSecuencia(ctx, 4, progreso, { deriva: 0.08 });

    // Dos flechas finas tangenciales encima de cada rueda mostrando misma velocidad angular
    const esc = progresoTramo(progreso, 0.24, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    const yTope = o.parConico.alturaCentroY + 0.74;
    o.flechaEscenaAzul1.actualizar(
      new THREE.Vector3(-TROCHA * 0.5, yTope, zAv - 0.18),
      new THREE.Vector3(-TROCHA * 0.5, yTope, zAv + 0.56),
      esc
    );
    o.flechaEscenaAzul2.actualizar(
      new THREE.Vector3(TROCHA * 0.5, yTope, zAv - 0.18),
      new THREE.Vector3(TROCHA * 0.5, yTope, zAv + 0.56),
      esc
    );

    ctx.hud.mostrarTitularPop('MISMAS REVOLUCIONES', 'negro', tLocal, 0.12);
    const vStr = `${Math.min(2.0, vueltas).toFixed(1)} VUELTAS`;
    o.capas2D.mostrarTarjetaDatos([
      { etiqueta: 'RUEDA IZQ', valor: vStr, color: '#1E73BE' },
      { etiqueta: 'BLOQUEO', valor: '=', color: '#E5392E' },
      { etiqueta: 'RUEDA DER', valor: vStr, color: '#1E73BE' },
    ], { opacidad: ventanaOp(progreso, 0.14, 0.92), y: 240 });
  },
};
