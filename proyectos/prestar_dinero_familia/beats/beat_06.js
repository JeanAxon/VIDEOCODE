// beat_06 — «¿POR QUÉ SE ENOJAN CONTIGO?» · la culpa convertida en ataque.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearCerebroCulpa } from '../utileria/ilustraciones.js';

const N = 6;
const A = ANCLAS['beat_06'];

export const beat06 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: '¿POR QUÉ SE ENOJAN CONTIGO?', palabraAcento: 'ENOJAN', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.rojo, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 61 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearCerebroCulpa(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1, duracion, tBomba: A.tBomba, sacudida: 4, entrada: 0.5 });
  },
});
