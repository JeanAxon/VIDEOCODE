// beat_02 — «94 DE CADA 100» · Abanico progresivo 22 hojas (0% -> 94%) + pulso cobalto (Stupy Doo v5.1)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarAbanicoProgresivo, escribirTexto } from '../utileria/stupy_morph.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: '94 DE CADA 100',
    palabraAcento: '94',
    relleno: '#FFFFFF',
    colorAcento: '#3D52FF',
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [0.99, 1.07],
    rot: [0.6, -0.7],
    pan: [[0, 12], [0, -12]],
    orig: [360, 620],
    punch: [{ t: duracion * 0.62, amp: 0.055 }],
  }),
  transicion: false,
  construir({ capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 202 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st2' });
    const abanico = armarAbanicoProgresivo(porteria.gFondoArco, { prefijo: 'st2', yPivote: 706 });

    const gNum = svgEl('g', { transform: 'translate(0, 348)' }, porteria.g);
    const tPre = svgEl('text', { x: 0, y: -96, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 22, fill: '#D4D4DC' }, gNum);
    const tDig = svgEl('text', { x: -24, y: 0, 'text-anchor': 'end', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 116, fill: '#3D52FF' }, gNum);
    tDig.textContent = '06';
    const tPct = svgEl('text', { x: -18, y: 0, 'text-anchor': 'start', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 102, fill: '#FFFFFF' }, gNum);
    tPct.textContent = '%';
    const tPost = svgEl('text', { x: 0, y: 56, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 22, fill: '#D4D4DC' }, gNum);

    // Barra fina minimalista 94% cobalto vs 6% bermellón bajo la línea de gol
    const gProporcion = svgEl('g', { transform: 'translate(-320, 748)', opacity: 0 }, porteria.g);
    svgEl('rect', { x: 0, y: 0, width: 640, height: 10, rx: 5, fill: '#1C1D26' }, gProporcion);
    const pAzul = svgEl('rect', { x: 0, y: 0, width: 10, height: 10, rx: 5, fill: '#3D52FF' }, gProporcion);
    const pRojo = svgEl('rect', { x: 602, y: 0, width: 38, height: 10, rx: 5, fill: C_PENAL.bermellon }, gProporcion);
    const tFisica = svgEl('text', { x: 320, y: 42, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 20, fill: C_PENAL.lima }, gProporcion);
    void pRojo;

    return { atmosfera, porteria, abanico, gNum, tPre, tDig, tPost, gProporcion, pAzul, tFisica };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    // Empata desde t=0 con los 2 saltos cobalto del final de beat_01 (0.10 -> 1.00) para cero pausa muerta
    const pFan = 0.10 + tramo(t, 0.0, duracion * 0.84, ease.out) * 0.90;
    const pFis = tramo(t, duracion * 0.44, duracion * 0.90, ease.out);
    const pFadeNum = tramo(t, duracion * 0.88, duracion * 0.99, ease.in);

    o.porteria.actualizar(0);
    o.abanico.actualizar(pFan, t);

    const val = Math.round(6 + pFan * 88);
    o.tDig.textContent = String(val).padStart(2, '0');
    o.tPre.textContent = escribirTexto('de cada 100 penales,', 0.2 + tramo(t, 0.0, 0.65) * 0.8);
    o.tPost.textContent = escribirTexto('se lanza a un lado', tramo(t, 0.45, 1.45));
    o.gNum.setAttribute('opacity', (1 - pFadeNum).toFixed(2));
    o.gNum.setAttribute('transform', `translate(0, ${(348 - pFadeNum * 24).toFixed(1)})`);

    o.gProporcion.setAttribute('opacity', (pFis * (1 - pFadeNum)).toFixed(2));
    o.pAzul.setAttribute('width', (16 + pFis * 580).toFixed(1));
    o.tFisica.textContent = escribirTexto('no es valentía · la física lo acorrala', pFis);
  },
});
