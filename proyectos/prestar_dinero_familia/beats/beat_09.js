// beat_09 — «¿POR QUÉ NO FUE AL BANCO?» · la solicitud rechazada.
import { componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, FONDO_BEAT, BOMBAS, crearDecorFondo, animar } from '../utileria/sobre.js';
import { crearBancoRechazo } from '../utileria/ilustraciones.js';

const N = 9;
const A = ANCLAS['beat_09'];

export const beat09 = componerBeatPapel2D({
  numero: N,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[N - 1],
  titular: { texto: '¿POR QUÉ NO FUE AL BANCO?', palabraAcento: 'BANCO', colorAcento: C.azul },
  bomba: { texto: BOMBAS[N - 1], fondo: C.azul, color: C.blanco },
  transicion: secuenciaTransiciones(N - 1, { semilla: 79 }),
  construir({ capas }) {
    crearDecorFondo(capas.fondo, FONDO_BEAT[N - 1]);
    const ilu = crearBancoRechazo(capas.heroe);
    return { ilu };
  },
  render(o, t, { duracion }) {
    animar(o.ilu.obj, t, { x: 360, y: 610, s: 1.02, duracion, tBomba: A.tBomba, sacudida: 4, entrada: 0.5 });
  },
});
