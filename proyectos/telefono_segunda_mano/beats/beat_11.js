// beat_11 — «NO ES SUERTE, ES MARGEN» · Tanda 3 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearSelloMargen } from '../utileria/ilustraciones.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[11],
  titular: { texto: 'NO ES SUERTE, ES MARGEN', palabraAcento: 'MARGEN', colorAcento: C.verde },
  bomba: BOMBAS[11],
  transicion: transicionDeBeat(11),
  camara: (t, dur, tBomba) => ({
    zoom: [1.0, 1.05],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.12, 8]],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 111 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.verde, semilla: 111 }),
      margen: crearSelloMargen(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.verde, semilla: 111 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.margen.actualizar({
      x: 360,
      y: 605,
      pSello: tramo(t, tBomba - 0.1, tBomba + 0.35, ease.back),
      t,
    });
  },
});
