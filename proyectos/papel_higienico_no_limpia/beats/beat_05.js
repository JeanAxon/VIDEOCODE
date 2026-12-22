// beat_05 — Cada pasada abre un pliegue nuevo y lo mancha (con resaltado punteado)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaBuclePasadasCine } from '../utileria/propsBano.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[5],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(4, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FDE047', semilla: 105 });
    const escena = crearEscenaBuclePasadasCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.6;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.05 });
  },
});
