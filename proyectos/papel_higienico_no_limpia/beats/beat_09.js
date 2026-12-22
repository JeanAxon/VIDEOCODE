// beat_09 — Rayos X azul cian: postura a 90 grados doblando el intestino
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaPostura90Cine } from '../utileria/propsBano.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[9],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(8, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#38BDF8', semilla: 109 });
    const escena = crearEscenaPostura90Cine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
    o.fx.vigneta(0.28 * pBomba, { color: '#7F1D1D' });
  },
});
