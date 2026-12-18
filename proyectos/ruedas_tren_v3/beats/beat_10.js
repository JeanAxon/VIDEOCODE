import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import { prepararFrameV3 } from '../utileria/escenaTrenV3.js';

// BEAT 10 — Órbita fluida POSES[9] -> POSES[10] mostrando AMBAS ruedas del eje deslizarse +1 cm a la derecha
export const beat10 = {
  id: 'beat_10',
  duracion: 5.6,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_10', tLocal, progreso, { mostrarVelo: 0.78 });

    const pDesp = progresoTramo(progreso, 0.22, 0.78, easing.easeInOutCubic);
    const xDesp = mezclar(0.0, HOLGURA_MAX * 0.86, pDesp);
    const zAv = mezclar(0.4, 0.0, progresoTramo(progreso, 0, 1, easing.easeInOutCubic));
    o.parConico.posicionarSobreRieles(xDesp, zAv);
    o.parConico.girar(zAv * 1.62 + progreso * 2.2);

    aplicarCamaraSecuencia(ctx, 10, progreso, { deriva: 0.05 });

    const esc = progresoTramo(progreso, 0.22, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    o.flechaEscenaAzul1.actualizar(
      new THREE.Vector3(-0.42, o.parConico.alturaCentroY + 0.42, zAv + 0.08),
      new THREE.Vector3(0.48, o.parConico.alturaCentroY + 0.42, zAv + 0.08),
      esc
    );

    ctx.hud.mostrarTitularPop('SE CORRE UN CENTÍMETRO', 'negro', tLocal, 0.12);
    o.capas2D.mostrarBadge('+1 CM A LA DERECHA →', {
      opacidad: progresoTramo(progreso, 0.24, 0.44, easing.easeOutBack),
      fondo: '#1E73BE',
      y: 238,
    });
  },
};
