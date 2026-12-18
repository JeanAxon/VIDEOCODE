// beat_15 — «EE. UU.: STATEMENT BALANCE» (Interruptor deslizante rojo -> verde + 0% APR + SCORE)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearEscenaAppPais,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 15);

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[15],
  titular: titularDe(15),
  bomba: bombaDe(15),
  camara: { zoom: [1.0, 1.08] },
  transicion: transicionDe(15),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'solucion', 1515);
    const appUs = crearEscenaAppPais(capas.heroe, 'us');
    return { ambiente, appUs };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[15].palabra) ?? duracion * 0.44;
    const qEnt = tramo(t, 0.05, 0.52, ease.out);
    const qSwitch = tramo(t, duracion * 0.36, duracion * 0.64, ease.out);

    o.ambiente.actualizar(t, duracion, qSwitch);
    o.appUs.animar(t, qSwitch);

    aplicarEntrada2D(o.appUs.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'izquierda',
      distancia: 75,
      x: 360 + Math.sin(t * 2.3) * 8,
      y: 590 + Math.cos(t * 2.1) * 7,
      s: 0.96 + qSwitch * 0.06,
      r: Math.sin(t * 1.5) * 1.2,
    });
  },
});
