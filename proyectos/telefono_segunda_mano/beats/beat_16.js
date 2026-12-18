// beat_16 — «FILTRO 2: BATERÍA Y PANTALLA» · Tanda 4 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearChecklistPruebas } from '../utileria/ilustraciones.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[16],
  titular: { texto: 'FILTRO 2: BATERÍA Y PANTALLA', palabraAcento: 'BATERÍA', colorAcento: C.verde },
  bomba: BOMBAS[16],
  transicion: transicionDeBeat(16),
  camara: (t, dur, tBomba) => ({
    zoom: [1.03, 0.99],
    rot: [0.3, -0.3],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 166 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.verde, semilla: 166 }),
      lista: crearChecklistPruebas(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.verde, semilla: 166 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.lista.actualizar({
      x: 360,
      y: 605 + Math.sin(t * 2) * 3,
      checks: [
        tramo(t, 0.6, 1.15, ease.back),
        tramo(t, 1.5, 2.05, ease.back),
        tramo(t, tBomba - 0.15, tBomba + 0.3, ease.back),
        tramo(t, duracion - 2.0, duracion - 1.3, ease.back),
      ],
    });
  },
});
