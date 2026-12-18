// beat_13 — «ASÍ FUNCIONA EN TU PAÍS» (3 pines + soga roja conectando América)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearEscenaPaisAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[13];

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[13],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(12, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'mapa', { semilla: 1313, particulaColor: C_AVAL.rojo });
    const escena = crearEscenaPaisAval(capas, 'america');
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.45;
    o.amb.animar(t);
    o.escena.animar(t, tramo(t, Math.max(0.9, tb - 0.3), tb + 0.5, ease.suave));
  },
});
