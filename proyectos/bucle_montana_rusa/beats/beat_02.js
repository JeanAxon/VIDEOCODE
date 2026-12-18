// beats/beat_02.js — El rival copia el bucle circular tornillo por tornillo con pizarra de planos
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat02 = {
  id: 'beat_02',
  duracion: ANCLAS.beat_02?.duracion || 6.53,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_02', {
      modo: 'dia',
      visibles: ['entorno', 'pistaCirculo', 'pizarra', 'rival'],
      alActivar(rec) {
        rec.pistaCirculo.grupo.position.set(0, 0, -6);
        rec.pizarra.position.set(-1.7, 0, 4.5);
        rec.pizarra.rotation.y = 0.22;
        rec.rival.grupo.position.set(1.35, 0, 4.8);
      },
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_02, tLocal);

    const parp = Math.sin(tLocal * 2.3 + 1.2) > 0.92 ? 1 : 0;
    const gesto = Math.sin(tLocal * 5.2) * 0.25;

    r.rival.actualizar({
      expresion: progreso > 0.55 ? 'risa' : 'malvado',
      parpadeo: parp,
      mirada: -0.6,
      fase: tLocal,
      brazoIzqAng: -0.25 + gesto,
      brazoDerAng: 0.45,
      prop: 'nada',
    }, ctx.camara);

    // Fase A->B->C: paneo cinematográfico desde plano general con noria hasta plano medio de pizarra y rival
    if (progreso < 0.45) {
      const p = progreso / 0.45;
      const camPos = interpolarVec3([-5.5, 4.6, 15.5], [-1.2, 2.7, 11.4], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [-0.2, 2.8, 1.5], 42);
    } else {
      const p = (progreso - 0.45) / 0.55;
      const camPos = interpolarVec3([-1.2, 2.7, 11.4], [0.2, 2.2, 10.6], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [0.1, 1.85, 4.6], 42);
      if (p < 0.16) r.fx.insigniaLateral('COPIA 100 % EXACTA', p / 0.16);
      else if (p < 0.85) r.fx.insigniaLateral('COPIA 100 % EXACTA', 1);
      else r.fx.insigniaLateral('COPIA 100 % EXACTA', (1 - p) / 0.15);
    }
  },
  destruir(ctx) {
    const r = obtenerEscenaParque(ctx).recursos;
    r.pistaCirculo.grupo.position.set(0, 0, 0);
    r.fx.ocultarTodo();
  },
};
