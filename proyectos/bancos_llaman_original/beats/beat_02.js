// Beat 02 — «TRES QUE LO SABEN» · Acto 1 · Plantilla D (Red de 3 nodos con tu perfil al centro).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearNodo, crearBocadilloNota, crearDestellosOro,
} from '../utileria/componentesBanco.js';

export const beat02 = armarBeat(2, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tGob = palabra('gobierno', 0, 1.96);
    return {
      punch: [
        { t: tGob, amp: 0.04 },
        { t: tBomba, amp: 0.075 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 2, acento: C.azul });
    const centro = crearNodo(capas.heroe, { titulo: 'TU PERFIL', color: C.oro, icono: 'persona' });
    const n1 = crearNodo(capas.heroe, { titulo: 'BANCO', color: C.azul, icono: 'banco', badge: '1' });
    const n2 = crearNodo(capas.heroe, { titulo: 'GOBIERNO', color: C.azulPapel, icono: 'banco', badge: '2' });
    const n3 = crearNodo(capas.heroe, { titulo: 'RED FINANC.', color: C.violeta, icono: 'red', badge: '3' });
    const nota = crearBocadilloNota(capas.medio, { texto: 'CONEXIÓN ACTIVA', fondo: C.azul, ancho: 240 });
    const destellos = crearDestellosOro(capas.frente, { n: 5, semilla: 22 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, centro, n1, n2, n3, nota, destellos, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    o.destellos.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 460, vel: 95, op: 0.8 });

    const tBanco = palabra('banco', 0, 0.84);
    const tGob = palabra('gobierno', 0, 1.96);

    const q1 = tramo(t, tBanco - 0.10, tBanco + 0.30, ease.back);
    const q2 = tramo(t, tGob - 0.10, tGob + 0.30, ease.back);
    const q3 = tramo(t, tBomba - 0.08, tBomba + 0.32, ease.back);

    o.nota.poner({
      x: 360 + Math.sin(t * 1.8) * 6,
      y: 382 + Math.cos(t * 2.1) * 4,
      s: 0.90,
      op: lim(0.75 + 0.25 * q1),
    });

    // Centro grande desde el inicio (héroe >= 55% conjunto)
    const pulsoC = 1 + 0.03 * Math.sin(t * 3.5);
    o.centro.encender(q3);
    o.centro.poner({ x: 360, y: 562 + Math.sin(t * 2.3) * 4, s: 1.04 * pulsoC, op: 1 });

    o.n1.encender(q1);
    o.n1.poner({
      x: mezcla(210, 146, q1),
      y: mezcla(540, 496, q1) + Math.sin(t * 2.5) * 4,
      s: 0.92 * lim(0.2 + 0.8 * q1),
      op: lim(q1 * 1.3),
    });

    o.n2.encender(q2);
    o.n2.poner({
      x: mezcla(510, 574, q2),
      y: mezcla(540, 496, q2) + Math.cos(t * 2.4) * 4,
      s: 0.92 * lim(0.2 + 0.8 * q2),
      op: lim(q2 * 1.3),
    });

    o.n3.encender(q3);
    o.n3.poner({
      x: 360 + Math.sin(t * 2.0) * 5,
      y: mezcla(680, 742, q3),
      s: 0.96 * q3,
      op: lim(q3 * 1.3),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 60, r1: 270, dur: 0.45, col: C.azul });
  },
});
