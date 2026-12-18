// Beat 13 — «¿QUÉ HARÍAS TÚ?» · Espejo polarizante: Llaves repartidas + Testamento vs Seguro vigente.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';
import { crearLlaveAcceso } from '../utileria/componentesHielo.js';

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tTest = palabra('testamento', 0, 6.52);
    const closeup = t < tTest - 0.1
      ? { tIni: tBomba, tFin: tTest - 0.12, orig: [360, 520], zoom: 1.09, vuelta: true }
      : { tIni: tTest, tFin: duracion - 0.22, orig: [360, 605], zoom: 1.11, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.075 }, { t: tTest, amp: 0.06 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 133, acento: C.violeta });

    // Escudo de ley protectora en capas.medio
    const marcoLey = objeto(
      capas.medio,
      `<svg width="450" height="270" viewBox="0 0 450 270" style="display:block;font-family:${FUENTE}">
        <rect x="10" y="10" width="430" height="250" rx="28" fill="rgba(253,246,232,0.68)" stroke="${C.tinta}" stroke-width="6"/>
        <text x="225" y="54" text-anchor="middle" font-weight="900" font-size="22" fill="${C.azul}">¿TU FAMILIA TIENE LAS LLAVES?</text>
      </svg>`,
      450, 270, { sombra: 6 }
    );

    const llaveTestamento = crearLlaveAcceso(capas.heroe, { etiqueta: 'TESTAMENTO', color: C.oroRealce });
    const llaveSeguro = crearLlaveAcceso(capas.heroe, { etiqueta: 'SEGURO VIDA', color: C.verdeClaro });

    // Tarjetas de 2 bandos para impulsar comentarios
    const opcionA = objeto(
      capas.heroe,
      `<svg width="234" height="162" viewBox="0 0 234 162" style="display:block;font-family:${FUENTE}">
        <rect x="6" y="6" width="222" height="150" rx="20" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="117" y="54" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">OPCIÓN A</text>
        <rect x="24" y="72" width="186" height="60" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="117" y="110" text-anchor="middle" font-weight="900" font-size="22" fill="${C.azul}">TESTAMENTO</text>
      </svg>`,
      234, 162, { sombra: 7 }
    );

    const opcionB = objeto(
      capas.heroe,
      `<svg width="234" height="162" viewBox="0 0 234 162" style="display:block;font-family:${FUENTE}">
        <rect x="6" y="6" width="222" height="150" rx="20" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="117" y="54" text-anchor="middle" font-weight="900" font-size="20" fill="${C.verde}">OPCIÓN B</text>
        <rect x="24" y="72" width="186" height="60" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="117" y="110" text-anchor="middle" font-weight="900" font-size="21" fill="${C.verde}">SEGURO VIGENTE</text>
      </svg>`,
      234, 162, { sombra: 7 }
    );

    // Globo de pregunta central
    const pregunta = objeto(
      capas.frente,
      `<svg width="92" height="92" viewBox="0 0 92 92" style="display:block;font-family:${FUENTE}">
        <circle cx="46" cy="46" r="40" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="46" y="62" text-anchor="middle" font-weight="900" font-size="48" fill="${C.blanco}">?</text>
      </svg>`,
      92, 92, { sombra: 6 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    return { decor, marcoLey, llaveTestamento, llaveSeguro, opcionA, opcionB, pregunta, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tDime = palabra('dime', 0, 5.28);
    const tTest = palabra('testamento', 0, 6.52);
    const tSeguro = palabra('seguro', 0, 7.26);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qLlaves = tramo(t, tBomba - 0.12, tBomba + 0.35, ease.back);
    const qPreg = tramo(t, tDime - 0.15, tDime + 0.28, ease.back);
    const qA = tramo(t, tTest - 0.12, tTest + 0.25, ease.back);
    const qB = tramo(t, tSeguro - 0.12, tSeguro + 0.25, ease.back);

    o.marcoLey.poner({ x: 360, y: 505, s: 0.96 * qEnt, op: qEnt });

    o.llaveTestamento.poner({
      x: mezcla(260, 220, qLlaves),
      y: 548 + Math.sin(t * 2.8) * 5,
      s: 0.94 * qEnt,
      r: -10 + Math.sin(t * 2.2) * 3.5,
      op: qEnt,
    });
    o.llaveSeguro.poner({
      x: mezcla(460, 500, qLlaves),
      y: 548 + Math.sin(t * 2.8 + 1.4) * 5,
      s: 0.94 * qEnt,
      r: 10 + Math.sin(t * 2.2 + 1.4) * 3.5,
      op: qEnt,
    });

    const dtA = Math.max(0, t - tTest);
    const pA = t >= tTest ? 1 + 0.08 * Math.sin(dtA * 10) * Math.exp(-dtA * 2.2) : 1;
    o.opcionA.poner({
      x: 204,
      y: 694 + Math.sin(t * 2.3) * 4,
      s: (0.7 + 0.22 * qA) * qPreg * pA,
      r: -2.5 + Math.sin(t * 1.9) * 1.5,
      op: qPreg,
    });

    const dtB = Math.max(0, t - tSeguro);
    const pB = t >= tSeguro ? 1 + 0.08 * Math.sin(dtB * 10) * Math.exp(-dtB * 2.2) : 1;
    o.opcionB.poner({
      x: 516,
      y: 694 + Math.sin(t * 2.5 + 1) * 4,
      s: (0.7 + 0.22 * qB) * qPreg * pB,
      r: 2.5 + Math.sin(t * 1.9 + 1) * 1.5,
      op: qPreg,
    });

    o.pregunta.poner({
      x: 360,
      y: 694 + Math.sin(t * 3.8) * 5,
      s: 0.78 * qPreg * (1 + 0.08 * Math.sin(t * 5.2)),
      r: Math.sin(t * 3.0) * 6,
      op: qPreg,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 525, r0: 65, r1: 240, dur: 0.36, col: C.oro });
  },
});
