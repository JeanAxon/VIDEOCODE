// beat_07 — «EL TELÉFONO NO PARA» (Calendario arrancando hojas + odómetro + teléfono vibrando)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearCalendarioYTelefono,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[7];

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[7],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(6, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'alerta', { semilla: 707, particulaColor: C_AVAL.rojo });
    const prop = crearCalendarioYTelefono(capas);
    return { amb, prop };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.64;
    o.amb.animar(t);
    o.prop.arrancarHoja(t, duracion);
    o.prop.sonarTelefono(t, t >= tb - 0.2);
  },
});
