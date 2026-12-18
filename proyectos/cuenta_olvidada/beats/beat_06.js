// Beat 06 — «2: SALE DE TU CUENTA» · Acto 2 · Plantilla B (monedas viajan por cinta en "sale" hacia caja CUENTA GLOBAL en "global").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearCintaCuentaGlobal, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat06 = armarBeat(6, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tSale = palabra('sale', 0, 4.78);
    const qPan = tramo(t, tSale, duracion - 0.15, ease.out);
    return {
      pan: [[-10 * (1 - qPan), 0], [12 * qPan, 0]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 6, acento: C.oro });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 61, tipo: 'destello', color: C.azulClaro });
    const cinta = crearCintaCuentaGlobal(capas.heroe, { modoPila: false });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 67, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, cinta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSale = palabra('sale', 0, 4.78);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tSale ? 138 : 90, op: 0.82 });

    const qEnt = tramo(t, 0.05, 0.42, ease.back);
    const qSale = tramo(t, tSale - 0.2, tSale + 0.4, ease.out);
    const qGlobal = tramo(t, tBomba - 0.2, tBomba + 0.35, ease.back);

    o.cinta.rodarCinta(t * (t >= tSale ? 1.4 : 0.45), lim(0.45 + 0.55 * qSale));
    o.cinta.apilarAlto(qGlobal);
    o.cinta.poner({
      x: 360,
      y: 592 + Math.sin(t * 2.0) * 4,
      s: 1.0 * lim(0.86 + 0.14 * qEnt) * (1 + 0.015 * Math.sin(t * 2.8)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 465, y: 585, r0: 50, r1: 235, dur: 0.44, col: C.oro });
  },
});
