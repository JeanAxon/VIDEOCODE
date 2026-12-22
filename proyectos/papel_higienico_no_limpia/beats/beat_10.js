// beat_10 — La manguera doblada por una banda muscular
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaMangueraCine } from '../utileria/propsBano.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[10],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(9, { semilla: 21 }),
  construir({ capas }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FCA5A5', semilla: 110 });
    const escena = crearEscenaMangueraCine(capas);
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.6;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
  },
});
