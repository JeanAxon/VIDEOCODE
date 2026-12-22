// beat_06 — Macro dramático de fibras de celulosa raspando la piel (microcortes)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaMicrocortesCine } from '../utileria/propsBano.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[6],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(5, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FCA5A5', semilla: 106 });
    const escena = crearEscenaMicrocortesCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.32, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
    o.fx.vigneta(0.4 * pBomba, { color: '#7F1D1D' });
  },
});
