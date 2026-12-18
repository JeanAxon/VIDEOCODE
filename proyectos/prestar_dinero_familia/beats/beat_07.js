// beat_07 — «TÚ TERMINAS SIENDO EL MALO» · el sello gira hacia ti.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearEtiquetaMalo } from '../utileria/ilustraciones.js';

const N = 7;
const A = ANCLAS['beat_07'];

export const beat07 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'TÚ TERMINAS SIENDO EL MALO', palabraAcento: 'MALO', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.tinta, color: C.oro },
  transicion: secuenciaTransiciones(N - 1, { semilla: 67 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearEtiquetaMalo(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1, duracion, tBomba: A.tBomba, sacudida: 6, entrada: 0.5 });
  },
});
