// beat_13 — «EL BOTÓN CORRECTO» (Smartphone gigante + dedo pulsando PAGO TOTAL)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearEscenaAppPais,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 13);

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[13],
  titular: titularDe(13),
  bomba: bombaDe(13),
  camara: { zoom: [1.0, 1.07] },
  transicion: transicionDe(13),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'solucion', 1313);
    const app = crearEscenaAppPais(capas.heroe, 'intro');
    return { ambiente, app };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[13].palabra) ?? duracion * 0.44;
    const qEnt = tramo(t, 0.05, 0.50, ease.out);
    const qPulso = tramo(t, Math.max(0.4, tB - 0.15), Math.min(duracion * 0.8, tB + 0.5), ease.out);

    o.ambiente.actualizar(t, duracion, qPulso);
    o.app.animar(t, qPulso);

    aplicarEntrada2D(o.app.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 80,
      x: 360 + Math.sin(t * 2.2) * 8,
      y: 590 + Math.cos(t * 2.0) * 7,
      s: 0.96 + qPulso * 0.06,
      r: Math.sin(t * 1.5) * 1.4,
    });
  },
});
