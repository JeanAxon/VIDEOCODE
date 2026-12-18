import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearMarcoMuralla,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[12];

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[12],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(11, { semilla: 50 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'gris', { semilla: 112 });
    const prop = crearMarcoMuralla(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.84;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.5, tb + 0.25, ease.suave), t);
    o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.14 });
  },
});
