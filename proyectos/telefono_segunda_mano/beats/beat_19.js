// beat_19 — «ESTRENAR SIN DEUDAS» · Tanda 4 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearCierreGuardable } from '../utileria/ilustraciones.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[19],
  titular: { texto: 'ESTRENAR SIN DEUDAS', palabraAcento: 'SIN DEUDAS', colorAcento: C.verde },
  bomba: BOMBAS[19],
  transicion: transicionDeBeat(19),
  camara: (t, dur, tBomba) => ({
    zoom: [0.99, 1.04],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 199 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.verde, semilla: 199 }),
      resumen: crearCierreGuardable(capas.heroe, { modo: 'resumen' }),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.verde, semilla: 199 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.resumen.actualizar({
      x: 360,
      y: 605,
      pPlaca: tramo(t, tBomba - 0.1, tBomba + 0.45, ease.back),
      t,
    });
  },
});
