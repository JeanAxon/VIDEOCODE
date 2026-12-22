// beat_18 — «CAMBIA POR PAÍS» · Acto 5 inicio (Modo Oscuro Índigo Stupy Doo).
// 0.0–2.8 s ("ventaja que casi nadie aprovecha"): insignia dorada VENTAJA OCULTA destella y se desbloquea.
// 2.8–5.6 s ("cambia según el país donde vives"): silueta estilizada del continente americano con pines pulsantes.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CASA,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCasa,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarVentajaOculta(padre) {
  const g = grupoPapel(padre, 360, 595);
  svgEl('circle', { cx: 0, cy: 0, r: 170, fill: '#232012', stroke: C_CASA.oro, 'stroke-width': 7 }, g);
  textoSvg(g, '+', { x: 0, y: -12, fs: 112, color: C_CASA.oroClaro });
  sombraPapel(g, -182, 42, 364, 68, 16, 6, 8);
  svgEl('rect', { x: -182, y: 42, width: 364, height: 68, rx: 16, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, g);
  textoSvg(g, 'VENTAJA OCULTA', { x: 0, y: 87, fs: 30, color: C_CASA.tinta });
  return g;
}

function armarMapaContinente(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -260, -180, 520, 360, 24, 8, 10);
  svgEl('rect', { x: -260, y: -180, width: 520, height: 360, rx: 24, fill: '#0F2234', stroke: C_CASA.azulMapa, 'stroke-width': 6 }, g);

  // Silueta editorial geométrica de América (Norte, Centro y Sur)
  svgEl('polygon', {
    points: '-175,-145 -25,-145 15,-72 -62,-25 -95,-42 -152,-84',
    fill: '#1E4C73', stroke: C_CASA.azulMapa, 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, g);
  svgEl('polygon', {
    points: '-62,-25 -15,-12 18,22 -28,28 -75,4',
    fill: '#22658A', stroke: C_CASA.azulMapa, 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, g);
  svgEl('polygon', {
    points: '18,22 128,48 165,112 72,158 24,132 -12,62',
    fill: '#1E5B6B', stroke: C_CASA.verde, 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, g);

  // 4 pines luminosos por región
  const pines = [];
  const coords = [
    [-75, -108, 'EE.UU.', C_CASA.azulMapa],
    [-108, -42, 'MX', C_CASA.verde],
    [22, 42, 'CO/EC', C_CASA.oro],
    [98, 108, 'SUR', C_CASA.terracota],
  ];
  for (const [px, py, lbl, col] of coords) {
    const pg = svgEl('g', { transform: `translate(${px}, ${py})` }, g);
    svgEl('circle', { cx: 0, cy: 0, r: 22, fill: col, stroke: C_CASA.blanco, 'stroke-width': 4 }, pg);
    textoSvg(pg, lbl, { x: 0, y: 6, fs: 14, color: C_CASA.blanco });
    pines.push({ el: pg, x: px, y: py });
  }
  return { g, pines };
}

export const beat18 = montarBeatPlanoSecuencia({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[18].fondo,
  velos: { color: C_CASA.arenaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CAMBIA POR PAÍS',
    palabraAcento: 'PAÍS',
    colorAcento: C_CASA.azulMapa,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'SEGÚN TU PAÍS',
    fondo: C_CASA.azulMapa,
    color: C_CASA.tinta,
  },
  transicion: transicionBeatNumero(18),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [{ t: 3.32, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCasa(capas, 18, { semilla: 118 });
    const ventaja = armarVentajaOculta(capas.heroe);
    const mapa = armarMapaContinente(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.azulMapa, grosor: 7 });
    return { amb, ventaja, mapa, anillo };
  },
  render(o, t) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 3.05 s): Estrella VENTAJA OCULTA
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.58, ease.lineal), 0.14);
    const q1Out = tramo(t, 2.85, 3.15, ease.in);
    ponerGrupo(o.ventaja, {
      x: 360,
      y: 595,
      s: mezcla(0.6, 1.0, q1In) * (1 + 0.04 * Math.sin(t * 7)),
      op: 1 - q1Out,
    });

    // SUB-ESCENA 2 (3.05 -> 5.63 s): Mapa del continente con pines pulsantes
    const q2In = llegadaConPeso(tramo(t, 3.05, 3.55, ease.lineal), 0.14);
    ponerGrupo(o.mapa.g, {
      x: 360,
      y: mezcla(860, 600, q2In),
      s: mezcla(0.75, 1.0, q2In),
      op: tramo(t, 3.05, 3.22, ease.out),
    });

    o.mapa.pines.forEach((p, idx) => {
      const qP = llegadaConPeso(tramo(t, 3.55 + idx * 0.28, 3.95 + idx * 0.28, ease.lineal), 0.18);
      const pul = 1 + 0.10 * Math.sin(t * 6 + idx * 1.4);
      p.el.setAttribute('transform', `translate(${p.x}, ${p.y}) scale(${(mezcla(0.01, 1.0, qP) * pul).toFixed(3)})`);
    });

    o.anillo.poner(t, 3.32, { x: 360, y: 600, r0: 55, r1: 265, dur: 0.44, col: C_CASA.azulMapa });
  },
});
