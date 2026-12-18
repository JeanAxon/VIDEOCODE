// beat_16 — «LATAM: FIADOR SOLIDARIO» (Escudo metálico que se parte físicamente en 2 mitades)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearEscenaPaisAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[16];

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[16],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(15, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'mapa', { semilla: 1616, particulaColor: C_AVAL.dorado });
    const escena = crearEscenaPaisAval(capas, 'latam');
    return { amb, escena };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.56;
    o.amb.animar(t);
    o.escena.animar(t, tramo(t, Math.max(1.2, tb - 0.35), tb + 0.35, ease.rebote));
  },
});
