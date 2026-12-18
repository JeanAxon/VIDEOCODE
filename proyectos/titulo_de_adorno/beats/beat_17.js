import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearPlacaBrillante,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[17];

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[17],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(16, { semilla: 65 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'menta', { semilla: 117 });
    const prop = crearPlacaBrillante(capas, {
      titulo: 'CARLOS', subtitulo: 'SIN PREFIJOS', badge: '5 MINUTOS', colorBadge: C_ED.azul,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.38;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.55, ease.suave), tramo(t, tb - 0.12, tb + 0.28, ease.rebote), t);
    o.fx.lineasImpacto(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.14 });
  },
});
