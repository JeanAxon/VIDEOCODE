// Beat 11 — «TRUCO 1: CUENTA CONJUNTA» · Acto 3 Menta (1 escudo $250K se duplica con pareja → $500,000 en mismo banco).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearEscudoFDIC, crearOdometroCobertura, crearLluviaMonedas,
} from '../utileria/componentesUsa.js';

/** Medalla "+" dorada entre ambos titulares (88×88). */
function crearMedallaMas(padre) {
  const html = `<svg width="88" height="88" viewBox="0 0 88 88" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="44" cy="44" r="36" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    <path d="M44 24 V64 M24 44 H64" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, 88, 88, { sombra: 6 });
}

export const beat11 = armarBeat(11, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tConj = palabra('conjunta', 0, 3.14);
    const closeup = t < tBomba - 0.16
      ? { tIni: tConj, tFin: tBomba - 0.20, orig: [360, 515], zoom: 1.12, vuelta: true }
      : { tIni: tBomba - 0.08, tFin: duracion - 0.26, orig: [360, 695], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tConj, amp: 0.06 },
        { t: tBomba, amp: 0.085 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 111, acento: C.verde });
    const lluvia = crearLluviaMonedas(capas.medio, { n: 7, semilla: 111 });
    const esc1 = crearEscudoFDIC(capas.heroe, { etiqueta: 'TITULAR 1', monto: '$250K', color: C.azul });
    const esc2 = crearEscudoFDIC(capas.heroe, { etiqueta: 'PAREJA', monto: '$250K', color: C.verde });
    const mas = crearMedallaMas(capas.frente);
    const total = crearOdometroCobertura(capas.frente, { titulo: 'CUENTA CONJUNTA · MISMO BANCO', valor: '$250,000', sub: 'COBERTURA TOTAL FDIC', color: C.verde, ancho: 452, alto: 164 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, lluvia, esc1, esc2, mas, total, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tConj = palabra('conjunta', 0, 3.14);
    const tSube = palabra('sube', 0, 5.40);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 90, xMax: 620, yMin: 360, alto: 400, vel: 120, op: 0.72 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qSplit = tramo(t, tConj - 0.14, tConj + 0.44, ease.inOut);
    const qSube = tramo(t, tSube - 0.10, tBomba + 0.25, ease.out);
    const qTotal = tramo(t, tBomba - 0.12, tBomba + 0.34, ease.back);

    o.esc1.ponerSub('CO-TITULAR A');
    o.esc1.poner({
      x: mezcla(360, 196, qSplit),
      y: 512 + Math.sin(t * 2.2) * 4,
      s: mezcla(0.96, 0.80, qSplit) * qEnt,
      r: mezcla(0, -4, qSplit),
      op: 1,
    });

    o.esc2.ponerSub('CO-TITULAR B');
    o.esc2.poner({
      x: mezcla(360, 524, qSplit),
      y: 512 + Math.cos(t * 2.3) * 4,
      s: (0.45 + 0.35 * qSplit) * qEnt,
      r: mezcla(0, 4, qSplit),
      op: lim(qSplit * 1.4),
    });

    o.mas.poner({
      x: 360,
      y: 512 + Math.sin(t * 3.5) * 4,
      s: 0.4 + 0.56 * lim(qSplit),
      r: Math.sin(t * 2.5) * 8,
      op: lim(qSplit * 1.4),
    });

    // Odómetro dinámico $250,000 → $500,000
    const montoNum = Math.round(mezcla(250, 500, qSube));
    o.total.ponerLectura(`$${montoNum},000`, 0.5 + 0.5 * qSube);
    o.total.poner({
      x: 360,
      y: 716 + Math.sin(t * 2.6) * 3,
      s: 0.72 + 0.28 * lim(qSube) + 0.06 * Math.sin(lim(qTotal) * Math.PI),
      op: lim(tramo(t, tConj + 0.2, tConj + 0.65, ease.out)),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 716, r0: 36, r1: 230, dur: 0.45 });
  },
});
