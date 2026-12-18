// beat_03 — «CUATRO REGLAS DE HIERRO» · grilla 2x2 con la cuarta bloqueada.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearCuatroReglas } from '../utileria/ilustraciones.js';

const N = 3;
const A = ANCLAS['beat_03'];

export const beat03 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'CUATRO REGLAS DE HIERRO', palabraAcento: 'CUATRO', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.rojo, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 31 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearCuatroReglas(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    const r = animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 4, entrada: 0.5 });
    const pulso = t > A.tBomba ? 1 + Math.exp(-(t - A.tBomba) * 6) * 0.03 : 1;
    o.ilu.obj.poner({ x: 360, y: 610, s: r.s * pulso, r: r.r, op: r.op });
  },
});
