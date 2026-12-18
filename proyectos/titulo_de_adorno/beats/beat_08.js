import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearEtiquetaYLupa,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[8];

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[8],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(7, { semilla: 38 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'amarillo', { semilla: 108 });
    const prop = crearEtiquetaYLupa(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.85;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.6, ease.suave), tramo(t, tb - 0.35, tb + 0.2, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
