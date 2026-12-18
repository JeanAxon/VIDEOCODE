// beats/beat_08.js — El creador sube a su carrito, cruza la primera colina y ve el bucle flaco adelante
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat08 = {
  id: 'beat_08',
  duracion: ANCLAS.beat_08?.duracion || 7.40,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_08', {
      modo: 'dia',
      visibles: ['entorno', 'pistaClotoide', 'carritoLimpio', 'constructor'],
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_08, tLocal);

    if (progreso < 0.34) {
      // Fase A: Constructor subiendo a su carrito rojo
      const p = progreso / 0.34;
      r.pistaClotoide.posicionarEnPista(r.carritoLimpio, 0.04, 0.56);
      r.constructor.grupo.position.set(
        r.carritoLimpio.position.x,
        r.carritoLimpio.position.y + 0.5,
        r.carritoLimpio.position.z
      );
      r.constructor.actualizar({
        expresion: 'feliz',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -0.4,
        brazoDerAng: -0.4,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([-14.5, 4.8, 5.2], [-12.0, 4.5, 4.2], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [-13.5, 3.6, -0.5], 42);
    } else if (progreso < 0.72) {
      // Fase B: POV sobre la primera colina viendo aparecer el bucle alto y flaco al frente
      const p = (progreso - 0.34) / 0.38;
      const u = 0.04 + easing.easeInOutCubic(p) * 0.14;
      r.pistaClotoide.posicionarEnPista(r.carritoLimpio, u, 0.56);
      r.constructor.grupo.position.set(
        r.carritoLimpio.position.x - 0.2,
        r.carritoLimpio.position.y + 0.45,
        r.carritoLimpio.position.z
      );
      r.constructor.actualizar({
        expresion: 'sorpresa',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -1.0,
        brazoDerAng: -1.0,
        prop: 'nada',
      }, ctx.camara);

      const camPos = [
        r.carritoLimpio.position.x - 2.6,
        r.carritoLimpio.position.y + 2.1,
        r.carritoLimpio.position.z + 1.8,
      ];
      colocarCamara(ctx, camPos, [0.0, 6.2, 0.0], 46);
    } else {
      // Fase C: Zoom de impacto al bucle alto y flaco ("¡Pero ya es tarde!")
      const p = (progreso - 0.72) / 0.28;
      r.pistaClotoide.posicionarEnPista(r.carritoLimpio, 0.18 + p * 0.04, 0.56);
      r.constructor.grupo.visible = false;

      const camPos = interpolarVec3([-9.5, 6.5, 5.5], [-4.8, 5.8, 3.8], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [0.0, 6.4, 0.0], 42 - p * 8);
      r.fx.vigneta(0.5 * p, { color: 'rgba(180,20,20,0.55)' });
      r.fx.lineasImpacto(p, { color: '#ff6b6b' });
    }
  },
  destruir(ctx) {
    obtenerEscenaParque(ctx).recursos.fx.ocultarTodo();
  },
};
