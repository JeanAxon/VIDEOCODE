import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearEscenaSaludo,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[4];

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[4],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(3, { semilla: 26 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'amarillo', { semilla: 104 });
    const prop = crearEscenaSaludo(capas, {
      globoA: 'HOLA, CARLOS', globoB: '¿CÓMO ESTÁS?', colorB: C_ED.azul, modoTenso: false,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.72;
    o.amb.animar(t);
    o.prop.actualizar(tramo(t, 0.08, 0.55, ease.suave), tramo(t, tb - 0.2, tb + 0.25, ease.rebote), t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.05 });
  },
});
