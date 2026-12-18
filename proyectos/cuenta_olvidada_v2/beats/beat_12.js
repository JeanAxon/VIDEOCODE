// Beat 12 — «PASO 1: MUEVE» · Acto 5 · Moneda regresa reloj a 0; tarjeta PASO 1 quieta >= 3 s.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/reloj.js';
import {
  crearRelojGigante, crearTarjetaPaso1, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat12 = armarBeat(12, {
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
    const fondo = poblarFondoPapel(capas, { semilla: 12, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 122, tipo: 'destello', color: C.verdePapel });
    const reloj = crearRelojGigante(capas.heroe, { etiqueta: 'VUELVE A 00:00', colorAro: C.verde, mostrarMeta: false });
    const tarjeta = crearTarjetaPaso1(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 121, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, reloj, tarjeta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tDetener = palabra('detener', 0, 0.38);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.40 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 455, vel: 110, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qReset = tramo(t, tBomba - 0.25, tBomba + 0.30, ease.back);
    const qTarj = tramo(t, tDetener, tBomba + 0.15, ease.back);

    const ang = mezcla(195, 0, qReset);
    o.reloj.actualizar({
      ang1: ang * 0.4,
      ang2: ang,
      progresoArco: lim(mezcla(0.55, 0.0, qReset)),
      color: qReset > 0.5 ? C.verde : C.ambar,
      textoBadge: qReset > 0.5 ? 'RELOJ DETENIDO' : 'CORRIENDO',
    });
    o.reloj.poner({
      x: 360,
      y: 482,
      s: 0.60 * lim(0.88 + 0.12 * qEnt),
      op: 1,
    });

    // Tarjeta PASO 1 quieta >= 3 s con barra viva dentro
    o.tarjeta.actualizar({ qOk: qReset, t });
    o.tarjeta.poner({
      x: 360,
      y: 766,
      s: 0.88 * lim(0.86 + 0.14 * qTarj),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 482, r0: 48, r1: 210, dur: 0.44, col: C.verde });
  },
});
