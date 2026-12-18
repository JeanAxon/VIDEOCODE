import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearRostroTransforma,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[7];

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[7],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(6, { semilla: 35 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'amarillo', { semilla: 107 });
    const prop = crearRostroTransforma(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.55;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.55, ease.rebote), tramo(t, tb - 0.2, tb + 0.3, ease.rebote), t);
    o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.14 });
  },
});
