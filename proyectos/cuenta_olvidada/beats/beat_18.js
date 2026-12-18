// Beat 18 — «3: TUS DATOS» · Acto 5 · Plantilla D (el sobre con datos corregidos llega al domicilio nuevo en "domicilio").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTableroPasos, crearSobreAviso, crearParticulas, notaBanda,
} from '../utileria/componentesCajon.js';

export const beat18 = armarBeat(18, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tDom = palabra('domicilio', 0, 1.70);
    return {
      pan: [[-6, 0], [10 * tramo(t, tDom, duracion - 0.15, ease.out), 0]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 18, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 181, tipo: 'destello', color: C.crema });
    const tablero = crearTableroPasos(capas.heroe, { titulo: '3 · DATOS' });
    const sobre = crearSobreAviso(capas.heroe);
    const nota = notaBanda(capas.medio, { texto: 'DOMICILIO NUEVO', fondo: C.azul, color: C.blanco, ancho: 340 });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 191, tipo: 'check', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, tablero, sobre, nota, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tEncont = palabra('encontrarte', 0, 6.20);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 130 : 95, op: 0.85 });

    const qDom = tramo(t, tBomba - 0.10, tBomba + 0.40, ease.back);
    const qViaje = tramo(t, tBomba + 0.10, tEncont + 0.15, ease.inOut);

    o.tablero.activarPaso(3, qDom);
    o.tablero.poner({
      x: 360,
      y: 555 + Math.sin(t * 1.7) * 3,
      s: 0.80 * lim(0.88 + 0.12 * qDom),
      op: 0.96,
    });

    o.sobre.viajar(qViaje);
    o.sobre.poner({
      x: 360,
      y: 638 + Math.sin(t * 2.0) * 4,
      s: 0.92 * lim(0.87 + 0.13 * qViaje),
      op: 1,
    });

    o.nota.poner({
      x: 360,
      y: 826 + Math.sin(t * 2.2) * 3,
      s: 0.9 * lim(0.7 + 0.3 * qDom),
      op: lim(qDom * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 600, r0: 50, r1: 230, dur: 0.44, col: C.azul });
  },
});
