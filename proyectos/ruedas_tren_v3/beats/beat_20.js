import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 20 — Travelling continuo POSES[19] -> POSES[20] a la MISMA Locomotora en curva (permanencia 100%)
// recibiendo viento lateral extremo hasta el tope físico exacto de la pestaña!
export const beat20 = {
  id: 'beat_20',
  duracion: 8.2,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_20', tLocal, progreso, { mostrarVelo: 0.82 });
    o.lineasVel.grupo.visible = true;

    const u = mezclar(0.28, 0.66, progreso);
    const pEmpuje = progresoTramo(progreso, 0.22, 0.60, easing.easeOutCubic);
    const desfase = mezclar(0.0, HOLGURA_MAX, pEmpuje);
    const opCarr = mezclar(0.85, 0.22, progresoTramo(progreso, 0.14, 0.42, easing.easeInOutCubic));
    const pt = o.locomotora.fijarEnViaCurva(o.viaCurva, u, {
      desfaseRadial: desfase,
      giroRad: progreso * 9.5,
      opacidadCarroceria: opCarr,
    });
    o.locomotora.parDel.resaltarPestanas(true);
    o.locomotora.parTras.resaltarPestanas(true);

    // Ráfagas de viento lateral 3D cruzando la curva
    o.lineasVel.actualizar(o.tReal * 2.6, {
      activo: 1, velocidad: 6.5, eje: 'x', direccion: 1,
      origen: [pt.x, 1.85, pt.z], intensidad: 0.85,
    });

    if (progreso >= 0.56 && progreso <= 0.88) {
      o.estallido.actualizar((progreso - 0.56) / 0.32, {
        inicio: 0.02, duracion: 0.90,
        origen: [pt.x + pt.normalX * 0.95, 0.56, pt.z + pt.normalZ * 0.95],
        intensidad: 0.9,
      });
    }

    // Travelling continuo POSES[19] -> POSES[20]
    aplicarCamaraSecuencia(ctx, 20, progreso, { deriva: 0.06 });

    // Flecha fina roja indicando el empuje del viento lateral
    const esc = progresoTramo(progreso, 0.24, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    o.flechaEscenaRoja.actualizar(
      new THREE.Vector3(pt.x - 1.35, 1.45, pt.z),
      new THREE.Vector3(pt.x - 0.15, 1.45, pt.z),
      esc
    );

    ctx.hud.mostrarTitularPop('SEGURO DE EMERGENCIA', 'rojo', tLocal, 0.12);
    o.fxPantalla.flash(progreso, { inicio: 0.56, duracion: 0.08, color: '#FFD447', intensidad: 0.30 });

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(pt.x + 0.85, 0.72, pt.z),
      'TOPE DE EMERGENCIA',
      ventanaOp(progreso, 0.40, 0.90),
      { desfaseX: -50, desfaseY: -125 }
    );
  },
};
