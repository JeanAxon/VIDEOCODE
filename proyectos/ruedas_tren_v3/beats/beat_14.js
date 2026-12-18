import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 14 — Descenso en grúa POSES[13] -> POSES[14] sobre EST.RECTA_X:
// autocentrado puro sin sensores; el par delantero permanece ÚNICO (cero ruedas duplicadas!) bajo la carrocería.
export const beat14 = {
  id: 'beat_14',
  duracion: 7.2,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_14', tLocal, progreso, { mostrarVelo: 0.78 });

    const zPos = mezclar(-1.2, 1.4, progreso);
    const amp = mezclar(HOLGURA_MAX * 0.65, 0.005, progresoTramo(progreso, 0, 0.85, easing.easeOutCubic));
    const xPos = Math.sin(progreso * Math.PI * 3.0) * amp;

    // Permanencia exacta: parConico ES el bogie delantero (locomotoraRecta oculta su bogie delantero -> 0 choque de ruedas!)
    const opLoco = progresoTramo(progreso, 0.14, 0.42, easing.easeInOutCubic) *
      (1 - progresoTramo(progreso, 0.82, 0.98, easing.easeInOutCubic));
    if (opLoco > 0.04) {
      o.locomotoraRecta.grupo.visible = true;
      o.locomotoraRecta.fijarEnViaRecta(zPos - 1.85, {
        xDesp: xPos,
        giroRad: zPos * 1.65,
        opacidadCarroceria: opLoco,
        ocultarParDel: true,
      });
    }
    o.parConico.posicionarSobreRieles(xPos, zPos);
    o.parConico.girar(zPos * 1.65);

    aplicarCamaraSecuencia(ctx, 14, progreso, { deriva: 0.06 });

    ctx.hud.mostrarTitularPop('CERO SENSORES, PURA GEOMETRÍA', 'negro', tLocal, 0.12);
    o.capas2D.mostrarTarjetaDatos([
      { etiqueta: 'VOLANTE', valor: 'NO', color: '#E5392E' },
      { etiqueta: 'SENSORES', valor: 'NO', color: '#E5392E' },
      { etiqueta: 'GEOMETRÍA', valor: '100%', color: '#2E9C5F' },
    ], { opacidad: ventanaOp(progreso, 0.14, 0.92), y: 240 });
  },
};
