// beat_14 — «RUTA IPHONE Y ANDROID» · Acto 4: dos smartphones lado a lado con interruptor físico PIN SIM activándose.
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
  dibujarInterruptor,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarTelefonoRuta(padre, marca, pasos, color) {
  const g = grupoPapel(padre, 200, 600);
  sombraPapel(g, -138, -210, 276, 420, 32, 8, 10);
  svgEl('rect', { x: -138, y: -210, width: 276, height: 420, rx: 32, fill: C_CEL.chasis, stroke: color, 'stroke-width': 5.5 }, g);
  svgEl('rect', { x: -124, y: -196, width: 248, height: 392, rx: 24, fill: '#0A1C19' }, g);
  svgEl('rect', { x: -32, y: -186, width: 64, height: 11, rx: 5, fill: '#050810' }, g);

  svgEl('rect', { x: -108, y: -162, width: 216, height: 42, rx: 12, fill: color }, g);
  textoSvg(g, marca, { x: 0, y: -134, fs: 24, color: C_CEL.tinta });

  pasos.forEach((p, i) => {
    const py = -102 + i * 68;
    svgEl('rect', { x: -108, y: py, width: 216, height: 54, rx: 12, fill: 'rgba(255,255,255,0.07)', stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 2 }, g);
    textoSvg(g, p, { x: 0, y: py + 34, fs: 19, color: C_CEL.blanco });
  });

  const gSw = svgEl('g', { transform: 'translate(0, 140)' }, g);
  const sw = dibujarInterruptor(gSw, { colorOn: C_CEL.verde, ancho: 128, alto: 60 });
  return { g, sw };
}

export const beat14 = montarBeatPlanoSecuencia({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[14].fondo,
  velos: { color: C_CEL.esmeraldaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'RUTA IPHONE Y ANDROID',
    palabraAcento: 'IPHONE Y ANDROID',
    colorAcento: C_CEL.menta,
    relleno: C_CEL.blanco,
    trazoColor: '#04100C',
  },
  bomba: {
    texto: 'ACTIVA EL PIN',
    fondo: C_CEL.menta,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(14),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.06],
      rot: [-0.3, 0.3],
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 14, { semilla: 1414 });

    const telIos = armarTelefonoRuta(capas.heroe, 'iPHONE', ['1. Ajustes', '2. Datos móviles', '3. PIN de la SIM'], C_CEL.cian);
    const telAnd = armarTelefonoRuta(capas.heroe, 'ANDROID', ['1. Ajustes', '2. Seguridad', '3. Bloqueo SIM'], C_CEL.verde);

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 6 });
    return { amb, telIos, telAnd, anillo };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qIos = llegadaConPeso(tramo(t, 0.1, 0.7, ease.lineal), 0.14);
    ponerGrupo(o.telIos.g, {
      x: mezcla(60, 198, qIos),
      y: 602 + resp * 5,
      s: mezcla(0.75, 0.95, qIos),
      r: -2 + Math.sin(t * 2.0) * 1.2,
      op: tramo(t, 0.02, 0.25, ease.out),
    });
    o.telIos.sw.actualizar(tramo(t, 2.4, 3.0, ease.inOut));

    const qAnd = llegadaConPeso(tramo(t, 4.1, 4.75, ease.lineal), 0.14);
    ponerGrupo(o.telAnd.g, {
      x: mezcla(660, 522, qAnd),
      y: 602 - resp * 5,
      s: mezcla(0.75, 0.95, qAnd),
      r: 2 + Math.cos(t * 2.1) * 1.2,
      op: tramo(t, 4.05, 4.28, ease.out),
    });
    o.telAnd.sw.actualizar(tramo(t, 6.4, 7.0, ease.inOut));

    o.anillo.poner(t, 2.75, { x: 198, y: 735, r0: 30, r1: 170, dur: 0.45, col: C_CEL.cian });
    o.anillo.poner(t, 6.75, { x: 522, y: 735, r0: 30, r1: 170, dur: 0.45, col: C_CEL.verde });
  },
});
