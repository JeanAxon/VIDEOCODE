// beat_10 — «CÓDIGO EN PANTALLA» · Acto 3: pantalla bloqueada con candado cerrado, pero SMS gigante expone 482 910.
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
  dibujarCandadoEscudo,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarNotifGigante(padre) {
  const g = grupoPapel(padre, 360, 625);
  sombraPapel(g, -258, -76, 516, 152, 24, 8, 10);
  svgEl('rect', { x: -258, y: -76, width: 516, height: 152, rx: 24, fill: C_CEL.papel, stroke: C_CEL.carmesi, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -258, y: -76, width: 516, height: 42, rx: 18, fill: C_CEL.carmesi }, g);
  textoSvg(g, 'MENSAJE BANCO · AHORA', { x: -230, y: -49, fs: 18, color: C_CEL.blanco, ancla: 'start' });
  textoSvg(g, 'TU CÓDIGO DE ACCESO:', { x: 0, y: -6, fs: 19, color: C_CEL.chasis });
  const txtDig = textoSvg(g, '482 910', { x: 0, y: 52, fs: 54, color: C_CEL.tinta, fuente: 'JetBrains Mono, monospace' });
  return { g, txtDig };
}

export const beat10 = montarBeatPlanoSecuencia({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[10].fondo,
  velos: { color: C_CEL.borgonaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CÓDIGO EN PANTALLA',
    palabraAcento: 'PANTALLA',
    colorAcento: C_CEL.ambar,
    relleno: C_CEL.blanco,
    trazoColor: '#0A050A',
  },
  bomba: {
    texto: 'VISIBLE SIN CLAVE',
    fondo: C_CEL.ambar,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(10),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.09],
      rot: [-0.3, 0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 10, { semilla: 1010 });

    // Smartphone bloqueado centrado detrás
    const gTel = grupoPapel(capas.heroe, 360, 588);
    dibujarSmartphone(gTel, { ancho: 256, alto: 438, estado: 'bloqueado', bordeColor: C_CEL.ambar });

    // Candado cerrado arriba del reloj (ironía visual)
    const gCand = grupoPapel(capas.heroe, 360, 442);
    dibujarCandadoEscudo(gCand, { color: C_CEL.verde, s: 0.62, abierto: false });

    // Notificación gigante saliendo de la pantalla bloqueada
    const notif = armarNotifGigante(capas.frente);

    // Lupa editorial resaltando los 6 dígitos
    const gLupa = grupoPapel(capas.frente, 535, 675);
    svgEl('line', { x1: 42, y1: 42, x2: 96, y2: 96, stroke: C_CEL.ambar, 'stroke-width': 16, 'stroke-linecap': 'round' }, gLupa);
    svgEl('circle', { cx: 0, cy: 0, r: 58, fill: 'rgba(255,176,32,0.16)', stroke: C_CEL.ambar, 'stroke-width': 8 }, gLupa);

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.ambar, grosor: 7 });
    return { amb, gTel, gCand, notif, gLupa, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: 360,
      y: 590 + resp * 6,
      s: mezcla(0.84, 0.96, qIn),
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    ponerGrupo(o.gCand, { x: 360, y: 446 + resp * 6, s: 0.94, op: tramo(t, 0.1, 0.35, ease.out) });

    // Notificación cae con pop en t = 2.6 s
    const qNot = llegadaConPeso(tramo(t, 2.5, 3.15, ease.lineal), 0.18);
    ponerGrupo(o.notif.g, {
      x: 360 + Math.sin(t * 3.4) * 4,
      y: mezcla(460, 646, qNot),
      s: mezcla(0.35, 0.98, qNot) * (1 + 0.025 * Math.sin(t * 6.5)),
      r: -2 + Math.sin(t * 2.5) * 1.6,
      op: tramo(t, 2.45, 2.68, ease.out),
    });

    // Lupa recorriendo los 6 dígitos en Fase C (movimiento continuo)
    const qLupa = llegadaConPeso(tramo(t, 4.1, 4.75, ease.lineal), 0.15);
    ponerGrupo(o.gLupa, {
      x: mezcla(620, 360, qLupa) + Math.sin(t * 2.6) * 95,
      y: 678 + Math.cos(t * 2.6) * 18,
      s: mezcla(0.5, 1.0, qLupa),
      op: tramo(t, 4.05, 4.30, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 646, r0: 60, r1: 270, dur: 0.5, col: C_CEL.ambar });
  },
});
