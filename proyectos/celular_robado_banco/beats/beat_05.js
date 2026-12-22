// beat_05 — «TODO PARECE TUYO» · Acto 2: consola del banco sin hackeo + sello APROBADO POR TI.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  respirarSutil,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CEL,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCelular,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarSelloPapel,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarConsolaBanco(padre) {
  const g = grupoPapel(padre, 360, 565);
  sombraPapel(g, -260, -170, 520, 340, 24, 9, 11);
  svgEl('rect', { x: -260, y: -170, width: 520, height: 340, rx: 24, fill: '#0D1E36', stroke: C_CEL.cian, 'stroke-width': 5 }, g);
  svgEl('rect', { x: -260, y: -170, width: 520, height: 54, rx: 22, fill: '#152F52' }, g);
  svgEl('circle', { cx: -222, cy: -143, r: 9, fill: C_CEL.rojo }, g);
  svgEl('circle', { cx: -194, cy: -143, r: 9, fill: C_CEL.ambar }, g);
  svgEl('circle', { cx: -166, cy: -143, r: 9, fill: C_CEL.verde }, g);
  textoSvg(g, 'REGISTRO BANCARIO', { x: 24, y: -135, fs: 21, color: C_CEL.cianClaro, fuente: 'JetBrains Mono, monospace' });

  const filas = [
    ['HACKEO EXTERNO', 'NO DETECTADO'],
    ['FALLA DE RED', 'NINGUNA'],
    ['TITULAR EN SESIÓN', 'CONFIRMADO'],
  ];
  const leds = [];
  filas.forEach(([izq, der], i) => {
    const fy = -82 + i * 74;
    svgEl('rect', { x: -232, y: fy, width: 464, height: 56, rx: 14, fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(56,189,248,0.28)', 'stroke-width': 2 }, g);
    const led = svgEl('circle', { cx: -202, cy: fy + 28, r: 10, fill: C_CEL.verde }, g);
    leds.push(led);
    textoSvg(g, izq, { x: -176, y: fy + 35, fs: 20, color: C_CEL.blanco, ancla: 'start' });
    textoSvg(g, der, { x: 214, y: fy + 35, fs: 19, color: C_CEL.verdeClaro, ancla: 'end', fuente: 'JetBrains Mono, monospace' });
  });
  return { g, leds };
}

export const beat05 = montarBeatPlanoSecuencia({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[5].fondo,
  velos: { color: C_CEL.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'TODO PARECE TUYO',
    palabraAcento: 'TUYO',
    colorAcento: C_CEL.verde,
    relleno: C_CEL.blanco,
    trazoColor: '#040914',
  },
  bomba: {
    texto: 'SIN HACKEO',
    fondo: C_CEL.verde,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(5),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.06],
      rot: [0.3, -0.4],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 5, { semilla: 505 });
    const consola = armarConsolaBanco(capas.heroe);

    // Barra escáner viva pasando por la consola
    const gScan = grupoPapel(capas.frente, 360, 565);
    svgEl('rect', { x: -245, y: -4, width: 490, height: 8, rx: 4, fill: C_CEL.verde, opacity: '0.55' }, gScan);

    // Sello APROBADO POR TI
    const gSello = grupoPapel(capas.frente, 360, 725);
    dibujarSelloPapel(gSello, { texto: 'APROBADO POR TI', color: C_CEL.verde, ancho: 430, alto: 92 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 6 });
    return { amb, consola, gScan, gSello, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    const resp = respirarSutil(t, 2.4, 1);

    ponerGrupo(o.consola.g, {
      x: 360,
      y: mezcla(660, 558, qIn) + resp * 6,
      s: mezcla(0.84, 1.0, qIn),
      r: Math.sin(t * 1.8) * 1.2,
      op: tramo(t, 0.02, 0.24, ease.out),
    });

    o.consola.leds.forEach((led, idx) => {
      const p = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.2 + idx * 1.3));
      led.setAttribute('opacity', p.toFixed(2));
    });

    const scanY = 460 + ((t * 95) % 235);
    ponerGrupo(o.gScan, { x: 360, y: scanY, op: 0.72 });

    const qSello = llegadaConPeso(tramo(t, 4.45, 5.0, ease.lineal), 0.16);
    ponerGrupo(o.gSello, {
      x: 360 + Math.sin(t * 3.1) * 4,
      y: mezcla(860, 742, qSello),
      s: mezcla(1.45, 0.98, qSello) * (1 + 0.025 * Math.sin(t * 5.5)),
      r: -5 + Math.sin(t * 2.5) * 1.8,
      op: tramo(t, 4.40, 4.60, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 60, r1: 250, dur: 0.5, col: C_CEL.verde });
  },
});
