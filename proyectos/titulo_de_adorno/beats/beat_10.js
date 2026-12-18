import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearDiplomaYCorona,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[10];

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[10],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(9, { semilla: 44 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'gris', { semilla: 110 });
    const prop = crearDiplomaYCorona(capas, {
      tituloDoc: 'CARTÓN', subDoc: 'NO ES CORONA', textoSello: 'NO ES ADORNO', colorSello: C_ED.rojo, conCorona: true,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.72;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.6, ease.suave), tramo(t, tb - 0.18, tb + 0.28, ease.rebote), t);
    o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.14 });
  },
});
