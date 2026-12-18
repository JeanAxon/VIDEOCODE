// Beat 01 — «¿CUENTA OLVIDADA?» · Acto 1 · Plantilla A (cajón abierto legible en frame 0 -> cierre de golpe en "perder").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/cajon.js';
import {
  crearCajon, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tOlvidas = palabra('olvidas', 0, 0.44);
    return {
      closeup: {
        tIni: tBomba - 0.04,
        tFin: duracion - 0.12,
        orig: [360, 595],
        zoom: 1.09,
        vuelta: true,
      },
      punch: [
        { t: tOlvidas, amp: 0.04 },
        { t: tBomba, amp: 0.09 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 1, acento: C.rojo });
    const polvoMedio = crearParticulas(capas.medio, { n: 5, semilla: 12, tipo: 'destello', color: C.crema });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'TU CUENTA', acento: C.madera, conMonedas: true });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 19, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, polvoMedio, cajon, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCasa = palabra('casa', 0, 4.60);

    o.polvoMedio.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 52, op: 0.45 });
    o.particulas.actualizar(t, {
      xMin: 75,
      xMax: 645,
      yMin: 350,
      alto: 455,
      vel: t >= tBomba ? 145 : 92,
      op: t >= tBomba ? 0.55 : 0.85,
    });

    // Frame 0 legible: cajón abierto lleno de monedas -> se cierra de golpe en tBomba ("perder")
    const qCierre = tramo(t, tBomba - 0.06, tBomba + 0.22, ease.back);
    const qCasa = tramo(t, tCasa - 0.08, tCasa + 0.32, ease.out);
    o.cajon.abrir(1 - qCierre, 1 - qCierre);
    o.cajon.polvo(qCasa * 0.45);
    o.cajon.sellar('SIN AVISO', qCasa, C.rojo);

    const vib = t >= tBomba && t < tBomba + 0.35 ? Math.sin(t * 48) * 5 : 0;
    o.cajon.poner({
      x: 360 + vib,
      y: 595 + Math.sin(t * 2.2) * 4,
      s: 0.94 * (1 + 0.02 * Math.sin(t * 3.1)),
      r: Math.sin(t * 1.4) * 0.8,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 60, r1: 270, dur: 0.44, col: C.rojo });
  },
});
