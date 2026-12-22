// beat_07 — La prueba de la mano con lodo vs servilleta seca
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaManoLodoCine } from '../utileria/propsBano.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[7],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(6, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FDE047', semilla: 107 });
    const escena = crearEscenaManoLodoCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.32, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.05 });
  },
});
