// Beat 13 — «NO RETIRES TODO» · Acto 4 · Plantilla B (duelo dividido: NO retirar/pasar a familiar vs SÍ abogado).
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearDueloAcciones, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearLineasVelocidad(padre) {
  const html = `<svg width="620" height="360" viewBox="0 0 620 360" style="display:block;overflow:visible">
    <line x1="20" y1="80" x2="150" y2="80" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
    <line x1="8" y1="180" x2="128" y2="180" stroke="${C.ambar}" stroke-width="6" stroke-linecap="round"/>
    <line x1="30" y1="280" x2="160" y2="280" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, 620, 360, { sombra: 0 });
}

export const beat13 = armarBeat(13, {
  fxImpacto: false,
  sacudidaFuerte: true,
  camara(_t, { tBomba }) {
    return {
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 13, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 131, tipo: 'destello', color: C.ambar });
    const velocidad = crearLineasVelocidad(capas.medio);
    const duelo = crearDueloAcciones(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 135, tipo: 'x', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, velocidad, duelo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCor = palabra('corriendo', 0, 1.04);
    const tFam = palabra('familiar', 0, 2.54);
    const tEmp = palabra('empeorar', 0, 3.88);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 130, op: 0.78 });

    const qNo1 = tramo(t, 0.05, tBomba + 0.15, ease.back);
    const qVel = tramo(t, tCor - 0.10, tCor + 0.25, ease.out);
    const qNo2 = tramo(t, tFam - 0.14, tFam + 0.22, ease.back);
    const qSello = tramo(t, tEmp - 0.14, tEmp + 0.22, ease.back);
    const qSi = tramo(t, tEmp + 0.05, tEmp + 0.45, ease.back);

    o.velocidad.poner({
      x: 340 + Math.sin(t * 20) * 10,
      y: 604,
      op: 0.55 * qVel,
    });

    o.duelo.actualizar({ qNo1, qNo2, qSello, qSi, t });
    o.duelo.poner({
      x: 360,
      y: 608 + Math.sin(t * 2.0) * 3,
      s: 0.94,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 220, y: 560, r0: 45, r1: 215, dur: 0.42, col: C.rojo });
  },
});
