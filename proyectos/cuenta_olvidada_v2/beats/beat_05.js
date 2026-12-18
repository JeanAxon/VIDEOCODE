// Beat 05 — «CUENTA INACTIVA» · Acto 2 · Tarjeta bancaria con sello INACTIVA y aviso de sucursal.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearTarjetaInactiva, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat05 = armarBeat(5, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tSuc = palabra('sucursal', 0, 8.30);
    return {
      closeup: {
        tIni: tBomba - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.09,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tSuc, amp: 0.05 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 5, acento: C.ambar });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 52, tipo: 'destello', color: C.durazno });
    const tarjeta = crearTarjetaInactiva(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 51, tipo: 'x', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, medioChispas, tarjeta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTarjeta = palabra('tarjeta', 0, 6.60);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 450, vel: 115, op: 0.48 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qSello = tramo(t, tBomba - 0.10, tBomba + 0.25, ease.back);
    const qSuc = tramo(t, tTarjeta - 0.25, tTarjeta + 0.35, ease.back);

    o.tarjeta.actualizar({ qSello, qSuc });
    o.tarjeta.poner({
      x: 360,
      y: 592 + Math.sin(t * 2.0) * 4,
      s: 0.96 * lim(0.84 + 0.16 * qEnt),
      r: Math.sin(t * 1.4) * 1.1,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 60, r1: 260, dur: 0.44, col: C.ambar });
  },
});
