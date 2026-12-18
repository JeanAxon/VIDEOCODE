// beat_02 — «GAMA ALTA CASI GRATIS» · Tanda 1 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearCicloReventa } from '../utileria/ilustraciones.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[2],
  titular: { texto: 'GAMA ALTA CASI GRATIS', palabraAcento: 'GRATIS', colorAcento: C.verde },
  bomba: BOMBAS[2],
  transicion: transicionDeBeat(2),
  camara: (t, dur, tBomba) => ({
    zoom: [0.98, 1.04],
    pan: [-8, 8],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 22 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.verde, semilla: 22 }),
      ciclo: crearCicloReventa(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.verde, semilla: 22 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.ciclo.actualizar({
      x: 360,
      y: 605,
      sBase: 0.72 + 0.24 * tramo(t, 0.15, 1.1, ease.back),
      pCompra: tramo(t, 1.2, 2.2, ease.back),
      pReloj: tramo(t, 2.4, 3.6, ease.back),
      pVenta: tramo(t, tBomba - 0.15, tBomba + 0.4, ease.back),
      t,
    });
  },
});
