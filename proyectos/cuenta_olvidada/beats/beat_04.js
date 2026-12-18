// Beat 04 — «3 ETAPAS» · Acto 1 · Plantilla C (tres puertas 1, 2, 3?; puerta 3 pulsa en "tres"; sello COMENTA en "comentarios").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTresPuertas, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat04 = armarBeat(4, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.06,
        tFin: duracion - 0.12,
        orig: [390, 595],
        zoom: 1.08,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 4, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 41, tipo: 'destello', color: C.crema });
    const puertas = crearTresPuertas(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 47, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, puertas, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCom = palabra('comentarios', 0, 7.10);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 58, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: 112, op: 0.85 });

    const qEnt = tramo(t, 0.04, 0.40, ease.back);
    const qP1 = tramo(t, 0.9, 1.5, ease.back);
    const qP2 = tramo(t, 1.8, 2.4, ease.back);
    const qComenta = tramo(t, tCom - 0.15, tCom + 0.35, ease.back);

    o.puertas.abrirPuerta(0, qP1);
    o.puertas.abrirPuerta(1, qP2);
    o.puertas.pulsarTres(t >= tBomba ? t : 0, qComenta);
    o.puertas.poner({
      x: 360,
      y: 602 + Math.sin(t * 2.0) * 4,
      s: 0.93 * lim(0.84 + 0.16 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 490, y: 560, r0: 45, r1: 215, dur: 0.44, col: C.rojo });
  },
});
