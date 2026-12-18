// beat_17 — «LA CIFRA 3 ESCONDIDA» ★ ESTRELLA (Pago del bucle abierto: llave abre candado #3)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearReciboGigante,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 17);

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[17],
  titular: titularDe(17),
  bomba: bombaDe(17),
  camara: { zoom: [1.0, 1.09] },
  transicion: transicionDe(17),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'dorado', 1717);
    const recibo = crearReciboGigante(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, recibo, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[17].palabra) ?? duracion * 0.42;
    const qEnt = tramo(t, 0.04, 0.50, ease.out);
    const qAbre = tramo(t, duracion * 0.22, duracion * 0.68, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qAbre);
    o.recibo.desenrollar(1);
    o.recibo.abrirCandadoYZoom(qAbre, t);

    const sac = t > tB - 0.08 && t < tB + 0.5 ? Math.sin(t * 42) * 7 : 0;
    aplicarEntrada2D(o.recibo.obj, qEnt, {
      tipo: 'pop',
      x: 360 + sac,
      y: 590 + Math.sin(t * 2.1) * 7,
      s: 0.96 + qAbre * 0.07,
      r: Math.sin(t * 1.5) * 1.3,
    });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.flash(p, { inicio: tB / duracion, duracion: 0.08, color: C.dorado, opacidadMax: 0.36 });
      o.fx.lineasImpacto(p, { inicio: tB / duracion, duracion: 0.18, color: C.dorado });
    }
  },
});
