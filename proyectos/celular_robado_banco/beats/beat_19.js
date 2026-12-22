// beat_19 — «IMEI Y DENUNCIA» · Acto 5: celular sellado IMEI BLOQUEADO + acta de denuncia firmándose con evidencia.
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
  dibujarSelloPapel,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarActaDenuncia(padre) {
  const g = grupoPapel(padre, 500, 600);
  sombraPapel(g, -138, -172, 276, 344, 18, 7, 9);
  svgEl('rect', { x: -138, y: -172, width: 276, height: 344, rx: 18, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 5.5 }, g);
  svgEl('rect', { x: -116, y: -148, width: 232, height: 42, rx: 10, fill: C_CEL.chasis }, g);
  textoSvg(g, 'DENUNCIA FORMAL', { x: 0, y: -120, fs: 19, color: C_CEL.blanco });
  for (let i = 0; i < 4; i += 1) {
    svgEl('rect', { x: -112, y: -86 + i * 36, width: 224 - i * 18, height: 14, rx: 6, fill: C_CEL.grisClaro }, g);
  }
  svgEl('line', { x1: -102, y1: 112, x2: 102, y2: 112, stroke: C_CEL.tinta, 'stroke-width': 3 }, g);
  textoSvg(g, 'FIRMA Y PRUEBAS', { x: 0, y: 136, fs: 15, color: C_CEL.chasis });
  const trazoFirma = svgEl('path', {
    d: 'M -86 102 Q -46 58 -18 96 T 42 84 T 88 94',
    fill: 'none',
    stroke: C_CEL.azul,
    'stroke-width': 5.5,
    'stroke-linecap': 'round',
    'stroke-dasharray': '220',
    'stroke-dashoffset': '220',
  }, g);
  return { g, trazoFirma };
}

export const beat19 = montarBeatPlanoSecuencia({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[19].fondo,
  velos: { color: C_CEL.indigoFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'IMEI Y DENUNCIA',
    palabraAcento: 'DENUNCIA',
    colorAcento: C_CEL.cian,
    relleno: C_CEL.blanco,
    trazoColor: '#050A14',
  },
  bomba: {
    texto: 'NO ES AUTOMÁTICO',
    fondo: C_CEL.ambar,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(19),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [0.3, -0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 19, { semilla: 1919 });

    // Smartphone apagado/bloqueado a la izquierda
    const gTel = grupoPapel(capas.heroe, 198, 600);
    dibujarSmartphone(gTel, { ancho: 190, alto: 332, estado: 'bloqueado', bordeColor: C_CEL.cian });

    // Sello IMEI BLOQUEADO sobre el equipo
    const gImei = grupoPapel(capas.frente, 200, 615);
    dibujarSelloPapel(gImei, { texto: 'IMEI BLOQUEADO', color: C_CEL.rojo, ancho: 274, alto: 78, fs: 24 });

    // Acta de denuncia formal a la derecha
    const acta = armarActaDenuncia(capas.heroe);

    // Sello CON PRUEBAS
    const gPruebas = grupoPapel(capas.frente, 500, 695);
    dibujarSelloPapel(gPruebas, { texto: 'CON PRUEBAS', color: C_CEL.cian, ancho: 248, alto: 74, fs: 24 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.cian, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gTel, gImei, acta, gPruebas, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: mezcla(60, 196, qIn),
      y: 600 + resp * 5,
      s: mezcla(0.78, 0.96, qIn),
      r: -3,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const qImei = llegadaConPeso(tramo(t, 1.35, 1.9, ease.lineal), 0.18);
    ponerGrupo(o.gImei, {
      x: 198 + Math.sin(t * 2.5) * 3,
      y: mezcla(380, 616, qImei),
      s: mezcla(1.6, 0.98, qImei),
      r: -12 + Math.sin(t * 2.2) * 1.6,
      op: tramo(t, 1.30, 1.48, ease.out),
    });

    const qActa = llegadaConPeso(tramo(t, 2.4, 3.05, ease.lineal), 0.14);
    ponerGrupo(o.acta.g, {
      x: mezcla(720, 502, qActa),
      y: 596 - resp * 5,
      s: mezcla(0.75, 0.96, qActa),
      r: 2,
      op: tramo(t, 2.35, 2.58, ease.out),
    });

    // Trazo progresivo de la firma en el acta (t = 3.2 -> 5.0 s)
    const qFirma = tramo(t, 3.2, 5.0, ease.inOut);
    o.acta.trazoFirma.setAttribute('stroke-dashoffset', (220 * (1 - qFirma)).toFixed(1));

    const qPr = llegadaConPeso(tramo(t, 6.2, 6.75, ease.lineal), 0.18);
    ponerGrupo(o.gPruebas, {
      x: 502,
      y: mezcla(460, 712, qPr),
      s: mezcla(1.5, 0.98, qPr),
      r: 8 + Math.sin(t * 2.8) * 1.8,
      op: tramo(t, 6.15, 6.35, ease.out),
    });

    o.anillo.poner(t, 6.45, { x: 502, y: 712, r0: 45, r1: 230, dur: 0.48, col: C_CEL.cian });
    o.fx.lineasImpacto(tramo(t, 6.45, 6.80, ease.out), { color: C_CEL.cian, opacidadMax: 0.32 });
  },
});
