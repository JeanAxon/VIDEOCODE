// beat_07 — «INTERÉS SOBRE INTERÉS» (Torre $1,000 duplicándose 2x + odómetro meses)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearTorreInteres,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 7);

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[7],
  titular: titularDe(7),
  bomba: bombaDe(7),
  camara: { zoom: [1.0, 1.07] },
  transicion: transicionDe(7),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'cuadricula', 707);
    const torre = crearTorreInteres(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, torre, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[7].palabra) ?? duracion * 0.72;
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qDup = tramo(t, duracion * 0.14, duracion * 0.85, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qDup);
    o.torre.duplicar(qDup);
    o.torre.girarOdometro(t, duracion);

    const sac = t > tB - 0.1 && t < tB + 0.5 ? Math.sin(t * 45) * 8 : 0;
    aplicarEntrada2D(o.torre.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 75,
      x: 360 + sac,
      y: 590 + Math.sin(t * 2.1) * 7,
      s: 0.96 + qDup * 0.06,
      r: Math.sin(t * 1.5) * 1.2,
    });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.flash(p, { inicio: tB / duracion, duracion: 0.07, color: C.rojo, opacidadMax: 0.32 });
      o.fx.lineasImpacto(p, { inicio: tB / duracion, duracion: 0.16, color: C.amarillo });
    }
  },
});
