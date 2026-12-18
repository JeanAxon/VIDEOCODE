// Beat 14 — «RESTO DE LATINOAMÉRICA» · Acto 4 · Plantilla E (la barra teclea "cuentas inactivas" en "inactivas").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearBuscadorGratis, crearCalendarioComision, crearParticulas, notaBanda,
} from '../utileria/componentesCajon.js';

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.06,
        tFin: duracion - 0.12,
        orig: [360, 595],
        zoom: 1.08,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 14, acento: C.ambar });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 139, tipo: 'destello', color: C.crema });
    const nota = notaBanda(capas.medio, { texto: 'REVISA EL PLAZO', fondo: C.ambar, color: C.tinta, ancho: 340 });
    const buscador = crearBuscadorGratis(capas.heroe, { modo: 'latam' });
    const calendario = crearCalendarioComision(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 149, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, medioChispas, nota, buscador, calendario, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tBanco = palabra('banco', 0, 3.60);
    const tPlazo = palabra('plazo', 0, 2.60);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 140 : 98, op: 0.85 });

    const qEscribe = tramo(t, tBanco - 0.05, tBomba + 0.25, ease.inOut);
    const qNota = tramo(t, tPlazo - 0.08, tPlazo + 0.40, ease.back);
    const qEnt = tramo(t, 0.04, 0.40, ease.back);

    o.buscador.escribir('cuentas inactivas', qEscribe);
    o.buscador.poner({
      x: 295,
      y: 585 + Math.sin(t * 2.0) * 4,
      s: 0.88 * lim(0.86 + 0.14 * qEnt) * (1 + 0.015 * Math.sin(t * 2.7)),
      r: -1.5,
      op: 1,
    });

    o.calendario.pasarHoja(qNota);
    o.calendario.sacarMoneda(lim(qNota * 0.35), t);
    o.calendario.poner({
      x: 520,
      y: 632 + Math.sin(t * 1.8 + 1) * 3,
      s: 0.55 * lim(0.85 + 0.15 * qNota),
      r: 4,
      op: 0.97,
    });

    o.nota.poner({
      x: 175,
      y: 818 + Math.sin(t * 2.2) * 3,
      s: 0.9 * lim(0.7 + 0.3 * qNota),
      op: lim(qNota * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 55, r1: 245, dur: 0.44, col: C.ambar });
  },
});
