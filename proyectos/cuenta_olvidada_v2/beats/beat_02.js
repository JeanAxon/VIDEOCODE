// Beat 02 — «ES UN RELOJ» · Acto 1 · Mitos tachados y reloj que arranca con último depósito o retiro.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/reloj.js';
import {
  crearChipsMito, crearRelojGigante, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat02 = armarBeat(2, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tUltimo = palabra('ultimo', 0, 4.62);
    return {
      closeup: {
        tIni: tUltimo - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 610],
        zoom: 1.06,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tUltimo, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 2, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 22, tipo: 'destello', color: C.papel });
    const chips = crearChipsMito(capas.heroe);
    const reloj = crearRelojGigante(capas.heroe, { etiqueta: 'ARRANCA HOY', colorAro: C.azul, mostrarMeta: true });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 21, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, chips, reloj, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSuerte = palabra('suerte', 0, 0.98);
    const tError = palabra('error', 0, 1.90);
    const tUltimo = palabra('ultimo', 0, 4.62);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 85, xMax: 635, yMin: 355, alto: 450, vel: 115, op: 0.80 });

    const qXa = tramo(t, tSuerte - 0.08, tSuerte + 0.25, ease.back);
    const qXb = tramo(t, tError - 0.08, tError + 0.25, ease.back);
    const qReloj = tramo(t, tBomba - 0.35, tBomba + 0.18, ease.back);
    const qArranca = tramo(t, tUltimo - 0.12, tUltimo + 0.95, ease.out);

    o.chips.actualizar({ qXa, qXb });
    o.chips.poner({
      x: 360,
      y: mezcla(565, 412, qReloj) + Math.sin(t * 2.0) * 3,
      s: mezcla(0.95, 0.72, qReloj),
      op: 1,
    });

    const ang = t >= tUltimo ? 18 + (t - tUltimo) * 85 : 18;
    o.reloj.actualizar({
      ang1: ang * 0.35,
      ang2: ang,
      progresoArco: lim(0.06 + 0.24 * qArranca + Math.max(0, t - tUltimo) * 0.05),
      textoBadge: t >= tUltimo ? 'ÚLTIMO MOVIMIENTO' : 'ES UN RELOJ',
    });
    o.reloj.poner({
      x: 360,
      y: mezcla(680, 658, qReloj) + Math.sin(t * 2.2) * 3,
      s: mezcla(0.45, 0.71, qReloj),
      op: qReloj,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 658, r0: 55, r1: 235, dur: 0.44, col: C.azul });
  },
});
