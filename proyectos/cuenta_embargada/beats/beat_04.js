// Beat 04 — «NO EMPIEZA AHÍ» · Acto 2 · Plantilla C (cascada de 3: DEUDA -> DEMANDA -> SENTENCIA).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearLineaCausal, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearPlacaProceso(padre) {
  const html = `<svg width="240" height="68" viewBox="0 0 240 68" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="228" height="56" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="120" y="42" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">PROCESO EN 3 PASOS</text>
  </svg>`;
  return objeto(padre, html, 240, 68, { sombra: 5 });
}

export const beat04 = armarBeat(4, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { tBomba }) {
    return {
      pan: [[-18, 0], [18, 0]],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 4, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 41, tipo: 'destello', color: C.azulClaro });
    const chipPaso = crearPlacaProceso(capas.medio);
    const linea = crearLineaCausal(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 45, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, chipPaso, linea, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tPrimero = palabra('primero', 0, 2.20);
    const tDeuda = palabra('deuda', 0, 3.08);
    const tDemanda = palabra('demanda', 0, 4.34);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.35, ease.back);
    const qPaso = tramo(t, 0.20, Math.min(0.95, tPrimero + 0.15), ease.back);
    const q1 = tramo(t, tDeuda - 0.12, tDeuda + 0.25, ease.back);
    const q2 = tramo(t, tDemanda - 0.12, tDemanda + 0.25, ease.back);
    const q3 = tramo(t, tBomba - 0.12, tBomba + 0.25, ease.back);
    const qSello = tramo(t, tBomba + 0.06, tBomba + 0.36, ease.back);

    o.chipPaso.poner({
      x: 186,
      y: 396 + Math.sin(t * 2.4) * 3,
      s: 0.88 * qPaso,
      r: -2.5,
      op: qPaso,
    });

    o.linea.actualizar({ q1: lim(0.28 + 0.72 * q1), q2: lim(0.20 + 0.80 * q2), q3: lim(0.20 + 0.80 * q3), qSello, t });
    o.linea.poner({
      x: 360,
      y: 604 + Math.sin(t * 1.9) * 3,
      s: 0.96 * lim(0.86 + 0.14 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 520, y: 604, r0: 45, r1: 210, dur: 0.42, col: C.azul });
  },
});
