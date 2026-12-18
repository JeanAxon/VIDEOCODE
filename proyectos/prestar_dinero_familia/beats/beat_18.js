// beat_18 — «REGLA 4: LA FRASE DEL NO» · se abre el candado de la política.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearCandadoFraseYCierre } from '../utileria/ilustraciones.js';

const N = 18;
const A = ANCLAS['beat_18'];

export const beat18 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'REGLA 4: LA FRASE DEL NO', palabraAcento: 'FRASE', colorAcento: C.oro },
  bomba: { texto: BOMBAS[N - 1], fondo: C.oro, color: C.tinta },
  transicion: secuenciaTransiciones(N - 1, { semilla: 127 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearCandadoFraseYCierre(capas.heroe, { modo: 'candado' });
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.04, duracion, tBomba: A.tBomba, sacudida: 5, entrada: 0.5 });
  },
});
