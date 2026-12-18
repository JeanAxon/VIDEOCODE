// Beat 15 — «4 PASOS» · Acto 5 · Plantilla C (el cajón vuelve y las 4 casillas se iluminan en "cuatro"; destaca la 4 en "familia").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearCajon, crearTableroPasos, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat15 = armarBeat(15, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.06,
        tFin: duracion - 0.12,
        orig: [360, 595],
        zoom: 1.07,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 15, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 151, tipo: 'destello', color: C.crema });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'ABIERTO', acento: C.verdePapel, conMonedas: true });
    const tablero = crearTableroPasos(capas.heroe, { titulo: '4 PASOS' });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 157, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, cajon, tablero, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tFamilia = palabra('familia', 0, 6.90);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 52, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 138 : 95, op: 0.85 });

    const qEnt = tramo(t, 0.04, 0.42, ease.back);
    const qFamilia = tramo(t, tFamilia - 0.08, tFamilia + 0.40, ease.back);

    o.cajon.abrir(0.9);
    o.cajon.polvo(0);
    o.cajon.poner({
      x: 145,
      y: 478 + Math.sin(t * 1.9) * 3,
      s: 0.50 * lim(0.85 + 0.15 * qEnt),
      op: 0.95,
    });

    for (let i = 1; i <= 4; i += 1) {
      const qi = tramo(t, tBomba - 0.12 + i * 0.28, tBomba + 0.28 + i * 0.28, ease.back);
      o.tablero.activarPaso(i, i === 4 ? lim(qi + qFamilia * 0.6) : qi);
    }
    o.tablero.completar(tramo(t, tBomba + 1.15, tBomba + 1.70, ease.out));
    o.tablero.poner({
      x: 372,
      y: 600 + Math.sin(t * 1.8) * 3,
      s: 0.98 * lim(0.86 + 0.14 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 55, r1: 250, dur: 0.44, col: C.verde });
  },
});
