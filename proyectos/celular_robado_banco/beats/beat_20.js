// beat_20 — «CAMBIA POR PAÍS» · Acto 5: mapa editorial de América con pines de México, EE. UU. y LatAm.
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
  dibujarMapaAmerica,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarPinRegion(padre, titulo, sub, color) {
  const g = grupoPapel(padre, 360, 580);
  sombraPapel(g, -126, -36, 252, 72, 16, 5, 7);
  svgEl('rect', { x: -126, y: -36, width: 252, height: 72, rx: 16, fill: C_CEL.tinta, stroke: color, 'stroke-width': 4.5 }, g);
  svgEl('circle', { cx: -94, cy: 0, r: 11, fill: color }, g);
  textoSvg(g, titulo, { x: -72, y: -4, fs: 19, color: C_CEL.blanco, ancla: 'start' });
  textoSvg(g, sub, { x: -72, y: 22, fs: 14, color: C_CEL.grisClaro, ancla: 'start', fuente: 'JetBrains Mono, monospace' });
  return g;
}

export const beat20 = montarBeatPlanoSecuencia({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[20].fondo,
  velos: { color: C_CEL.indigoFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CAMBIA POR PAÍS',
    palabraAcento: 'POR PAÍS',
    colorAcento: C_CEL.cian,
    relleno: C_CEL.blanco,
    trazoColor: '#050A14',
  },
  bomba: {
    texto: 'PLAZOS Y DEFENSORÍA',
    fondo: C_CEL.cian,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(20),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [-0.3, 0.3],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 20, { semilla: 2020 });

    // Mapa editorial de América en el centro
    const gMapa = grupoPapel(capas.heroe, 340, 595);
    dibujarMapaAmerica(gMapa, { s: 1.08 });

    // 3 pines regionales pulsantes
    const pinUsa = armarPinRegion(capas.frente, 'EE. UU.', 'PLAZOS FEDERALES', C_CEL.cian);
    const pinMx = armarPinRegion(capas.frente, 'MÉXICO', 'LEY Y DEFENSORÍA', C_CEL.verde);
    const pinLat = armarPinRegion(capas.frente, 'LATINOAMÉRICA', 'REGLAS LOCALES', C_CEL.oro);

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.cian, grosor: 6 });
    return { amb, gMapa, pinUsa, pinMx, pinLat, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.4, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gMapa, {
      x: 350,
      y: 595 + resp * 6,
      s: mezcla(0.75, 1.0, qIn),
      r: Math.sin(t * 1.8) * 1.5,
      op: tramo(t, 0.02, 0.24, ease.out),
    });

    const qUsa = llegadaConPeso(tramo(t, 3.3, 3.9, ease.lineal), 0.15);
    ponerGrupo(o.pinUsa, {
      x: 505 + Math.sin(t * 2.8) * 4,
      y: 448 + Math.cos(t * 2.5) * 5,
      s: mezcla(0.4, 0.95, qUsa),
      op: tramo(t, 3.25, 3.48, ease.out),
    });

    const qMx = llegadaConPeso(tramo(t, 2.5, 3.1, ease.lineal), 0.15);
    ponerGrupo(o.pinMx, {
      x: 196 + Math.cos(t * 2.6) * 4,
      y: 562 + Math.sin(t * 2.4) * 5,
      s: mezcla(0.4, 0.95, qMx),
      op: tramo(t, 2.45, 2.68, ease.out),
    });

    const qLat = llegadaConPeso(tramo(t, 4.5, 5.1, ease.lineal), 0.15);
    ponerGrupo(o.pinLat, {
      x: 505 + Math.sin(t * 3.0) * 4,
      y: 716 + Math.cos(t * 2.7) * 5,
      s: mezcla(0.4, 0.95, qLat),
      op: tramo(t, 4.45, 4.68, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 350, y: 585, r0: 55, r1: 265, dur: 0.5, col: C_CEL.cian });
  },
});
