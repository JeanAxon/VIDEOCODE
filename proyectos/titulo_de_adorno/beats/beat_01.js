import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearDiplomaYCorona,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[1];

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[1],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: { ...secuenciaTransiciones(0, { semilla: 17 }), entra: null },
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'hueso', { semilla: 101 });
    const prop = crearDiplomaYCorona(capas, {
      tituloDoc: 'TÍTULO', subDoc: 'ING. / LIC. / DR.', textoSello: '¿TE MOLESTA?', colorSello: C_ED.rojo, conCorona: true,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.45;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.0, 0.45, ease.rebote), tramo(t, tb - 0.12, tb + 0.28, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
