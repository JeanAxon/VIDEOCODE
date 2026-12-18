// beat_11 — «LA DEUDA QUE NO VES» (Tanque de capacidad 100% + yunque gris aplastando)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearTanqueCapacidad,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[11];

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[11],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(10, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'banco', { semilla: 1111, particulaColor: C_AVAL.acero });
    const tanq = crearTanqueCapacidad(capas);
    return { amb, tanq };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.66;
    o.amb.animar(t);
    o.tanq.mostrar(tramo(t, 0.05, 0.85, ease.rebote));
    const pY = tramo(t, Math.max(1.2, tb - 0.45), tb + 0.30, ease.rebote);
    const vib = pY > 0.85 ? Math.sin(t * 14) * 3 : 0;
    o.tanq.caerYunque(pY, vib);
  },
});
