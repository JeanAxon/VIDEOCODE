import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearPlacaBrillante,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[16];

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[16],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(15, { semilla: 62 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'menta', { semilla: 116 });
    const prop = crearPlacaBrillante(capas, {
      titulo: 'BRILLANTES', subtitulo: 'PROFESIONALES REALES', badge: '¿TE CORRIGIERON?', colorBadge: C_ED.verde,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.48;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.6, ease.rebote), tramo(t, tb - 0.15, tb + 0.25, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
