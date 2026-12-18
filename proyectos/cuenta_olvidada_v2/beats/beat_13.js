// Beat 13 — «PASO 2: PREGUNTA» · Acto 5 · Ficha de datos corregida; tarjeta PASO 2 quieta >= 3 s.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/reloj.js';
import {
  crearFichaDatosPaso2, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.02],
      rot: [0, 0],
      pan: [[0, 0], [0, 0]],
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 13, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 132, tipo: 'destello', color: C.papel });
    const ficha = crearFichaDatosPaso2(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 131, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, ficha, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTel = palabra('telefono', 0, 2.72);
    const tCorrige = palabra('corrige', 0, 4.62);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.40 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 455, vel: 115, op: 0.40 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qDom = tramo(t, tBomba - 0.05, tCorrige - 0.1, ease.back);
    const qTel = tramo(t, tTel + 0.3, tCorrige + 0.35, ease.back);

    // Ficha + tarjeta PASO 2 quieta >= 3 s desde ~4.2 s hasta el final
    o.ficha.actualizar({ qDom, qTel });
    o.ficha.poner({
      x: 360,
      y: 598,
      s: 0.92 * lim(0.86 + 0.14 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 55, r1: 245, dur: 0.44, col: C.azul });
  },
});
