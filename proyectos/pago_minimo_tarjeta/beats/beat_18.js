// beat_18 — «SALIR DE LA CINTA» (Palanca verde frena la cinta caminadora en seco)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearCintaCorredora,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 18);

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[18],
  titular: titularDe(18),
  bomba: bombaDe(18),
  camara: { pullBack: true, zoom: [1.0, 1.07] },
  transicion: transicionDe(18),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'solucion', 1818);
    const cinta = crearCintaCorredora(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, cinta, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[18].palabra) ?? duracion * 0.72;
    const qEnt = tramo(t, 0.05, 0.50, ease.out);
    const qFreno = tramo(t, duracion * 0.35, duracion * 0.72, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qFreno);
    o.cinta.frenarVerde(qFreno);
    o.cinta.rodar(t, 1.4);

    aplicarEntrada2D(o.cinta.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.2) * 8,
      y: 590 + Math.cos(t * 2.1) * 8,
      s: 0.96 + qFreno * 0.07,
      r: Math.sin(t * 1.6) * 1.4,
    });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.flash(p, { inicio: Math.min(0.82, tB / duracion), duracion: 0.07, color: C.verde, opacidadMax: 0.30 });
    }
  },
});
