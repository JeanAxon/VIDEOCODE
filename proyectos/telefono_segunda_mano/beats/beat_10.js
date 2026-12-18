// beat_10 — «¿USARLO Y GANAR DINERO?» · Tanda 2 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearBalanzaPaciencia } from '../utileria/ilustraciones.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[10],
  titular: { texto: '¿USARLO Y GANAR DINERO?', palabraAcento: 'GANAR', colorAcento: C.oro },
  bomba: BOMBAS[10],
  transicion: transicionDeBeat(10),
  camara: (t, dur, tBomba) => ({
    zoom: [1.04, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 101 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.oro, semilla: 101 }),
      balanza: crearBalanzaPaciencia(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.oro, semilla: 101 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const inclina = -0.6 * tramo(t, 0.35, 1.8, ease.out) + 1.15 * tramo(t, tBomba - 0.1, tBomba + 0.6, ease.back);
    o.balanza.actualizar({
      x: 360,
      y: 615,
      inclina,
      ganancia: tramo(t, tBomba + 0.4, duracion - 0.35, ease.back),
      t,
    });
  },
});
