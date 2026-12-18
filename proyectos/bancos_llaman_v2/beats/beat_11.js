// Beat 11 — «¿DE CUÁL SALIÓ?» · Acto 4 · PLANO HÉROE (tu número gigante + 4 flechas + ? violeta gigante + NO TE LO DICEN).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearFlechasFuente, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat11 = armarBeat(11, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      // Closeup lento hacia el ? (el más lento del video)
      closeup: {
        tIni: 0.25,
        tFin: duracion - 0.15,
        orig: [360, 602],
        zoom: 1.07,
        vuelta: false,
      },
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 11, acento: C.violeta });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 111, tipo: 'destello', color: C.azulClaro });
    const flechas = crearFlechasFuente(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 115, tipo: 'destello', color: C.violeta });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 9 });
    return { fondo, medioChispas, flechas, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tAverigua = palabra('averigua', 0, 2.84);
    const tConviene = palabra('conviene', 0, 5.14);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qCual = tramo(t, tBomba - 0.12, tBomba + 0.35, ease.out);
    const qCongela = tramo(t, tAverigua - 0.08, tAverigua + 0.20, ease.out);
    const qSello = tramo(t, tConviene - 0.15, tConviene + 0.28, ease.back);

    // Tras "averigua", la tarjeta principal queda estable mientras ? y partículas mantienen vida
    const osc = (1 - qCongela) * Math.sin(t * 2.0) * 3;
    o.flechas.actualizar({ qCual, qSello, t });
    o.flechas.poner({
      x: 360,
      y: 604 + osc,
      s: 0.92 * lim(0.86 + 0.14 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 600, r0: 60, r1: 270, dur: 0.45, col: C.violeta });
  },
});
