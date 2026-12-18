// Beat 14 — «NO ACEPTES HOY» · Acto 5 · Plantilla B (calendario HOY -> MAÑANA, botón ACEPTAR tachado, folleto sigue ahí + ESPERA 1 DÍA).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearCalendarioDia, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat14 = armarBeat(14, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.18,
        tFin: duracion - 0.08,
        orig: [275, 580],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 14, acento: C.oro });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 141, tipo: 'destello', color: C.oroRealce });
    const calendario = crearCalendarioDia(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 145, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, calendario, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tNunca = palabra('nunca', 0, 2.76);
    const tBuena = palabra('buena', 0, 7.00);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 110, op: 0.78 });

    const qNunca = tramo(t, tNunca - 0.08, tNunca + 0.30, ease.back);
    const qBuena = tramo(t, tBuena - 0.15, tBuena + 0.35, ease.out);
    const qManana = tramo(t, tBomba - 0.20, tBomba + 0.25, ease.back);

    o.calendario.actualizar({ qNunca, qBuena, qManana, t });
    o.calendario.poner({
      x: 360,
      y: 604 + Math.sin(t * 1.9) * 3,
      s: 0.92 * lim(0.90 + 0.10 * tramo(t, 0, 0.35, ease.out)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 280, y: 580, r0: 50, r1: 235, dur: 0.44, col: C.oro });
  },
});
