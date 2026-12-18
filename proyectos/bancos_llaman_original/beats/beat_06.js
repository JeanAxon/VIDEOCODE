// Beat 06 — «TODO EMPIEZA EN TU BANCO» · Acto 2 · Plantilla A (Edificio-banco con ojo gigante + saldo).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearBancoOjo, crearSello, crearLluviaMonedas,
} from '../utileria/componentesBanco.js';

export const beat06 = armarBeat(6, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tVig = palabra('vigilan', 0, 2.64);
    return {
      closeup: {
        tIni: tVig - 0.10,
        tFin: tVig + 1.15,
        orig: [330, 560],
        zoom: 1.14,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.065 },
        { t: tVig, amp: 0.05 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 6, acento: C.azul });
    const banco = crearBancoOjo(capas.heroe);
    const sello = crearSello(capas.frente, { texto: 'VIGILANCIA', color: C.azul, colorTexto: C.blanco });
    const monedas = crearLluviaMonedas(capas.frente, { n: 6, semilla: 66 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, banco, sello, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tVig = palabra('vigilan', 0, 2.64);
    const tDin = palabra('dinero', 0, 4.08);

    const qSube = tramo(t, 0.05, tBomba + 0.25, ease.back);
    const qVig = tramo(t, tVig - 0.10, tVig + 0.45, ease.out);
    const qSaldo = tramo(t, tDin - 0.15, tDin + 0.45, ease.back);

    o.monedas.actualizar(t, {
      xMin: 110, xMax: 610, yMin: 360, alto: 440,
      vel: t >= tDin ? 165 : 85,
      op: lim(0.35 + 0.55 * qSaldo),
    });

    const mira = Math.sin(t * 3.1) * qVig;
    o.banco.dilatar(qSaldo, mira);
    o.banco.saltarSaldo(qSaldo);
    o.banco.poner({
      x: 360,
      y: mezcla(625, 594, qSube) + Math.sin(t * 2.0) * 4,
      s: 0.90 * lim(0.68 + 0.32 * qSube),
      op: 1,
    });

    o.sello.poner({
      x: 248 + Math.sin(t * 2.4) * 4,
      y: 768,
      s: 0.88 * qVig,
      r: -5 + Math.sin(t * 2.1) * 1.5,
      op: lim(qVig * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 60, r1: 260, dur: 0.44, col: C.azul });
  },
});
