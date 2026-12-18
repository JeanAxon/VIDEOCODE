// Beat 03 — «EL SALDO BAJA SOLO» · Acto 1 · Plantilla C (calendario pasa hojas, mano/comisión saca moneda y baja barra de saldo).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearCalendarioComision, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat03 = armarBeat(3, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tCom = palabra('comisiones', 0, 3.90);
    return {
      punch: [
        { t: tCom, amp: 0.06 },
        { t: tBomba, amp: 0.08 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 3, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 31, tipo: 'destello', color: C.crema });
    const calendario = crearCalendarioComision(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 37, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, calendario, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tAnos = palabra('anos', 0, 0.34);
    const tCom = palabra('comisiones', 0, 3.90);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 140 : 95, op: 0.82 });

    const qEnt = tramo(t, 0.04, 0.38, ease.back);
    const qHojas = tramo(t, tAnos, tCom - 0.15, ease.out);
    const qBaja = tramo(t, tCom - 0.10, tBomba + 0.55, ease.out);

    o.calendario.pasarHoja(qHojas);
    o.calendario.sacarMoneda(qBaja, t);
    o.calendario.poner({
      x: 360,
      y: 604 + Math.sin(t * 2.0) * 4,
      s: 0.94 * lim(0.84 + 0.16 * qEnt) * (1 + 0.015 * Math.sin(t * 3.2)),
      r: Math.sin(t * 1.3) * 0.7,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 420, y: 580, r0: 50, r1: 235, dur: 0.44, col: C.rojo });
  },
});
