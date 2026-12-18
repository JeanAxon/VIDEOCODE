import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearSiluetaYMurmullo,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[20];

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[20],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(19, { semilla: 74 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'menta', { semilla: 120 });
    const prop = crearSiluetaYMurmullo(capas, {
      textoIzq: 'SONRÍE', textoDer: 'VACÍO', colorFondoGlobo: C_ED.blanco,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.85;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.65, ease.suave), tramo(t, tb - 0.25, tb + 0.22, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
