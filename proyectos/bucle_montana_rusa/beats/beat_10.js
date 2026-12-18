// beats/beat_10.js — Círculo perfecto: velocidad máxima en la base con curva cerrada que aplastó al maniquí
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat10 = {
  id: 'beat_10',
  duracion: ANCLAS.beat_10?.duracion || 7.20,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_10', {
      modo: 'dia',
      visibles: ['entorno', 'pistaCirculoPeligro', 'carritoAplastado'],
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_10, tLocal);

    // Pulso rojo de alerta en la zona crítica de la base del círculo
    if (r.pistaCirculoPeligro.mallaBrillo) {
      r.pistaCirculoPeligro.mallaBrillo.material.opacity = 0.55 + Math.abs(Math.sin(tLocal * 9)) * 0.42;
    }

    // Carrito acelerando hacia la base del círculo perfecto
    const u = 0.05 + easing.easeInOutCubic(Math.min(1, progreso * 1.05)) * 0.34;
    r.pistaCirculoPeligro.posicionarEnPista(r.carritoAplastado, u, 0.56);

    if (progreso < 0.48) {
      // Fase A: Plano general del círculo perfecto blanco con base roja brillante
      const p = progreso / 0.48;
      const camPos = interpolarVec3([0.0, 5.2, 18.0], [1.8, 3.8, 13.5], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [0.0, 4.6, 0.0], 44);
    } else {
      // Fase B-C: Acercamiento al impacto en la base de la curva cerrada
      const p = (progreso - 0.48) / 0.52;
      const vib = p > 0.35 && p < 0.65 ? Math.sin(tLocal * 55) * 0.14 : 0;
      const camPos = interpolarVec3([1.8 + vib, 3.8, 13.5], [2.4 + vib, 2.2, 8.2], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [1.2, 1.5, 0.0], 40);
      r.fx.insigniaLateral('BASE = FUERZA G EXTREMA', Math.min(1, p * 3));
      if (p > 0.38 && p < 0.55) {
        r.fx.flash(1 - (p - 0.38) / 0.17, { inicio: 0, duracion: 1 });
      }
    }
  },
  destruir(ctx) {
    obtenerEscenaParque(ctx).recursos.fx.ocultarTodo();
  },
};
