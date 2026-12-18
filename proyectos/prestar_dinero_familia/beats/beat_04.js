// beat_04 — «LA TRANSFORMACIÓN» · la balanza del generoso a la pena.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearBalanzaPena } from '../utileria/ilustraciones.js';

const N = 4;
const A = ANCLAS['beat_04'];

export const beat04 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'LA TRANSFORMACIÓN', palabraAcento: 'TRANSFORMACIÓN', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.rojo, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 43 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearBalanzaPena(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.5 });
  },
});
