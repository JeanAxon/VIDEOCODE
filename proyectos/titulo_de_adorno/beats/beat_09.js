import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearMedidorAutoestima,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[9];

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[9],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(8, { semilla: 41 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'gris', { semilla: 109 });
    const prop = crearMedidorAutoestima(capas, {
      etiquetaIzq: 'AUTOESTIMA', etiquetaDer: 'RESPETO', selloTexto: 'BAJA AUTOESTIMA',
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.82;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.25, tb - 0.1, ease.suave), tramo(t, tb - 0.15, tb + 0.25, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
