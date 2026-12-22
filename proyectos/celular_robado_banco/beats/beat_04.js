// beat_04 — «¿POR QUÉ RECHAZAN?» · Acto 2: radar bancario valida celular autorizado + código SMS.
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
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarBadgeVerificacion(padre, titulo, sub, color) {
  const g = grupoPapel(padre, 360, 580);
  sombraPapel(g, -225, -42, 450, 84, 18, 6, 8);
  svgEl('rect', { x: -225, y: -42, width: 450, height: 84, rx: 18, fill: '#0F223B', stroke: color, 'stroke-width': 4.5 }, g);
  svgEl('circle', { cx: -178, cy: 0, r: 22, fill: color }, g);
  svgEl('polyline', {
    points: '-189,0 -181,9 -166,-9',
    fill: 'none',
    stroke: C_CEL.tinta,
    'stroke-width': 5.5,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }, g);
  textoSvg(g, titulo, { x: -140, y: -6, fs: 22, color: C_CEL.blanco, ancla: 'start' });
  textoSvg(g, sub, { x: -140, y: 24, fs: 18, color: C_CEL.cianClaro, ancla: 'start', fuente: 'JetBrains Mono, monospace' });
  return g;
}

export const beat04 = montarBeatPlanoSecuencia({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[4].fondo,
  velos: { color: C_CEL.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿POR QUÉ RECHAZAN?',
    palabraAcento: 'RECHAZAN?',
    colorAcento: C_CEL.cian,
    relleno: C_CEL.blanco,
    trazoColor: '#040914',
  },
  bomba: {
    texto: 'EQUIPO + SMS OK',
    fondo: C_CEL.cian,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(4),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [-0.4, 0.4],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 4, { semilla: 404 });

    // Aguja de radar rotatoria en capa medio
    const gRadar = grupoPapel(capas.medio, 360, 560);
    svgEl('path', { d: 'M 0 0 L 0 -240 A 240 240 0 0 1 180 -160 Z', fill: C_CEL.cian, opacity: '0.18' }, gRadar);

    // Smartphone escaneado arriba-centro
    const gTel = grupoPapel(capas.heroe, 360, 495);
    dibujarSmartphone(gTel, {
      ancho: 196,
      alto: 332,
      estado: 'app',
      saldoTexto: 'OK',
      etiquetaTop: 'SESIÓN ACTIVA',
      colorAcento: C_CEL.cian,
    });

    // Badges de validación del banco
    const b1 = armarBadgeVerificacion(capas.frente, 'CELULAR AUTORIZADO', 'ID: TU DISPOSITIVO', C_CEL.verde);
    const b2 = armarBadgeVerificacion(capas.frente, 'CÓDIGO SMS VÁLIDO', 'OTP CONFIRMADO', C_CEL.cian);

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.cian, grosor: 6 });
    return { amb, gRadar, gTel, b1, b2, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const qIn = llegadaConPeso(tramo(t, 0.06, 0.62, ease.lineal), 0.14);
    const resp = respirarSutil(t, 2.3, 1);

    ponerGrupo(o.gRadar, { x: 360, y: 550, r: (t * 72) % 360, op: 0.9 });

    ponerGrupo(o.gTel, {
      x: 360,
      y: mezcla(465, 520, qIn) + resp * 5,
      s: mezcla(0.76, 0.84, qIn),
      r: Math.sin(t * 2.0) * 1.8,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const qB1 = llegadaConPeso(tramo(t, 2.0, 2.65, ease.lineal), 0.14);
    ponerGrupo(o.b1, {
      x: mezcla(760, 360, qB1) + Math.sin(t * 2.6) * 4,
      y: 676,
      s: mezcla(0.7, 0.96, qB1),
      op: tramo(t, 1.95, 2.18, ease.out),
    });

    const qB2 = llegadaConPeso(tramo(t, 3.85, 4.45, ease.lineal), 0.14);
    ponerGrupo(o.b2, {
      x: mezcla(-100, 360, qB2) + Math.cos(t * 2.8) * 4,
      y: 768,
      s: mezcla(0.7, 0.96, qB2),
      op: tramo(t, 3.80, 4.02, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 500, r0: 55, r1: 245, dur: 0.5, col: C_CEL.cian });
  },
});
