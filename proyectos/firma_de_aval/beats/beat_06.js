// beat_06 — «NO LE COBRAN AL QUE DEBE» (Balanza de latón + 3 bloques físicos cayendo)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearBalanzaLaton,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[6];

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[6],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(5, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'banco', { semilla: 606, particulaColor: C_AVAL.verde });
    const balanza = crearBalanzaLaton(capas);
    return { amb, balanza };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    o.balanza.mostrar(tramo(t, 0.05, 0.85, ease.rebote));
    // 3 bloques físicos caen secuencialmente
    o.balanza.caerFicha(0, tramo(t, 1.0, 1.8, ease.rebote));
    o.balanza.caerFicha(1, tramo(t, 1.8, 2.6, ease.rebote));
    o.balanza.caerFicha(2, tramo(t, 2.6, Math.max(3.4, tb + 0.1), ease.rebote));
    const pIncl = tramo(t, Math.max(1.4, tb - 0.3), tb + 0.6, ease.rebote);
    o.balanza.inclinar(17 * pIncl + (pIncl > 0.85 ? Math.sin(t * 7) * 2.5 : 0));
  },
});
