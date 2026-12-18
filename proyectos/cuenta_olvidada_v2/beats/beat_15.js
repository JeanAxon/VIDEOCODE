// Beat 15 — «¿Y LA TUYA?» · Acto 5 · Caja de comentarios, compartir y nota legal pequeña.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearCierreComentarios, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat15 = armarBeat(15, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.02],
      rot: [0, 0],
      pan: [[0, 0], [0, 0]],
      punch: [{ t: tBomba, amp: 0.05 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 15, acento: C.oro });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 152, tipo: 'destello', color: C.verdePapel });
    const cierre = crearCierreComentarios(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 151, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, cierre, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tManda = palabra('mandale', 0, 0.08);
    const tCuentas = palabra('cuentas', 0, 4.54);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 465, vel: 130, op: 0.55 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qShare = tramo(t, tManda + 0.20, tManda + 0.85, ease.back);
    const qVotos = tramo(t, tCuentas, tBomba + 0.15, ease.out);

    // Tarjeta quieta >= 3 s con cursor parpadeante, barras y destellos vivos
    o.cierre.actualizar({ qShare, qVotos, t });
    o.cierre.poner({
      x: 360,
      y: 608,
      s: 0.89 * lim(0.86 + 0.14 * qEnt),
      r: 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 604, r0: 60, r1: 265, dur: 0.44, col: C.oro });
  },
});
