// beat_06 — «ADÓNDE VA TU PAGO» (Clímax: tijeras cortan $40 -> $30 en llamas + $10 a deuda)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearBilleteTijera,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 6);

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[6],
  titular: titularDe(6),
  bomba: bombaDe(6),
  camara: { zoom: [1.0, 1.09] },
  transicion: transicionDe(6),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'cinta', 606);
    const billete = crearBilleteTijera(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, billete, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[6].palabra) ?? duracion * 0.68;
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qCorte = tramo(t, duracion * 0.18, duracion * 0.45, ease.out);
    const qQuema = tramo(t, duracion * 0.42, duracion * 0.68, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qQuema);
    o.billete.cortar(qCorte);
    o.billete.quemar30(t, qQuema);
    o.billete.bajar10(qQuema, t);

    aplicarEntrada2D(o.billete.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.2) * 7,
      y: 590 + Math.cos(t * 2.5) * 7,
      s: 0.96 + qQuema * 0.07,
      r: Math.sin(t * 1.7) * 1.2,
    });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.flash(p, { inicio: tB / duracion, duracion: 0.08, color: C.rojo, opacidadMax: 0.35 });
    }
  },
});
