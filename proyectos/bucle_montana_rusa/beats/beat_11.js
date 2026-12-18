// beats/beat_11.js — La magia de la clotoide: base suave, curva cerrada arriba donde casi se detiene
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat11 = {
  id: 'beat_11',
  duracion: ANCLAS.beat_11?.duracion || 7.77,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_11', {
      modo: 'dia',
      visibles: ['entorno', 'pistaClotoide', 'carritoLimpio', 'constructor'],
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_11, tLocal);

    // Física realista: rápido abajo, se frena suavemente en la cima (curva S)
    let u;
    if (progreso < 0.45) {
      u = 0.16 + easing.easeOutCubic(progreso / 0.45) * 0.28; // 0.16 -> 0.44 rápido
    } else {
      u = 0.44 + ((progreso - 0.45) / 0.55) * 0.12; // 0.44 -> 0.56 casi detenido arriba
    }

    r.pistaClotoide.posicionarEnPista(r.carritoLimpio, u, 0.56);

    // Constructor dentro del carrito, sonriendo incluso de cabeza
    r.constructor.grupo.position.copy(r.carritoLimpio.position);
    r.constructor.grupo.position.y += u > 0.38 && u < 0.62 ? -0.9 : 0.45;
    r.constructor.actualizar({
      expresion: 'alivio',
      parpadeo: 0,
      fase: tLocal,
      brazoIzqAng: -0.95,
      brazoDerAng: -0.95,
      prop: 'nada',
    }, ctx.camara);

    if (progreso < 0.45) {
      // Fase A: Vista baja siguiendo la entrada suave del carrito
      const p = progreso / 0.45;
      const camPos = interpolarVec3([-2.0, 2.6, 13.0], [1.6, 6.2, 12.2], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [0.4, 4.4, 0.0], 43);
      r.fx.insigniaLateral('BASE SUAVE · SIN APLASTAR', Math.min(1, p * 3));
    } else {
      // Fase B-C: Plano cerrado de la cima brillante donde el carrito pasa lentamente de cabeza ("GIRO TOTAL")
      const p = (progreso - 0.45) / 0.55;
      const camPos = interpolarVec3([1.6, 9.8, 10.0], [-1.2, 11.2, 7.6], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [
        r.carritoLimpio.position.x,
        r.carritoLimpio.position.y,
        r.carritoLimpio.position.z,
      ], 38);
      r.fx.insigniaLateral('CIMA = VELOCIDAD MÍNIMA', 1);
    }
  },
  destruir(ctx) {
    obtenerEscenaParque(ctx).recursos.fx.ocultarTodo();
  },
};
