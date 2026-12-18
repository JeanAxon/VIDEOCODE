// beat_13 — «TRAMPA 1: BLOQUEADO» · Tanda 3 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearTelefonoLadrillo } from '../utileria/ilustraciones.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[13],
  titular: { texto: 'TRAMPA 1: BLOQUEADO', palabraAcento: 'BLOQUEADO', colorAcento: C.rojo },
  bomba: BOMBAS[13],
  transicion: transicionDeBeat(13),
  camara: (t, dur, tBomba) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.09 }],
    sacudidas: [[tBomba, 0.15, 10]],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 133 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 133 }),
      ladrillo: crearTelefonoLadrillo(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 133 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.ladrillo.actualizar({
      x: 360,
      y: 605,
      pLadrillo: tramo(t, tBomba - 0.12, tBomba + 0.35, ease.back),
      t,
    });
  },
});
