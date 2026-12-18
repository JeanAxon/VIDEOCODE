// Beat 05 — «1: SE DUERME» · Acto 2 · Plantilla A (cajón + tarjeta con telaraña en "duerme" y candado en "limitan").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearCajon, crearTarjetaCandado, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat05 = armarBeat(5, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba }) {
    const tLimitan = palabra('limitan', 0, 3.44);
    return {
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tLimitan, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 5, acento: C.azul });
    const medioPolvo = crearParticulas(capas.medio, { n: 5, semilla: 51, tipo: 'destello', color: C.azulClaro });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'ETAPA 1', acento: C.gris, conMonedas: true });
    const tarjeta = crearTarjetaCandado(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 57, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioPolvo, cajon, tarjeta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tLimitan = palabra('limitan', 0, 3.44);

    o.medioPolvo.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: 112, op: 0.8 });

    const qEnt = tramo(t, 0.05, 0.42, ease.back);
    const qDuerme = tramo(t, tBomba - 0.14, tBomba + 0.40, ease.out);
    const qLim = tramo(t, tLimitan - 0.12, tLimitan + 0.35, ease.back);

    o.cajon.abrir(1 - qDuerme * 0.65, 0.6);
    o.cajon.polvo(qDuerme);
    o.cajon.sellar('DORMIDA', qLim, C.azul);
    o.cajon.poner({
      x: 192,
      y: 590 + Math.sin(t * 1.9) * 3,
      s: 0.56 * lim(0.84 + 0.16 * qEnt),
      r: -2,
      op: 1,
    });

    o.tarjeta.telarana(qDuerme);
    o.tarjeta.cerrarCandado(qLim, t);
    o.tarjeta.poner({
      x: 472,
      y: 616 + Math.cos(t * 2.1) * 3,
      s: 0.66 * lim(0.82 + 0.18 * qEnt),
      r: 2,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 55, r1: 250, dur: 0.44, col: C.azul });
  },
});
