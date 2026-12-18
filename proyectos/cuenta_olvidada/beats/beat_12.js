// Beat 12 — «EN EE. UU.» · Acto 4 · Plantilla D (la caja cruza al edificio del gobierno estatal en "estatal").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearEdificioEstatal, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat12 = armarBeat(12, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tEntrega = palabra('entrega', 0, 6.40);
    const qPan = tramo(t, tEntrega, duracion - 0.15, ease.out);
    return {
      pan: [[-10 * (1 - qPan), 0], [12 * qPan, 0]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 12, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 127, tipo: 'destello', color: C.crema });
    const edificio = crearEdificioEstatal(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 131, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, edificio, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tEstados = palabra('estados', 0, 1.10);
    const tEntrega = palabra('entrega', 0, 6.40);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tEntrega ? 135 : 92, op: 0.82 });

    const qRotulo = tramo(t, tEstados - 0.08, tEstados + 0.45, ease.back);
    const qTrans = tramo(t, tEntrega - 0.20, tBomba + 0.10, ease.inOut);

    o.edificio.transferir(qTrans);
    o.edificio.poner({
      x: 360,
      y: 600 + Math.sin(t * 1.9) * 4,
      s: 0.95 * lim(0.86 + 0.14 * qRotulo) * (1 + 0.015 * Math.sin(t * 2.7)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 442, y: 659, r0: 45, r1: 205, dur: 0.44, col: C.azul });
  },
});
