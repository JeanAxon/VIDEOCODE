// beat_08 — «SI SIGUES COMPRANDO» (Tarjeta en lector POS escupiendo tickets súper/gasolina)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearTarjetaYLector,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 8);

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[8],
  titular: titularDe(8),
  bomba: bombaDe(8),
  camara: { pan: [[-18, 0], [18, 0]], zoom: [1.0, 1.06] },
  transicion: transicionDe(8),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cinta', 808);
    const pos = crearTarjetaYLector(capas.heroe);
    return { ambiente, pos };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[8].palabra) ?? duracion * 0.62;
    const qEnt = tramo(t, 0.05, 0.52, ease.out);
    const qB = tramo(t, tB - 0.15, tB + 0.55, ease.out);

    o.ambiente.actualizar(t, duracion, qB);
    o.pos.deslizar(t);
    o.pos.escupirTickets(t);

    aplicarEntrada2D(o.pos.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.3) * 8,
      y: 590 + Math.cos(t * 2.0) * 8,
      s: 0.96 + qB * 0.07,
      r: Math.sin(t * 1.8) * 1.6,
    });
  },
});
