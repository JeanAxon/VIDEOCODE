// Beat 07 — «EL AVISO» · Acto 2 · Plantilla D (contador 90 DÍAS en "noventa"; sobre viaja a la casa vieja y rebota en "nunca").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearSobreAviso, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat07 = armarBeat(7, {
  fxImpacto: false,
  sacudidaFuerte: true,
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 7, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 71, tipo: 'destello', color: C.crema });
    const sobre = crearSobreAviso(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 77, tipo: 'x', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, sobre, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tNoventa = palabra('noventa', 0, 1.70);
    const tMudaste = palabra('mudaste', 0, 5.10);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 130 : 90, op: 0.8 });

    const qNoventa = tramo(t, tNoventa - 0.08, tNoventa + 0.40, ease.back);
    const qViaje = tramo(t, tNoventa + 0.15, tBomba - 0.35, ease.inOut);
    const qRebote = tramo(t, tBomba - 0.05, tBomba + 0.32, ease.back);
    const qMudanza = tramo(t, tMudaste - 0.10, tMudaste + 0.40, ease.out);

    o.sobre.contar90(qNoventa);
    o.sobre.viajar(qViaje * (1 - qRebote * 0.85));
    if (qRebote > 0.01) o.sobre.redireccionar(qRebote);
    o.sobre.poner({
      x: 360,
      y: 632 + Math.sin(t * 2.0) * 4 - qMudanza * 6,
      s: 0.95 * lim(0.86 + 0.14 * qNoventa) * (1 + 0.015 * Math.sin(t * 2.6)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 537, y: 560, r0: 45, r1: 215, dur: 0.44, col: C.rojo });
  },
});
