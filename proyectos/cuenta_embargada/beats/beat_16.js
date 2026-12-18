// Beat 16 — «GUÁRDALO Y MÁNDALO» · Acto 6 · Plantilla F (caja comentarios + compartir + 2 chips sin porcentajes + aviso legal >= 22 px + quieto >= 3 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearCajaComentario, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat16 = armarBeat(16, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(_t, { tBomba }) {
    return {
      zoom: [1.0, 1.02],
      rot: [0, 0],
      pan: [[0, 0], [0, 0]],
      punch: [{ t: tBomba, amp: 0.05 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 16, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 161, tipo: 'destello', color: C.verdePapel });
    const caja = crearCajaComentario(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 8, semilla: 165, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, caja, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tMand = palabra('mandaselo', 0, 3.62);
    const tDeuda = palabra('deuda', 0, 4.78);
    const tCom = palabra('comentarios', 0, 6.44);
    const tCong = palabra('congelaron', 0, 7.48);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 60, xMax: 660, yMin: 350, alto: 470, vel: 135, op: 0.85 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qShare = tramo(t, tBomba - 0.12, tMand + 0.15, ease.back);
    const qChips = tramo(t, tDeuda - 0.12, tDeuda + 0.25, ease.back);
    const qCursor = tramo(t, tCom - 0.30, tCom + 0.15, ease.out);
    const qCand = tramo(t, tCong - 0.12, tCong + 0.25, ease.back);

    // Tarjeta quieta >= 3 s en Fase C con cursor parpadeando, chips pulsando y partículas activas
    o.caja.actualizar({
      qShare,
      qChips,
      qCursor: lim(0.4 + 0.6 * qCursor),
      qCand,
      t,
    });
    o.caja.poner({
      x: 360,
      y: 598,
      s: 0.92 * lim(0.86 + 0.14 * qEnt),
      r: 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 600, r0: 60, r1: 265, dur: 0.44, col: C.oro });
  },
});
