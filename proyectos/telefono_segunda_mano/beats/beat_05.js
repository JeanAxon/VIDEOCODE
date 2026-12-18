// beat_05 — «LA CAÍDA DEL AÑO UNO» · Tanda 1 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearGraficaDepreciacion } from '../utileria/ilustraciones.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[5],
  titular: { texto: 'LA CAÍDA DEL AÑO UNO', palabraAcento: 'CAÍDA', colorAcento: C.rojo },
  bomba: BOMBAS[5],
  transicion: transicionDeBeat(5),
  camara: (t, dur, tBomba) => ({
    zoom: [1.0, 1.05],
    pan: [0, 8],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 55 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 55 }),
      grafica: crearGraficaDepreciacion(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 55 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.grafica.actualizar({
      x: 360,
      y: 605 + Math.sin(t * 1.8) * 3,
      rojo: tramo(t, tBomba - 0.15, tBomba + 0.9, ease.out),
      verde: 0,
      caidaBilletes: tramo(t, tBomba + 0.8, duracion - 0.3, ease.inOut),
    });
  },
});
