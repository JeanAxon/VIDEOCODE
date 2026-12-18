// beat_04 — «PARA QUÉ SIRVE» (Escudo diminuto SIN MULTA vs montaña gigante de deuda)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearEscudoYMonto,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 4);

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[4],
  titular: titularDe(4),
  bomba: bombaDe(4),
  camara: { roll: { deg: -2.2 }, zoom: [1.0, 1.05] },
  transicion: transicionDe(4),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cinta', 404);
    const escena = crearEscudoYMonto(capas.heroe);
    return { ambiente, escena };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[4].palabra) ?? duracion * 0.44;
    const qEnt = tramo(t, 0.05, 0.58, ease.out);
    const qGolpe = tramo(t, tB - 0.1, tB + 0.45, ease.out);
    const sac = qGolpe > 0.05 && t < tB + 0.6 ? 1 - tramo(t, tB, tB + 0.6) : 0;

    o.ambiente.actualizar(t, duracion, qGolpe);
    o.escena.golpearEscudo(qGolpe);
    o.escena.pesarMontana(t, sac);

    aplicarEntrada2D(o.escena.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.0) * 7,
      y: 590 + Math.cos(t * 2.3) * 8,
      s: 0.98 + qGolpe * 0.05,
      r: Math.sin(t * 1.4) * 1.5,
    });
  },
});
