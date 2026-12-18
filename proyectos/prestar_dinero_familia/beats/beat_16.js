// beat_16 — «REGLA 2: TODO POR ESCRITO» · acuerdo con monto y fecha.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearPagareEscrito } from '../utileria/ilustraciones.js';

const N = 16;
const A = ANCLAS['beat_16'];

export const beat16 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'REGLA 2: TODO POR ESCRITO', palabraAcento: 'ESCRITO', colorAcento: C.azul },
  bomba: { texto: BOMBAS[N - 1], fondo: C.azul, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 109 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearPagareEscrito(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.5 });
  },
});
