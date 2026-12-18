// beat_11 — «PRÉSTAMO SIN PAPELES» · el préstamo que se vuelve regalo.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearSobreRegalo } from '../utileria/ilustraciones.js';

const N = 11;
const A = ANCLAS['beat_11'];

export const beat11 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'PRÉSTAMO SIN PAPELES', palabraAcento: 'PAPELES', colorAcento: C.oro },
  bomba: { texto: BOMBAS[N - 1], fondo: C.oro, color: C.tinta },
  transicion: secuenciaTransiciones(N - 1, { semilla: 89 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearSobreRegalo(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    const r = animar(o.ilu.obj, t, { x: 360, y: 610, s: 1, duracion, tBomba: A.tBomba, sacudida: 4, entrada: 0.5 });
    const latido = t > A.tBomba ? 1 + Math.exp(-(t - A.tBomba) * 5) * 0.04 : 1;
    o.ilu.obj.poner({ x: 360, y: 610, s: r.s * latido, r: r.r, op: r.op });
  },
});
