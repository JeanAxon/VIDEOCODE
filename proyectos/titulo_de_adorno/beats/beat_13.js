import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearCelularComentarios,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[13];

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[13],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(12, { semilla: 53 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'salmon', { semilla: 113 });
    const prop = crearCelularComentarios(capas, {
      linea1: '"ME COSTÓ 5 AÑOS"', linea2: '"¡ME LO GANÉ!"', colorHeader: C_ED.rojo,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.45;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.1, 0.65, ease.rebote), tramo(t, tb - 0.15, tb + 0.3, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
