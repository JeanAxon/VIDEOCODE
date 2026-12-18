// Beat 08 — «CUENTA CONJUNTA» · Acto 3 · Plantilla A (2 tarjetas TÚ + TU PAREJA + silueta FAMILIAR + cadena).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/embargo.js';
import {
  crearCuentaConjunta, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearInsigniaConjunta(padre) {
  const html = `<svg width="260" height="68" viewBox="0 0 260 68" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="248" height="56" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="38" cy="34" r="12" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
    <circle cx="56" cy="34" r="12" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="3"/>
    <text x="156" y="42" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">MISMA CUENTA</text>
  </svg>`;
  return objeto(padre, html, 260, 68, { sombra: 5 });
}

export const beat08 = armarBeat(8, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { tBomba }) {
    return {
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 8, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 81, tipo: 'destello', color: C.oroRealce });
    const chipConj = crearInsigniaConjunta(capas.frente);
    const conjunta = crearCuentaConjunta(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 85, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, chipConj, conjunta, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tConj = palabra('conjunta', 0, 0.73);
    const tDin = palabra('dinero', 0, 1.84);
    const tPar = palabra('pareja', 0, 2.34);
    const tFam = palabra('familiar', 0, 3.06);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: t >= tBomba ? 135 : 85, op: 0.80 });

    const qDinero = tramo(t, tDin - 0.12, tDin + 0.24, ease.back);
    const qPareja = tramo(t, tPar - 0.14, tPar + 0.24, ease.back);
    const qFamiliar = tramo(t, tFam - 0.12, tFam + 0.24, ease.back);
    const qCadena = tramo(t, tBomba - 0.10, tBomba + 0.26, ease.back);
    const qConj = tramo(t, tConj - 0.12, tConj + 0.22, ease.back);

    o.chipConj.poner({
      x: 360,
      y: 386 + Math.sin(t * 2.2) * 3,
      s: 0.86 * qConj,
      op: qConj * lim(1 - qCadena * 0.25),
    });

    o.conjunta.actualizar({
      qDinero: lim(0.25 + 0.75 * qDinero),
      qPareja: lim(0.20 + 0.80 * qPareja),
      qFamiliar,
      qCadena,
      t,
    });
    o.conjunta.poner({
      x: 360,
      y: 626 + Math.sin(t * 1.9) * 3,
      s: 0.90,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 616, r0: 60, r1: 265, dur: 0.44, col: C.rojo });
  },
});
