import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearMedidorAutoestima,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[11];

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[11],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(10, { semilla: 47 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'gris', { semilla: 111 });
    const prop = crearMedidorAutoestima(capas, {
      etiquetaIzq: 'SIN CARTÓN', etiquetaDer: 'VALOR', selloTexto: '¿NO VALES NADA?',
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.85;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.3, tb - 0.2, ease.suave), tramo(t, tb - 0.15, tb + 0.25, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
