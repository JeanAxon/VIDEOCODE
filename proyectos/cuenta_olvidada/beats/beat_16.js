// Beat 16 — «1: HAZ LA LISTA» · Acto 5 · Plantilla F (la casilla 1 se activa en "lista"; aparecen correos y tarjetas viejas).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTableroPasos, crearParticulas, notaBanda,
} from '../utileria/componentesCajon.js';

export const beat16 = armarBeat(16, {
  fxImpacto: true,
  sacudidaFuerte: false,
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 16, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 163, tipo: 'destello', color: C.crema });
    const notaCorreos = notaBanda(capas.medio, { texto: 'CORREOS', fondo: C.azul, color: C.blanco, ancho: 250 });
    const notaTarjetas = notaBanda(capas.medio, { texto: 'TARJETAS VIEJAS', fondo: C.oro, color: C.tinta, ancho: 330 });
    const tablero = crearTableroPasos(capas.heroe, { titulo: '1 · LISTA' });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 167, tipo: 'check', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, notaCorreos, notaTarjetas, tablero, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCorreos = palabra('correos', 0, 4.60);
    const tTarjetas = palabra('tarjetas', 0, 5.90);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 130 : 95, op: 0.85 });

    const qLista = tramo(t, tBomba - 0.10, tBomba + 0.40, ease.back);
    const qCorreos = tramo(t, tCorreos - 0.08, tCorreos + 0.38, ease.back);
    const qTarjetas = tramo(t, tTarjetas - 0.08, tTarjetas + 0.38, ease.back);

    o.tablero.activarPaso(1, qLista);
    o.tablero.poner({
      x: 360,
      y: 592 + Math.sin(t * 1.9) * 3,
      s: 1.0 * lim(0.86 + 0.14 * qLista),
      op: 1,
    });

    o.notaCorreos.poner({
      x: 180,
      y: 822 + Math.sin(t * 2.3) * 3,
      s: 0.9 * lim(0.7 + 0.3 * qCorreos),
      op: lim(qCorreos * 1.4),
    });
    o.notaTarjetas.poner({
      x: 520,
      y: 822 + Math.sin(t * 2.3 + 1) * 3,
      s: 0.9 * lim(0.7 + 0.3 * qTarjetas),
      op: lim(qTarjetas * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 200, y: 575, r0: 45, r1: 215, dur: 0.44, col: C.azul });
  },
});
