// beat_02 — «EL DÍA QUE TE PIDEN» · calendario con el VIERNES.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearCalendarioViernes } from '../utileria/ilustraciones.js';

const N = 2;
const A = ANCLAS['beat_02'];

export const beat02 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'EL DÍA QUE TE PIDEN', palabraAcento: 'PIDEN', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.oro, color: C.tinta },
  transicion: secuenciaTransiciones(N - 1, { semilla: 23 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearCalendarioViernes(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1, duracion, tBomba: A.tBomba, sacudida: 4, entrada: 0.45 });
  },
});
