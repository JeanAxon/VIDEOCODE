// beat_06 — «PERO AL AÑO DOS...» · Tanda 2 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearGraficaDepreciacion } from '../utileria/ilustraciones.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[6],
  titular: { texto: 'PERO AL AÑO DOS...', palabraAcento: 'AÑO DOS', colorAcento: C.verde },
  bomba: BOMBAS[6],
  transicion: transicionDeBeat(6),
  camara: (t, dur, tBomba) => ({
    zoom: [1.03, 1.0],
    pan: [-14, 14],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 66 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.verde, semilla: 66 }),
      grafica: crearGraficaDepreciacion(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.verde, semilla: 66 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.grafica.actualizar({
      x: 360,
      y: 605 + Math.sin(t * 2.1) * 3,
      rojo: 1,
      verde: tramo(t, tBomba - 0.15, tBomba + 1.0, ease.out),
      caidaBilletes: 0,
    });
  },
});
