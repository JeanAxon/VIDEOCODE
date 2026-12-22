// beat_15 — Pantalla dividida: Untar en seco vs Lavar con agua
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaSplitCine } from '../utileria/propsBano.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[15],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(14, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#BAE6FD', semilla: 115 });
    const escena = crearEscenaSplitCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.58;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.05 });
  },
});
