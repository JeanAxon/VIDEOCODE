// Beat 09 — «INVERTIR LA DIFERENCIA» · Barra comparativa CUOTA LUIS vs RENTA ANA se repliega y crece PATRIMONIO ANA + lluvia de monedas.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import {
  crearBarraApilada, crearGraficoLinea, crearLluviaMonedas,
} from '../utileria/componentesCasa.js';

export const beat09 = armarBeat(9, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: {
      tIni: Math.max(0.6, tBomba - 0.22),
      tFin: duracion - 0.30,
      orig: [360, 646],
      zoom: 1.11,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 93, acento: C.verde });

    // Capa medio: flecha de transferencia desde la diferencia hacia el gráfico de patrimonio
    const flujo = objeto(
      capas.medio,
      `<svg width="480" height="220" viewBox="0 0 480 220" style="display:block;overflow:visible">
        <ellipse cx="240" cy="148" rx="205" ry="62" fill="${C.verde}" fill-opacity="0.14"/>
        <path d="M330 16 Q330 62 240 72" fill="none" stroke="${C.verde}" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="12 10"/>
        <path d="M250 58 L234 73 L254 84" fill="none" stroke="${C.verde}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      480,
      220,
      { sombra: 0 }
    );

    // Capa héroe: comparativa barra apilada + gráfico de crecimiento de patrimonio
    const barra = crearBarraApilada(capas.heroe, {
      titulo: 'CUOTA LUIS vs RENTA ANA',
      izqLabel: 'CUOTA LUIS',
      derLabel: 'RENTA ANA',
      colorIzq: C.rojo,
      colorDer: C.verde,
    });

    const grafico = crearGraficoLinea(capas.heroe, {
      titulo: 'PATRIMONIO ANA',
      etiqueta: 'INVIERTE',
      color: C.verde,
      modo: 'sube',
    });

    // Capa frente: etiqueta de diferencia invertida, lluvia de monedas y anillos
    const badgeDif = objeto(
      capas.frente,
      `<svg width="210" height="58" viewBox="0 0 210 58" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="6" y="6" width="198" height="46" rx="14" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="105" y="36" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">+ DIFERENCIA</text>
      </svg>`,
      210,
      58,
      { sombra: 4 }
    );

    const monedas = crearLluviaMonedas(capas.frente, { n: 8, semilla: 97 });
    const anilloInv = crearAnillo(capas.frente, { color: C.oro, grosor: 6 });
    const anilloBomba = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });

    return {
      decor,
      flujo,
      barra,
      grafico,
      badgeDif,
      monedas,
      anilloInv,
      anilloBomba,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tMenor = palabra('menor', 0, Math.min(tBomba - 2.0, duracion * 0.34));
    const tInvierte = palabra('invertir', 0, Math.min(tBomba - 0.95, duracion * 0.54));

    o.decor.actualizar(t);

    // 1) Barra comparativa entra protagonista y ajusta proporción en "menor"
    const qEnt = tramo(t, 0.08, 0.56, ease.back);
    const qProp = tramo(t, tMenor - 0.08, tMenor + 0.42, ease.out);
    const qRepl = tramo(t, tInvierte - 0.10, tInvierte + 0.36, ease.out);

    o.barra.proporcion(mezcla(0.50, 0.68, qProp));
    o.barra.poner({
      x: 360,
      y: mezcla(560, 444, qRepl) + Math.sin(t * 2.2) * 3.5,
      s: mezcla(0.98, 0.76, qRepl) * qEnt,
      r: mezcla(-2.5, 0, qEnt) + Math.sin(t * 1.7) * 0.9,
      op: qEnt,
    });

    // Flujo conector en capa medio
    const qFlujo = tramo(t, tInvierte - 0.04, tInvierte + 0.32, ease.out);
    o.flujo.poner({
      x: 360,
      y: 590,
      s: 0.96 + 0.03 * Math.sin(t * 3.0),
      op: qFlujo * 0.92,
    });

    // 2) Gráfico PATRIMONIO ANA entra en "invertir" y se traza hasta el tope en tBomba ("patrimonio")
    const qGraf = tramo(t, tInvierte - 0.06, tInvierte + 0.34, ease.back);
    const dtB = Math.max(0, t - tBomba);
    const pulsoG = t >= tBomba ? 1 + 0.06 * Math.sin(dtB * 11) * Math.exp(-dtB * 2.8) : 1;

    o.grafico.poner({
      x: 360,
      y: mezcla(760, 658, qGraf) + Math.sin(t * 2.4 + 0.8) * 4,
      s: 0.94 * qGraf * pulsoG,
      r: mezcla(3.5, 0, qGraf) + Math.sin(t * 1.9) * 1.0,
      op: qGraf,
    });

    const qTrazo = tramo(t, tInvierte + 0.06, Math.max(tInvierte + 0.55, tBomba + 0.14), ease.out);
    o.grafico.trazar(qTrazo);

    // 3) Insignia + DIFERENCIA pulsa al conectar ambos bloques
    const qBadge = tramo(t, tInvierte + 0.02, tInvierte + 0.34, ease.back);
    o.badgeDif.poner({
      x: 520,
      y: 518 + Math.sin(t * 3.0) * 3,
      s: 0.86 * qBadge * (1 + 0.05 * Math.sin(t * 4.2)),
      r: 4 + Math.sin(t * 2.4) * 1.8,
      op: qBadge,
    });

    // 4) Lluvia de monedas que arranca suave en "invertir" y se intensifica en tBomba ("patrimonio")
    const qMonInv = tramo(t, tInvierte, tInvierte + 0.35, ease.out);
    const qMonBoom = tramo(t, tBomba - 0.06, tBomba + 0.30, ease.out);
    o.monedas.actualizar(t, {
      xMin: 92,
      xMax: 628,
      yMin: 390,
      alto: 385,
      vel: mezcla(90, 155, qMonBoom),
      op: mezcla(0, 0.45, qMonInv) + 0.48 * qMonBoom,
    });

    o.anilloInv.poner(t, tInvierte, { x: 360, y: 658, r0: 36, r1: 165, dur: 0.36, col: C.oro });
    o.anilloBomba.poner(t, tBomba, { x: 360, y: 658, r0: 46, r1: 225, dur: 0.44, col: C.verde });
  },
});
