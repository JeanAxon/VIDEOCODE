// beat_06 — «CADENA EN 2 PASOS» · Acto 2: escena física editorial (teléfono abierto -> correo -> llave maestra abriendo candado).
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
  textoSvg,
  svgEl,
  dibujarSmartphone,
  dibujarSobreCorreo,
  dibujarLlaveEditorial,
  dibujarCandadoEscudo,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

export const beat06 = montarBeatPlanoSecuencia({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[6].fondo,
  velos: { color: C_CEL.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CADENA EN 2 PASOS',
    palabraAcento: '2 PASOS',
    colorAcento: C_CEL.coral,
    relleno: C_CEL.blanco,
    trazoColor: '#040914',
  },
  bomba: {
    texto: 'CLAVE CAMBIADA',
    fondo: C_CEL.coral,
    color: C_CEL.blanco,
  },
  transicion: transicionBeatNumero(6),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [-0.4, 0.5],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 6, { semilla: 606 });

    // Flecha editorial curva en capa medio conectando teléfono -> correo -> candado
    const gRuta = grupoPapel(capas.medio, 360, 595);
    svgEl('path', {
      d: 'M -150 -35 Q 0 -135 140 -45',
      fill: 'none',
      stroke: C_CEL.ambar,
      'stroke-width': 7,
      'stroke-dasharray': '14 10',
      'stroke-linecap': 'round',
    }, gRuta);
    svgEl('path', {
      d: 'M 155 45 Q 60 155 -20 130',
      fill: 'none',
      stroke: C_CEL.coral,
      'stroke-width': 7,
      'stroke-dasharray': '14 10',
      'stroke-linecap': 'round',
    }, gRuta);

    // Paso 1 físico: smartphone con bandeja abierta a la izquierda
    const gTel = grupoPapel(capas.heroe, 200, 565);
    dibujarSmartphone(gTel, {
      ancho: 186,
      alto: 318,
      estado: 'correo',
      bordeColor: C_CEL.ambar,
    });
    textoSvg(gTel, '1. MENSAJES', { x: 0, y: 196, fs: 23, color: C_CEL.ambar });

    // Paso 2 físico: sobre de recuperación de contraseña a la derecha
    const gSobre = grupoPapel(capas.heroe, 520, 520);
    dibujarSobreCorreo(gSobre, { color: C_CEL.papel, acento: C_CEL.coral, etiqueta: 'KEY', s: 0.92 });
    textoSvg(gSobre, '2. NUEVA CLAVE', { x: 0, y: 108, fs: 22, color: C_CEL.papel });

    // Llave dorada entrando al candado abierto en la zona inferior
    const gCand = grupoPapel(capas.frente, 470, 725);
    dibujarCandadoEscudo(gCand, { color: C_CEL.coral, s: 0.86, abierto: true });

    const gLlave = grupoPapel(capas.frente, 340, 725);
    dibujarLlaveEditorial(gLlave, { color: C_CEL.oro, s: 0.78 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.coral, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gRuta, gTel, gSobre, gCand, gLlave, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.4, 1);

    const qTel = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: mezcla(80, 198, qTel),
      y: 572 + resp * 6,
      s: mezcla(0.78, 0.95, qTel),
      r: -4 + Math.sin(t * 2.0) * 1.6,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const qRuta = tramo(t, 1.5, 2.5, ease.out);
    ponerGrupo(o.gRuta, { x: 360, y: 595, s: mezcla(0.85, 1.0, qRuta), op: qRuta });

    const qSobre = llegadaConPeso(tramo(t, 2.1, 2.75, ease.lineal), 0.16);
    ponerGrupo(o.gSobre, {
      x: mezcla(680, 515, qSobre) + Math.sin(t * 2.6) * 5,
      y: 505 + Math.cos(t * 2.4) * 6,
      s: mezcla(0.45, 0.96, qSobre),
      r: 5 + Math.sin(t * 2.8) * 3,
      op: tramo(t, 2.05, 2.28, ease.out),
    });

    const tLlave = 5.4;
    const qCand = llegadaConPeso(tramo(t, 4.1, 4.7, ease.lineal), 0.15);
    ponerGrupo(o.gCand, {
      x: 505,
      y: mezcla(840, 720, qCand) + Math.sin(t * 3.0) * 4,
      s: mezcla(0.45, 0.92, qCand),
      r: Math.sin(t * 3.4) * 4,
      op: tramo(t, 4.05, 4.25, ease.out),
    });

    const qLlav = llegadaConPeso(tramo(t, tLlave - 0.5, tLlave + 0.25, ease.lineal), 0.16);
    ponerGrupo(o.gLlave, {
      x: mezcla(235, 392, qLlav) + Math.sin(t * 4.5) * 4,
      y: 722 + Math.cos(t * 3.8) * 4,
      s: mezcla(0.5, 0.92, qLlav),
      r: mezcla(-18, 12, tramo(t, tLlave, duracion, ease.inOut)),
      op: tramo(t, tLlave - 0.5, tLlave - 0.25, ease.out),
    });

    o.anillo.poner(t, tLlave, { x: 480, y: 720, r0: 50, r1: 240, dur: 0.5, col: C_CEL.coral });
    o.fx.lineasImpacto(tramo(t, tLlave, tLlave + 0.35, ease.out), { color: C_CEL.coral, opacidadMax: 0.36 });
  },
});
