import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearListaTarjetas,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[14];

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[14],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(13, { semilla: 56 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'salmon', { semilla: 114 });
    const prop = crearListaTarjetas(capas, {
      items: ['MILLONES IGUAL', 'TIENE MÉRITO', 'APROBAR MATERIAS', 'CERO PLEITESÍA'],
      colorActivo: C_ED.rojo,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.72;
    o.amb.animar(t);
    o.prop.actualizar([
      tramo(t, 0.1, 0.65, ease.rebote),
      tramo(t, 1.2, 1.75, ease.rebote),
      tramo(t, 2.4, 2.95, ease.rebote),
      tramo(t, tb - 0.25, tb + 0.22, ease.rebote),
    ], t);
    o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.14 });
  },
});
