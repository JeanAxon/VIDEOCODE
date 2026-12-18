// Beat 19 — «4: BENEFICIARIOS» · Acto 5 · Plantilla F (la familia recibe la llave del cajón en "beneficiarios").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTableroPasos, crearSiluetaPersona, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat19 = armarBeat(19, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.06,
        tFin: duracion - 0.10,
        orig: [360, 595],
        zoom: 1.08,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 19, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 193, tipo: 'destello', color: C.crema });
    const tablero = crearTableroPasos(capas.heroe, { titulo: '4 · BENEFICIARIOS' });
    const familia = crearSiluetaPersona(capas.heroe, { variante: 'familia', nombre: 'FAMILIA', colorCamisa: C.verde });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 197, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, tablero, familia, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tFamilia = palabra('familia', 0, 4.90);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 52, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 135 : 95, op: 0.85 });

    const qLlave = tramo(t, tBomba - 0.10, tBomba + 0.50, ease.back);
    const qCompleta = tramo(t, tFamilia - 0.08, tFamilia + 0.42, ease.out);

    o.tablero.activarPaso(4, qLlave);
    o.tablero.completar(qCompleta);
    o.tablero.poner({
      x: 330,
      y: 600 + Math.sin(t * 1.9) * 3,
      s: 0.92 * lim(0.87 + 0.13 * qLlave),
      op: 1,
    });

    o.familia.entregarLlave(qLlave);
    o.familia.mover(lim(qLlave * 0.7 + qCompleta * 0.3));
    o.familia.poner({
      x: 558,
      y: 618 + Math.sin(t * 2.1) * 3,
      s: 0.78 * lim(0.87 + 0.13 * qLlave),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 560, y: 575, r0: 45, r1: 215, dur: 0.44, col: C.verde });
  },
});
