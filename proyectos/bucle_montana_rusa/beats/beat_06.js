// beats/beat_06.js — Bucle alto y flaco bajo la luna; el rival parte una rama seca en dos
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat06 = {
  id: 'beat_06',
  duracion: ANCLAS.beat_06?.duracion || 5.20,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_06', {
      modo: 'noche',
      visibles: ['entorno', 'pistaClotoideNoche', 'rival'],
      alActivar(rec) {
        rec.pistaClotoideNoche.grupo.scale.set(0.82, 1.15, 1.0);
        rec.rival.grupo.position.set(0.0, 0.0, 5.2);
      },
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_06, tLocal);

    const rota = progreso >= 0.46;
    const vib = rota && progreso < 0.62 ? Math.sin(tLocal * 55) * 0.14 : 0;

    r.rival.actualizar({
      expresion: rota ? 'risa' : 'malvado',
      parpadeo: 0,
      fase: tLocal,
      brazoIzqAng: rota ? 0.55 : 0.25,
      brazoDerAng: rota ? 0.55 : 0.25,
      prop: rota ? 'rama_rota' : 'rama',
    }, ctx.camara);

    // Zoom dramático al momento del chasquido de la rama (manteniendo el bucle brillante y la cerca visibles)
    const camPos = interpolarVec3([2.2 + vib, 2.8, 12.6], [0.8 + vib, 2.4, 10.2], easing.easeInOutCubic(progreso));
    colocarCamara(ctx, camPos, [0, 3.2, 1.2], 45);

    if (progreso >= 0.46 && progreso < 0.60) {
      r.fx.flash(1 - (progreso - 0.46) / 0.14, { inicio: 0, duracion: 1 });
    } else if (progreso >= 0.60) {
      r.fx.ocultarTodo();
      r.fx.vigneta(0.42, { color: 'rgba(10,16,38,0.6)' });
      r.fx.insigniaLateral('SABOTAJE PERFECTO', Math.min(1, (progreso - 0.60) * 4));
    } else {
      r.fx.ocultarTodo();
    }
  },
  destruir(ctx) {
    const r = obtenerEscenaParque(ctx).recursos;
    r.pistaClotoideNoche.grupo.scale.set(1, 1, 1);
    r.fx.ocultarTodo();
  },
};
