// Beat 05 — «DEMANDA SIN RESPONDER» · Acto 2 · Plantilla E (balanza juicio + zoom a plato vacío AUSENTE).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearBalanzaJuicio, crearMazo, crearSello, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat05 = armarBeat(5, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.12,
        tFin: duracion - 0.20,
        orig: [270, 585],
        zoom: 1.14,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 5, acento: C.ambar });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 51, tipo: 'destello', color: C.azulClaro });
    const selloSent = crearSello(capas.medio, { texto: 'SENTENCIA', color: C.azul, colorTexto: C.blanco });
    const mazo = crearMazo(capas.medio);
    const balanza = crearBalanzaJuicio(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 55, tipo: 'destello', color: C.ambar });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, medioChispas, selloSent, mazo, balanza, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSent = palabra('sentencias', 0, 0.52);
    const tJuez = palabra('juez', 0, 3.74);
    const tRazon = palabra('razon', 0, 4.20);
    const tAparecio = palabra('aparecio', 0, 5.12);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qSent = tramo(t, tSent - 0.12, tSent + 0.24, ease.back);
    const qAusente = tramo(t, tBomba - 0.12, tBomba + 0.24, ease.back);
    const qJuez = tramo(t, tJuez - 0.12, tJuez + 0.24, ease.back);
    const qInclinar = tramo(t, tRazon - 0.10, tRazon + 0.34, ease.out);
    const qPresente = tramo(t, tAparecio - 0.10, tAparecio + 0.26, ease.back);

    o.selloSent.poner({
      x: 146,
      y: 392 + Math.sin(t * 2.1) * 3,
      s: 0.70 * qSent,
      r: -5,
      op: 0.92 * qSent * lim(1 - qJuez * 0.30),
    });

    o.mazo.actualizar({ qGolpe: qInclinar, t });
    o.mazo.poner({
      x: 568,
      y: 412,
      s: 0.48 * qJuez,
      r: 4,
      op: qJuez,
    });

    o.balanza.actualizar({ qAusente, qJuez, qInclinar, qPresente, t });
    o.balanza.poner({
      x: 360,
      y: 632 + Math.sin(t * 1.9) * 3,
      s: 0.90,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 215, y: 585, r0: 45, r1: 205, dur: 0.44, col: C.ambar });
  },
});
