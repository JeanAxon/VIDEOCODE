// beat_03 — «CUATRO FILTROS CLAVE» · Tanda 1 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearCuadriculaFiltros } from '../utileria/ilustraciones.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[3],
  titular: { texto: 'CUATRO FILTROS CLAVE', palabraAcento: 'FILTROS', colorAcento: C.rojo },
  bomba: BOMBAS[3],
  transicion: transicionDeBeat(3),
  camara: (t, dur, tBomba) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.09 }],
    sacudidas: [[tBomba, 0.15, 8]],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 33 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 33 }),
      grid: crearCuadriculaFiltros(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 33 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const foco3 = tramo(t, tBomba - 0.6, tBomba + 0.15, ease.out);
    const vib = t >= tBomba - 0.1 ? Math.sin(t * 22) * 5 : 0;
    o.grid.actualizar({
      x: 360,
      y: 600,
      entradas: [
        tramo(t, 0.2, 0.7, ease.back),
        tramo(t, 0.45, 0.95, ease.back),
        tramo(t, 0.7, 1.2, ease.back),
        tramo(t, 0.95, 1.45, ease.back),
      ],
      foco3,
      vib,
    });
  },
});
