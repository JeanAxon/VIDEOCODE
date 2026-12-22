// beat_09 — «SIM SIN CANDADO» · Acto 3: macro chip SIM sin PIN + compuertas metálicas abriéndose + fuga de SMS.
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
  dibujarTarjetaSim,
  dibujarCandadoEscudo,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarBurbujaSms(padre, texto) {
  const g = grupoPapel(padre, 360, 580);
  sombraPapel(g, -90, -28, 180, 56, 26, 4, 6);
  svgEl('rect', { x: -90, y: -28, width: 180, height: 56, rx: 26, fill: C_CEL.carmesi, stroke: C_CEL.papel, 'stroke-width': 4 }, g);
  textoSvg(g, texto, { x: 0, y: 8, fs: 22, color: C_CEL.blanco, fuente: 'JetBrains Mono, monospace' });
  return g;
}

export const beat09 = montarBeatPlanoSecuencia({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[9].fondo,
  velos: { color: C_CEL.borgonaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'SIM SIN CANDADO',
    palabraAcento: 'SIN CANDADO',
    colorAcento: C_CEL.carmesi,
    relleno: C_CEL.blanco,
    trazoColor: '#0A050A',
  },
  bomba: {
    texto: 'BANCO ABIERTO',
    fondo: C_CEL.carmesi,
    color: C_CEL.blanco,
  },
  transicion: transicionBeatNumero(9),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.08],
      rot: [0.3, -0.5],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 9, { semilla: 909 });

    // Compuertas metálicas abriéndose detrás del chip en capa medio
    const gPuertaIzq = grupoPapel(capas.medio, 260, 595);
    svgEl('rect', { x: -120, y: -180, width: 240, height: 360, rx: 16, fill: '#261321', stroke: C_CEL.carmesi, 'stroke-width': 5 }, gPuertaIzq);
    svgEl('line', { x1: 85, y1: -140, x2: 85, y2: 140, stroke: C_CEL.oro, 'stroke-width': 8, 'stroke-linecap': 'round' }, gPuertaIzq);

    const gPuertaDer = grupoPapel(capas.medio, 460, 595);
    svgEl('rect', { x: -120, y: -180, width: 240, height: 360, rx: 16, fill: '#261321', stroke: C_CEL.carmesi, 'stroke-width': 5 }, gPuertaDer);
    svgEl('line', { x1: -85, y1: -140, x2: -85, y2: 140, stroke: C_CEL.oro, 'stroke-width': 8, 'stroke-linecap': 'round' }, gPuertaDer);

    // Chip SIM gigante al centro
    const gSim = grupoPapel(capas.heroe, 360, 595);
    dibujarTarjetaSim(gSim, { color: C_CEL.oro, s: 1.55, bloqueada: false });

    // Candado abierto rojo desprendiéndose
    const gCand = grupoPapel(capas.frente, 470, 480);
    dibujarCandadoEscudo(gCand, { color: C_CEL.carmesi, s: 0.92, abierto: true });

    // Burbujas de SMS fugándose
    const b1 = armarBurbujaSms(capas.frente, 'SMS 482');
    const b2 = armarBurbujaSms(capas.frente, 'SMS 910');
    const b3 = armarBurbujaSms(capas.frente, 'ACCESO OK');

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.carmesi, grosor: 7 });
    return { amb, gPuertaIzq, gPuertaDer, gSim, gCand, b1, b2, b3, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.2, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gSim, {
      x: 360,
      y: 595 + resp * 7,
      s: mezcla(0.7, 1.0, qIn),
      r: Math.sin(t * 2.4) * 3.5,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    // Compuertas abriéndose desde t = 2.6 s
    const qAbre = tramo(t, 2.6, 4.4, ease.inOut);
    ponerGrupo(o.gPuertaIzq, { x: mezcla(255, 118, qAbre), y: 595, op: 0.9 });
    ponerGrupo(o.gPuertaDer, { x: mezcla(465, 602, qAbre), y: 595, op: 0.9 });

    ponerGrupo(o.gCand, {
      x: mezcla(440, 525, qAbre) + Math.sin(t * 3.5) * 6,
      y: mezcla(510, 445, qAbre) + Math.cos(t * 3.2) * 6,
      s: 0.96,
      r: mezcla(0, 18, qAbre) + Math.sin(t * 4) * 4,
      op: tramo(t, 0.9, 1.2, ease.out),
    });

    const qB1 = tramo(t, 3.2, 4.2, ease.out);
    ponerGrupo(o.b1, { x: mezcla(360, 175, qB1) + Math.sin(t * 3.4) * 6, y: 475 + Math.cos(t * 3) * 6, s: mezcla(0.4, 0.92, qB1), op: qB1 });
    const qB2 = tramo(t, 3.9, 4.9, ease.out);
    ponerGrupo(o.b2, { x: mezcla(360, 545, qB2) + Math.cos(t * 3.2) * 6, y: 695 + Math.sin(t * 3) * 6, s: mezcla(0.4, 0.92, qB2), op: qB2 });
    const qB3 = tramo(t, 4.7, 5.5, ease.out);
    ponerGrupo(o.b3, { x: mezcla(360, 185, qB3) + Math.sin(t * 3.8) * 6, y: 745 + Math.cos(t * 2.8) * 6, s: mezcla(0.4, 0.94, qB3), op: qB3 });

    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 60, r1: 270, dur: 0.5, col: C_CEL.carmesi });
  },
});
