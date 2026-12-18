// beat_20 — «USA LA TARJETA BIEN» (Tarjeta se vuelve herramienta verde: LIQUIDADA cada mes)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearTarjetaYLector,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 20);

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[20],
  titular: titularDe(20),
  bomba: bombaDe(20),
  camara: { zoom: [1.0, 1.07] },
  transicion: transicionDe(20),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'dorado', 2020);
    const tarj = crearTarjetaYLector(capas.heroe);
    return { ambiente, tarj };
  },
  render(o, t, { duracion }) {
    const qEnt = tramo(t, 0.05, 0.50, ease.out);
    const qVerde = tramo(t, duracion * 0.34, duracion * 0.62, ease.out);
    o.ambiente.actualizar(t, duracion, qVerde);
    o.tarj.volverLlaveVerde(qVerde, t);
    aplicarEntrada2D(o.tarj.obj, qEnt, {
      tipo: 'pop',
      x: 360 + Math.sin(t * 2.2) * 7,
      y: 590 + Math.cos(t * 2.0) * 8,
      s: 0.96 + qVerde * 0.07,
      r: Math.sin(t * 1.6) * 1.4,
    });
  },
});
