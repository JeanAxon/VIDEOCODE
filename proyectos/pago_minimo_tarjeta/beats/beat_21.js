// beat_21 — «REGLA DE ORO» (Balanza tarjeta vs efectivo se nivela)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearBalanzaEfectivo,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 21);

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[21],
  titular: titularDe(21),
  bomba: bombaDe(21),
  camara: { zoom: [1.0, 1.08] },
  transicion: transicionDe(21),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'dorado', 2121);
    const bal = crearBalanzaEfectivo(capas.heroe);
    return { ambiente, bal };
  },
  render(o, t, { duracion }) {
    const qEnt = tramo(t, 0.05, 0.50, ease.out);
    const qNivel = tramo(t, duracion * 0.45, duracion * 0.75, ease.out);
    o.ambiente.actualizar(t, duracion, qNivel);
    o.bal.balancear(t, qNivel);
    aplicarEntrada2D(o.bal.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 75,
      x: 360,
      y: 590 + Math.sin(t * 2.1) * 6,
      s: 0.98 + qNivel * 0.06,
    });
  },
});
