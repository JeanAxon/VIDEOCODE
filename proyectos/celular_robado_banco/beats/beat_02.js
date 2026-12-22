// beat_02 — «PANTALLA ENCENDIDA» · Acto 1: pantalla activa -> abre correo -> códigos OTP drenan el dinero.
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
  dibujarSmartphone,
  dibujarSobreCorreo,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarChipOtp(padre, codigo) {
  const g = grupoPapel(padre, 360, 580);
  sombraPapel(g, -112, -30, 224, 60, 15, 5, 7);
  svgEl('rect', { x: -112, y: -30, width: 224, height: 60, rx: 15, fill: C_CEL.tinta, stroke: C_CEL.ambar, 'stroke-width': 4.5 }, g);
  textoSvg(g, `OTP ${codigo}`, { x: 0, y: 8, fs: 24, color: C_CEL.ambar, fuente: 'JetBrains Mono, monospace' });
  return g;
}

export const beat02 = montarBeatPlanoSecuencia({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[2].fondo,
  velos: { color: C_CEL.nocheFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PANTALLA ENCENDIDA',
    palabraAcento: 'ENCENDIDA',
    colorAcento: C_CEL.ambar,
    relleno: C_CEL.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'CORREO + OTP',
    fondo: C_CEL.ambar,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(2),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [-0.5, 0.5],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 2, { semilla: 202 });

    // Haz de luz de pantalla encendida en capa medio
    const gHaz = grupoPapel(capas.medio, 310, 585);
    svgEl('polygon', { points: '-90,-180 340,-280 340,260 -90,180', fill: C_CEL.ambar, opacity: '0.14' }, gHaz);
    svgEl('circle', { cx: 0, cy: 0, r: 215, fill: 'none', stroke: C_CEL.ambar, 'stroke-width': 3, 'stroke-dasharray': '12 10', opacity: '0.45' }, gHaz);

    // Smartphone con bandeja de correo abierta
    const gTel = grupoPapel(capas.heroe, 265, 592);
    dibujarSmartphone(gTel, {
      estado: 'correo',
      bordeColor: C_CEL.ambar,
      pantallaColor: '#131B2E',
    });

    // Sobre de correo + 3 códigos OTP saliendo hacia la derecha
    const gSobre = grupoPapel(capas.frente, 520, 470);
    dibujarSobreCorreo(gSobre, { color: C_CEL.papel, acento: C_CEL.rojo, etiqueta: '3', s: 0.86 });

    const otp1 = armarChipOtp(capas.frente, '482 910');
    const otp2 = armarChipOtp(capas.frente, '719 304');

    // Indicador de dinero saliendo
    const gSalida = grupoPapel(capas.frente, 505, 735);
    sombraPapel(gSalida, -124, -36, 248, 72, 16, 5, 7);
    svgEl('rect', { x: -124, y: -36, width: 248, height: 72, rx: 16, fill: '#3B0F17', stroke: C_CEL.rojo, 'stroke-width': 5 }, gSalida);
    textoSvg(gSalida, 'SALDO: $0', { x: 0, y: 11, fs: 30, color: C_CEL.blanco });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.ambar, grosor: 6 });
    return { amb, gHaz, gTel, gSobre, otp1, otp2, gSalida, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    const resp = respirarSutil(t, 2.4, 1);

    ponerGrupo(o.gHaz, {
      x: 275,
      y: 590,
      s: 0.95 + 0.06 * Math.sin(t * 2.6),
      op: 0.7 + 0.25 * Math.sin(t * 4),
    });

    ponerGrupo(o.gTel, {
      x: mezcla(135, 224, qIn),
      y: 598 + resp * 7,
      s: mezcla(0.82, 0.93, qIn),
      r: mezcla(-10, -2.5, qIn) + Math.sin(t * 2.1) * 1.8,
      op: tramo(t, 0.02, 0.24, ease.out),
    });

    const qSobre = llegadaConPeso(tramo(t, 1.8, 2.45, ease.lineal), 0.16);
    ponerGrupo(o.gSobre, {
      x: mezcla(320, 506, qSobre) + Math.sin(t * 3.0) * 6,
      y: mezcla(580, 458, qSobre) + Math.cos(t * 2.5) * 6,
      s: mezcla(0.35, 0.86, qSobre),
      r: mezcla(-16, 5, qSobre) + Math.sin(t * 3.4) * 3,
      op: tramo(t, 1.75, 1.98, ease.out),
    });

    const qO1 = llegadaConPeso(tramo(t, 3.2, 3.8, ease.lineal), 0.14);
    ponerGrupo(o.otp1, {
      x: mezcla(320, 504, qO1) + Math.sin(t * 3.8) * 5,
      y: 576 + Math.sin(t * 2.9) * 5,
      s: mezcla(0.4, 0.96, qO1),
      r: -2.5 + Math.sin(t * 2.2) * 1.8,
      op: tramo(t, 3.15, 3.35, ease.out),
    });

    const qO2 = llegadaConPeso(tramo(t, 4.35, 4.95, ease.lineal), 0.14);
    ponerGrupo(o.otp2, {
      x: mezcla(320, 504, qO2) + Math.cos(t * 3.4) * 5,
      y: 656 + Math.cos(t * 3.1) * 5,
      s: mezcla(0.4, 0.96, qO2),
      r: 2.5 + Math.cos(t * 2.6) * 1.8,
      op: tramo(t, 4.30, 4.50, ease.out),
    });

    const qSal = llegadaConPeso(tramo(t, 5.5, 6.1, ease.lineal), 0.16);
    ponerGrupo(o.gSalida, {
      x: 504,
      y: mezcla(835, 748, qSal) + Math.sin(t * 4.5) * 4,
      s: mezcla(0.5, 1.0, qSal) * (1 + 0.03 * Math.sin(t * 7)),
      op: tramo(t, 5.45, 5.65, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 515, y: 592, r0: 45, r1: 225, dur: 0.48, col: C_CEL.ambar });
  },
});
