// Beat 10 — «¿Y EN TU PAÍS?» · Acto 4 · Teléfono con búsqueda `cuentas inactivas`.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearTelefonoWebBanco, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat10 = armarBeat(10, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tWeb = palabra('web', 0, 4.18);
    return {
      closeup: {
        tIni: tWeb - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tWeb, amp: 0.05 },
        { t: tBomba, amp: 0.07 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 10, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 102, tipo: 'destello', color: C.papel });
    const tel = crearTelefonoWebBanco(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 101, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, tel, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tWeb = palabra('web', 0, 4.18);
    const tInfo = palabra('informacion', 0, 5.70);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 60, xMax: 660, yMin: 355, alto: 450, vel: 110, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.36, ease.back);
    const qTipo = tramo(t, tWeb - 0.25, tBomba + 0.15, ease.out);
    const qRes = tramo(t, tInfo - 0.25, tBomba + 0.25, ease.back);

    o.tel.actualizar({ qTipo, qRes });
    o.tel.poner({
      x: 360,
      y: 598 + Math.sin(t * 2.0) * 3.5,
      s: 0.94 * lim(0.85 + 0.15 * qEnt),
      r: Math.sin(t * 1.3) * 0.9,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 55, r1: 245, dur: 0.44, col: C.azul });
  },
});
