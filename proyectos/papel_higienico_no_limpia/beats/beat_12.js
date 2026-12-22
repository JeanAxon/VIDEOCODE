// beat_12 — El poder de la fibra: capa luminosa azul cian resbalando sin manchar
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaFibraCine } from '../utileria/propsBano.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[12],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(11, { semilla: 21 }),
  construir({ capas }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#7DD3FC', semilla: 112 });
    const escena = crearEscenaFibraCine(capas);
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
  },
});
