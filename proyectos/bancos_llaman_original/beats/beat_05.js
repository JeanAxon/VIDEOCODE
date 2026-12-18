// Beat 05 — «RASTREAN TU LIQUIDEZ» · Acto 1 · Plantilla F (Radar grande barriendo cuenta → vuela al testigo).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearRadar, crearLluviaMonedas,
} from '../utileria/componentesBanco.js';

export const beat05 = armarBeat(5, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tRast = palabra('rastrear', 0, 1.96);
    return {
      closeup: {
        tIni: tRast - 0.10,
        tFin: tBomba - 0.05,
        orig: [360, 565],
        zoom: 1.13,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 5, acento: C.verde });
    const radar = crearRadar(capas.heroe);
    const monedas = crearLluviaMonedas(capas.frente, { n: 5, semilla: 55 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, radar, monedas, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tRast = palabra('rastrear', 0, 1.96);
    const tLiq = palabra('liquidez', 0, 2.56);

    o.monedas.actualizar(t, { xMin: 100, xMax: 620, yMin: 360, alto: 430, vel: 115, op: 0.72 });

    const qBarrido = tramo(t, tRast - 0.12, tRast + 0.45, ease.out);
    const qLiq = tramo(t, tLiq - 0.10, tLiq + 0.50, ease.out);
    const qFlujo = tramo(t, tBomba - 0.15, tBomba + 0.35, ease.out);
    // Continuidad estrella: tras la bomba, el radar se reduce y vuela hacia el testigo (618, 276)
    const qVuela = tramo(t, tBomba + 0.15, duracion - 0.04, ease.inOut);

    o.radar.barrer(t, qFlujo);
    for (let i = 0; i < 5; i += 1) {
      o.radar.blip(i, 0.2 + 0.8 * lim(qLiq * 1.4 - i * 0.16) * lim(qBarrido * 1.5));
    }

    o.radar.poner({
      x: mezcla(360, 618, qVuela),
      y: mezcla(572, 290, qVuela) + (1 - qVuela) * Math.sin(t * 2.1) * 4,
      s: mezcla(1.06, 0.24, qVuela),
      r: mezcla(0, 6, qVuela),
      op: lim(1 - qVuela * 0.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 572, r0: 60, r1: 265, dur: 0.42, col: C.verde });
  },
});
