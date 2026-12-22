// beat_08 — Dos mundos: Agua (Argentina/Japón) vs Montaña de rollos
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaDosMundosCine } from '../utileria/propsBano.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[8],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(7, { semilla: 21 }),
  construir({ capas }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#7DD3FC', semilla: 108 });
    const escena = crearEscenaDosMundosCine(capas);
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.6;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
  },
});
