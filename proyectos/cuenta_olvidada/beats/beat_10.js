// Beat 10 — «¿Y SI ES MÁS?» · Acto 3 · Plantilla E (la pila supera la línea TOPE en "supera" y queda fija en "queda").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearCintaCuentaGlobal, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat10 = armarBeat(10, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tSupera = palabra('supera', 0, 1.15);
    return {
      closeup: {
        tIni: tSupera - 0.06,
        tFin: duracion - 0.10,
        orig: [360, 595],
        zoom: 1.10,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 10, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 101, tipo: 'destello', color: C.crema });
    const cinta = crearCintaCuentaGlobal(capas.heroe, { modoPila: true });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 103, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, cinta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSupera = palabra('supera', 0, 1.15);
    const tCrees = palabra('crees', 0, 6.60);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 52, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tSupera ? 125 : 90, op: 0.82 });

    const qSupera = tramo(t, tSupera - 0.10, tSupera + 0.50, ease.back);
    const qQueda = tramo(t, tBomba - 0.06, tBomba + 0.35, ease.out);
    const qCrees = tramo(t, tCrees - 0.08, tCrees + 0.35, ease.out);

    o.cinta.rodarCinta(t * (0.55 * (1 - qQueda) + 0.10 * qQueda), lim(0.35 + 0.3 * qSupera));
    o.cinta.apilarAlto(qSupera);
    o.cinta.mostrarTope(tramo(t, tSupera - 0.05, tSupera + 0.40, ease.out));
    o.cinta.poner({
      x: 360,
      y: 592 + Math.sin(t * 2.0) * 4,
      s: 1.0 * lim(0.86 + 0.14 * qSupera) * (1 + 0.015 * Math.sin(t * 2.8)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 520, y: 540, r0: 45, r1: 210, dur: 0.44, col: C.azul });
    void qCrees;
  },
});
