// beat_09 — «USO DE TU LÍNEA» (Tanque 90% lleno + aguja Credit Score cae a rojo)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearVelocimetroScore,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 9);

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[9],
  titular: titularDe(9),
  bomba: bombaDe(9),
  camara: { zoom: [1.0, 1.07] },
  transicion: transicionDe(9),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'cuadricula', 909);
    const vel = crearVelocimetroScore(capas.heroe, 'score');
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, vel, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[9].palabra) ?? duracion * 0.58;
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qTanque = tramo(t, duracion * 0.12, duracion * 0.52, ease.out);
    const qCaida = tramo(t, duracion * 0.45, duracion * 0.78, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qCaida);
    o.vel.llenarTanque(qTanque);
    o.vel.caerAguja(qCaida, t);

    const sac = t > tB - 0.1 && t < tB + 0.55 ? Math.sin(t * 42) * 7 : 0;
    aplicarEntrada2D(o.vel.obj, qEnt, {
      tipo: 'pop',
      x: 360 + sac,
      y: 590 + Math.sin(t * 2.2) * 7,
      s: 0.96 + qCaida * 0.06,
      r: Math.sin(t * 1.4) * 1.4,
    });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.flash(p, { inicio: tB / duracion, duracion: 0.07, color: C.rojo, opacidadMax: 0.30 });
    }
  },
});
