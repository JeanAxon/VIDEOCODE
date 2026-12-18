// Beat 15 — «EN MÉXICO» · Acto 5 · Plantilla D (red México JUEZ -> BANCO -> TÚ + TIPO DE DEUDA + entidad).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearTarjetaPais, crearSello, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat15 = armarBeat(15, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { tBomba }) {
    return {
      pan: [[-14, 0], [14, 0]],
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 15, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 151, tipo: 'destello', color: C.oroRealce });
    const selloEmb = crearSello(capas.frente, { texto: 'EMBARGO', color: C.rojo, colorTexto: C.blanco });
    const pais = crearTarjetaPais(capas.heroe, {
      pais: 'MÉXICO',
      color: C.verde,
      nodos: ['JUEZ', 'BANCO', 'TÚ'],
      chipTexto: 'TIPO DE DEUDA',
      nota: 'Varía según entidad y deuda',
      modo: 'red',
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 155, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, selloEmb, pais, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tEmb = palabra('embargo', 0, 1.10);
    const tJuez = palabra('juez', 0, 2.42);
    const tEntidad = palabra('entidad', 0, 4.02);
    const tDeuda = palabra('deuda', 0, 5.32);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.30, ease.back);
    const qSello = tramo(t, tEmb - 0.12, tEmb + 0.22, ease.back);
    const q0 = tramo(t, tJuez - 0.12, tJuez + 0.22, ease.back);
    const q1 = tramo(t, tEntidad - 0.12, tEntidad + 0.22, ease.back);
    const qNota = tramo(t, tEntidad + 0.05, tEntidad + 0.35, ease.back);
    const qChip = tramo(t, tDeuda - 0.15, tDeuda + 0.22, ease.back);
    const q2 = tramo(t, tDeuda - 0.10, tDeuda + 0.24, ease.back);

    o.selloEmb.poner({
      x: 492,
      y: 392 + Math.sin(t * 2.2) * 3,
      s: 0.72 * qSello,
      r: 5,
      op: 0.92 * qSello,
    });

    o.pais.actualizar({ qChip, qNodos: [q0, q1, q2], qNota, t });
    o.pais.poner({
      x: 360,
      y: 626 + Math.sin(t * 1.9) * 3,
      s: 0.90 * lim(0.88 + 0.12 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 520, r0: 45, r1: 215, dur: 0.42, col: C.verde });
  },
});
