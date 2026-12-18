// beat_12 — «1 DE 3 vs 1 DE 7 · LA QUE NADIE ELIGE» · Torres Isométricas 3D fieles a Stupy Doo (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy, montarGrupo } from '../utileria/estadio.js';
import { armarTorreIsoStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'LA QUE NADIE ELIGE',
    palabraAcento: 'NADIE ELIGE',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [0.98, 1.07],
    rot: [-0.5, 0.5],
    pan: [[0, 14], [0, -14]],
    orig: [360, 560],
    punch: [{ t: duracion * 0.34, amp: 0.06 }, { t: duracion * 0.72, amp: 0.045 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 1212 });
    const g = montarGrupo(capas.heroe, 360, 0);

    // 3 Torres Isométricas 3D exactas al referente `stupy_trans_58_68.png`!
    const torreIzq = armarTorreIsoStudio(g, {
      x: -214, yBase: 734, maxPisos: 15, ancho: 108, pasoY: 16,
      colTapa: '#6B7BFF', colIzq: '#3B4EFF', colDer: '#1F2CCC', trazo: '#0F1336',
    });
    const torreCen = armarTorreIsoStudio(g, {
      x: 0, yBase: 734, maxPisos: 2, ancho: 108, pasoY: 16,
      colTapa: '#FFFDF8', colIzq: '#F2EEE6', colDer: '#C7C1B5', trazo: '#3B3934',
    });
    const torreDer = armarTorreIsoStudio(g, {
      x: 214, yBase: 734, maxPisos: 16, ancho: 108, pasoY: 16,
      colTapa: '#6B7BFF', colIzq: '#3B4EFF', colDer: '#1F2CCC', trazo: '#0F1336',
    });

    // Línea vertical punteada conectando el bloque central crema con su tasa gigante "1 de 3"
    const lineaCen = svgEl('line', { x1: 0, y1: 690, x2: 0, y2: 374, stroke: C_PENAL.lima, 'stroke-width': 2.2, 'stroke-dasharray': '5 6', opacity: 0 }, g);

    // Tasa gigante superior "1 de 3" (lima) vs "1 de 7" (blanco a ambos lados)
    const tUno3 = svgEl('text', { x: 0, y: 344, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 74, fill: C_PENAL.lima, opacity: 0 }, g);
    tUno3.textContent = '1 de 3';
    const tPct3 = svgEl('text', { x: 0, y: 376, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: '#E8E9F0', opacity: 0 }, g);
    tPct3.textContent = '33,3% ATAJADOS';

    const tIzqTop = svgEl('text', { x: -214, y: 428, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 42, fill: '#FFFFFF', opacity: 0 }, g);
    tIzqTop.textContent = '1 de 7';
    const tDerTop = svgEl('text', { x: 214, y: 412, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 42, fill: '#FFFFFF', opacity: 0 }, g);
    tDerTop.textContent = '1 de 7';

    // Etiquetas de conteo real debajo de cada torre (despejadas sobre los subtítulos!)
    function armarPie(x, linea1, linea2, col) {
      const gp = svgEl('g', { transform: `translate(${x}, 794)`, opacity: 0 }, g);
      const t1 = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 18, fill: col }, gp);
      t1.textContent = linea1;
      const t2 = svgEl('text', { x: 0, y: 24, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 15, fill: '#9A9CAB' }, gp);
      t2.textContent = linea2;
      return gp;
    }
    const pieIzq = armarPie(-214, '16 de 127', 'se lanzó izq.', '#7B8DFF');
    const pieCen = armarPie(0, '6 de 18', 'se quedó', C_PENAL.bermellon);
    const pieDer = armarPie(214, '20 de 141', 'se lanzó der.', '#7B8DFF');

    // Pregunta puente limpia arriba de las torres (100% libre de subtítulos!)
    const tPreg = svgEl('text', { x: 0, y: 234, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: C_PENAL.bermellon, opacity: 0 }, g);

    const fx = crearFXPantalla(ctx);
    return {
      atmosfera, torreIzq, torreCen, torreDer, lineaCen,
      tUno3, tPct3, tIzqTop, tDerTop, pieIzq, pieCen, pieDer, tPreg, fx,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pCen = tramo(t, 0.04, duracion * 0.34, ease.out);
    const pLad = tramo(t, duracion * 0.24, duracion * 0.62, ease.out);
    const pPreg = tramo(t, duracion * 0.68, duracion * 0.96, ease.out);

    o.torreCen.actualizar(pCen);
    o.torreIzq.actualizar(pLad);
    o.torreDer.actualizar(pLad);

    o.lineaCen.setAttribute('opacity', (pCen * 0.85).toFixed(2));
    o.tUno3.setAttribute('opacity', pCen.toFixed(2));
    o.tUno3.setAttribute('transform', `scale(${(0.88 + pCen * 0.12 + Math.sin(t * 4) * 0.02).toFixed(3)})`);
    o.tPct3.setAttribute('opacity', pCen.toFixed(2));
    o.pieCen.setAttribute('opacity', pCen.toFixed(2));

    o.tIzqTop.setAttribute('opacity', pLad.toFixed(2));
    o.tDerTop.setAttribute('opacity', pLad.toFixed(2));
    o.pieIzq.setAttribute('opacity', pLad.toFixed(2));
    o.pieDer.setAttribute('opacity', pLad.toFixed(2));

    o.tPreg.setAttribute('opacity', pPreg.toFixed(2));
    o.tPreg.textContent = escribirTexto('¿por qué siguen eligiendo la peor opción?', pPreg);
  },
});
