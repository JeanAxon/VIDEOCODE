// beat_09 — «EL TRUCO DEL SEMINUEVO» · Tanda 2 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearTelefonoBoomerang } from '../utileria/ilustraciones.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[9],
  titular: { texto: 'EL TRUCO DEL SEMINUEVO', palabraAcento: 'SEMINUEVO', colorAcento: C.verde },
  bomba: BOMBAS[9],
  transicion: transicionDeBeat(9),
  camara: (t, dur, tBomba) => ({
    zoom: [0.98, 1.04],
    rot: [-0.3, 0.3],
    punch: [{ t: tBomba, amp: 0.09 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 99 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.verde, semilla: 99 }),
      boom: crearTelefonoBoomerang(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.verde, semilla: 99 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.boom.actualizar({
      x: 360,
      y: 605,
      arco: tramo(t, 1.8, tBomba - 0.1, ease.inOut),
      placa: tramo(t, tBomba - 0.1, tBomba + 0.45, ease.back),
      t,
    });
  },
});
