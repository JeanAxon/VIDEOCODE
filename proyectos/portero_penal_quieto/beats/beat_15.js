// beat_15 — «BERGER · 2009 · 1.043 PENALES · JUEGO DE DOS» · Calco exacto referente `stupy_trans_78_88.png` (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaPapelStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: C_PENAL.papel,
  velos: { color: C_PENAL.papel, opacidadSup: 0.92, opacidadInf: 0.88 },
  titular: {
    texto: 'ES UN JUEGO DE DOS',
    palabraAcento: 'DE DOS',
    relleno: '#111116',
    colorAcento: '#3347FF',
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.06],
    rot: [0.3, -0.4],
    pan: [[0, 6], [0, -8]],
    orig: [360, 580],
    punch: [{ t: duracion * 0.66, amp: 0.055 }, { t: duracion * 0.82, amp: 0.05 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'papel', { semilla: 1515 });
    const porteria = armarPorteriaPapelStudio(capas.heroe, { prefijo: 'st15', yTop: 530, alto: 192, mitadW: 316 });

    // Cabecera fiel a `stupy_trans_78_88.png`: línea fina + Berger · 2009█ + sociólogo en cobalto
    svgEl('line', { x1: -316, y1: 202, x2: 316, y2: 202, stroke: '#111116', 'stroke-width': 1, opacity: 0.25 }, porteria.g);
    const tHeader = svgEl('text', { x: -10, y: 230, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 21, fill: '#111116' }, porteria.g);
    const cursor = svgEl('rect', { x: 84, y: 213, width: 10, height: 19, fill: C_PENAL.bermellon }, porteria.g);
    const tSoc = svgEl('text', { x: 0, y: 266, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: '#3347FF' }, porteria.g);

    // Contador 0 -> 1.043 penales de la Bundesliga (luego cede protagonismo a JUEGO DE DOS)
    const gCont = svgEl('g', { transform: 'translate(0, 384)' }, porteria.g);
    const tNum = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 62, fill: '#111116' }, gCont);
    tNum.textContent = '0 penales';
    const tBun = svgEl('text', { x: 0, y: 38, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 20, fill: '#4A60FF' }, gCont);

    // Revelación masiva JUEGO DE DOS (calco tipográfico limpio del referente!)
    const tJuego = svgEl('text', { x: 0, y: 454, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 66, fill: '#111116', opacity: 0 }, porteria.g);
    tJuego.textContent = 'JUEGO DE DOS';

    // Nube densa de 260 puntos representando los 1.043 penales de Bundesliga dentro del marco negro
    const puntos = [];
    for (let i = 0; i < 260; i += 1) {
      const h1 = Math.sin(i * 19.137 + 3.11) * 43758.5453;
      const u1 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 63.719 + 7.42) * 28461.137;
      const u2 = h2 - Math.floor(h2);
      const px = -302 + u1 * 604;
      const py = 542 + u2 * 168;
      const c = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 3.2, fill: '#111116', opacity: 0 }, porteria.gPuntos);
      puntos.push(c);
    }

    // Cápsula 3D bermellón que cae elásticamente justo al centro de la portería (empata 1:1 con beat_16!)
    const capSombra = svgEl('ellipse', { cx: 0, cy: 724, rx: 32, ry: 7, fill: '#000000', opacity: 0 }, porteria.gFrente);
    const capHero = svgEl('rect', { x: -24, y: 380, width: 48, height: 146, rx: 24, fill: 'url(#st15_roja)', opacity: 0 }, porteria.gFrente);
    const capBrillo = svgEl('rect', { x: -8, y: 392, width: 5, height: 122, rx: 2.5, fill: '#FFFFFF', opacity: 0 }, porteria.gFrente);

    // Subtítulo editorial inferior
    const tInf = svgEl('text', { x: 0, y: 806, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 19, fill: '#555562', opacity: 0 }, porteria.g);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, tHeader, cursor, tSoc, gCont, tNum, tBun, tJuego, puntos, capSombra, capHero, capBrillo, tInf, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pHead = tramo(t, 0.0, duracion * 0.22);
    const pMarco = tramo(t, duracion * 0.14, duracion * 0.44, ease.inOut);
    const pNum = tramo(t, duracion * 0.22, duracion * 0.62, ease.out);
    const pJuego = tramo(t, duracion * 0.62, duracion * 0.80, ease.out);
    const pDrop = tramo(t, duracion * 0.76, duracion * 0.96, ease.out);

    o.tHeader.textContent = escribirTexto('Berger · 2009', pHead);
    o.cursor.setAttribute('opacity', Math.sin(t * 14) > 0 ? '1' : '0');
    o.tSoc.textContent = escribirTexto('Roger Berger · sociólogo', tramo(t, duracion * 0.10, duracion * 0.34));

    const val = Math.round(pNum * 1043);
    o.tNum.textContent = `${val.toLocaleString('es-ES')} penales`;
    o.tBun.textContent = escribirTexto('de la Bundesliga', tramo(t, duracion * 0.34, duracion * 0.56));
    o.gCont.setAttribute('opacity', (1 - pJuego * 0.72).toFixed(2));
    o.gCont.setAttribute('transform', `translate(0, ${(384 - pJuego * 46).toFixed(1)})`);

    o.tJuego.setAttribute('opacity', pJuego.toFixed(2));
    o.tJuego.setAttribute('transform', `translate(0, ${((1 - pJuego) * 26).toFixed(1)})`);

    o.porteria.trazar(pMarco);
    const nVis = Math.floor(pNum * o.puntos.length);
    for (let i = 0; i < o.puntos.length; i += 1) {
      o.puntos[i].setAttribute('opacity', i < nVis ? '0.88' : '0');
    }

    // Caída con rebote elástico de la cápsula roja al centro de la portería (y final = 576 -> 722)
    if (pDrop > 0.01) {
      const reb = Math.sin(pDrop * Math.PI * 2.5) * (1 - pDrop) * 24;
      const yCap = 420 + pDrop * 156 - Math.abs(reb);
      o.capHero.setAttribute('y', yCap.toFixed(1));
      o.capHero.setAttribute('opacity', Math.min(1, pDrop * 3).toFixed(2));
      o.capBrillo.setAttribute('y', (yCap + 12).toFixed(1));
      o.capBrillo.setAttribute('opacity', (Math.min(1, pDrop * 3) * 0.32).toFixed(2));
      o.capSombra.setAttribute('opacity', (pDrop * 0.42).toFixed(2));
    }

    o.tInf.setAttribute('opacity', pJuego.toFixed(2));
    o.tInf.textContent = escribirTexto('teoría de juegos · portero contra tirador', pJuego);
  },
});
