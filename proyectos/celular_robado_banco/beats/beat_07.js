// beat_07 — «PRÉSTAMO EN 2 TOQUES» · Acto 2: ahorros en $0 -> 2 toques a botón préstamo -> deuda cae con peso.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  respirarSutil,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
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
  dibujarSmartphone,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarBotonPrestamo(padre) {
  const g = grupoPapel(padre, 490, 520);
  sombraPapel(g, -138, -54, 276, 108, 22, 7, 9);
  svgEl('rect', { x: -138, y: -54, width: 276, height: 108, rx: 22, fill: C_CEL.rojo, stroke: C_CEL.papel, 'stroke-width': 5.5 }, g);
  textoSvg(g, 'PRÉSTAMO', { x: 0, y: -8, fs: 30, color: C_CEL.blanco });
  textoSvg(g, 'PREAPROBADO', { x: 0, y: 28, fs: 21, color: C_CEL.ambarClaro, fuente: 'JetBrains Mono, monospace' });
  return g;
}

function armarPagareDeuda(padre, monto) {
  const g = grupoPapel(padre, 490, 700);
  sombraPapel(g, -135, -48, 270, 96, 16, 6, 8);
  svgEl('rect', { x: -135, y: -48, width: 270, height: 96, rx: 16, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 5.5 }, g);
  svgEl('rect', { x: -135, y: -48, width: 270, height: 28, rx: 12, fill: C_CEL.rojo }, g);
  textoSvg(g, 'DEUDA NUEVA', { x: 0, y: -28, fs: 15, color: C_CEL.blanco });
  textoSvg(g, monto, { x: 0, y: 28, fs: 36, color: C_CEL.rojo, fuente: 'JetBrains Mono, monospace' });
  return g;
}

export const beat07 = montarBeatPlanoSecuencia({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[7].fondo,
  velos: { color: C_CEL.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PRÉSTAMO EN 2 TOQUES',
    palabraAcento: '2 TOQUES',
    colorAcento: C_CEL.rojo,
    relleno: C_CEL.blanco,
    trazoColor: '#040914',
  },
  bomba: {
    texto: 'DEUDA AJENA',
    fondo: C_CEL.rojo,
    color: C_CEL.blanco,
  },
  transicion: transicionBeatNumero(7),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.09],
      rot: [0.4, -0.5],
      punch: [
        { t: 3.8, amp: 0.06 },
        { t: tBomba, amp: 0.09 },
      ],
      sacudidas: [[5.6, 0.16, 9]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 7, { semilla: 707 });

    // Smartphone vacío a la izquierda
    const gTel = grupoPapel(capas.heroe, 215, 590);
    dibujarSmartphone(gTel, {
      ancho: 204,
      alto: 356,
      estado: 'app',
      saldoTexto: '$0',
      etiquetaTop: 'AHORROS',
      colorAcento: C_CEL.rojo,
    });

    // Botón gigante de préstamo preaprobado + dedo/cursor tocando 2 veces
    const gBtn = armarBotonPrestamo(capas.heroe);
    const gToque = grupoPapel(capas.frente, 530, 560);
    svgEl('circle', { cx: 0, cy: 0, r: 24, fill: C_CEL.ambar, opacity: '0.85', stroke: C_CEL.tinta, 'stroke-width': 4 }, gToque);
    textoSvg(gToque, '2x', { x: 0, y: 9, fs: 22, color: C_CEL.tinta });

    // Pagaré de deuda cayendo con peso
    const gDeuda = armarPagareDeuda(capas.frente, '-$12,000');

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gTel, gBtn, gToque, gDeuda, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qTel = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: mezcla(80, 206, qTel),
      y: 594 + resp * 6,
      s: mezcla(0.8, 0.95, qTel),
      r: -3 + Math.sin(t * 2.2) * 1.6,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    // Dos pulsaciones reales sobre el botón (t = 3.55 s y t = 4.35 s)
    const tap1 = Math.sin(tramo(t, 3.45, 3.85, ease.inOut) * Math.PI);
    const tap2 = Math.sin(tramo(t, 4.25, 4.65, ease.inOut) * Math.PI);
    const escalaTap = 1 - 0.14 * Math.max(tap1, tap2);

    const qBtn = llegadaConPeso(tramo(t, 2.3, 2.95, ease.lineal), 0.15);
    ponerGrupo(o.gBtn, {
      x: mezcla(760, 495, qBtn),
      y: 512 + resp * 5,
      s: mezcla(0.5, 0.96, qBtn) * escalaTap,
      r: 3 + Math.sin(t * 2.8) * 2,
      op: tramo(t, 2.25, 2.48, ease.out),
    });

    ponerGrupo(o.gToque, {
      x: 565 + Math.sin(t * 5) * 4,
      y: 558 + (tap1 + tap2) * 10,
      s: 0.95 + 0.18 * Math.max(tap1, tap2),
      op: tramo(t, 3.2, 3.45, ease.out),
    });

    const tDeuda = 5.55;
    const qD = llegadaConPeso(tramo(t, tDeuda - 0.25, tDeuda + 0.25, ease.lineal), 0.18);
    ponerGrupo(o.gDeuda, {
      x: 495 + Math.sin(t * 3.5) * 4,
      y: mezcla(290, 705, qD),
      s: mezcla(1.35, 1.0, qD),
      r: -5 + Math.sin(t * 3.0) * 2.5,
      op: tramo(t, tDeuda - 0.25, tDeuda - 0.08, ease.out),
    });

    o.anillo.poner(t, tDeuda, { x: 495, y: 705, r0: 55, r1: 250, dur: 0.5, col: C_CEL.rojo });
    o.fx.lineasImpacto(tramo(t, tDeuda, tDeuda + 0.35, ease.out), { color: C_CEL.rojo, opacidadMax: 0.38 });
  },
});
