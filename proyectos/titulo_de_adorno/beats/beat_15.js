import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearCelularComentarios,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[15];

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[15],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(14, { semilla: 59 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'salmon', { semilla: 115 });
    const prop = crearCelularComentarios(capas, {
      linea1: 'QUIRÓFANO / JUZGADO = SÍ', linea2: 'FUERA = VALIDACIÓN', colorHeader: C_ED.tinta,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.85;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.1, 0.7, ease.suave), tramo(t, tb - 0.25, tb + 0.22, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
