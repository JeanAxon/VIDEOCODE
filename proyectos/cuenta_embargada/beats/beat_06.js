// Beat 06 — «LA ORDEN AL BANCO» · Acto 2 · Plantilla D (PLANO HÉROE: red zigzag 2x2 SENTENCIA -> ACREEDOR -> BANCO -> TU CUENTA).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearCadenaOrden, crearOrdenJudicial, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat06 = armarBeat(6, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(_t, { tBomba, duracion }) {
    return {
      // Closeup más lento del video hacia TU CUENTA
      closeup: {
        tIni: 0.45,
        tFin: duracion - 0.10,
        orig: [425, 645],
        zoom: 1.07,
        vuelta: false,
      },
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 6, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 61, tipo: 'destello', color: C.azulClaro });
    const ordenApoyo = crearOrdenJudicial(capas.medio, { titulo: 'ORDEN', selloTexto: 'JUEZ' });
    const cadena = crearCadenaOrden(capas.heroe);
    const chipAhora = crearBocadilloNota(capas.frente, {
      texto: 'LO QUE HAY AHORA',
      fondo: C.ambar,
      color: C.tinta,
      ancho: 260,
    });
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 65, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, ordenApoyo, cadena, chipAhora, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSent = palabra('sentencia', 0, 1.22);
    const tAcre = palabra('acreedor', 0, 2.06);
    const tOrden = palabra('orden', 0, 3.00);
    const tBanco = palabra('banco', 0, 3.38);
    const tMom = palabra('momento', 0, 5.86);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 125, op: 0.85 });

    const qN0 = tramo(t, tSent - 0.15, tSent + 0.22, ease.back);
    const qN1 = tramo(t, tAcre - 0.12, tAcre + 0.22, ease.back);
    const qViaje = tramo(t, tOrden - 0.10, tBomba + 0.05, ease.inOut);
    const qN2 = tramo(t, tBanco - 0.12, tBanco + 0.22, ease.back);
    const qN3 = tramo(t, tBomba - 0.12, tBomba + 0.24, ease.back);
    const qCand = tramo(t, tBomba - 0.04, tBomba + 0.30, ease.back);
    const qMom = tramo(t, tMom - 0.12, tMom + 0.24, ease.back);

    o.ordenApoyo.actualizar({ qSello: qN0, qCopia: 0, qResaltar: qViaje });
    o.ordenApoyo.poner({
      x: 132,
      y: 406,
      s: 0.34 * qN0,
      r: -5,
      op: 0.42 * qN0,
    });

    // Tarjeta red 2x2 quieta en Fase C (>= 2.5s) con vida en pulsos y partículas
    o.cadena.actualizar({
      qNodos: [lim(0.35 + 0.65 * qN0), qN1, qN2, qN3],
      qViaje,
      qCandado: qCand,
      t,
    });
    o.cadena.poner({
      x: 360,
      y: 598,
      s: 0.94,
      op: 1,
    });

    o.chipAhora.poner({
      x: 205,
      y: 782 + Math.sin(t * 2.5) * 2.5,
      s: 0.86 * qMom,
      r: -2,
      op: qMom,
    });

    o.anillo.poner(t, tBomba, { x: 495, y: 695, r0: 45, r1: 220, dur: 0.44, col: C.rojo });
  },
});
