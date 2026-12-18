// beat_04 — «EL MITO DEL RESPALDO» (Casa + Auto del deudor tachados con brochazo X rojo)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearEscenaMitoCasa,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[4];

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[4],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(3, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'crema', { semilla: 404, particulaColor: C_AVAL.rojo });
    const mito = crearEscenaMitoCasa(capas);
    return { amb, mito };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.78;
    o.amb.animar(t);
    const pIn = tramo(t, 0.05, 0.90, ease.rebote);
    const pX = tramo(t, Math.max(1.5, tb - 0.35), tb + 0.35, ease.suave);
    const pOut = tramo(t, tb + 0.15, duracion - 0.2, ease.suave);
    o.mito.mostrar(pIn * (1 - 0.15 * pOut), -8 * pOut, 20 * pOut);
    o.mito.dibujarX(pX);
  },
});
