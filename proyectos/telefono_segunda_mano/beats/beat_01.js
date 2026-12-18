// beat_01 — «NO COMPRES NUEVO» · Tanda 1 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente, etiquetaVertical,
} from '../utileria/etiqueta.js';
import { crearCajaSello } from '../utileria/ilustraciones.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[1],
  titular: { texto: 'NO COMPRES NUEVO', palabraAcento: 'NUEVO', colorAcento: C.rojo },
  bomba: BOMBAS[1],
  transicion: transicionDeBeat(1),
  camara: (t, dur, tBomba) => ({
    zoom: [1.04, 1.0],
    rot: [0.4, -0.4],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 11 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 11 }),
      caja: crearCajaSello(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 11 }),
      etiq: etiquetaVertical(capas.frente, 108, 600, 'COSTO REAL', { fondo: C.tinta, color: C.blanco }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const rasgar = tramo(t, tBomba - 0.25, tBomba + 0.35, ease.back);
    const gratis = tramo(t, tBomba + 0.9, duracion - 0.4, ease.back);
    o.caja.actualizar({
      x: 375,
      y: 600,
      s: 0.94,
      rasgar,
      gratis,
      flotar: Math.sin(t * 2.4) * 6,
    });
  },
});
