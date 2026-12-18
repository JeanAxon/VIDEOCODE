// beats/beat_12.js — Cierre: el creador pasa sin un rasguño mientras el círculo del rival explota en hongo
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat12 = {
  id: 'beat_12',
  duracion: ANCLAS.beat_12?.duracion || 7.80,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_12', {
      modo: 'dia',
      visibles: ['entorno', 'pistaClotoide', 'pistaCirculo', 'carritoLimpio', 'constructor', 'explosion'],
      alActivar(rec) {
        rec.pistaCirculo.grupo.position.set(14, 0, -18);
        rec.pistaCirculo.grupo.scale.setScalar(0.85);
        rec.explosion.grupo.position.set(14, 0.5, -18);
      },
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_12, tLocal);

    // El carrito del creador desciende suavemente desde la cima hacia la recta final
    const u = 0.56 + easing.easeOutCubic(progreso) * 0.36;
    r.pistaClotoide.posicionarEnPista(r.carritoLimpio, u, 0.56);

    r.constructor.grupo.position.set(
      r.carritoLimpio.position.x,
      r.carritoLimpio.position.y + 0.55,
      r.carritoLimpio.position.z
    );
    r.constructor.actualizar({
      expresion: 'feliz',
      parpadeo: Math.sin(tLocal * 2.5) > 0.92 ? 1 : 0,
      fase: tLocal,
      brazoIzqAng: -1.05,
      brazoDerAng: -1.05 + Math.sin(tLocal * 8) * 0.2,
      prop: 'nada',
    }, ctx.camara);

    if (progreso < 0.44) {
      // Fase A: Descenso impecable por la clotoide sin un rasguño
      const p = progreso / 0.44;
      r.explosion.actualizar(0);
      const camPos = interpolarVec3([3.8, 7.6, 12.2], [5.8, 3.8, 10.5], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [
        r.carritoLimpio.position.x,
        r.carritoLimpio.position.y + 0.8,
        r.carritoLimpio.position.z,
      ], 42);
    } else {
      // Fase B-C: El carrito del rival golpea el círculo perfecto al fondo -> ¡EXPLOSIÓN EN HONGO!
      const p = (progreso - 0.44) / 0.56;
      r.explosion.actualizar(p);

      const vib = p < 0.25 ? Math.sin(tLocal * 58) * 0.22 * (1 - p / 0.25) : 0;
      const camPos = interpolarVec3([
        r.carritoLimpio.position.x - 4.2 + vib,
        3.2 + vib * 0.5,
        r.carritoLimpio.position.z + 6.4,
      ], [
        r.carritoLimpio.position.x - 3.6,
        4.2,
        r.carritoLimpio.position.z + 8.6,
      ], easing.easeOutCubic(p));

      colocarCamara(ctx, camPos, [10.0, 5.0, -12.0], 45);

      if (p < 0.16) {
        r.fx.flash(1 - p / 0.16, { inicio: 0, duracion: 1 });
      } else {
        r.fx.ocultarTodo();
      }
    }
  },
  destruir(ctx) {
    const r = obtenerEscenaParque(ctx).recursos;
    r.pistaCirculo.grupo.position.set(0, 0, 0);
    r.pistaCirculo.grupo.scale.setScalar(1);
    r.explosion.actualizar(0);
    r.fx.ocultarTodo();
  },
};
