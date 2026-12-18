import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearListaTarjetas,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[19];

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[19],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(18, { semilla: 71 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'menta', { semilla: 119 });
    const prop = crearListaTarjetas(capas, {
      items: ['RESOLVER PROBLEMAS', 'CRITERIO PROPIO', 'TRATO HUMANO', 'RESULTADOS REALES'],
      colorActivo: C_ED.verde,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.49;
    o.amb.animar(t);
    o.prop.actualizar([
      tramo(t, 0.1, 0.6, ease.rebote),
      tramo(t, 0.85, 1.35, ease.rebote),
      tramo(t, 1.65, 2.15, ease.rebote),
      tramo(t, tb - 0.2, tb + 0.25, ease.rebote),
    ], t);
    o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.14 });
  },
});
