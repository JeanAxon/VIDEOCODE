// beat_13 — «SI NO PAGAN, TE HUNDES» · clímax: historial destruido.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearHistorialRoto } from '../utileria/ilustraciones.js';

const N = 13;
const A = ANCLAS['beat_13'];

export const beat13 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'SI NO PAGAN, TE HUNDES', palabraAcento: 'HUNDES', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.rojo, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 101 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearHistorialRoto(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.04, duracion, tBomba: A.tBomba, sacudida: 6, entrada: 0.5 });
  },
});
