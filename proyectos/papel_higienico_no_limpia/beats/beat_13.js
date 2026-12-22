// beat_13 — Por qué gana el agua: chorro luminoso arrastrando limpio entre los pliegues
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaChorroAguaCine } from '../utileria/propsBano.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[13],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(12, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#BAE6FD', semilla: 113 });
    const escena = crearEscenaChorroAguaCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.58;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.32, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06, color: '#BAE6FD' });
  },
});
