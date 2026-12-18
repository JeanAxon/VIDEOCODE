// Beat 20 — «LA QUE NO USES» · Acto 5 · Plantilla A (el cajón vaciado se cierra en "cerrar" con sello CANCELADA y constancia).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearCajon, crearParticulas, notaBanda,
} from '../utileria/componentesCajon.js';

export const beat20 = armarBeat(20, {
  fxImpacto: true,
  sacudidaFuerte: true,
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 20, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 199, tipo: 'destello', color: C.crema });
    const nota = notaBanda(capas.medio, { texto: 'CONSTANCIA', fondo: C.rojo, color: C.blanco, ancho: 310 });
    const cajon = crearCajon(capas.heroe, { etiqueta: 'CERRADA BIEN', acento: C.madera, conMonedas: true });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 211, tipo: 'check', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, nota, cajon, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSaldo = palabra('saldo', 0, 3.40);
    const tConstancia = palabra('constancia', 0, 4.60);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 52, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 135 : 92, op: 0.85 });

    const qSaldo = tramo(t, tSaldo - 0.08, tSaldo + 0.40, ease.out);
    const qCierre = tramo(t, tBomba - 0.24, tBomba + 0.16, ease.inOut);
    const qSello = tramo(t, tBomba + 0.10, tBomba + 0.48, ease.back);
    const qConstancia = tramo(t, tConstancia - 0.08, tConstancia + 0.38, ease.back);

    o.cajon.abrir(lim(1 - qCierre));
    o.cajon.polvo(lim(qSaldo * 0.3));
    o.cajon.sellar('CANCELADA', qSello, C.rojo);
    o.cajon.poner({
      x: 360,
      y: 598 + Math.sin(t * 2.0) * 4,
      s: 0.96 * lim(0.88 + 0.12 * qSaldo) * (1 + 0.03 * qSello * Math.sin(t * 12)),
      r: Math.sin(t * 1.6) * 0.7 * (1 - qCierre),
      op: 1,
    });

    o.nota.poner({
      x: 360,
      y: 822 + Math.sin(t * 2.2) * 3,
      s: 0.92 * lim(0.7 + 0.3 * qConstancia),
      op: lim(qConstancia * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 55, r1: 250, dur: 0.44, col: C.rojo });
  },
});
