import { mezclar } from '@motor/escenaBase.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 24 — Gran travelling triunfal en arco alto hacia Locomotora completa en curva + personaje celebrando
export const beat24 = {
  id: 'beat_24',
  duracion: 7.8,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_24', tLocal, progreso, { mostrarVelo: 0.78 });
    o.personaje.grupo.visible = true;

    const u = mezclar(0.26, 0.72, progreso);
    const pt = o.locomotora.fijarEnViaCurva(o.viaCurva, u, {
      desfaseRadial: 0.05,
      giroRad: progreso * 10.5,
    });

    o.personaje.grupo.position.set(pt.x, pt.yTecho, pt.z);
    o.personaje.grupo.rotation.y = pt.anguloY + 0.45;
    o.personaje.actualizar(tLocal);

    if (progreso >= 0.42 && progreso <= 0.92) {
      o.estallido.actualizar((progreso - 0.42) / 0.50, {
        inicio: 0.02, duracion: 0.90,
        origen: [pt.x, pt.yTecho + 1.35, pt.z],
        intensidad: 0.9,
      });
    }

    aplicarCamaraSecuencia(ctx, 24, progreso, { deriva: 0.06 });

    ctx.hud.mostrarTitularPop('COMENTA Y COMPÁRTELO', 'rojo', tLocal, 0.12);
    o.capas2D.mostrarTarjetaDatos([
      { etiqueta: 'COMENTA', valor: '¿A O B?', color: '#E5392E' },
      { etiqueta: 'COMPÁRTELO', valor: 'NO SON FRENOS', color: '#1877F2' },
    ], { opacidad: ventanaOp(progreso, 0.22, 0.98), y: 240 });
  },
};
