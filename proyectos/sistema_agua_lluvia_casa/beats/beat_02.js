// beat_02 — «EL VENENO DEL TECHO» · Diorama 3D PBR estilo Un Dato
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  obtenerMundoLluvia3D,
  actualizarMundoLluvia3D,
  actualizarHudUnDato,
  mezclar,
  suavizar,
} from '../utileria/diorama3D.js';

export const beat02 = {
  id: 'beat_02',
  duracion: ANCLAS.beat_02.duracion,
  preparar(ctx) {
    obtenerMundoLluvia3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const mundo = obtenerMundoLluvia3D(ctx);
    const p = suavizar(progreso);
    // Paneo dramático desde el techo sucio hasta el tambo contaminado (llenando el 9:16)
    actualizarMundoLluvia3D(ctx, mundo, tLocal, {
      camPos: [mezclar(-1.0, 0.45, p), mezclar(3.0, 1.0, p), mezclar(10.5, 9.2, p)],
      camObj: [mezclar(-1.05, 0.45, p), mezclar(2.65, 0.78, p), 0.1],
      lluviaActiva: true,
      mostrarTambo: true,
      mostrarDesviador: false,
      mostrarCisterna: false,
      suciedadTecho: true,
      nivelTambo: mezclar(0.55, 1.08, p),
      turbidezTambo: suavizar(progreso * 1.4),
      ranitaPos: [-0.52, 0.14, 0.75],
      ranitaAnimo: 'asustada',
    });
    actualizarHudUnDato(ctx, ANCLAS.beat_02, tLocal, {
      pildoraTexto: 'AGUA CONTAMINADA',
      pildoraColor: '#EF4444',
      pildoraOpacidad: progreso > 0.5 ? 1 : 0,
    });
  },
};
