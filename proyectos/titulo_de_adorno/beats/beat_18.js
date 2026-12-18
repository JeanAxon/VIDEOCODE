import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearDiplomaYCorona,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[18];

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[18],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(17, { semilla: 68 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'menta', { semilla: 118 });
    const prop = crearDiplomaYCorona(capas, {
      tituloDoc: 'DE VERDAD', subDoc: 'NO EN LA FRENTE', textoSello: 'SE DEMUESTRA', colorSello: C_ED.verde, conCorona: false,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.8;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.6, ease.suave), tramo(t, tb - 0.18, tb + 0.25, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
