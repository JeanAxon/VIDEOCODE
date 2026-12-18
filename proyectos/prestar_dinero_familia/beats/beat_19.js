// beat_19 — «UNA BUENA RELACIÓN VALE MÁS» · resumen con la frase de la política.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearCandadoFraseYCierre } from '../utileria/ilustraciones.js';

const N = 19;
const A = ANCLAS['beat_19'];

export const beat19 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'UNA BUENA RELACIÓN VALE MÁS', palabraAcento: 'RELACIÓN', colorAcento: C.verde },
  bomba: { texto: BOMBAS[N - 1], fondo: C.verde, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 131 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearCandadoFraseYCierre(capas.heroe, { modo: 'resumen' });
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.5 });
  },
});
