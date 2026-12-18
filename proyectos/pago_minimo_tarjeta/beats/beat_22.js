// beat_22 — «ROMPE EL MÍNIMO» ★ ESTRELLA (Cierre guardable + debate + loop al Frame 0)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearCierreGuardable,
} from '../utileria/cinta.js';

void crearSincronizadorAnclas; void ANCLAS;

export const beat22 = componerBeatPapel2D({
  numero: 22,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[22],
  titular: titularDe(22),
  bomba: bombaDe(22),
  camara: { pullBack: true, zoom: [1.0, 1.06] },
  transicion: transicionDe(22),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cierre', 2222);
    const cierre = crearCierreGuardable(capas.heroe);
    return { ambiente, cierre };
  },
  render(o, t, { duracion }) {
    const qEnt = tramo(t, 0.05, 0.50, ease.out);
    const qPasos = tramo(t, duracion * 0.30, duracion * 0.48, ease.out);
    const qPreg = tramo(t, duracion * 0.66, duracion * 0.84, ease.out);
    o.ambiente.actualizar(t, duracion, qPasos);
    o.cierre.animar(t, qPasos, qPreg);
    aplicarEntrada2D(o.cierre.obj, qEnt, {
      tipo: 'pop',
      x: 360,
      y: 590 + Math.sin(t * 2) * 5,
      s: 0.97 + qPreg * 0.03,
    });
  },
});
