// beat_20 — «¿CAJA NUEVA O SEMINUEVO?» · Tanda 4 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearCierreGuardable, crearCajaSello } from '../utileria/ilustraciones.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[20],
  titular: { texto: '¿CAJA NUEVA O SEMINUEVO?', palabraAcento: 'SEMINUEVO', colorAcento: C.verde },
  bomba: BOMBAS[20],
  transicion: transicionDeBeat(20),
  camara: (t, dur, tBomba) => ({
    zoom: [1.03, 1.0],
    punch: [{ t: tBomba, amp: 0.06 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 200 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.amarillo, semilla: 200 }),
      cierre: crearCierreGuardable(capas.heroe, { modo: 'final' }),
      cajaLoop: crearCajaSello(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.amarillo, semilla: 200 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const enLoop = t >= duracion - 0.65;
    o.cierre.actualizar({
      x: 360,
      y: 595,
      mostrarTarjeta: enLoop ? 0 : 1,
      mostrarDebate: enLoop ? 0 : tramo(t, duracion - 3.6, duracion - 3.0, ease.back),
    });
    if (enLoop) {
      o.cajaLoop.actualizar({ x: 375, y: 600, s: 0.94, rasgar: 0, gratis: 0, flotar: 0 });
    } else {
      o.cajaLoop.actualizar({ x: 375, y: 600, s: 0.001, rasgar: 0, gratis: 0, flotar: 0 });
    }
  },
});
