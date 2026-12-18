// Beat 17 — «2: MUÉVELA» · Acto 5 · Plantilla B (la moneda rompe la telaraña en "movimiento" y sale el comprobante).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTableroPasos, crearCajon, crearParticulas, notaBanda,
} from '../utileria/componentesCajon.js';

export const beat17 = armarBeat(17, {
  fxImpacto: true,
  sacudidaFuerte: false,
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 17, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 173, tipo: 'destello', color: C.crema });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'TU CUENTA', acento: C.madera, conMonedas: true });
    const tablero = crearTableroPasos(capas.heroe, { titulo: '2 · MUEVE' });
    const notaComprobante = notaBanda(capas.medio, { texto: 'COMPROBANTE', fondo: C.verde, color: C.blanco, ancho: 320 });
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 179, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, cajon, tablero, notaComprobante, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tComprobante = palabra('comprobante', 0, 6.80);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 150 : 100, op: 0.88 });

    const qMov = tramo(t, tBomba - 0.12, tBomba + 0.42, ease.back);
    const qComp = tramo(t, tComprobante - 0.08, tComprobante + 0.38, ease.back);

    o.cajon.abrir(lim(0.45 + 0.55 * qMov));
    o.cajon.polvo(lim(1 - qMov * 1.3));
    o.cajon.poner({
      x: 360,
      y: 452 + Math.sin(t * 2.0) * 3,
      s: 0.54 * lim(0.88 + 0.12 * qMov),
      op: 1,
    });

    o.tablero.activarPaso(2, qMov);
    o.tablero.poner({
      x: 360,
      y: 618 + Math.sin(t * 1.8) * 3,
      s: 0.92 * lim(0.87 + 0.13 * qMov),
      op: 1,
    });

    o.notaComprobante.poner({
      x: 360,
      y: 828 + Math.sin(t * 2.2) * 3,
      s: 0.9 * lim(0.7 + 0.3 * qComp),
      op: lim(qComp * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 480, r0: 50, r1: 230, dur: 0.44, col: C.verde });
  },
});
