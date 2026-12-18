import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_ED, FONDO_BEAT, METADATOS_BEAT, poblarFondoEditorial, crearListaTarjetas,
} from '../utileria/editorial.js';

const m = METADATOS_BEAT[6];

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[6],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(5, { semilla: 32 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoEditorial(capas, 'amarillo', { semilla: 106 });
    const prop = crearListaTarjetas(capas, {
      items: ['OFICINA', 'CENA FAMILIAR', 'GRUPOS CHAT', 'MESERO / GUARDIA'],
      colorActivo: C_ED.rojo,
    });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.8;
    o.amb.animar(t);
    o.prop.actualizar([
      tramo(t, 0.1, 0.65, ease.rebote),
      tramo(t, 0.9, 1.45, ease.rebote),
      tramo(t, 1.8, 2.35, ease.rebote),
      tramo(t, tb - 0.25, tb + 0.22, ease.rebote),
    ], t);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.06 });
  },
});
