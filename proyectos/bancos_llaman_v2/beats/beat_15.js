// Beat 15 — «¿MISMO DÍA?» · Acto 5 · Plantilla F (caja comentarios + compartir + encuesta EL MISMO DÍA / CASUALIDAD · tarjeta quieta >= 3 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearCajaComentario, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat15 = armarBeat(15, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.02],
      rot: [0, 0],
      pan: [[0, 0], [0, 0]],
      punch: [{ t: tBomba, amp: 0.05 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 15, acento: C.oro });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 151, tipo: 'destello', color: C.verdePapel });
    const caja = crearCajaComentario(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 155, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, caja, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tPaso = palabra('paso', 0, 1.82);
    const tDem = palabra('demuestrame', 0, 9.18);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 60, xMax: 660, yMin: 350, alto: 470, vel: 135, op: 0.85 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qShare = tramo(t, Math.min(0.4, tPaso - 0.5), tPaso + 0.15, ease.back);
    const qVotos = tramo(t, tBomba - 0.20, tBomba + 0.45, ease.out);
    const qCursor = tramo(t, tDem - 2.0, tDem + 0.2, ease.out);

    // Tarjeta quieta >= 3 s con vida continua en cursor parpadeante, barras y destellos
    o.caja.actualizar({ qShare, qVotos, qCursor: lim(0.5 + 0.5 * qCursor), t });
    o.caja.poner({
      x: 360,
      y: 604,
      s: 0.92 * lim(0.86 + 0.14 * qEnt),
      r: 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 600, r0: 60, r1: 265, dur: 0.44, col: C.oro });
  },
});
