// beat_16 — «LATAM: PAGO DE CONTADO» (Calendario fecha límite + sello verde PAGO DE CONTADO)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearEscenaAppPais,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 16);

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[16],
  titular: titularDe(16),
  bomba: bombaDe(16),
  camara: { pan: [[18, 0], [-18, 0]], zoom: [1.0, 1.05] },
  transicion: transicionDe(16),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'solucion', 1616);
    const appLatam = crearEscenaAppPais(capas.heroe, 'latam');
    return { ambiente, appLatam };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[16].palabra) ?? duracion * 0.60;
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qSello = tramo(t, duracion * 0.42, Math.min(duracion * 0.78, tB + 0.35), ease.out);

    o.ambiente.actualizar(t, duracion, qSello);
    o.appLatam.animar(t, qSello);

    aplicarEntrada2D(o.appLatam.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.0) * 7,
      y: 590 + Math.cos(t * 2.4) * 8,
      s: 0.96 + qSello * 0.06,
      r: Math.sin(t * 1.7) * 1.4,
    });
  },
});
