// Beat 08 — «YA NO REGRESA» · Acto 3 · Plano héroe: puerta BENEFICENCIA que se cierra y queda quieta >= 2 s.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearPuertaBeneficencia, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.12,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.09 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 8, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 82, tipo: 'destello', color: C.oroRealce });
    const puerta = crearPuertaBeneficencia(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 81, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 10 });
    return { fondo, medioChispas, puerta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTope = palabra('tope', 0, 5.46);

    // Partículas continuas en areaHeroe mantienen movimiento real mientras el plano héroe queda firme >= 2 s
    o.medioChispas.actualizar(t, { xMin: 60, xMax: 660, yMin: 350, alto: 450, vel: 65, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 455, vel: 120, op: 0.55 });

    const qEnt = tramo(t, 0.0, 0.36, ease.back);
    const qCierre = tramo(t, tTope + 0.15, tBomba + 0.12, ease.inOut);
    const qRotulo = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);

    o.puerta.actualizar({ qCierre, qRotulo });
    o.puerta.poner({
      x: 360,
      y: 598,
      s: 0.92 * lim(0.85 + 0.15 * qEnt),
      r: 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 60, r1: 270, dur: 0.46, col: C.rojo });
  },
});
