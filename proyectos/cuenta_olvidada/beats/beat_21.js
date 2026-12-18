// Beat 21 — «REVISA HOY» · Acto 5 · Plantilla F (tarjeta resumen guardable quieta con 3 etapas + 4 pasos + aviso legal; cámara casi fija).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/cajon.js';
import {
  crearTarjetaResumen, crearParticulas,
} from '../utileria/componentesCajon.js';

export const beat21 = armarBeat(21, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara() {
    return {
      zoom: [1.0, 1.02],
      rot: [0, 0],
      pan: [[0, 0], [0, 0]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 21, acento: C.oro });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 223, tipo: 'destello', color: C.crema });
    const tarjeta = crearTarjetaResumen(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 227, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, medioChispas, tarjeta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tGuarda = palabra('guarda', 0, 5.20);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.5 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 455, vel: t >= tBomba ? 125 : 95, op: 0.85 });

    const qRevela = tramo(t, 0.06, 2.30, ease.out);
    const qGuarda = tramo(t, tGuarda - 0.08, tGuarda + 0.40, ease.back);

    o.tarjeta.revelar(qRevela);
    o.tarjeta.latirCierre(t);
    o.tarjeta.poner({
      x: 360,
      y: 598 + Math.sin(t * 1.6) * 2,
      s: 1.02 * lim(0.92 + 0.08 * qRevela) * (1 + 0.02 * qGuarda * Math.sin(t * 5)),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 55, r1: 250, dur: 0.44, col: C.oro });
  },
});
