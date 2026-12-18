// beat_11 — «ZONA CENTRAL VACÍA · 18 DE 286» · Calor cobalto en postes + vacío central bermellón (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarAbanicoProgresivo, escribirTexto } from '../utileria/stupy_morph.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'EL CENTRO QUEDÓ VACÍO',
    palabraAcento: 'VACÍO',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 44,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [0.99, 1.07],
    rot: [0.5, -0.6],
    pan: [[0, 10], [0, -10]],
    orig: [360, 600],
    punch: [{ t: duracion * 0.62, amp: 0.055 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 1111 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st11' });
    const abanico = armarAbanicoProgresivo(porteria.gFondoArco, { prefijo: 'st11', yPivote: 706 });

    // Zona central vacía delimitada con borde discontinuo bermellón y rayos diagonales tenues
    const gVacio = svgEl('g', { opacity: 0 }, porteria.gFrenteArco);
    svgEl('rect', { x: -112, y: 498, width: 224, height: 210, fill: C_PENAL.bermellon, opacity: 0.14 }, gVacio);
    svgEl('rect', { x: -112, y: 498, width: 224, height: 210, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 3.5, 'stroke-dasharray': '10 7' }, gVacio);
    const tVacio = svgEl('text', { x: 0, y: 536, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: C_PENAL.bermellon }, gVacio);
    tVacio.textContent = 'VACÍO 93,7%';

    // Contador limpio superior: 18 de 286
    const gCont = svgEl('g', { transform: 'translate(0, 326)' }, porteria.g);
    const tPre = svgEl('text', { x: 0, y: -88, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 20, fill: '#C8CAD6' }, gCont);
    const tBig = svgEl('text', { x: -24, y: 8, 'text-anchor': 'end', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 118, fill: C_PENAL.bermellon }, gCont);
    tBig.textContent = '00';
    const tDen = svgEl('text', { x: -10, y: 4, 'text-anchor': 'start', 'font-family': 'Montserrat, sans-serif', 'font-weight': 800, 'font-size': 52, fill: '#FFFFFF' }, gCont);
    tDen.textContent = 'de 286';
    const tSub = svgEl('text', { x: 0, y: 54, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 20, fill: C_PENAL.lima }, gCont);

    // Barra desproporcionada debajo del arco: 268 saltos (cobalto) vs 18 quietos (bermellón)
    const gBar = svgEl('g', { transform: 'translate(-320, 756)', opacity: 0 }, porteria.g);
    const lA = svgEl('text', { x: 0, y: -8, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 17, fill: '#8B9BFF' }, gBar);
    lA.textContent = '268 saltos a esquinas (93,7%)';
    svgEl('rect', { x: 0, y: 4, width: 640, height: 18, rx: 9, fill: '#1A1C26' }, gBar);
    const bSaltos = svgEl('rect', { x: 0, y: 4, width: 12, height: 18, rx: 9, fill: '#3D52FF' }, gBar);
    const bQuietos = svgEl('rect', { x: 600, y: 4, width: 40, height: 18, rx: 9, fill: C_PENAL.bermellon }, gBar);
    const lB = svgEl('text', { x: 640, y: 48, 'text-anchor': 'end', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 18, fill: C_PENAL.bermellon }, gBar);
    lB.textContent = 'solo 18 quietos (6,3%)';

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, abanico, gVacio, tPre, tBig, tSub, gBar, bSaltos, bQuietos, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pFan = tramo(t, 0.04, duracion * 0.45, ease.out);
    const pVacio = tramo(t, duracion * 0.25, duracion * 0.56, ease.out);
    const pCont = tramo(t, duracion * 0.44, duracion * 0.84, ease.out);

    // Cápsula del portero se desvanece brevemente hacia un lado para mostrar el centro abandonado, luego regresa tenue
    const xFuga = Math.sin(t * 2.1) * 195 * (1 - pCont * 0.35);
    o.porteria.actualizar(0, { xCap: xFuga, azulMix: Math.min(1, pFan * 1.4) });
    o.abanico.actualizar(pFan, t);

    o.gVacio.setAttribute('opacity', (pVacio * (0.78 + 0.22 * Math.sin(t * 6.5))).toFixed(2));
    o.tPre.textContent = escribirTexto('apenas se quedaron quietos', tramo(t, 0.12, duracion * 0.42));
    o.tBig.textContent = String(Math.round(pCont * 18)).padStart(2, '0');
    o.tSub.textContent = escribirTexto('veces en toda la muestra', tramo(t, duracion * 0.52, duracion * 0.84));

    o.gBar.setAttribute('opacity', Math.min(1, pCont * 2.2).toFixed(2));
    o.bSaltos.setAttribute('width', (14 + pCont * 584).toFixed(1));
    o.bQuietos.setAttribute('opacity', pCont.toFixed(2));
  },
});
