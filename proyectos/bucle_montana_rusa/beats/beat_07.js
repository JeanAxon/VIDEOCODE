// beats/beat_07.js — Mañana siguiente: GRAN INAUGURACIÓN, alfombra roja, el rival presume en ¡PRIMERO!
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat07 = {
  id: 'beat_07',
  duracion: ANCLAS.beat_07?.duracion || 6.13,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_07', {
      modo: 'dia',
      visibles: ['entorno', 'entrada', 'pistaCirculo', 'carritoPrimero', 'rival'],
      alActivar(rec) {
        rec.entrada.grupo.position.set(0, 0, 2);
        rec.pistaCirculo.grupo.position.set(0, 0, -10);
      },
    });
    r.entorno.actualizar(tLocal);
    r.entrada.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_07, tLocal);

    if (progreso < 0.52) {
      // Fase A: Avance triunfal por la alfombra roja bajo el arco GRAN INAUGURACIÓN
      const p = progreso / 0.52;
      r.carritoPrimero.visible = false;
      r.rival.grupo.position.set(0.0, 0.0, 4.2 - p * 2.5);
      r.rival.actualizar({
        expresion: 'orgulloso',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -0.9,
        brazoDerAng: -0.9 + Math.sin(tLocal * 8) * 0.3,
        piernaPaso: tLocal * 7,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([0.0, 3.2, 13.5], [0.0, 2.8, 7.6], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [0, 3.2, -3.0], 45);
    } else {
      // Fase B-C: El rival sube al frente del carrito "¡PRIMERO!" saludando para presumir
      const p = (progreso - 0.52) / 0.48;
      r.carritoPrimero.visible = true;
      r.carritoPrimero.position.set(0.0, 0.7, 5.2);
      r.carritoPrimero.rotation.set(0, -Math.PI * 0.35, 0);

      r.rival.grupo.position.set(0.0, 1.35, 5.2);
      r.rival.actualizar({
        expresion: 'risa',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -1.15 + Math.sin(tLocal * 9) * 0.28,
        brazoDerAng: -1.15 - Math.sin(tLocal * 9) * 0.28,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([3.4, 2.9, 9.8], [2.2, 2.5, 8.2], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [0.0, 2.2, 5.0], 39);
      if (p < 0.16) r.fx.flash(1 - p / 0.16, { inicio: 0, duracion: 1 });
      else r.fx.ocultarTodo();
    }
  },
  destruir(ctx) {
    const r = obtenerEscenaParque(ctx).recursos;
    r.pistaCirculo.grupo.position.set(0, 0, 0);
    r.fx.ocultarTodo();
  },
};
