// beat_11 — «¿QUIÉN RESPONDE?» · Acto 3 Disparador de comentarios: balanza editorial viva BANCO vs USUARIO.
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
  dibujarBalanzaDebate,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarBurbujaDebate(padre, texto, color) {
  const g = grupoPapel(padre, 360, 440);
  sombraPapel(g, -132, -38, 264, 76, 22, 5, 7);
  svgEl('rect', { x: -132, y: -38, width: 264, height: 76, rx: 22, fill: C_CEL.tinta, stroke: color, 'stroke-width': 5 }, g);
  textoSvg(g, texto, { x: 0, y: 10, fs: 24, color: C_CEL.blanco });
  return g;
}

export const beat11 = montarBeatPlanoSecuencia({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[11].fondo,
  velos: { color: C_CEL.borgonaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿QUIÉN RESPONDE?',
    palabraAcento: 'RESPONDE?',
    colorAcento: C_CEL.cian,
    relleno: C_CEL.blanco,
    trazoColor: '#0A050A',
  },
  bomba: {
    texto: 'COMENTA TU POSTURA',
    fondo: C_CEL.cian,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(11),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.06],
      rot: [0.3, -0.3],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 11, { semilla: 1111 });

    // Signo de interrogación gigante de fondo en capa medio
    const gQ = grupoPapel(capas.medio, 360, 585);
    textoSvg(gQ, '?', { x: 0, y: 120, fs: 380, color: 'rgba(250,246,238,0.08)' });

    // Balanza editorial animada
    const gBal = grupoPapel(capas.heroe, 360, 628);
    const balanza = dibujarBalanzaDebate(gBal, { s: 1.04 });

    // Burbujas A vs B arriba
    const burbIzq = armarBurbujaDebate(capas.frente, 'CULPA DEL BANCO', C_CEL.cian);
    const burbDer = armarBurbujaDebate(capas.frente, 'CULPA DEL USUARIO', C_CEL.carmesi);

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.cian, grosor: 6 });
    return { amb, gQ, gBal, balanza, burbIzq, burbDer, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.4, 1);

    ponerGrupo(o.gQ, { x: 360, y: 585 + Math.sin(t * 1.8) * 10, s: 1 + 0.04 * Math.sin(t * 2.5), op: 0.9 });

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gBal, {
      x: 360,
      y: mezcla(760, 646, qIn) + resp * 5,
      s: mezcla(0.75, 1.0, qIn),
      op: tramo(t, 0.02, 0.24, ease.out),
    });

    // Oscilación dramática real de la balanza durante todo el beat
    const inclinacion = Math.sin(t * 2.15) * 14.5;
    o.balanza.inclinar(inclinacion);

    const qI = llegadaConPeso(tramo(t, 1.8, 2.4, ease.lineal), 0.15);
    ponerGrupo(o.burbIzq, {
      x: 196,
      y: 446 + Math.sin(t * 2.15) * 16,
      s: mezcla(0.4, 0.92, qI),
      r: -3,
      op: tramo(t, 1.75, 1.98, ease.out),
    });

    const qD = llegadaConPeso(tramo(t, 3.1, 3.7, ease.lineal), 0.15);
    ponerGrupo(o.burbDer, {
      x: 524,
      y: 446 - Math.sin(t * 2.15) * 16,
      s: mezcla(0.4, 0.92, qD),
      r: 3,
      op: tramo(t, 3.05, 3.28, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 550, r0: 55, r1: 255, dur: 0.5, col: C_CEL.cian });
  },
});
