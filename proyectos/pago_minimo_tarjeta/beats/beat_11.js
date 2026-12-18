// beat_11 — «MESES SIN INTERESES» (Cupón 0% MSI se rasga revelando engranaje rojo TASA NORMAL)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearTicketRasgado,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 11);

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[11],
  titular: titularDe(11),
  bomba: bombaDe(11),
  camara: { zoom: [1.0, 1.08] },
  transicion: transicionDe(11),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cuadricula', 1111);
    const ticket = crearTicketRasgado(capas.heroe);
    return { ambiente, ticket };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[11].palabra) ?? duracion * 0.48;
    const qEnt = tramo(t, 0.05, 0.50, ease.out);
    const qRasga = tramo(t, duracion * 0.40, duracion * 0.70, ease.out);

    o.ambiente.actualizar(t, duracion, qRasga);
    o.ticket.rasgar(qRasga);
    o.ticket.girarEngranaje(t);

    aplicarEntrada2D(o.ticket.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.4) * 7,
      y: 590 + Math.cos(t * 2.1) * 8,
      s: 0.96 + qRasga * 0.07,
      r: Math.sin(t * 1.7) * 1.5,
    });
  },
});
