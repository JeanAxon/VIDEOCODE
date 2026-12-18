// Beat 13 — «SE PUEDE RECLAMAR» · Acto 4 · Plantilla F (lupa recorre el buscador oficial; sello GRATIS en "gratis").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearBuscadorGratis, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tGratis = palabra('gratis', 0, 7.30);
    return {
      closeup: {
        tIni: tGratis - 0.08,
        tFin: duracion - 0.10,
        orig: [360, 595],
        zoom: 1.08,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 13, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 131, tipo: 'destello', color: C.crema });
    const buscador = crearBuscadorGratis(capas.heroe, { modo: 'eeuu' });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 137, tipo: 'check', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, buscador, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tBusca = palabra('busca', 0, 2.20);
    const tPropiedad = palabra('propiedad', 0, 2.90);
    const tGratis = palabra('gratis', 0, 7.30);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tGratis ? 135 : 95, op: 0.85 });

    const qEscribe = tramo(t, tPropiedad - 0.08, tGratis - 0.55, ease.inOut);
    const qGratis = tramo(t, tGratis - 0.06, tGratis + 0.38, ease.back);
    const qEnt = tramo(t, 0.04, 0.40, ease.back);

    o.buscador.escribir('propiedad no reclamada', qEscribe * lim((t - tBusca + 1.2) / 1.2));
    o.buscador.mostrarGratis(qGratis);
    o.buscador.poner({
      x: 360,
      y: 600 + Math.sin(t * 2.0) * 4,
      s: 1.0 * lim(0.86 + 0.14 * qEnt) * (1 + 0.015 * Math.sin(t * 2.7)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 55, r1: 245, dur: 0.44, col: C.verde });
  },
});
