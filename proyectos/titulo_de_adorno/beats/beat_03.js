import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearMuletaEgo,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[3];

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[3],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(2, { semilla: 23 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'hueso', { semilla: 103 });
    const prop = crearMuletaEgo(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.65;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.05, 0.6, ease.rebote), tramo(t, tb - 0.15, tb + 0.3, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
