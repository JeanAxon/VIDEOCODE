// Beat 14 — «CIÉRRALA BIEN» · Acto 5 · Reloj desaparece y entra constancia estampada.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/reloj.js';
import {
  crearRelojGigante, crearConstanciaCierre, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat14 = armarBeat(14, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tCierra = palabra('cierra', 0, 4.24);
    return {
      closeup: {
        tIni: tCierra - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
      punch: [
        { t: tCierra, amp: 0.05 },
        { t: tBomba, amp: 0.08 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 14, acento: C.oro });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 142, tipo: 'destello', color: C.papel });
    const reloj = crearRelojGigante(capas.heroe, { etiqueta: 'CUENTA CERRADA', colorAro: C.verde, mostrarMeta: false });
    const constancia = crearConstanciaCierre(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 141, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, reloj, constancia, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCierra = palabra('cierra', 0, 4.24);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 56, xMax: 664, yMin: 355, alto: 455, vel: 115, op: 0.42 });

    const qSaleReloj = tramo(t, tCierra - 0.30, tCierra + 0.50, ease.inOut);
    const qConst = tramo(t, tCierra - 0.20, tCierra + 0.35, ease.back);
    const qSello = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);

    // Reloj se encoge y desaparece al cerrar la cuenta
    o.reloj.actualizar({
      ang1: 0,
      ang2: 0,
      progresoArco: 0,
      color: C.verde,
    });
    o.reloj.poner({
      x: 360,
      y: mezcla(588, 430, qSaleReloj),
      s: mezcla(0.88, 0.30, qSaleReloj),
      op: lim(1 - qSaleReloj),
    });

    o.constancia.actualizar({ qSello, t });
    o.constancia.poner({
      x: 360,
      y: 598 + Math.sin(t * 1.9) * 3,
      s: 0.92 * lim(0.50 + 0.50 * qConst),
      op: qConst,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 630, r0: 55, r1: 255, dur: 0.44, col: C.oro });
  },
});
