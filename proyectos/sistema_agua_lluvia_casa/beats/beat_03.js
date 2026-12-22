// beat_03 — «DESVIADOR DE PRIMERAS LLUVIAS» · Diorama 3D PBR estilo Un Dato
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  obtenerMundoLluvia3D,
  actualizarMundoLluvia3D,
  actualizarHudUnDato,
  mezclar,
  suavizar,
} from '../utileria/diorama3D.js';

export const beat03 = {
  id: 'beat_03',
  duracion: ANCLAS.beat_03.duracion,
  preparar(ctx) {
    obtenerMundoLluvia3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const mundo = obtenerMundoLluvia3D(ctx);
    const p = suavizar(progreso);
    const pSube = suavizar(progreso * 1.25);
    // Primerísimo plano vertical del desviador 3D y la bola flotadora naranja
    actualizarMundoLluvia3D(ctx, mundo, tLocal, {
      camPos: [mezclar(0.15, 0.2, p), mezclar(1.15, 1.62, p), mezclar(9.4, 8.2, p)],
      camObj: [0.12, mezclar(1.05, 1.58, p), 0.22],
      lluviaActiva: true,
      mostrarTambo: false,
      mostrarDesviador: true,
      mostrarCisterna: true,
      suciedadTecho: true,
      nivelDesviador: pSube,
      flujoLimpioActivo: pSube > 0.82,
      ranitaPos: [-0.68, 0.14, 0.65],
      ranitaAnimo: pSube > 0.8 ? 'celebrando' : 'feliz',
    });
    actualizarHudUnDato(ctx, ANCLAS.beat_03, tLocal, {
      pildoraTexto: 'CIERRA EL PASO',
      pildoraColor: '#F97316',
      pildoraOpacidad: pSube > 0.72 ? 1 : 0,
    });
  },
};
