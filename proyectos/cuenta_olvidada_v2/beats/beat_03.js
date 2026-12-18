// Beat 03 — «NO ES DE GOLPE» · Acto 1 · Cajón de banco que se entreabre despacio.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearCajonBanco, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat03 = armarBeat(3, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tIncomoda = palabra('incomoda', 0, 5.78);
    return {
      closeup: {
        tIni: tBomba - 0.15,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.09,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.06 },
        { t: tIncomoda, amp: 0.05 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 3, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 32, tipo: 'destello', color: C.durazno });
    const cajon = crearCajonBanco(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 31, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, cajon, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tExp = palabra('explicacion', 0, 3.24);
    const tIncomoda = palabra('incomoda', 0, 5.78);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 50, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 80, xMax: 640, yMin: 355, alto: 450, vel: 100, op: 0.78 });

    const qEnt = tramo(t, 0.0, 0.36, ease.back);
    const qAbrir = tramo(t, tExp - 0.15, tIncomoda + 0.35, ease.inOut);
    const qSello = tramo(t, tBomba - 0.25, tBomba + 0.30, ease.back);

    o.cajon.actualizar({ qAbrir, qSello });
    o.cajon.poner({
      x: 360,
      y: 595 + Math.sin(t * 1.9) * 4,
      s: 0.88 * lim(0.84 + 0.16 * qEnt),
      r: Math.sin(t * 1.3) * 0.9,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 598, r0: 55, r1: 255, dur: 0.44, col: C.rojo });
  },
});
