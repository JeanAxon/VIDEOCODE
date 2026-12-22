// beat_02 — Primer plano inmersivo: hoja de papel gigante untando en diagonal
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaUntadoCine } from '../utileria/propsBano.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[2],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(1, { semilla: 21 }),
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FDE68A', semilla: 102 });
    const escena = crearEscenaUntadoCine(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.65;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.15, tb + 0.35, ease.rebote);
    o.escena.actualizar(t, pBomba);
    o.fx.vigneta(0.22 * pBomba, { color: '#2B150E' });
  },
});
