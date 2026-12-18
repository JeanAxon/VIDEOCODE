// Beat 08 — «DE COMÚN A PRESTABLE» · Acto 2 · Plantilla B (Duelo ANTES vs DESPUÉS + límite $5.000 + chip %).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearPerfil, crearTarjetaCredito, crearSello, crearLluviaMonedas,
} from '../utileria/componentesBanco.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tEnd = palabra('endeudamiento', 0, 4.04);
    return {
      pan: [[0, 18], [0, -14]],
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tEnd, amp: 0.055 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 8, acento: C.verde });
    const perfil = crearPerfil(capas.heroe, { modo: 'duelo' });
    const tarjeta = crearTarjetaCredito(capas.medio, { color: C.verde, etiqueta: 'PRESTABLE', limite: '$5.000' });
    const sello = crearSello(capas.frente, { texto: 'SUBE DE NIVEL', color: C.oro, colorTexto: C.tinta });
    const monedas = crearLluviaMonedas(capas.frente, { n: 6, semilla: 88 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, perfil, tarjeta, sello, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tAuto = palabra('automaticamente', 0, 0.58);
    const tEnd = palabra('endeudamiento', 0, 4.04);

    const qAuto = tramo(t, tAuto - 0.08, tAuto + 0.40, ease.out);
    const qLim = tramo(t, tBomba - 0.12, tBomba + 0.45, ease.back);
    const qPct = tramo(t, tEnd - 0.12, tEnd + 0.35, ease.back);

    o.monedas.actualizar(t, { xMin: 95, xMax: 625, yMin: 360, alto: 440, vel: 130, op: 0.8 });

    o.perfil.estado(qAuto);
    o.perfil.barraLimite(qLim, qPct);
    o.perfil.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: mezcla(560, 526, qAuto) + Math.cos(t * 2.1) * 4,
      s: 0.96,
      op: 1,
    });

    o.tarjeta.poner({
      x: 205 + Math.sin(t * 2.3) * 4,
      y: 762,
      s: 0.78 * lim(0.5 + 0.5 * qLim),
      r: -4 + Math.sin(t * 2.0) * 1.5,
      op: lim(0.5 + 0.5 * qLim),
    });

    o.sello.poner({
      x: 506,
      y: 762,
      s: 0.86 * qPct,
      r: 5 + Math.cos(t * 2.2) * 1.5,
      op: lim(qPct * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 548, r0: 60, r1: 265, dur: 0.42, col: C.verde });
  },
});
