// Beat 07 — «SOLO LO QUE HAY» · Acto 3 · Plantilla B (duelo dividido: AL LLEGAR LA ORDEN vs DESPUÉS -> DEPENDE DE TU LEY LOCAL).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/embargo.js';
import {
  crearDueloCuenta, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearRelojCorte(padre) {
  const html = `<svg width="240" height="72" viewBox="0 0 240 72" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="228" height="56" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="40" cy="36" r="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
    <path d="M40 26 V36 L47 41" fill="none" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
    <text x="138" y="44" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">CORTE DE SALDO</text>
  </svg>`;
  return objeto(padre, html, 240, 72, { sombra: 5 });
}

export const beat07 = armarBeat(7, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { palabra, tBomba }) {
    const tDesp = palabra('despues', 0, 4.68);
    return {
      pan: [[-14, 0], [14, 0]],
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tDesp, amp: 0.05 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 7, acento: C.ambar });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 71, tipo: 'destello', color: C.oroRealce });
    const chipOrden = crearRelojCorte(capas.frente);
    const duelo = crearDueloCuenta(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 75, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, medioChispas, chipOrden, duelo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCong = palabra('congela', 0, 1.08);
    const tLlega = palabra('llega', 0, 2.60);
    const tDesp = palabra('despues', 0, 4.68);
    const tLim = palabra('limite', 0, 7.72);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.80 });

    const qIzq = tramo(t, tCong - 0.12, tCong + 0.25, ease.back);
    const qOrden = tramo(t, tLlega - 0.10, tLlega + 0.24, ease.back);
    const qDer = tramo(t, tDesp - 0.14, tDesp + 0.28, ease.back);
    const qChip = tramo(t, tLim - 0.45, tLim + 0.15, ease.back);

    o.chipOrden.poner({
      x: 174,
      y: 392 + Math.sin(t * 2.2) * 3,
      s: 0.84 * qOrden,
      r: -2.5,
      op: qOrden * lim(1 - qDer * 0.25),
    });

    o.duelo.actualizar({ qIzq: lim(0.45 + 0.55 * qIzq), qDer, qChip, t });
    o.duelo.poner({
      x: 360,
      y: 626 + Math.sin(t * 1.9) * 3,
      s: mezcla(0.86, 0.88, qDer),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 215, y: 605, r0: 45, r1: 215, dur: 0.42, col: C.ambar });
  },
});
