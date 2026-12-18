// Beat 15 — «NO ES COINCIDENCIA» · Acto 5 · Plantilla F (Tablero de ganancias + sello tachado + teléfonos sonando).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/casa.js';
import {
  crearTablero, crearSello, crearDestellosOro,
} from '../utileria/componentesBanco.js';

export const beat15 = armarBeat(15, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { tBomba }) {
    return {
      punch: [{ t: tBomba, amp: 0.09 }],
      sacudidas: [[tBomba, 0.12, 8]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 15, acento: C.oro });
    const tablero = crearTablero(capas.heroe);
    const sello = crearSello(capas.frente, { texto: 'NEGOCIO REAL', color: C.oro, colorTexto: C.tinta });
    const destellos = crearDestellosOro(capas.frente, { n: 6, semilla: 151 });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 10 });
    return { fondo, tablero, sello, destellos, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    o.destellos.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 450, vel: 110, op: 0.82 });

    const tCoinc = palabra('coincidencia', 0, 0.86);
    const tLiq = palabra('liquidez', 0, 6.44);

    const qTacha = tramo(t, tCoinc - 0.06, tCoinc + 0.30, ease.back);
    const qBarras = tramo(t, tBomba - 0.15, tBomba + 0.65, ease.out);
    const qTel = tramo(t, tLiq - 0.25, tLiq + 0.35, ease.back);

    o.tablero.actualizar({ qTacha, qBarras, qTel, t });
    o.tablero.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: 582 + Math.cos(t * 2.2) * 4,
      s: 0.96,
      op: 1,
    });

    o.sello.poner({
      x: 360,
      y: 790 + Math.sin(t * 2.5) * 3,
      s: 0.88 * qBarras,
      r: -3 + Math.cos(t * 2.3) * 1.4,
      op: lim(qBarras * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 562, r0: 60, r1: 270, dur: 0.44, col: C.oro });
  },
});
