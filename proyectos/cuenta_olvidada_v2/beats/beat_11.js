// Beat 11 — «¿CUÁNTO LLEVA?» · Acto 4 · Calendario pasando hojas y ? gigante.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearCalendarioPregunta, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat11 = armarBeat(11, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tSabes = palabra('sabes', 0, 3.26);
    return {
      closeup: {
        tIni: tSabes - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tSabes, amp: 0.05 },
        { t: tBomba, amp: 0.08 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 11, acento: C.violeta });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 112, tipo: 'destello', color: C.papel });
    const cal = crearCalendarioPregunta(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 111, tipo: 'destello', color: C.violeta });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 9 });
    return { fondo, medioChispas, cal, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTiempo = palabra('tiempo', 0, 0.58);
    const tMov = palabra('movimiento', 0, 1.68);
    const tSabes = palabra('sabes', 0, 3.26);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 450, vel: 115, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const pasoHoja = tramo(t, tTiempo - 0.10, tSabes + 0.45, ease.linear);
    const qProb = tramo(t, tBomba - 0.20, tBomba + 0.25, ease.back);

    o.cal.actualizar({ pasoHoja, qProb, t });
    o.cal.poner({
      x: 360,
      y: 598 + Math.sin(t * 2.0) * 3.5,
      s: 0.92 * lim(0.85 + 0.15 * qEnt),
      r: t >= tMov && t < tSabes ? Math.sin(t * 9) * 1.2 : 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 55, r1: 255, dur: 0.44, col: C.violeta });
  },
});
