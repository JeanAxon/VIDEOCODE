// Beat 15 — «PASO 1: VERIFICA EN BANKFIND» · Acto 4 Crema (Revisión en 3 minutos en FDIC BankFind y portal NCUA).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearBuscadorBankFind, crearTarjetaDato, crearParticulasEstrellas,
} from '../utileria/componentesUsa.js';

/** Etiqueta de tiempo "REVISIÓN EN 3 MINUTOS" (340×68). */
function crearPillTresMin(padre) {
  const html = `<svg width="340" height="68" viewBox="0 0 340 68" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="328" height="56" rx="28" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="170" y="42" text-anchor="middle" font-weight="900" font-size="23" fill="${C.tinta}">SOLO 3 MINUTOS HOY</text>
  </svg>`;
  return objeto(padre, html, 340, 68, { sombra: 6 });
}

export const beat15 = armarBeat(15, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tNcua = palabra('ncua', 0, 8.34);
    const closeup = t < tNcua - 0.30
      ? { tIni: tBomba - 0.14, tFin: tNcua - 0.34, orig: [360, 585], zoom: 1.15, vuelta: true }
      : { tIni: tNcua - 0.16, tFin: duracion - 0.24, orig: [360, 725], zoom: 1.14, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tNcua, amp: 0.065 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 115, acento: C.azul });
    const lluvia = crearParticulasEstrellas(capas.medio, { n: 5, semilla: 151 });
    const pill = crearPillTresMin(capas.heroe);
    const buscador = crearBuscadorBankFind(capas.heroe);
    const portalNcua = crearTarjetaDato(capas.frente, { titulo: 'SI ES COOPERATIVA', valor: 'PORTAL NCUA', sub: 'BUSCADOR OFICIAL USA', color: C.verde, ancho: 360, alto: 124 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });
    return { decor, lluvia, pill, buscador, portalNcua, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tBusca = palabra('busca', 0, 3.52);
    const tFdic = palabra('fdic', 0, 5.92);
    const tNcua = palabra('ncua', 0, 8.34);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 610, yMin: 360, alto: 380, vel: 95, op: 0.50 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qEsc = tramo(t, tBusca - 0.10, tBomba + 0.45, ease.out);
    const qRes = tramo(t, tFdic - 0.18, tFdic + 0.34, ease.back);
    const qNcua = tramo(t, tNcua - 0.35, tNcua + 0.24, ease.back);

    o.pill.poner({
      x: 360,
      y: mezcla(396, 366, qRes) + Math.sin(t * 2.2) * 3,
      s: (0.72 + 0.22 * qEnt) * (1 - qRes * 0.8),
      op: lim(1 - qRes * 1.2),
    });

    o.buscador.ponerProgreso(qEsc, qRes);
    o.buscador.poner({
      x: 360,
      y: mezcla(586, 506, qNcua) + Math.cos(t * 2.0) * 3,
      s: mezcla(1.00, 0.84, qNcua) * qEnt,
      op: 1,
    });

    o.portalNcua.poner({
      x: 360,
      y: 726 + Math.sin(t * 3.0) * 3,
      s: 0.45 + 0.48 * lim(qNcua),
      op: lim(qNcua * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 36, r1: 220, dur: 0.45 });
  },
});
