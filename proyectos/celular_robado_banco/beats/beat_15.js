// beat_15 — «CANDADO 2: NOTIFICACIONES» · Acto 4: cortina editorial baja sobre el código SMS y lo oculta en pantalla bloqueada.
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
  dibujarInterruptor,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

export const beat15 = montarBeatPlanoSecuencia({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[15].fondo,
  velos: { color: C_CEL.esmeraldaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CANDADO 2: NOTIFICACIONES',
    palabraAcento: 'NOTIFICACIONES',
    colorAcento: C_CEL.verde,
    relleno: C_CEL.blanco,
    trazoColor: '#04100C',
  },
  bomba: {
    texto: 'CONTENIDO OCULTO',
    fondo: C_CEL.verde,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(15),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [0.3, -0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 15, { semilla: 1515 });

    // Smartphone bloqueado al centro
    const gTel = grupoPapel(capas.heroe, 360, 588);
    dibujarSmartphone(gTel, { ancho: 248, alto: 428, estado: 'bloqueado', bordeColor: C_CEL.verde });

    // Tarjeta de notificación expuesta (roja) que será tapada por la persiana verde
    const gExp = grupoPapel(capas.frente, 360, 610);
    sombraPapel(gExp, -238, -62, 476, 124, 22, 6, 8);
    svgEl('rect', { x: -238, y: -62, width: 476, height: 124, rx: 22, fill: C_CEL.papel, stroke: C_CEL.rojo, 'stroke-width': 5.5 }, gExp);
    textoSvg(gExp, 'SMS BANCO (EXPUESTO)', { x: 0, y: -22, fs: 19, color: C_CEL.rojo });
    textoSvg(gExp, '482 910', { x: 0, y: 36, fs: 48, color: C_CEL.tinta, fuente: 'JetBrains Mono, monospace' });

    // Persiana verde editorial que cubre el código
    const gOculto = grupoPapel(capas.frente, 360, 610);
    sombraPapel(gOculto, -238, -62, 476, 124, 22, 6, 8);
    svgEl('rect', { x: -238, y: -62, width: 476, height: 124, rx: 22, fill: '#0C2B21', stroke: C_CEL.verde, 'stroke-width': 6 }, gOculto);
    textoSvg(gOculto, '1 MENSAJE NUEVO', { x: 0, y: -14, fs: 22, color: C_CEL.verdeClaro });
    textoSvg(gOculto, 'CONTENIDO OCULTO', { x: 0, y: 32, fs: 28, color: C_CEL.blanco, fuente: 'JetBrains Mono, monospace' });

    // Interruptor inferior + etiqueta iOS/Android
    const gCtrl = grupoPapel(capas.frente, 360, 755);
    const sw = dibujarInterruptor(gCtrl, { colorOn: C_CEL.verde, ancho: 132, alto: 60 });
    textoSvg(gCtrl, 'iOS: Si desbloqueaste  ·  Android: Ocultar', { x: 0, y: 54, fs: 18, color: C_CEL.grisClaro });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gTel, gExp, gOculto, gCtrl, sw, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.4, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: 360,
      y: 585 + resp * 5,
      s: mezcla(0.84, 0.95, qIn),
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    // Interruptor se activa en t = 4.6 s y baja la persiana verde
    const qSw = tramo(t, 4.4, 5.1, ease.inOut);
    o.sw.actualizar(qSw);
    ponerGrupo(o.gCtrl, { x: 360, y: 748 + Math.sin(t * 2.5) * 3, op: tramo(t, 1.2, 1.6, ease.out) });

    ponerGrupo(o.gExp, {
      x: 360,
      y: 604 + Math.sin(t * 2.8) * 4,
      s: 0.96,
      op: tramo(t, 0.5, 0.9, ease.out) * (1 - tramo(t, 4.9, 5.25, ease.out)),
    });

    const qOc = llegadaConPeso(tramo(t, 4.75, 5.4, ease.lineal), 0.16);
    ponerGrupo(o.gOculto, {
      x: 360 + Math.sin(t * 3.0) * 4,
      y: mezcla(460, 604, qOc),
      s: mezcla(0.75, 0.98, qOc) * (1 + 0.02 * Math.sin(t * 5)),
      op: tramo(t, 4.7, 4.92, ease.out),
    });

    o.anillo.poner(t, 5.1, { x: 360, y: 604, r0: 60, r1: 270, dur: 0.5, col: C_CEL.verde });
    o.fx.lineasImpacto(tramo(t, 5.1, 5.45, ease.out), { color: C_CEL.verde, opacidadMax: 0.34 });
  },
});
