// Beat 14 — «JUSTO CUANDO TIENES» · Acto 5 · Plantilla A (Diana gigante + moneda clavada + medidor 100%).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearDiana, crearBocadilloNota, crearLluviaMonedas,
} from '../utileria/componentesBanco.js';

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.10,
        tFin: duracion - 0.14,
        orig: [360, 580],
        zoom: 1.10,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.085 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 14, acento: C.rojo });
    const diana = crearDiana(capas.heroe);
    const nota = crearBocadilloNota(capas.medio, { texto: 'OFERTA DIRECTA', fondo: C.rojo, ancho: 240 });
    const monedas = crearLluviaMonedas(capas.frente, { n: 6, semilla: 141 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 10 });
    return { fondo, diana, nota, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tJusto = palabra('justo', 0, 0.84);
    const tProp = palabra('propenso', 0, 5.94);

    const qChip = tramo(t, tJusto - 0.08, tJusto + 0.35, ease.back);
    const qMon = tramo(t, tBomba - 0.14, tBomba + 0.18, ease.back);
    const qMed = tramo(t, tProp - 0.25, tProp + 0.45, ease.out);

    o.monedas.actualizar(t, { xMin: 95, xMax: 625, yMin: 360, alto: 440, vel: t >= tBomba ? 150 : 95, op: 0.8 });

    o.diana.clavar(qChip, qMon, qMed);
    o.diana.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: 576 + Math.cos(t * 2.2) * 4,
      s: 0.88,
      op: 1,
    });

    o.nota.poner({
      x: 360 + Math.sin(t * 2.1) * 5,
      y: 794,
      s: 0.86 * lim(0.35 + 0.65 * qMed),
      op: lim(qMed * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 556, r0: 55, r1: 270, dur: 0.44, col: C.rojo });
  },
});
