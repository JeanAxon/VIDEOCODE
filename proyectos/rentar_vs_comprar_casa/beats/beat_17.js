// beat_17 — «FILTRO 1: ENTRADA Y COLCHÓN» · Estándar v4 Papel 2D Cinético.
// Guion: "Primer filtro: junta al menos el veinte por ciento de entrada para pagar menos intereses, más un cinco por ciento extra del valor de la casa para emergencias. Nunca entres sin ahorros."
import {
  armarBeat, C, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearCasaFachada, crearBarraApilada, crearBocadilloNota, crearInsigniaCinta, crearLluviaMonedas,
} from '../utileria/componentesCasa.js';

export const beat17 = armarBeat(17, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tCinco = palabra('cinco', 0, duracion * 0.54);
    const tAhorros = palabra('ahorros', 0, duracion * 0.82);
    return {
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tCinco, amp: 0.06 },
        { t: tAhorros, amp: 0.075 },
      ],
      closeup: {
        tIni: Math.max(0.35, tBomba - 0.10),
        tFin: Math.min(duracion - 0.25, tCinco + 0.85),
        orig: [360, 610],
        zoom: 1.15,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const decorado = poblarFondoPapel(capas, { semilla: 17, acento: C.verde });

    // Capa medio: casa editorial de meta arriba-centro
    const casaMeta = crearCasaFachada(capas.medio, {
      etiqueta: 'FILTRO 1',
      colorTecho: C.verde,
      colorMuro: C.papel,
      colorPuerta: C.oro,
    });

    // Capa héroe: barra apilada 20% ENTRADA (verde) + 5% EMERGENCIAS (oro)
    const barra = crearBarraApilada(capas.heroe, {
      titulo: 'AHORRO NECESARIO',
      izqLabel: '20% ENTRADA',
      derLabel: '5% EMERGENCIAS',
      colorIzq: C.verde,
      colorDer: C.oro,
    });

    // Capa frente: globos de fase 1 y fase 2, sello NUNCA EN CEROS, lluvia de monedas y anillos
    const globo20 = crearBocadilloNota(capas.frente, {
      texto: '20% ENTRADA',
      fondo: C.verde,
      color: C.blanco,
      ancho: 224,
    });
    const globo5 = crearBocadilloNota(capas.frente, {
      texto: '+5% EXTRA',
      fondo: C.oro,
      color: C.tinta,
      ancho: 196,
    });
    const selloCeros = crearInsigniaCinta(capas.frente, {
      texto: 'NUNCA EN CEROS',
      color: C.rojo,
      colorTexto: C.blanco,
    });
    const monedas = crearLluviaMonedas(capas.frente, { n: 7, semilla: 17 });
    const anilloVerde = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    const anilloOro = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });

    return {
      decorado, casaMeta, barra, globo20, globo5, selloCeros, monedas, anilloVerde, anilloOro,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decorado.actualizar(t);

    const tCinco = palabra('cinco', 0, duracion * 0.54);
    const tAhorros = palabra('ahorros', 0, duracion * 0.80);

    const qEnt = tramo(t, 0.05, 0.44, ease.back);
    const qFase1 = tramo(t, Math.max(0.20, tBomba - 0.14), tBomba + 0.55, ease.out);
    const qFase2 = tramo(t, tCinco - 0.12, tCinco + 0.48, ease.back);
    const qSello = tramo(t, tAhorros - 0.14, tAhorros + 0.22, ease.back);

    // Casa de meta viva en capa medio
    o.casaMeta.poner({
      x: 360 + Math.sin(t * 1.5) * 4,
      y: 472 + Math.cos(t * 2.0) * 3.5,
      s: 0.72 * mezcla(0.84, 1, qEnt),
      r: Math.sin(t * 1.4) * 1.4,
      op: qEnt,
    });

    // Sub-momento 1 y 2: barra apilada llenándose en dos fases (veinte -> cinco)
    const fracBase = mezcla(0.14, 0.84, qFase1);
    const fracFinal = mezcla(fracBase, 0.74, qFase2) + Math.sin(t * 2.6) * 0.015;
    o.barra.proporcion(fracFinal);
    const pulsoBarra = 1 + 0.03 * Math.sin(Math.max(0, t - tCinco) * 10) * Math.exp(-Math.max(0, t - tCinco) * 3.5);
    o.barra.poner({
      x: 360,
      y: 626 + Math.sin(t * 2.0) * 3.5,
      s: 0.96 * mezcla(0.84, 1, qEnt) * (t >= tCinco ? pulsoBarra : 1),
      r: Math.sin(t * 1.6) * 0.9,
      op: qEnt,
    });

    // Globos sincronizados a "veinte" y "cinco"
    o.globo20.poner({
      x: 204 + Math.sin(t * 2.4) * 3,
      y: 430 + Math.cos(t * 2.2) * 4,
      s: mezcla(0.6, 0.92, qFase1),
      r: -5 + Math.sin(t * 2.0) * 1.8,
      op: qFase1,
    });
    o.globo5.poner({
      x: 524 + Math.cos(t * 2.4) * 3,
      y: 430 + Math.sin(t * 2.2) * 4,
      s: mezcla(0.6, 0.92, qFase2),
      r: 5 + Math.cos(t * 2.0) * 1.8,
      op: qFase2,
    });

    // Sub-momento 3: sello NUNCA EN CEROS en "ahorros" con pulso vivo
    const pulsoSello = 1 + 0.045 * Math.sin((t - tAhorros) * 5.6);
    o.selloCeros.poner({
      x: 360,
      y: 744 + Math.sin(t * 2.6) * 3,
      s: mezcla(1.62, 1.12, qSello) * (qSello > 0.9 ? pulsoSello : 1),
      r: -3.5 + Math.cos(t * 2.1) * 1.5,
      op: qSello,
    });

    // Lluvia de monedas continua en frente
    o.monedas.actualizar(t, {
      xMin: 110,
      xMax: 610,
      yMin: 388,
      alto: 385,
      vel: 105 + 40 * qFase2,
      op: lim(qEnt * 0.78),
    });

    o.anilloVerde.poner(t, tBomba - 0.03, { x: 260, y: 626, r0: 38, r1: 215, dur: 0.38, col: C.verde });
    o.anilloOro.poner(t, tCinco - 0.03, { x: 510, y: 626, r0: 34, r1: 195, dur: 0.38, col: C.oro });
  },
});
