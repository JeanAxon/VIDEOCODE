// beat_17 — «FILTRO 3: PISO DE REVENTA» · Tanda 4 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearCandadoReventa } from '../utileria/ilustraciones.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[17],
  titular: { texto: 'FILTRO 3: PISO DE REVENTA', palabraAcento: 'REVENTA', colorAcento: C.oro },
  bomba: BOMBAS[17],
  transicion: transicionDeBeat(17),
  camara: (t, dur, tBomba) => ({
    zoom: [1.0, 1.07],
    punch: [{ t: 1.2, amp: 0.07 }, { t: tBomba, amp: 0.09 }],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 177 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.oro, semilla: 177 }),
      candado: crearCandadoReventa(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.oro, semilla: 177 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.candado.actualizar({
      x: 360,
      y: 605 + Math.sin(t * 2) * 3,
      abierto: tramo(t, 0.4, 1.35, ease.back),
      sello: tramo(t, tBomba - 0.1, tBomba + 0.45, ease.back),
    });
  },
});
