// beat_01 — «LLUVIA GRATIS EN TU TECHO» · Diorama 3D PBR estilo Un Dato
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  obtenerMundoLluvia3D,
  actualizarMundoLluvia3D,
  actualizarHudUnDato,
  mezclar,
  suavizar,
} from '../utileria/diorama3D.js';

export const beat01 = {
  id: 'beat_01',
  duracion: ANCLAS.beat_01.duracion,
  preparar(ctx) {
    obtenerMundoLluvia3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const mundo = obtenerMundoLluvia3D(ctx);
    const p = suavizar(progreso);
    actualizarMundoLluvia3D(ctx, mundo, tLocal, {
      camPos: [mezclar(-1.05, -0.35, p), mezclar(1.45, 1.25, p), mezclar(20.5, 16.5, p)],
      camObj: [mezclar(-1.05, -0.35, p), mezclar(0.85, 0.85, p), 0.1],
      lluviaActiva: true,
      mostrarTambo: true,
      mostrarDesviador: false,
      mostrarCisterna: false,
      suciedadTecho: false,
      nivelTambo: mezclar(0.18, 1.02, suavizar(progreso * 1.15)),
      turbidezTambo: 0,
      ranitaPos: [-0.62, 0.14, 0.72],
      ranitaAnimo: progreso > 0.55 ? 'celebrando' : 'feliz',
    });
    actualizarHudUnDato(ctx, ANCLAS.beat_01, tLocal, {
      pildoraTexto: 'AGUA GRATIS',
      pildoraColor: '#38BDF8',
      pildoraOpacidad: progreso > 0.45 ? 1 : 0,
    });
  },
};
