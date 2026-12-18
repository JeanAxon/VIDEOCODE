// Beat 06 — «OFERTA A TU MEDIDA» · Acto 2 · Plantilla C (3 folletos + calendario DÍA DE PAGO + botón SÍ gigante).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearFolletosOferta, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat06 = armarBeat(6, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tTarjeta = palabra('tarjeta', 0, 1.34);
    const tPrestamo = palabra('prestamo', 0, 3.30);
    const tMomento = palabra('momento', 0, 8.06);
    const tSi = palabra('si', 0, 9.92);
    return {
      closeup: {
        tIni: tMomento - 0.10,
        tFin: duracion - 0.10,
        orig: [360, 610],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tTarjeta, amp: 0.04 },
        { t: tBomba, amp: 0.06 },
        { t: tPrestamo, amp: 0.04 },
        { t: tSi, amp: 0.07 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 6, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 61, tipo: 'destello', color: C.oroRealce });
    const folletos = crearFolletosOferta(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 66, tipo: 'destello', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, folletos, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTarjeta = palabra('tarjeta', 0, 1.34);
    const tPrestamo = palabra('prestamo', 0, 3.30);
    const tMomento = palabra('momento', 0, 8.06);
    const tSi = palabra('si', 0, 9.92);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 110, op: 0.8 });

    // Fotograma 0 legible: primer folleto visible desde arranque y se suma en su palabra
    const q1 = lim(0.55 + 0.45 * tramo(t, 0.0, tTarjeta + 0.15, ease.back));
    const q2 = tramo(t, tPrestamo - 0.15, tPrestamo + 0.35, ease.back);
    const q3 = tramo(t, tPrestamo + 0.55, tPrestamo + 1.15, ease.back);
    const qCal = tramo(t, tMomento - 0.45, tMomento + 0.25, ease.back);
    const qSi = tramo(t, tSi - 0.45, tSi + 0.22, ease.back);

    o.folletos.actualizar({ q1, q2, q3, qCal, qSi, t });
    o.folletos.poner({
      x: 360,
      y: 608 + Math.sin(t * 1.9) * 3,
      s: 0.92 * (1 + 0.015 * Math.sin(t * 2.6)),
      op: 1,
    });

    o.anillo.poner(t, tSi, { x: 425, y: 698, r0: 45, r1: 210, dur: 0.42, col: C.verde });
  },
});
