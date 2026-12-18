// beat_14 — «LA RENTA SIEMPRE SUBE» · Estándar v4 Papel 2D Cinético.
// Guion: "Y hay otro riesgo real: la renta sube cada año con la inflación. En cambio, una hipoteca a tasa fija mantiene tu cuota estable durante décadas."
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearGraficoLinea, crearInsigniaCinta, crearBocadilloNota,
} from '../utileria/componentesCasa.js';

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tFija = palabra('mortgage', 0, duracion * 0.62);
    return {
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tFija, amp: 0.06 },
      ],
      closeup: {
        tIni: Math.max(0.35, tBomba - 0.12),
        tFin: Math.min(duracion - 0.25, tFija - 0.05),
        orig: [360, 540],
        zoom: 1.15,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const decorado = poblarFondoPapel(capas, { semilla: 14, acento: C.rojo });

    // Capa medio: barra horizontal de décadas (AÑO 1 -> AÑO 30) con cursor animado
    const lineaDecadas = objeto(
      capas.medio,
      `<svg width="540" height="72" viewBox="0 0 540 72" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="6" y="10" width="528" height="52" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <line x1="94" y1="36" x2="438" y2="36" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/>
        <circle class="dec-punto" cx="94" cy="36" r="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="50" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.tinta}">YEAR 1</text>
        <text x="486" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.azul}">YEAR 30</text>
      </svg>`,
      540,
      72,
      { sombra: 5 }
    );
    const puntoDec = lineaDecadas.el.querySelector('.dec-punto');
    lineaDecadas.avanzar = (p, color) => {
      if (!puntoDec) return;
      puntoDec.setAttribute('cx', mezcla(94, 438, lim(p)).toFixed(1));
      puntoDec.setAttribute('fill', color);
    };

    // Capa héroe: gráfico rojo (inflación) y gráfico azul (hipoteca fija)
    const graficoRenta = crearGraficoLinea(capas.heroe, {
      titulo: 'RENT + INFLATION',
      etiqueta: 'RISES YEARLY',
      color: C.rojo,
      modo: 'inflacion',
    });
    const graficoFija = crearGraficoLinea(capas.heroe, {
      titulo: 'FIXED-RATE LOAN',
      etiqueta: 'STEADY PAYMENT',
      color: C.azul,
      modo: 'fija',
    });

    // Capa frente: globo de alerta, sello ESTABLE y anillos
    const globoSube = crearBocadilloNota(capas.frente, {
      texto: 'RISES +%',
      fondo: C.rojo,
      color: C.blanco,
      ancho: 186,
    });
    const selloEstable = crearInsigniaCinta(capas.frente, {
      texto: 'LOCKED IN',
      color: C.azul,
      colorTexto: C.blanco,
    });
    const anilloRojo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloAzul = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });

    return {
      decorado, lineaDecadas, graficoRenta, graficoFija, globoSube, selloEstable, anilloRojo, anilloAzul,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decorado.actualizar(t);

    const tSube = palabra('rises', 0, duracion * 0.22);
    const tCambio = palabra('contrast', 0, duracion * 0.50);
    const tFija = palabra('mortgage', 0, duracion * 0.62);
    const tDecadas = palabra('decades', 0, duracion * 0.80);

    const qEnt = tramo(t, 0.05, 0.45, ease.back);
    const qTrazoRenta = tramo(t, Math.max(0.15, tSube - 0.22), Math.max(tBomba + 0.15, tSube + 0.70), ease.out);
    const qCambio = tramo(t, tCambio - 0.06, tCambio + 0.44, ease.inOut);
    const qFijaEnt = tramo(t, tCambio + 0.04, tFija + 0.25, ease.back);
    const qTrazoFija = tramo(t, tFija - 0.10, tFija + 0.65, ease.out);
    const qDec = tramo(t, tDecadas - 0.08, tDecadas + 0.26, ease.back);

    // Sub-momento 1 y 2: gráfico rojo se traza agresivamente y luego se repliega arriba
    o.graficoRenta.trazar(qTrazoRenta);
    const vibracion = t >= tBomba && qCambio < 0.8 ? Math.sin(t * 24) * 2.5 * (1 - qCambio) : 0;
    o.graficoRenta.poner({
      x: 360 + vibracion,
      y: mezcla(548, 456, qCambio) + Math.sin(t * 2.2) * 3.5,
      s: mezcla(0.98, 0.64, qCambio) * mezcla(0.86, 1, qEnt),
      r: mezcla(1.4, -2.2, qCambio) + Math.sin(t * 1.8) * 0.9,
      op: lim(qEnt * mezcla(1, 0.74, qCambio)),
    });

    const opGlobo = lim(
      tramo(t, tBomba - 0.06, tBomba + 0.18, ease.back) * (1 - tramo(t, tCambio - 0.04, tCambio + 0.20, ease.in))
    );
    o.globoSube.poner({
      x: 522 + Math.sin(t * 4.5) * 4,
      y: 446 + Math.cos(t * 3.6) * 5,
      s: mezcla(0.65, 1.0, tramo(t, tBomba - 0.06, tBomba + 0.22, ease.back)),
      r: 7 + Math.sin(t * 3.2) * 2.5,
      op: opGlobo,
    });

    // Sub-momento 3: entra gráfico azul HIPOTECA TASA FIJA abajo-centro
    o.graficoFija.trazar(qTrazoFija);
    o.graficoFija.poner({
      x: mezcla(760, 360, qFijaEnt),
      y: 626 + Math.cos(t * 2.0) * 3.5,
      s: mezcla(0.82, 0.94, qFijaEnt),
      r: mezcla(6, 0.8, qFijaEnt) + Math.sin(t * 1.6) * 0.8,
      op: qFijaEnt,
    });

    // Sub-momento 4: barra de décadas viva durante todo el beat + sello SIN CAMBIOS en "décadas"
    const avanceTiempo = lim(t / Math.max(1, duracion - 0.2));
    o.lineaDecadas.avanzar(avanceTiempo, qCambio > 0.5 ? C.azul : C.rojo);
    o.lineaDecadas.poner({
      x: 360,
      y: 762 + Math.sin(t * 2.1) * 2,
      s: 0.96,
      op: qEnt,
    });

    const pulsoSello = 1 + 0.035 * Math.sin((t - tDecadas) * 5.0);
    o.selloEstable.poner({
      x: 472,
      y: 562 + Math.sin(t * 2.6) * 3,
      s: mezcla(1.48, 0.86, qDec) * (qDec > 0.9 ? pulsoSello : 1),
      r: -6 + Math.cos(t * 2.2) * 1.4,
      op: qDec,
    });

    o.anilloRojo.poner(t, tBomba - 0.03, { x: 470, y: 495, r0: 36, r1: 215, dur: 0.38, col: C.rojo });
    o.anilloAzul.poner(t, tFija - 0.03, { x: 360, y: 626, r0: 42, r1: 230, dur: 0.40, col: C.azul });
  },
});
