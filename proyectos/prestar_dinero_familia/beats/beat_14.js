// beat_14 — «AYUDAR NO ES HUNDIRTE» · el escudo de los límites.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearEscudoLimites } from '../utileria/ilustraciones.js';

const N = 14;
const A = ANCLAS['beat_14'];

export const beat14 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'AYUDAR NO ES HUNDIRTE', palabraAcento: 'HUNDIRTE', colorAcento: C.verde },
  bomba: { texto: BOMBAS[N - 1], fondo: C.verde, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 103 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearEscudoLimites(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 3, entrada: 0.5 });
  },
});
