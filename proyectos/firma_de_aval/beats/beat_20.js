// beat_20 — «SEGURO Y GARANTÍA» (2 escudos físicos encajando sobre el contrato)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearEscudoFinalAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[20];

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[20],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(19, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'solucion', { semilla: 2020, particulaColor: C_AVAL.verde });
    const escudos = crearEscudoFinalAval(capas, 'blindaje');
    return { amb, escudos };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.48;
    o.amb.animar(t);
    o.escudos.bajarEscudos(tramo(t, 0.3, Math.max(1.5, tb + 0.3), ease.rebote), t);
  },
});
