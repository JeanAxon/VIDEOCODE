// beat_05 — «EL SILENCIO Y LAS EXCUSAS» · mensaje en VISTO.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearChatVisto } from '../utileria/ilustraciones.js';

const N = 5;
const A = ANCLAS['beat_05'];

export const beat05 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'EL SILENCIO Y LAS EXCUSAS', palabraAcento: 'SILENCIO', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.azul, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 53 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearChatVisto(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.04, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.45 });
  },
});
