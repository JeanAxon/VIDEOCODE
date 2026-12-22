// beat_04 — Macro orgánico de pliegues + papel aplastando como mantequilla
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaPlieguesUntarCine } from '../utileria/propsBano.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[4],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(3, { semilla: 21 }),
  construir({ capas }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FED7AA', semilla: 104 });
    const escena = crearEscenaPlieguesUntarCine(capas);
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.1, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba);
  },
});
