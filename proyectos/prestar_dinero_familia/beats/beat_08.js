// beat_08 — «ESTA SEMANA NO PUEDO» · la indirecta compartible.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearPostVacaciones } from '../utileria/ilustraciones.js';

const N = 8;
const A = ANCLAS['beat_08'];

export const beat08 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: '«ESTA SEMANA NO PUEDO»', palabraAcento: 'SEMANA', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.rojo, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 73 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearPostVacaciones(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 5, entrada: 0.45 });
  },
});
