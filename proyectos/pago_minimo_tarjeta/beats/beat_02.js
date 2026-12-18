// beat_02 — «NO ES IR AL DÍA» (Alivio inicial -> cinta que avanza hacia atrás)
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearCintaCorredora,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 2);

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[2],
  titular: titularDe(2),
  bomba: bombaDe(2),
  camara: { pan: [[-20, 0], [20, 0]], zoom: [1.0, 1.05] },
  transicion: transicionDe(2),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cinta', 202);
    const cinta = crearCintaCorredora(capas.heroe);
    return { ambiente, cinta };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[2].palabra) ?? duracion * 0.56;
    const qEnt = tramo(t, 0.04, 0.52, ease.out);
    const qGiro = tramo(t, tB - 0.12, tB + 0.65, ease.out);

    o.ambiente.actualizar(t, duracion, qGiro);
    o.cinta.acelerar(qGiro);
    o.cinta.rodar(t, 0.65 + qGiro * 1.25);

    const xDespl = mezcla(382, 342, qGiro) + Math.sin(t * 2.4) * 10;
    const yDespl = 590 + Math.cos(t * 2.1) * 9;
    aplicarEntrada2D(o.cinta.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 90,
      x: xDespl,
      y: yDespl,
      s: 0.96 + qGiro * 0.07,
      r: mezcla(2.5, -3.5, qGiro) + Math.sin(t * 3) * 1.2,
    });
  },
});
