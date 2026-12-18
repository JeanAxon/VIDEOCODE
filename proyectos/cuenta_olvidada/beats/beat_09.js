// Beat 09 — «3: YA NO REGRESA» · Acto 3 · Plantilla A (la puerta se cierra en "beneficencia" y estampa NO REGRESA).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearPuertaBeneficencia, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat09 = armarBeat(9, {
  fxImpacto: true,
  sacudidaFuerte: true,
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 9, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 91, tipo: 'destello', color: C.durazno });
    const puerta = crearPuertaBeneficencia(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 97, tipo: 'x', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, puerta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tTresAnios = palabra('tres', 1, 3.40);
    const tRegresa = palabra('regresa', 0, 8.60);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 50, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 135 : 88, op: 0.8 });

    const qAnios = tramo(t, tTresAnios - 0.08, tTresAnios + 0.40, ease.out);
    const qCierre = tramo(t, tBomba - 0.28, tBomba + 0.14, ease.inOut);
    const qEstampa = tramo(t, tBomba + 0.08, tBomba + 0.45, ease.back);
    const qRegresa = tramo(t, tRegresa - 0.06, tRegresa + 0.30, ease.out);

    o.puerta.cerrarPuerta(qCierre);
    o.puerta.estampar(qEstampa);
    o.puerta.poner({
      x: 360,
      y: 600 + Math.sin(t * 1.8) * 3,
      s: 1.06 * lim(0.88 + 0.12 * qAnios) * (1 + 0.04 * qEstampa * Math.sin(t * 10)),
      r: Math.sin(t * 1.5) * 0.7 * (1 - qEstampa),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 55, r1: 250, dur: 0.44, col: C.rojo });
    void qRegresa;
  },
});
