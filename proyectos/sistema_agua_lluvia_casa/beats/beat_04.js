// beat_04 — «SOLO PASA AGUA LIMPIA» · Diorama 3D PBR estilo Un Dato
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  obtenerMundoLluvia3D,
  actualizarMundoLluvia3D,
  actualizarHudUnDato,
  mezclar,
  suavizar,
} from '../utileria/diorama3D.js';

export const beat04 = {
  id: 'beat_04',
  duracion: ANCLAS.beat_04.duracion,
  preparar(ctx) {
    obtenerMundoLluvia3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const mundo = obtenerMundoLluvia3D(ctx);
    const p = suavizar(progreso);
    // Seguimiento horizontal desde el desviador sellado hasta la cisterna negra 3D
    actualizarMundoLluvia3D(ctx, mundo, tLocal, {
      camPos: [mezclar(0.55, 1.85, p), mezclar(1.6, 1.25, p), mezclar(10.4, 11.4, p)],
      camObj: [mezclar(0.65, 1.95, p), mezclar(1.5, 1.12, p), 0.18],
      lluviaActiva: true,
      mostrarTambo: false,
      mostrarDesviador: true,
      mostrarCisterna: true,
      suciedadTecho: false,
      nivelDesviador: 1.0,
      flujoLimpioActivo: true,
      ranitaPos: [-0.68, 0.14, 0.65],
      ranitaAnimo: 'celebrando',
    });
    actualizarHudUnDato(ctx, ANCLAS.beat_04, tLocal, {
      pildoraTexto: 'SOLO AGUA LIMPIA',
      pildoraColor: '#34D399',
      pildoraOpacidad: progreso > 0.3 ? 1 : 0,
    });
  },
};
