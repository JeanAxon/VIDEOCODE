// beat_07 — «PAGAS EL LUJO DE ABRIRLO» · Tanda 2 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearComparativaDuenos } from '../utileria/ilustraciones.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[7],
  titular: { texto: 'PAGAS EL LUJO DE ABRIRLO', palabraAcento: 'LUJO', colorAcento: C.rojo },
  bomba: BOMBAS[7],
  transicion: transicionDeBeat(7),
  camara: (t, dur, tBomba) => ({
    zoom: [0.99, 1.04],
    rot: [0.3, -0.3],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 77 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.amarillo, semilla: 77 }),
      comp: crearComparativaDuenos(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.amarillo, semilla: 77 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.comp.actualizar({
      x: 360,
      y: 605,
      despegar: tramo(t, tBomba - 0.15, tBomba + 0.65, ease.out),
      t,
    });
  },
});
