// Beat 10 — «DINERO CON RASTRO» · Acto 3 · Plantilla E (Recibo digital largo + huellas a FISCO + sello VERIFICADO).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearReciboFiscal, crearDestellosOro,
} from '../utileria/componentesBanco.js';

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.14,
        tFin: duracion - 0.10,
        orig: [360, 645],
        zoom: 1.12,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 10, acento: C.verde });
    const recibo = crearReciboFiscal(capas.heroe);
    const destellos = crearDestellosOro(capas.frente, { n: 5, semilla: 101 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 10 });
    return { fondo, recibo, destellos, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    o.destellos.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 450, vel: 100, op: 0.8 });

    const tRastro = palabra('rastro', 0, 2.54);
    const qRastro = tramo(t, tRastro - 0.12, tRastro + 0.45, ease.out);
    const qSello = tramo(t, tBomba - 0.08, tBomba + 0.30, ease.back);

    o.recibo.moverLineas(t);
    o.recibo.rastro(qRastro);
    o.recibo.estampar(qSello);
    o.recibo.poner({
      x: 360 + Math.sin(t * 1.9) * 3,
      y: 590 + Math.cos(t * 2.1) * 4,
      s: 0.98,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 625, r0: 60, r1: 265, dur: 0.44, col: C.verde });
  },
});
