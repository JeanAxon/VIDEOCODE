// Beat 07 — «EL AVISO» · Acto 3 · Sobre que llega a una casa vacía y contador 90 DÍAS.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/reloj.js';
import {
  crearAvisoDomicilio, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat07 = armarBeat(7, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tDom = palabra('domicilio', 0, 7.54);
    return {
      closeup: {
        tIni: tDom - 0.15,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tDom, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 7, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 72, tipo: 'destello', color: C.papel });
    const aviso = crearAvisoDomicilio(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 71, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, aviso, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tNoventa = palabra('noventa', 0, 5.06);
    const tDom = palabra('domicilio', 0, 7.54);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 60, xMax: 660, yMin: 355, alto: 450, vel: 110, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.36, ease.back);
    const qAviso = tramo(t, tNoventa - 0.15, tDom + 0.35, ease.inOut);
    const qSello = tramo(t, tDom - 0.10, tDom + 0.35, ease.back);
    const dias = mezcla(90, 0, tramo(t, tNoventa, tDom + 0.6, ease.out));

    o.aviso.actualizar({ qAviso, qSello, dias });
    o.aviso.poner({
      x: 360,
      y: 598 + Math.sin(t * 2.0) * 3.5,
      s: 0.93 * lim(0.85 + 0.15 * qEnt),
      r: Math.sin(t * 1.4) * 0.9,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 55, r1: 245, dur: 0.44, col: C.rojo });
  },
});
