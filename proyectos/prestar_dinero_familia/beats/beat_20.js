// beat_20 — «¿PRESTAS O DICES QUE NO?» · tarjeta final guardable + debate.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearCandadoFraseYCierre } from '../utileria/ilustraciones.js';

const N = 20;
const A = ANCLAS['beat_20'];

export const beat20 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: '¿PRESTAS O DICES QUE NO?', palabraAcento: 'NO', colorAcento: C.oro },
  bomba: { texto: BOMBAS[N - 1], fondo: C.oro, color: C.tinta },
  transicion: secuenciaTransiciones(N - 1, { semilla: 137 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearCandadoFraseYCierre(capas.heroe, { modo: 'final' });
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 600, s: 1.03, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.5 });
  },
});
