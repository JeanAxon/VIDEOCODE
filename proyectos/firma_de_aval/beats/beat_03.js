// beat_03 — «TRES CANDADOS» (Bucle abierto · 3 candados físicos cayendo en cascada)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearTresCandadosFisicos,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[3];

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[3],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(2, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'crema', { semilla: 303, particulaColor: C_AVAL.amarillo });
    const candados = crearTresCandadosFisicos(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, candados, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    // Fase A: caen en cascada 0.2s, 1.0s, 1.8s
    o.candados.caer(0, tramo(t, 0.15, 0.95, ease.rebote));
    o.candados.caer(1, tramo(t, 0.95, 1.75, ease.rebote));
    o.candados.caer(2, tramo(t, 1.75, Math.max(2.55, tb - 0.15), ease.rebote));
    // Fase B y C: el #3 tiembla con líneas de impacto hasta el final
    if (t >= tb - 0.1) {
      o.candados.vibrar3(t, 1);
      o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.16 });
    }
  },
});
