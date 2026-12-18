// Beat 12 — «PASO 3: ABOGADO» · Acto 4 · Plantilla A (ABOGADO + CLÍNICA LEGAL GRATUITA -> RECAP 3 PASOS quieto >= 3 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/embargo.js';
import {
  crearIconoAbogado, crearResumenPasos, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat12 = armarBeat(12, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(_t, { palabra, tBomba, duracion }) {
    const tPasos = palabra('pasos', 0, 6.18);
    return {
      closeup: {
        tIni: tPasos - 0.20,
        tFin: duracion - 0.20,
        orig: [360, 600],
        zoom: 1.07,
        vuelta: false,
      },
      punch: [
        { t: tBomba, amp: 0.06 },
        { t: tPasos, amp: 0.07 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 12, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 121, tipo: 'destello', color: C.oroRealce });
    const chipMover = crearBocadilloNota(capas.frente, {
      texto: 'ANTES DE MOVER DINERO',
      fondo: C.rojo,
      color: C.blanco,
      ancho: 290,
      tachado: true,
    });
    const abogado = crearIconoAbogado(capas.heroe);
    const resumen = crearResumenPasos(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 125, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    const anilloRecap = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, chipMover, abogado, resumen, particulas, anillo, anilloRecap };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tClin = palabra('clinica', 0, 2.30);
    const tGrat = palabra('gratuita', 0, 2.90);
    const tMover = palabra('mover', 0, 3.82);
    const tPasos = palabra('pasos', 0, 6.18);
    const tDeuda = palabra('deuda', 0, 7.96);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 125, op: 0.85 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qChip = tramo(t, tClin - 0.12, tClin + 0.22, ease.back);
    const qGratis = tramo(t, tGrat - 0.12, tGrat + 0.22, ease.back);
    const qMover = tramo(t, tMover - 0.12, tMover + 0.22, ease.back);
    // Recap quieto >= 3 s en segunda mitad (t >= 5.3 -> duracion 8.83 = 3.5 s visibles)
    const qRecap = tramo(t, tPasos - 0.85, tPasos - 0.30, ease.back);

    o.chipMover.poner({
      x: 360,
      y: 416 + Math.sin(t * 2.2) * 3,
      s: 0.84 * qMover,
      op: qMover * lim(1 - qRecap),
    });

    // Primera mitad: icono abogado + clínica legal gratuita
    o.abogado.actualizar({ qChip, qGratis, t });
    o.abogado.poner({
      x: 360,
      y: mezcla(632, 520, qRecap) + Math.sin(t * 1.9) * 3,
      s: mezcla(0.84, 0.70, qRecap) * lim(0.86 + 0.14 * qEnt),
      op: lim(1 - qRecap),
    });

    // Segunda mitad (>= 3 s quieto): 3 PASOS · GUARDA ESTO
    const q1 = tramo(t, tPasos - 0.20, tPasos + 0.12, ease.back);
    const q2 = tramo(t, tPasos + 0.25, tPasos + 0.58, ease.back);
    const q3 = tramo(t, tPasos + 0.70, tPasos + 1.05, ease.back);
    const qGuarda = tramo(t, tDeuda - 0.45, tDeuda + 0.12, ease.back);
    o.resumen.actualizar({ q1, q2, q3, qGuarda, t });
    o.resumen.poner({
      x: 360,
      y: 604,
      s: 0.95 * lim(0.86 + 0.14 * qRecap),
      op: qRecap,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 55, r1: 240, dur: 0.40, col: C.azul });
    o.anilloRecap.poner(t, tPasos - 0.2, { x: 360, y: 604, r0: 60, r1: 265, dur: 0.44, col: C.verde });
  },
});
