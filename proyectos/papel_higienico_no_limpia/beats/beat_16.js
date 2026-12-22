// beat_16 — Cierre sobre azulejos de baño: rollo intacto + boquilla con agua cristalina
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaCierreBanoCine } from '../utileria/propsBano.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[16],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(15, { semilla: 21 }),
  construir({ capas }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#BAE6FD', semilla: 116 });
    const escena = crearEscenaCierreBanoCine(capas);
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.6;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.3, ease.rebote);
    o.escena.actualizar(t, pBomba, duracion);
  },
});
