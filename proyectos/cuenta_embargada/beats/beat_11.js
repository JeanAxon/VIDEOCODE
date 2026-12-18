// Beat 11 — «PASO 2: RECLAMA» · Acto 4 · Plantilla C (cascada de 3 tarjetas: MI INGRESO -> PROTEGIDO -> RECLAMO ESCRITO).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearTarjetaPaso, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearPlumaEscrito(padre) {
  const html = `<svg width="286" height="72" viewBox="0 0 286 72" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="274" height="56" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M28 46 L48 20 L58 28 L38 54 L24 56 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    <text x="166" y="44" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">RECLAMO ESCRITO</text>
  </svg>`;
  return objeto(padre, html, 286, 72, { sombra: 5 });
}

export const beat11 = armarBeat(11, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { tBomba }) {
    return {
      zoom: [1.0, 1.03],
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 11, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 111, tipo: 'destello', color: C.oroRealce });
    const chipEscrito = crearPlumaEscrito(capas.frente);
    const paso2 = crearTarjetaPaso(capas.heroe, { n: 2, titulo: 'RECLAMA', colorCabecera: C.azul });
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 115, tipo: 'check', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, chipEscrito, paso2, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSeg = palabra('segundo', 0, 0.08);
    const tProt = palabra('protegido', 0, 2.30);
    const tEsc = palabra('escrito', 0, 4.64);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.30, ease.back);
    const qA = tramo(t, tSeg + 0.10, tSeg + 0.70, ease.back);
    const qB = tramo(t, tProt - 0.12, tProt + 0.24, ease.back);
    const qIcono = tramo(t, tBomba - 0.12, tBomba + 0.22, ease.back);
    const qTexto = tramo(t, tEsc - 0.12, tEsc + 0.20, ease.back);
    const qGuarda = tramo(t, tBomba + 0.25, tEsc + 0.35, ease.back);

    o.chipEscrito.poner({
      x: 204,
      y: 392 + Math.sin(t * 2.2) * 3,
      s: 0.84 * qTexto,
      r: -2,
      op: qTexto * 0.95,
    });

    // Tarjeta quieta >= 2 s con badge pulsante y checks en Fase C
    o.paso2.actualizar({ qA, qB, qIcono, qTexto, qGuarda, t });
    o.paso2.poner({
      x: 360,
      y: 618,
      s: 0.90 * lim(0.86 + 0.14 * qEnt),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 465, y: 590, r0: 45, r1: 215, dur: 0.44, col: C.azul });
  },
});
