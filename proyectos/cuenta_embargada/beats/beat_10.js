// Beat 10 — «PASO 1: PIDE COPIA» · Acto 4 · Plantilla F (panel UI PASO 1 + orden duplicada + lupa + tarjeta quieta >= 2 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearTarjetaPaso, crearOrdenJudicial, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(_t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.08,
        tFin: Math.min(duracion - 2.2, tBomba + 1.8),
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 10, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 101, tipo: 'destello', color: C.oroRealce });
    const ordenApoyo = crearOrdenJudicial(capas.medio, { titulo: 'ORDEN', selloTexto: 'COPIA' });
    const paso1 = crearTarjetaPaso(capas.heroe, { n: 1, titulo: 'PIDE COPIA', colorCabecera: C.verde });
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 105, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, ordenApoyo, paso1, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tBanco = palabra('banco', 0, 1.44);
    const tJuzg = palabra('juzgado', 0, 1.86);
    const tPapel = palabra('papel', 0, 4.04);
    const tDisc = palabra('discutirla', 0, 5.24);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.32, ease.back);
    const qA = tramo(t, tBanco - 0.12, tBanco + 0.20, ease.back);
    const qB = tramo(t, tJuzg - 0.12, tJuzg + 0.20, ease.back);
    const qIcono = tramo(t, tBomba - 0.10, tBomba + 0.24, ease.back);
    const qTexto = tramo(t, tPapel - 0.12, tPapel + 0.22, ease.back);
    const qGuarda = tramo(t, Math.min(tDisc - 0.35, tBomba + 0.45), tDisc + 0.15, ease.back);

    o.ordenApoyo.actualizar({ qSello: qA, qCopia: qIcono, qResaltar: qTexto });
    o.ordenApoyo.poner({
      x: 110,
      y: 412,
      s: 0.28,
      r: -6,
      op: 0.22 * lim(1 - qIcono * 0.65),
    });

    // Tarjeta quieta >= 2 s con lupa móvil y pulso en badge GUÁRDALO
    o.paso1.actualizar({ qA, qB, qIcono, qTexto, qGuarda, t });
    o.paso1.poner({
      x: 360,
      y: 604,
      s: 0.94 * lim(0.86 + 0.14 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 600, r0: 55, r1: 245, dur: 0.44, col: C.verde });
  },
});
