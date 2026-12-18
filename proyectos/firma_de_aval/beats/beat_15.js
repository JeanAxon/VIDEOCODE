// beat_15 — «EE. UU.: CO-SIGNER» (Score cayendo + mazo judicial golpeando)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearEscenaPaisAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[15];

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[15],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(14, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'mapa', { semilla: 1515, particulaColor: C_AVAL.azul });
    const escena = crearEscenaPaisAval(capas, 'us');
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.50;
    o.amb.animar(t);
    o.escena.animar(t, tramo(t, Math.max(1.0, tb - 0.4), tb + 0.4, ease.rebote));
  },
});
