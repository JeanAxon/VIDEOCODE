// Beat 11 — «MÁNDASELO» · Acto 4 · Plantilla F (el teléfono envía la tarjeta al viajero en "mándale").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTelefonoCompartir, crearSiluetaPersona, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat11 = armarBeat(11, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    const qPan = tramo(t, tBomba - 0.15, tBomba + 0.65, ease.inOut);
    return {
      pan: [[-8 * (1 - qPan), 0], [14 * qPan, 0]],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 11, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 109, tipo: 'destello', color: C.crema });
    const telefono = crearTelefonoCompartir(capas.heroe);
    const viajero = crearSiluetaPersona(capas.heroe, { variante: 'viajero', nombre: 'ALGUIEN', colorCamisa: C.ambar });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 113, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, telefono, viajero, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTrabajo = palabra('trabajo', 0, 2.80);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 140 : 98, op: 0.85 });

    const qEnt = tramo(t, 0.04, 0.40, ease.back);
    const qEnvio = tramo(t, tBomba - 0.12, tBomba + 0.60, ease.inOut);
    const qTrabajo = tramo(t, tTrabajo - 0.08, tTrabajo + 0.40, ease.out);

    const vibTel = t >= tBomba ? o.telefono.vibrar(t, 4) : 0;
    o.telefono.enviar(qEnvio, t);
    o.telefono.poner({
      x: 215 + vibTel,
      y: 600 + Math.sin(t * 2.0) * 4,
      s: 0.88 * lim(0.86 + 0.14 * qEnt),
      r: Math.sin(t * 16) * (t >= tBomba && t < tBomba + 0.4 ? 1.2 : 0),
      op: 1,
    });

    o.viajero.mover(lim(qTrabajo * 0.6 + qEnvio * 0.4));
    o.viajero.poner({
      x: 545,
      y: 615 + Math.sin(t * 2.2 + 1) * 3,
      s: 0.72 * lim(0.85 + 0.15 * qTrabajo),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 215, y: 565, r0: 50, r1: 225, dur: 0.44, col: C.verde });
  },
});
