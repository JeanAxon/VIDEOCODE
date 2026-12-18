// beat_18 — «FILTRO 4: TRATO SEGURO» · Tanda 4 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearTratoSeguro } from '../utileria/ilustraciones.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[18],
  titular: { texto: 'FILTRO 4: TRATO SEGURO', palabraAcento: 'SEGURO', colorAcento: C.azul },
  bomba: BOMBAS[18],
  transicion: transicionDeBeat(18),
  camara: (t, dur, tBomba) => ({
    zoom: [1.04, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 188 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.azul, semilla: 188 }),
      trato: crearTratoSeguro(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.azul, semilla: 188 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.trato.actualizar({
      x: 360,
      y: 605,
      sello: tramo(t, tBomba - 0.1, tBomba + 0.45, ease.back),
      t,
    });
  },
});
