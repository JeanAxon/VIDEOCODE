// Beat 10 — «LA LETRA PEQUEÑA» · Acto 4 · Plantilla E (contrato largo + zoom 1.32 a "socios comerciales" + 3 listas mezclándose).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearContrato, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tCompran = palabra('compran', 0, 7.42);
    return {
      closeup: {
        tIni: tBomba - 0.15,
        tFin: tCompran - 0.10,
        orig: [360, 588],
        zoom: 1.28,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tCompran, amp: 0.05 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 10, acento: C.violeta });
    const fondoChips = crearParticulas(capas.medio, { n: 4, semilla: 101, tipo: 'destello', color: C.oroRealce });
    const contrato = crearContrato(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 105, tipo: 'destello', color: C.violeta });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 9 });
    return { fondo, fondoChips, contrato, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tLetra = palabra('letra', 0, 1.18);
    const tCompran = palabra('compran', 0, 7.42);
    const tVenden = palabra('venden', 0, 8.10);
    const tCombinan = palabra('combinan', 0, 8.76);

    o.fondoChips.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.4 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: 115, op: 0.78 });

    const qLetra = tramo(t, 0.0, tLetra + 0.15, ease.back);
    const qSocios = tramo(t, tBomba - 0.25, tBomba + 0.30, ease.out);
    const qCompran = tramo(t, tCompran - 0.12, tCompran + 0.22, ease.back);
    const qVenden = tramo(t, tVenden - 0.12, tVenden + 0.22, ease.back);
    const qCombinan = tramo(t, tCombinan - 0.12, tCombinan + 0.28, ease.back);

    o.contrato.actualizar({ qSocios, qCompran, qVenden, qCombinan, t });
    o.contrato.poner({
      x: 360,
      y: 604 + Math.sin(t * 1.9) * 3,
      s: 0.92 * lim(0.82 + 0.18 * qLetra),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 640, r0: 45, r1: 220, dur: 0.42, col: C.violeta });
  },
});
