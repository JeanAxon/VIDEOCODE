// beat_01 — «NUNCA PRESTES SIN ESTO» · sobre partido + lazo que se fractura.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar, etiquetaVertical } from '../utileria/sobre.js';
import { crearSobrePartido } from '../utileria/ilustraciones.js';

const N = 1;
const A = ANCLAS['beat_01'];

export const beat01 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: 'NUNCA PRESTES SIN ESTO', palabraAcento: 'PRESTES', colorAcento: C.rojo },
  bomba: { texto: BOMBAS[N - 1], fondo: C.rojo, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 17 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearSobrePartido(capas.heroe);
    etiquetaVertical(capas.frente, 'DINERO Y FAMILIA', { x: 96, y: 640 });
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 380, y: 610, s: 0.94, duracion, tBomba: A.tBomba, sacudida: 5 });
    const sep = t > A.tBomba ? Math.min(1, (t - A.tBomba) / 0.3) : 0;
    o.ilu.lazoIzq.poner({ x: 368 - sep * 26, y: 525, s: 0.9, r: -sep * 26, op: 1 });
    o.ilu.lazoDer.poner({ x: 392 + sep * 26, y: 525, s: 0.9, r: sep * 26, op: 1 });
  },
});
