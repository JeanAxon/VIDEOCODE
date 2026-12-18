// Beat 08 — «TODAVÍA ES TUYO» · Acto 2 · Plantilla B (Marta recupera la caja con su ID en "tuyo"; el reloj de arena corre en "reloj").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearSiluetaPersona, crearCajon, crearRelojArena, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat08 = armarBeat(8, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tReloj = palabra('reloj', 0, 6.90);
    return {
      closeup: {
        tIni: tReloj - 0.08,
        tFin: duracion - 0.10,
        orig: [360, 595],
        zoom: 1.08,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 8, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 81, tipo: 'destello', color: C.crema });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'TU AHORRO', acento: C.verdePapel, conMonedas: true });
    const marta = crearSiluetaPersona(capas.heroe, { variante: 'marta_id', nombre: 'MARTA', colorCamisa: C.azul });
    const reloj = crearRelojArena(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 83, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, cajon, marta, reloj, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tReloj = palabra('reloj', 0, 6.90);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 52, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: 100, op: 0.82 });

    const qTuyo = tramo(t, tBomba - 0.10, tBomba + 0.40, ease.back);
    const qReloj = tramo(t, tReloj - 0.10, tReloj + 0.45, ease.out);

    o.cajon.abrir(lim(0.35 + 0.65 * qTuyo));
    o.cajon.polvo(lim(0.5 - 0.5 * qTuyo));
    o.cajon.poner({
      x: 335,
      y: 612 + Math.sin(t * 1.9) * 3,
      s: 0.60 * lim(0.88 + 0.12 * qTuyo),
      op: 1,
    });

    o.marta.mover(qTuyo);
    o.marta.mostrarId(qTuyo);
    o.marta.poner({
      x: 205,
      y: 605 + Math.sin(t * 2.1) * 3,
      s: 0.84 * (1 + 0.02 * Math.sin(t * 2.8)),
      op: 1,
    });

    o.reloj.caerArena(t);
    o.reloj.poner({
      x: 500,
      y: 605 + Math.sin(t * 1.7 + 1) * 3,
      s: 0.95 * lim(0.85 + 0.15 * qReloj),
      r: Math.sin(t * 2.4) * (0.6 + qReloj * 1.4),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 310, y: 585, r0: 50, r1: 230, dur: 0.44, col: C.verde });
  },
});
