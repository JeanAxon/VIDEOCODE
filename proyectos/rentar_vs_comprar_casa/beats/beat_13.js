// beat_13 — «LA TRAMPA DE RENTAR» · Estándar v4 Papel 2D Cinético.
// Guion: "Pero aquí está el detalle: rentar solo funciona si de verdad sabes invertir el dinero. Si gastas lo que sobra como si no hubiera un mañana, terminarás sin casa y sin ahorros."
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearGraficoLinea, crearBalanzaCasa, crearInsigniaCinta, crearLluviaMonedas, crearBocadilloNota,
} from '../utileria/componentesCasa.js';

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tGastas = palabra('gastas', 0, duracion * 0.45);
    return {
      punch: [
        { t: tGastas, amp: 0.055 },
        { t: tBomba, amp: 0.09 },
      ],
      sacudidas: [
        [tGastas, 0.10, 5],
        [tBomba, 0.16, 10],
      ],
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.14),
        tFin: Math.min(duracion - 0.25, tBomba + 1.45),
        orig: [360, 585],
        zoom: 1.18,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const decorado = poblarFondoPapel(capas, { semilla: 13, acento: C.rojo });

    // Capa medio: panel de soporte + balanza INVERTIR vs GASTAR
    const soporte = objeto(
      capas.medio,
      `<svg width="580" height="400" viewBox="0 0 580 400" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="10" width="560" height="380" rx="28" fill="${C.papel}" fill-opacity="0.58" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="14 10"/>
      </svg>`,
      580,
      400,
      { sombra: 0 }
    );
    const balanza = crearBalanzaCasa(capas.medio, {
      izqTexto: 'INVERTIR',
      derTexto: 'GASTAR',
      colorIzq: C.verde,
      colorDer: C.rojo,
    });

    // Capa héroe: gráfico verde INVERTIR y sellos rojos de advertencia
    const graficoInv = crearGraficoLinea(capas.heroe, {
      titulo: 'RENTAR + INVERTIR',
      etiqueta: 'FUNCIONA',
      color: C.verde,
      modo: 'sube',
    });
    const selloSinCasa = crearInsigniaCinta(capas.heroe, {
      texto: 'SIN CASA',
      color: C.rojo,
      colorTexto: C.blanco,
    });
    const selloSinAhorros = crearInsigniaCinta(capas.heroe, {
      texto: 'SIN AHORROS',
      color: C.rojo,
      colorTexto: C.blanco,
    });

    // Capa frente: monedas escapando hacia abajo, globo de fuga y anillo de impacto
    const monedas = crearLluviaMonedas(capas.frente, { n: 8, semilla: 13 });
    const globoGasto = crearBocadilloNota(capas.frente, {
      texto: 'SE ESCAPA',
      fondo: C.rojo,
      color: C.blanco,
      ancho: 204,
    });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });

    return {
      decorado, soporte, balanza, graficoInv, selloSinCasa, selloSinAhorros, monedas, globoGasto, anillo,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decorado.actualizar(t);

    const tInvertir = palabra('invertir', 0, duracion * 0.25);
    const tGastas = palabra('gastas', 0, duracion * 0.45);
    const tSinCasa = palabra('casa', 0, Math.max(tGastas + 0.55, tBomba - 0.55));

    // Sub-momento 1: entra gráfico verde INVERTIR + balanza inclinada a favor de invertir
    const qEnt = tramo(t, 0.06, 0.48, ease.back);
    const qTrazo = tramo(t, Math.max(0.18, tInvertir - 0.35), tInvertir + 0.55, ease.out);
    const qGasta = tramo(t, tGastas - 0.06, tGastas + 0.42, ease.inOut);
    const qColapso = tramo(t, tSinCasa - 0.06, tSinCasa + 0.26, ease.back);
    const qBomba = tramo(t, tBomba - 0.04, tBomba + 0.24, ease.back);

    o.soporte.poner({
      x: 360,
      y: 585 + Math.sin(t * 1.4) * 3,
      s: mezcla(0.94, 1.0, qEnt),
      op: 0.85,
    });

    // Balanza pasa de inclinarse a INVERTIR (-10°) a desplomarse a GASTAR (+17°)
    const angBal = mezcla(-10, 17, qGasta) + Math.sin(t * 2.6) * (qGasta > 0.5 ? 2.4 : 1.3);
    o.balanza.inclinar(angBal);
    o.balanza.poner({
      x: 360,
      y: mezcla(688, 635, qGasta) + Math.cos(t * 1.9) * 3,
      s: mezcla(0.76, 0.90, qGasta) * (1 - 0.14 * qBomba),
      r: Math.sin(t * 1.5) * 1.2,
      op: lim(qEnt * (1 - 0.55 * qBomba)),
    });

    // Gráfico verde protagonista en Fase A; se repliega arriba y pierde fuerza al decir "gastas"
    o.graficoInv.trazar(qTrazo);
    o.graficoInv.poner({
      x: mezcla(360, 215, qGasta),
      y: mezcla(510, 445, qGasta) + Math.sin(t * 2.1) * 4,
      s: mezcla(0.94, 0.52, qGasta) * mezcla(0.84, 1, qEnt),
      r: mezcla(-1.2, -9, qGasta),
      op: lim(qEnt * (1 - 0.72 * qColapso)),
    });

    // Sub-momento 2: al decir "gastas", las monedas caen rápido hacia abajo
    const opMonedas = lim(tramo(t, tGastas - 0.08, tGastas + 0.20, ease.out));
    o.monedas.actualizar(t, {
      xMin: 120,
      xMax: 600,
      yMin: 400,
      alto: 375,
      vel: mezcla(95, 250, qGasta),
      op: opMonedas * 0.92,
    });

    const opGlobo = lim(
      tramo(t, tGastas, tGastas + 0.22, ease.back) * (1 - tramo(t, tSinCasa - 0.05, tSinCasa + 0.18, ease.in))
    );
    o.globoGasto.poner({
      x: 510 + Math.sin(t * 5.2) * 5,
      y: 448 + Math.cos(t * 3.8) * 5,
      s: mezcla(0.6, 0.98, tramo(t, tGastas, tGastas + 0.24, ease.back)),
      r: 5 + Math.sin(t * 4.1) * 2.5,
      op: opGlobo,
    });

    // Sub-momento 3 y 4: sellos SIN CASA y SIN AHORROS golpean con latido vivo hasta el final
    const pulsoCasa = 1 + 0.04 * Math.sin((t - tSinCasa) * 5.2);
    o.selloSinCasa.poner({
      x: 360 + Math.sin(t * 2.4) * 4,
      y: 530 + Math.cos(t * 2.0) * 3,
      s: mezcla(1.65, 1.18, qColapso) * (qColapso > 0.9 ? pulsoCasa : 1),
      r: -5 + Math.sin(t * 2.1) * 1.6,
      op: qColapso,
    });

    const pulsoAhorros = 1 + 0.045 * Math.sin((t - tBomba) * 5.8 + 1.1);
    o.selloSinAhorros.poner({
      x: 360 - Math.sin(t * 2.2) * 4,
      y: 650 + Math.sin(t * 2.5) * 3,
      s: mezcla(1.72, 1.24, qBomba) * (qBomba > 0.9 ? pulsoAhorros : 1),
      r: 4 + Math.cos(t * 2.3) * 1.6,
      op: qBomba,
    });

    o.anillo.poner(t, tBomba - 0.03, { x: 360, y: 590, r0: 44, r1: 245, dur: 0.42, col: C.rojo });
  },
});
