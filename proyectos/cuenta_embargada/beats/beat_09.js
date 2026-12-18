// Beat 09 — «LO PROTEGIDO» · Acto 3 · Plantilla E (escudo verde protector sobre ingreso + closeup + TÚ LO RECLAMAS).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearEscudoProtegido, crearSello, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat09 = armarBeat(9, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.10,
        tFin: duracion - 0.25,
        orig: [360, 585],
        zoom: 1.14,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 9, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 91, tipo: 'destello', color: C.oroRealce });
    const selloEsp = crearSello(capas.frente, { texto: 'LEY LOCAL', color: C.azul, colorTexto: C.blanco });
    const escudo = crearEscudoProtegido(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 95, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, selloEsp, escudo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tIng = palabra('ingresos', 0, 0.60);
    const tBen = palabra('beneficios', 0, 1.72);
    const tGob = palabra('gobierno', 0, 2.24);
    const tRec = palabra('reclamarla', 0, 6.06);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qIngreso = tramo(t, tIng - 0.12, tIng + 0.24, ease.back);
    const qBeneficio = tramo(t, tBen - 0.12, tBen + 0.24, ease.back);
    const qGobierno = tramo(t, tGob - 0.12, tGob + 0.24, ease.back);
    const qEscudo = tramo(t, tBomba - 0.10, tBomba + 0.26, ease.back);
    const qChip = tramo(t, tRec - 0.18, tRec + 0.24, ease.back);

    o.selloEsp.poner({
      x: 138,
      y: 386 + Math.sin(t * 2.1) * 3,
      s: 0.72 * qGobierno,
      r: -4,
      op: 0.92 * qGobierno * lim(1 - qEscudo * 0.25),
    });

    o.escudo.actualizar({
      qIngreso: lim(0.4 + 0.6 * qIngreso),
      qBeneficio,
      qGobierno,
      qEscudo,
      qChip,
      t,
    });
    o.escudo.poner({
      x: 360,
      y: 620 + Math.sin(t * 1.9) * 3,
      s: 0.88,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 55, r1: 245, dur: 0.44, col: C.verde });
  },
});
