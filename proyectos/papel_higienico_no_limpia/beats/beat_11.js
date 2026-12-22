// beat_11 — Doble esfuerzo: ondas de presión y restos atrapados
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaEsfuerzoCine } from '../utileria/propsBano.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[11],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(10, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#F87171', semilla: 111 });
    const escena = crearEscenaEsfuerzoCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.6;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
    o.fx.vigneta(0.32 * pBomba, { color: '#7F1D1D' });
  },
});
