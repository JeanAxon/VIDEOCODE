// beat_10 — «CRÉDITOS MÁS CAROS» (Auto y casa con precios subiendo + sello TASA MÁS ALTA)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearVelocimetroScore,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 10);

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[10],
  titular: titularDe(10),
  bomba: bombaDe(10),
  camara: { pan: [[20, 0], [-20, 0]], zoom: [1.0, 1.05] },
  transicion: transicionDe(10),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cinta', 1010);
    const cred = crearVelocimetroScore(capas.heroe, 'creditos');
    return { ambiente, cred };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[10].palabra) ?? duracion * 0.65;
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qSello = tramo(t, duracion * 0.42, Math.min(duracion * 0.78, tB + 0.25), ease.out);

    o.ambiente.actualizar(t, duracion, qSello);
    o.cred.subirPrecios(t, qSello);

    aplicarEntrada2D(o.cred.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'derecha',
      distancia: 75,
      x: 360 + Math.sin(t * 2.0) * 8,
      y: 590 + Math.cos(t * 2.2) * 7,
      s: 0.96 + qSello * 0.06,
      r: Math.sin(t * 1.5) * 1.3,
    });
  },
});
