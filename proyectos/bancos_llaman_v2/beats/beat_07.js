// Beat 07 — «EL BURÓ NO SABE» · Acto 3 · Plantilla B (pantalla dividida TIENE vs NO TIENE · segundo gancho).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearDueloBuro, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat07 = armarBeat(7, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tGanas = palabra('ganas', 0, 6.26);
    const tHist = palabra('historial', 0, 9.20);
    const qDer = tramo(t, tGanas - 0.2, tHist - 0.2, ease.out);
    const qIzq = tramo(t, tHist - 0.1, duracion - 0.3, ease.out);
    return {
      pan: [[-12 * (1 - qDer), 0], [16 * (qDer - qIzq), 0]],
      closeup: {
        tIni: tHist - 0.08,
        tFin: duracion - 0.10,
        orig: [300, 600],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tGanas, amp: 0.05 },
        { t: tHist, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 7, acento: C.azul });
    const cartelFondo = crearParticulas(capas.medio, { n: 4, semilla: 71, tipo: 'destello', color: C.azulClaro });
    const duelo = crearDueloBuro(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 77, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, cartelFondo, duelo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tConoce = palabra('conoce', 0, 3.22);
    const tGanas = palabra('ganas', 0, 6.26);
    const tGuardas = palabra('guardas', 0, 7.16);
    const tHist = palabra('historial', 0, 9.20);
    const tDebes = palabra('debes', 0, 10.20);
    const tPagas = palabra('pagas', 0, 10.90);

    o.cartelFondo.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 60, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 460, vel: 105, op: 0.72 });

    const qChip = tramo(t, tConoce - 0.80, tConoce + 0.15, ease.back);
    const qSueldo = tramo(t, tGanas - 0.06, tGanas + 0.25, ease.back);
    const qSaldo = tramo(t, tGuardas - 0.06, tGuardas + 0.25, ease.back);
    const qTiene = tramo(t, tHist - 0.10, tHist + 0.30, ease.out);
    const qDebes = tramo(t, tDebes - 0.06, tDebes + 0.25, ease.back);
    const qPagas = tramo(t, tPagas - 0.06, tPagas + 0.25, ease.back);

    o.duelo.actualizar({ qChip, qSueldo, qSaldo, qTiene, qDebes, qPagas, t });
    o.duelo.poner({
      x: 360,
      y: 616 + Math.sin(t * 1.9) * 3,
      s: 0.89 * lim(0.90 + 0.10 * tramo(t, 0, 0.35, ease.out)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 470, y: 610, r0: 45, r1: 215, dur: 0.42, col: C.rojo });
  },
});
