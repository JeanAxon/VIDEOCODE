// beats/beat_03.js — Noche antes de abrir: estación "ABRE MAÑANA", maniquí aplastado como lata
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat03 = {
  id: 'beat_03',
  duracion: ANCLAS.beat_03?.duracion || 7.67,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_03', {
      modo: 'dia',
      visibles: ['entorno', 'estacion', 'carritoAplastado', 'constructor'],
      alActivar(rec) {
        rec.estacion.position.set(0, 0, 0);
        rec.constructor.grupo.position.set(-1.95, 0.45, 0.8);
      },
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_03, tLocal);

    // El carrito con el maniquí aplastado entra rodando a la estación
    const avance = easing.easeOutCubic(Math.min(1, progreso / 0.48));
    const zCarrito = -7.5 + avance * 8.6;
    r.carritoAplastado.position.set(1.1, 0.55, zCarrito);
    r.carritoAplastado.rotation.set(0, Math.PI / 2, 0);

    const asustado = progreso > 0.36;
    r.constructor.actualizar({
      expresion: asustado ? 'panico' : 'confundido',
      parpadeo: 0,
      mirada: 0.7,
      fase: tLocal,
      brazoIzqAng: asustado ? -1.15 : 0.3,
      brazoDerAng: asustado ? -1.15 : 0.3,
      prop: 'nada',
    }, ctx.camara);

    if (progreso < 0.52) {
      // Fase A: llegada del carrito bajo el letrero ABRE MAÑANA
      const p = progreso / 0.52;
      const camPos = interpolarVec3([0.3, 2.7, 9.2], [0.8, 2.2, 6.2], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [0.4, 2.0, 0.8], 42);
    } else if (progreso < 0.78) {
      // Fase B: primer plano del maniquí aplastado + alerta roja
      const p = (progreso - 0.52) / 0.26;
      const sacudida = Math.sin(p * 28) * 0.08 * (1 - p);
      const camPos = interpolarVec3([1.3 + sacudida, 2.05, 4.4], [1.15, 1.95, 3.6], p);
      colocarCamara(ctx, camPos, [1.1, 1.25, 1.1], 36);
      r.fx.vigneta(0.55, { color: 'rgba(180,20,20,0.55)' });
      if (p < 0.22) r.fx.flash(1 - p / 0.22, { inicio: 0, duracion: 1 });
    } else {
      // Fase C: plano del constructor en pánico bajo el letrero ABRE MAÑANA
      const p = (progreso - 0.78) / 0.22;
      r.fx.ocultarTodo();
      const camPos = interpolarVec3([-1.6, 2.6, 6.4], [-1.8, 2.45, 5.2], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [-1.4, 2.5, 0.8], 40);
    }
  },
  destruir(ctx) {
    obtenerEscenaParque(ctx).recursos.fx.ocultarTodo();
  },
};
