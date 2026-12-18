// Beat 16 — «¿PRÁCTICA ABUSIVA?» · Acto 5 · Plantilla F (Caja de comentarios + encuesta votable · tarjeta quieta >= 3 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/casa.js';
import {
  crearCajaComentario, crearBocadilloNota, crearDestellosOro,
} from '../utileria/componentesBanco.js';

export const beat16 = armarBeat(16, {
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
    const fondo = poblarFondoPapel(capas, { semilla: 16, acento: C.azul });
    const nota = crearBocadilloNota(capas.medio, { texto: 'INFORMATIVO · OPINA', fondo: C.azul, ancho: 280 });
    const caja = crearCajaComentario(capas.heroe);
    const destellos = crearDestellosOro(capas.frente, { n: 7, semilla: 161 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, nota, caja, destellos, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    o.destellos.actualizar(t, { xMin: 60, xMax: 660, yMin: 350, alto: 480, vel: 145, op: 0.86 });

    const tAbus = palabra('abusiva', 0, 3.20);
    // Entra rápido en comentarios (t=0.88) para quedar quieta >= 3 s antes del final (5.33 s)
    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qVotos = tramo(t, tBomba - 0.15, Math.min(tAbus, tBomba + 0.50), ease.out);

    o.nota.poner({
      x: 360 + Math.sin(t * 2.0) * 5,
      y: 792,
      s: 0.88,
      op: lim(0.65 + 0.35 * qEnt),
    });

    // Tarjeta quieta (posición y escala constantes en Fase C) con vida en cursor, barras y destellos
    o.caja.actualizar({ qVotos, t });
    o.caja.poner({
      x: 360,
      y: 584,
      s: 0.92 * lim(0.85 + 0.15 * qEnt),
      r: 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 562, r0: 60, r1: 265, dur: 0.44, col: C.azul });
  },
});
