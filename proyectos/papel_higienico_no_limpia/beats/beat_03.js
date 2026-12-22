// beat_03 — Bolsa índigo cerrada con cordón amarillo frunciéndose en vivo
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaBolsaCine } from '../utileria/propsBano.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[3],
  titular: false,
  bomba: false,
  velos: false,
  transicion: secuenciaTransiciones(2, { semilla: 21 }),
  construir({ capas }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#FEF08A', semilla: 103 });
    const escena = crearEscenaBolsaCine(capas);
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.65;
    o.amb.animar(t);
    const pFruncir = tramo(t, 0.2, tb + 0.25, ease.suave);
    o.escena.actualizar(t, pFruncir);
  },
});
