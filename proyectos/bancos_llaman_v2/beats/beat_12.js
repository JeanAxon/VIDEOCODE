// Beat 12 — «PASO 1: APAGA» · Acto 5 · Plantilla F (pantalla ajustes + interruptor OFF + sello NO LLAMAR · tarjeta quieta >= 3 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/bancos.js';
import {
  crearInterruptor, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat12 = armarBeat(12, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.08,
        tFin: Math.min(duracion - 3.2, tBomba + 2.2),
        orig: [360, 580],
        zoom: 1.06,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 12, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 121, tipo: 'destello', color: C.oroRealce });
    const interruptor = crearInterruptor(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 125, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, interruptor, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tBanco = palabra('banco', 0, 4.76);
    const tRegistro = palabra('registro', 0, 8.54);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.78 });

    const qSub = tramo(t, 0.0, Math.min(tBanco + 0.2, 0.8), ease.back);
    const qOff = tramo(t, tBomba - 0.12, tBomba + 0.25, ease.back);
    const qSello = tramo(t, tRegistro - 0.15, tRegistro + 0.25, ease.back);
    const qGuarda = tramo(t, tBomba + 0.25, tBomba + 0.70, ease.back);

    // Tarjeta quieta >= 3 s en Fase C (y/s fijos tras entrada, pulso sutil en badge y partículas activas)
    o.interruptor.actualizar({ qOff, qSello, qGuarda, t });
    o.interruptor.poner({
      x: 360,
      y: mezcla(640, 608, qSub),
      s: 0.92 * lim(0.84 + 0.16 * qSub),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 452, y: 515, r0: 45, r1: 215, dur: 0.44, col: C.verde });
  },
});
