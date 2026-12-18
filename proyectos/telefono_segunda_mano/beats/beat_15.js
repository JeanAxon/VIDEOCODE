// beat_15 — «FILTRO 1: REVISA EL IMEI» · Tanda 3 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearLupaIMEI } from '../utileria/ilustraciones.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[15],
  titular: { texto: 'FILTRO 1: REVISA EL IMEI', palabraAcento: 'IMEI', colorAcento: C.azul },
  bomba: BOMBAS[15],
  transicion: transicionDeBeat(15),
  camara: (t, dur, tBomba) => ({
    zoom: [0.99, 1.05],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 155 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.azul, semilla: 155 }),
      lupa: crearLupaIMEI(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.azul, semilla: 155 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.lupa.actualizar({
      x: 360,
      y: 605,
      lupaX: tramo(t, tBomba - 0.15, duracion - 0.4, ease.inOut),
      t,
    });
  },
});
