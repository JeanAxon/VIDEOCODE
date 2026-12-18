// beat_14 — «MÉXICO: SIN INTERESES» (Celular MX + botón NO GENERAR INTERESES + moneda $0)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearEscenaAppPais,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 14);

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[14],
  titular: titularDe(14),
  bomba: bombaDe(14),
  camara: { pan: [[-18, 0], [18, 0]], zoom: [1.0, 1.05] },
  transicion: transicionDe(14),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'solucion', 1414);
    const appMx = crearEscenaAppPais(capas.heroe, 'mx');
    return { ambiente, appMx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[14].palabra) ?? duracion * 0.65;
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qCero = tramo(t, duracion * 0.36, duracion * 0.66, ease.out);

    o.ambiente.actualizar(t, duracion, qCero);
    o.appMx.animar(t, qCero);

    aplicarEntrada2D(o.appMx.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.1) * 7,
      y: 590 + Math.cos(t * 2.3) * 8,
      s: 0.96 + qCero * 0.06,
      r: Math.sin(t * 1.6) * 1.4,
    });
  },
});
