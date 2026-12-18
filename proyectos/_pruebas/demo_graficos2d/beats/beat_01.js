// Beat 01 · Tour de gráficos de @libreria/papel2d/graficos2d.js: un tipo cada 3 s.
// Cifras marcadas como ilustrativas dentro de cada gráfico (fuente: 'Demo interna').
import {
  C, tramo, mezcla, lim, componerBeatPapel2D, crearGrafico,
  crearDocumento, crearCalendario, crearBillete, crearPin, crearSelloCircular,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_01;
const DUR_TRAMO = 3; // segundos por gráfico (15 s / 5 tipos)
const SPECS = [
  {
    tipo: 'venn', titulo: 'DONDE SE CRUZAN', fuente: 'Demo interna — cifras ilustrativas',
    datos: [
      { etiqueta: 'AHORRA', valorTexto: '60 %' },
      { etiqueta: 'INVIERTE', valorTexto: '40 %' },
      { etiqueta: 'AMBOS', valorTexto: '25 %' },
    ],
  },
  {
    tipo: 'embudo', titulo: 'DE 100 A 12', fuente: 'Demo interna — cifras ilustrativas',
    datos: [
      { etiqueta: 'personas', valor: 100 },
      { etiqueta: 'calificadas', valor: 70 },
      { etiqueta: 'interesadas', valor: 35 },
      { etiqueta: 'compran', valor: 12 },
    ],
  },
  {
    tipo: 'cascada', titulo: '¿A DÓNDE SE VA?', fuente: 'Demo interna — cifras ilustrativas',
    formato: 'dinero',
    datos: [
      { etiqueta: 'Sueldo', valor: 1000 },
      { etiqueta: 'Renta', valor: -420 },
      { etiqueta: 'Comida', valor: -260 },
      { etiqueta: 'Bus', valor: -120 },
      { etiqueta: 'Te queda', valor: 200, esTotal: true },
    ],
  },
  {
    tipo: 'pendiente', titulo: 'ANTES Y DESPUÉS', fuente: 'Demo interna — cifras ilustrativas',
    formato: 'porcentaje', etiquetaDesde: '2024', etiquetaHasta: '2026',
    datos: [
      { etiqueta: 'Renta', desde: 30, hasta: 55 },
      { etiqueta: 'Comida', desde: 45, hasta: 38 },
      { etiqueta: 'Transporte', desde: 20, hasta: 34 },
    ],
  },
  {
    tipo: 'lineaTiempo', titulo: 'ASÍ FUE', fuente: 'Demo interna — orden ilustrativo',
    datos: [
      { fecha: '2024', etiqueta: 'Primera regla' },
      { fecha: '2025', etiqueta: 'Segundo paso' },
      { fecha: '2026', etiqueta: 'Tercer paso' },
      { fecha: 'HOY', etiqueta: 'Empiezas' },
    ],
  },
];

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: C.crema,
  titular: { texto: 'GRÁFICOS QUE SE ENTIENDEN', palabraAcento: 'GRÁFICOS', colorAcento: C.violeta },
  bomba: { texto: '5 TIPOS EN 15 S', fondo: C.verde, color: C.tinta, t: A.tBomba },
  // entra: null en beat_01 para que el fotograma 0 nunca quede cubierto.
  transicion: { entra: null, sale: { tipo: 'X1', dir: 'izq' } },
  camara: {
    zoom: [1.0, 1.06],
    rot: [-0.5, 0.5],
    punch: [{ t: A.tBomba, amp: 0.06 }, { t: 3, amp: 0.04 }, { t: 6, amp: 0.04 }, { t: 9, amp: 0.04 }, { t: 12, amp: 0.04 }],
    sacudidas: [[A.tBomba, 0.1, 10]],
  },
  construir({ capas }) {
    const { fondo, heroe } = capas;
    const medio = capas.medio;
    const frente = capas.frente;
    const marca = crearSelloCircular(fondo, { texto: 'DEMO GRÁFICOS', color: C.azulMarca, ancho: 340 });
    const doc = crearDocumento(medio, { titulo: 'DATOS', sub: 'ejemplo', acento: C.violeta });
    const cal = crearCalendario(medio, { mes: '2026', num: '5', colorCab: C.rojo });
    const graficos = SPECS.map((spec) => crearGrafico(heroe, spec));
    const billete = crearBillete(frente, { color: C.menta, simbolo: '$' });
    const pin = crearPin(frente, { color: C.rojo });
    const anillo = crearAnillo(heroe, { color: C.naranja });
    const chispas = crearParticulas(frente, 10, 'moneda');
    return { marca, doc, cal, graficos, billete, pin, anillo, chispas };
  },
  render(o, t, { duracion, ctx }) {
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    const indice = Math.min(SPECS.length - 1, Math.floor(t / DUR_TRAMO));
    const tGolpe = indice === 0 ? A.tBomba : indice * DUR_TRAMO + 0.05;
    o.fx.flash(t, { inicio: tGolpe, duracion: 0.09 });
    o.fx.lineasImpacto(t, { inicio: tGolpe, duracion: 0.3, intensidad: 0.65 });
    const tLocal = t - indice * DUR_TRAMO;
    const pLocal = lim(tLocal / DUR_TRAMO);
    const opSalida = tLocal > DUR_TRAMO - 0.35 ? lim((DUR_TRAMO - tLocal) / 0.35) : 1;

    // Capas vivas detrás del gráfico (nunca congeladas: vaivén continuo con t).
    o.marca.poner({ x: 586, y: 800, s: 0.62, r: -10 + Math.sin(t * 0.8) * 3, op: 0.5 * opSalida });
    o.doc.poner({ x: 104, y: 756, s: 0.52, r: -8 + Math.sin(t * 1.1) * 2, op: tramo(t, 0.3, 1.4) * opSalida });
    o.cal.poner({ x: 626, y: 716, s: 0.55, r: 8 + Math.sin(t * 1.4) * 2.4, op: tramo(t, 0.5, 1.6) * opSalida });

    // El gráfico del tramo se anima con su progreso local; el resto se oculta.
    o.graficos.forEach((grafico, i) => {
      if (i !== indice) {
        grafico.poner({ op: 0 });
        return;
      }
      const entra = tramo(tLocal, 0, 0.22);
      const escala = mezcla(0.9, 1, entra) + Math.sin(t * 1.7) * 0.004; // respiro de Fase C
      grafico.poner({ x: 360, y: 578, s: escala, r: Math.sin(tLocal * 1.2) * 0.8, op: entra * opSalida });
      grafico.actualizar(pLocal, { tSeg: t });
    });

    // Frente: billete en la esquina y pin que rebota junto al gráfico.
    const rebotePin = Math.abs(Math.sin(t * 2.4));
    o.pin.poner({ x: 618, y: 820 - rebotePin * 26, s: 0.9, r: -10 + Math.sin(t * 2) * 4, op: tramo(t, 0.4, 1.2) * opSalida });
    // Billete fijo en la esquina inferior izquierda: nunca cruza sobre el gráfico.
    o.billete.poner({
      x: 112 + Math.sin(t * 1.3) * 10,
      y: 806 + Math.sin(t * 2.1) * 12,
      s: 0.32,
      r: -14 + Math.sin(t * 1.6) * 7,
      op: tramo(t, 0.6, 1.8) * opSalida,
    });

    // Golpe SFX-visual al cambiar de gráfico y en la bomba inicial.
    o.anillo.poner(t, indice * DUR_TRAMO + 0.05, { x: 360, y: 578, r0: 60, r1: 270, dur: 0.42, col: C.naranja });
    o.chispas.poner(t, indice * DUR_TRAMO + 0.1, {
      origen: { x: 360, y: 500 },
      vel: [140, 330],
      vida: 0.6,
      semilla: 7 + indice,
      escala: 1,
    });
  },
});
