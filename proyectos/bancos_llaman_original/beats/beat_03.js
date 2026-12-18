// Beat 03 — «EN MENOS DE 48 H» · Acto 1 · Plantilla C (Reloj 48H voltea a llamada + 5 tarjetas abanico).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearReloj48, crearTarjetaCredito, crearDestellosOro,
} from '../utileria/componentesBanco.js';

export const beat03 = armarBeat(3, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tTarjetas = palabra('tarjetas', 0, 4.12);
    return {
      closeup: {
        tIni: tTarjetas - 0.12,
        tFin: duracion - 0.15,
        orig: [360, 620],
        zoom: 1.12,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.06 },
        { t: tTarjetas, amp: 0.07 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 3, acento: C.ambar });
    const reloj = crearReloj48(capas.heroe);
    const cols = [C.azul, C.verde, C.ambar, C.violeta, C.rojo];
    const tarjetas = cols.map((col, idx) =>
      crearTarjetaCredito(capas.medio, { color: col, etiqueta: 'PREAPROBADA', limite: `$${(idx + 2) * 1000}` })
    );
    const destellos = crearDestellosOro(capas.frente, { n: 5, semilla: 33 });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, reloj, tarjetas, destellos, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    o.destellos.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 450, vel: 105, op: 0.8 });

    const tLlam = palabra('llamando', 0, 3.08);
    const tTarj = palabra('tarjetas', 0, 4.12);

    const qHoras = tramo(t, 0.50, tBomba + 0.30, ease.out);
    const qFlip = tramo(t, tLlam - 0.10, tLlam + 0.40, ease.inOut);
    const qTarj = tramo(t, tTarj - 0.08, tTarj + 0.45, ease.back);

    o.reloj.fijarHoras(mezcla(48, 0, qHoras), qHoras);
    o.reloj.voltear(qFlip);
    o.reloj.poner({
      x: 360,
      y: mezcla(572, 496, qTarj) + Math.sin(t * 2.4) * 4,
      s: mezcla(1.04, 0.80, qTarj),
      r: mezcla(0, 4, Math.sin(qFlip * Math.PI)) + Math.sin(t * 1.9) * 1.2,
      op: 1,
    });

    // 5 tarjetas abiertas en abanico
    o.tarjetas.forEach((tj, i) => {
      const qi = tramo(t, tTarj - 0.05 + i * 0.09, tTarj + 0.35 + i * 0.09, ease.back);
      const ang = (i - 2) * 11 * qi + Math.sin(t * 2.5 + i) * 1.8;
      const dx = (i - 2) * 68 * qi;
      const dy = Math.abs(i - 2) * 12;
      tj.poner({
        x: 360 + dx,
        y: mezcla(610, 708 + dy, qi),
        s: 0.70 * qi,
        r: ang,
        op: lim(qi * 1.3),
      });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 65, r1: 260, dur: 0.42, col: C.ambar });
  },
});
