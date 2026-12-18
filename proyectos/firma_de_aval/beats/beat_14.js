// beat_14 — «MÉXICO: AVAL Y BURÓ» (Cinta tricolor + pagaré disparando rayo a BURÓ)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearEscenaPaisAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[14];

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[14],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(13, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'mapa', { semilla: 1414, particulaColor: C_AVAL.verde });
    const escena = crearEscenaPaisAval(capas, 'mx');
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.80;
    o.amb.animar(t);
    o.escena.animar(t, tramo(t, Math.max(1.2, tb - 0.5), tb + 0.35, ease.rebote));
  },
});
