// beat_15 — «REGLA 1: SOLO LO QUE SOBRA» · frascos de gastos y de lo que puedes perder.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearReglaSobrante } from '../utileria/ilustraciones.js';

const N = 15;
const A = ANCLAS['beat_15'];

export const beat15 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'REGLA 1: SOLO LO QUE SOBRA', palabraAcento: 'SOBRA', colorAcento: C.verde },
  bomba: { texto: BOMBAS[N - 1], fondo: C.verde, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 107 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearReglaSobrante(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.5 });
  },
});
