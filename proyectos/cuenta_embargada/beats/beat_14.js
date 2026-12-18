// Beat 14 — «EN ESTADOS UNIDOS» · Acto 5 · Plantilla E (tarjeta EE. UU. + closeup a NORMALMENTE + Varía según el estado).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearTarjetaPais, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearPlacaTribunal(padre) {
  const html = `<svg width="246" height="70" viewBox="0 0 246 70" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="234" height="54" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M24 30 L42 18 L60 30 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
    <rect x="28" y="30" width="28" height="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3"/>
    <text x="148" y="43" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">REGLA GENERAL</text>
  </svg>`;
  return objeto(padre, html, 246, 70, { sombra: 5 });
}

export const beat14 = armarBeat(14, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { palabra, tBomba, duracion }) {
    const tNorm = palabra('normalmente', 0, 1.64);
    return {
      closeup: {
        tIni: tNorm - 0.10,
        tFin: duracion - 0.25,
        orig: [360, 540],
        zoom: 1.12,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 14, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 141, tipo: 'destello', color: C.azulClaro });
    const chipPais = crearPlacaTribunal(capas.frente);
    const pais = crearTarjetaPais(capas.heroe, {
      pais: 'ESTADOS UNIDOS',
      color: C.azul,
      nodos: ['ACREEDOR', 'SENTENCIA', 'EMBARGO'],
      chipTexto: 'NORMALMENTE',
      nota: 'Varía según el estado',
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 145, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, chipPais, pais, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tAcr = palabra('acreedor', 0, 1.24);
    const tNorm = palabra('normalmente', 0, 1.64);
    const tSent = palabra('sentencia', 0, 2.88);
    const tEmb = palabra('embargar', 0, 3.88);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.30, ease.back);
    const qChip = tramo(t, tNorm - 0.12, tNorm + 0.22, ease.back);
    const q0 = tramo(t, tAcr - 0.12, tAcr + 0.22, ease.back);
    const q1 = tramo(t, tSent - 0.12, tSent + 0.22, ease.back);
    const q2 = tramo(t, tEmb - 0.12, tEmb + 0.22, ease.back);
    const qNota = tramo(t, tEmb + 0.08, tEmb + 0.42, ease.back);

    o.chipPais.poner({
      x: 184,
      y: 392 + Math.sin(t * 2.2) * 3,
      s: 0.84 * qEnt,
      r: -2.5,
      op: 0.94 * qEnt,
    });

    o.pais.actualizar({ qChip, qNodos: [q0, q1, q2], qNota, t });
    o.pais.poner({
      x: 360,
      y: 626 + Math.sin(t * 1.9) * 3,
      s: 0.90 * lim(0.88 + 0.12 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 520, r0: 45, r1: 215, dur: 0.42, col: C.azul });
  },
});
