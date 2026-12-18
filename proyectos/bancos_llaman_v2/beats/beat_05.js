// Beat 05 — «SE LE PUEDE PRESTAR» · Acto 2 · Plantilla B (dos bandejas CLIENTE -> SE LE PUEDE PRESTAR + barra $5.000).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearBandejasGrupo, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat05 = armarBeat(5, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tGrupo = palabra('grupo', 0, 3.98);
    const qPan = tramo(t, tGrupo, tBomba, ease.out);
    return {
      pan: [[-10 * (1 - qPan), 0], [12 * qPan, 0]],
      closeup: {
        tIni: tBomba - 0.08,
        tFin: duracion - 0.10,
        orig: [380, 600],
        zoom: 1.07,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 5, acento: C.oro });
    const nota = crearBocadilloNota(capas.medio, { texto: 'CAMBIO DE CATEGORÍA', fondo: C.oro, color: C.tinta, ancho: 290 });
    const bandejas = crearBandejasGrupo(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 55, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, nota, bandejas, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSuben = palabra('suben', 0, 1.12);
    const tGrupo = palabra('grupo', 0, 3.98);

    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: t >= tBomba ? 145 : 95, op: 0.82 });

    const qSuben = tramo(t, tSuben - 0.08, tSuben + 0.90, ease.out);
    const qMover = tramo(t, tGrupo - 0.06, tBomba - 0.15, ease.inOut);
    const qLim = tramo(t, tBomba - 0.12, tBomba + 0.45, ease.back);

    o.nota.poner({
      x: 360,
      y: 822 + Math.sin(t * 2.0) * 3,
      s: 0.88 * lim(0.75 + 0.25 * qLim),
      op: 0.95,
    });

    o.bandejas.actualizar({ qSuben, qMover, qLim });
    o.bandejas.poner({
      x: 360,
      y: 598 + Math.sin(t * 1.9) * 3,
      s: 0.90 * (1 + 0.02 * Math.sin(t * 2.5)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 465, y: 605, r0: 50, r1: 235, dur: 0.44, col: C.oro });
  },
});
