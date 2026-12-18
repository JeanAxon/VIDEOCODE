// Beat 06 — «A LOS 3 AÑOS» · Acto 2 · El saldo viaja a una caja CUENTA GLOBAL.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearFlujoCuentaGlobal, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat06 = armarBeat(6, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tTuyo = palabra('tuyo', 0, 7.42);
    return {
      closeup: {
        tIni: tBomba - 0.12,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tTuyo, amp: 0.05 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 6, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 62, tipo: 'destello', color: C.papel });
    const flujo = crearFlujoCuentaGlobal(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 61, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, flujo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSaldo = palabra('saldo', 0, 2.62);
    const tTuyo = palabra('tuyo', 0, 7.42);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 60, xMax: 660, yMin: 355, alto: 450, vel: 115, op: 0.55 });

    const qEnt = tramo(t, 0.0, 0.36, ease.back);
    const qViaje = tramo(t, tSaldo - 0.10, tBomba + 0.25, ease.inOut);
    const qTuyo = tramo(t, tTuyo - 0.25, tTuyo + 0.25, ease.back);

    o.flujo.actualizar({ qViaje, qTuyo });
    o.flujo.poner({
      x: 360,
      y: 598 + Math.sin(t * 1.9) * 3,
      s: 0.92 * lim(0.85 + 0.15 * qEnt),
      r: Math.sin(t * 1.2) * 0.8,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 465, y: 560, r0: 50, r1: 235, dur: 0.44, col: C.azul });
  },
});
