// Beat 09 — «EN EE. UU.» · Acto 4 · Pantalla de búsqueda estatal con sello GRATIS.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearPantallaEstadoEEUU, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat09 = armarBeat(9, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tGobierno = palabra('gobierno', 0, 7.00);
    return {
      closeup: {
        tIni: tGobierno - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 610],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tGobierno, amp: 0.05 },
        { t: tBomba, amp: 0.07 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 9, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 92, tipo: 'destello', color: C.papel });
    const pantalla = crearPantallaEstadoEEUU(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 91, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, pantalla, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tGratis = palabra('gratis', 0, 9.06);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 450, vel: 115, op: 0.55 });

    const qEnt = tramo(t, 0.0, 0.36, ease.back);
    const qGratis = tramo(t, tBomba - 0.18, Math.min(tGratis + 0.15, tBomba + 0.35), ease.back);

    o.pantalla.actualizar({ qGratis, t });
    o.pantalla.poner({
      x: 360,
      y: 598 + Math.sin(t * 1.9) * 3.5,
      s: 0.92 * lim(0.85 + 0.15 * qEnt),
      r: Math.sin(t * 1.2) * 0.8,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 690, r0: 55, r1: 245, dur: 0.44, col: C.verde });
  },
});
