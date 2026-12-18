// Beat 02 — «MARTA SE OLVIDÓ» · Acto 1 · Plantilla B (Marta sale en "trabajo"; el cajón queda atrás y se cubre de polvo en "olvidó").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/cajon.js';
import {
  crearSiluetaPersona, crearCajon, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat02 = armarBeat(2, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tTrabajo = palabra('trabajo', 0, 2.78);
    const qPan = tramo(t, tTrabajo, duracion - 0.2, ease.out);
    return {
      pan: [[-10 * (1 - qPan), 0], [12 * qPan, 0]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 2, acento: C.ambar });
    const polvoMedio = crearParticulas(capas.medio, { n: 5, semilla: 23, tipo: 'destello', color: C.crema });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'SUELDO ANTERIOR', acento: C.madera, conMonedas: true });
    const marta = crearSiluetaPersona(capas.heroe, { nombre: 'MARTA', colorCamisa: C.azul, conMaleta: true });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 29, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, polvoMedio, cajon, marta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTrabajo = palabra('trabajo', 0, 2.78);

    o.polvoMedio.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 48, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: 105, op: 0.78 });

    const qEnt = tramo(t, 0.08, 0.48, ease.back);
    const qTrabajo = tramo(t, tTrabajo - 0.12, tTrabajo + 1.4, ease.inOut);
    const qOlvido = tramo(t, tBomba - 0.35, tBomba + 0.22, ease.out);

    // Cajón queda atrás a la izquierda y se llena de polvo en "olvidó"
    o.cajon.abrir(lim(0.85 - qOlvido * 0.4), 1);
    o.cajon.polvo(qOlvido);
    o.cajon.sellar('OLVIDADA', qOlvido, C.ambar);
    o.cajon.poner({
      x: mezcla(265, 224, qTrabajo),
      y: 610 + Math.sin(t * 1.7) * 3,
      s: mezcla(0.76, 0.66, qTrabajo) * lim(0.8 + 0.2 * qEnt),
      op: 1,
    });

    // Marta camina hacia la derecha cambiando de trabajo
    o.marta.mover(lim(qTrabajo * (1 - qOlvido * 0.6)), t);
    o.marta.poner({
      x: mezcla(380, 502, qTrabajo),
      y: 604 + Math.cos(t * 2.1) * 3,
      s: 0.86 * lim(0.78 + 0.22 * qEnt),
      op: lim(1 - qOlvido * 0.25),
    });

    o.anillo.poner(t, tBomba, { x: 224, y: 600, r0: 45, r1: 215, dur: 0.44, col: C.ambar });
  },
});
