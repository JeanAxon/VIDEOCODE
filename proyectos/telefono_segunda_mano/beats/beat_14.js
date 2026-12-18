// beat_14 — «TRAMPA 2: PIEZAS FALSAS» · Tanda 3 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearRayosXTelefono } from '../utileria/ilustraciones.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[14],
  titular: { texto: 'TRAMPA 2: PIEZAS FALSAS', palabraAcento: 'FALSAS', colorAcento: C.naranja },
  bomba: BOMBAS[14],
  transicion: transicionDeBeat(14),
  camara: (t, dur, tBomba) => ({
    zoom: [1.04, 0.99],
    pan: [8, -8],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 144 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.naranja, semilla: 144 }),
      rayos: crearRayosXTelefono(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.naranja, semilla: 144 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    o.rayos.actualizar({
      x: 360,
      y: 605 + Math.sin(t * 2) * 3,
      apertura: tramo(t, tBomba - 0.1, tBomba + 0.9, ease.out),
    });
  },
});
