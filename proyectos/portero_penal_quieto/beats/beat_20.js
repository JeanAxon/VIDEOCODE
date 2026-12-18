// beat_20 — «FELICIDADES · DUELO DE FÍSICA Y TEORÍA DE JUEGOS» · Cierre ritual editorial + pose de bucle hacia beat_01 (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'YA VES EL DUELO REAL',
    palabraAcento: 'DUELO REAL',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.lima,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.04],
    rot: [0.4, -0.4],
    pan: [[0, 0], [0, 4]],
    orig: [360, 620],
    punch: [{ t: duracion * 0.55, amp: 0.04 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 2020 });
    // Exacta misma portería edge-to-edge frontal y cápsula roja central de beat_01 para bucle limpio!
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st20' });

    // Micro-saltos tenues de síntesis (cadera vs trampa) detrás de la cápsula roja
    const ecoIzq = svgEl('rect', { x: -16, y: -182, width: 32, height: 182, rx: 16, fill: 'url(#st20_azul)', opacity: 0 }, porteria.gFondoArco);
    const ecoDer = svgEl('rect', { x: -16, y: -182, width: 32, height: 182, rx: 16, fill: 'url(#st20_azul)', opacity: 0 }, porteria.gFondoArco);

    // Cabecera de cierre ritual editorial (100% libre del titular incluso con zoom)
    const tRitual = svgEl('text', { x: 0, y: 244, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: C_PENAL.lima }, porteria.g);

    // Dos pilares del video (Física 0,38 s + Teoría de Juegos) arriba de la portería
    function armarPilar(cx, num, tit, sub, col) {
      const gp = svgEl('g', { transform: `translate(${cx}, 356)`, opacity: 0 }, porteria.g);
      svgEl('rect', { x: -150, y: -52, width: 300, height: 108, rx: 10, fill: '#151722', stroke: col, 'stroke-width': 1.8 }, gp);
      const tN = svgEl('text', { x: 0, y: -22, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: col }, gp);
      tN.textContent = num;
      const tT = svgEl('text', { x: 0, y: 12, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 24, fill: '#FFFFFF' }, gp);
      tT.textContent = tit;
      const tS = svgEl('text', { x: 0, y: 38, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 15, fill: '#A8AAB8' }, gp);
      tS.textContent = sub;
      return gp;
    }
    const pilarFis = armarPilar(-166, 'CLAVE 01', 'FÍSICA', '0,38 s · 11 metros', C_PENAL.lima);
    const pilarJue = armarPilar(166, 'CLAVE 02', 'TEORÍA DE JUEGOS', 'sesgo · mezcla óptima', '#7B8DFF');

    // Contraste final bajo el arco: ¿leyó la cadera o cayó en la trampa?
    const gFinal = svgEl('g', { transform: 'translate(0, 796)', opacity: 0 }, porteria.g);
    const tFin1 = svgEl('text', { x: -168, y: 0, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: '#7B8DFF' }, gFinal);
    tFin1.textContent = 'LEYÓ LA CADERA';
    const tVs = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 17, fill: '#777886' }, gFinal);
    tVs.textContent = 'vs';
    const tFin2 = svgEl('text', { x: 168, y: 0, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: C_PENAL.bermellon }, gFinal);
    tFin2.textContent = 'CAYÓ EN LA TRAMPA';
    const tLoop = svgEl('text', { x: 0, y: 44, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 16, fill: '#C8CAD6' }, gFinal);

    // Balón 3D emergiendo abajo-izquierda al final para empatar en bucle limpio con frame 0 de beat_01!
    const bolaLoop = svgEl('circle', { cx: -210, cy: 970, r: 34, fill: 'url(#st20_bola)', opacity: 0 }, porteria.gFrenteArco);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, ecoIzq, ecoDer, tRitual, pilarFis, pilarJue, gFinal, tLoop, bolaLoop, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pFis = tramo(t, 0.08, duracion * 0.34, ease.out);
    const pJue = tramo(t, duracion * 0.24, duracion * 0.50, ease.out);
    const pFin = tramo(t, duracion * 0.52, duracion * 0.80, ease.out);
    const pLoop = tramo(t, duracion * 0.82, duracion * 0.99, ease.in);

    o.porteria.actualizar(0);
    o.tRitual.textContent = escribirTexto('FELICIDADES · YA PUEDES VER CADA PENAL', tramo(t, 0.0, duracion * 0.30));

    // Los pilares entran firmes y se repliegan suavemente al 85% para limpiar la pose de bucle
    const fSal = 1 - pLoop * 0.65;
    o.pilarFis.setAttribute('opacity', (pFis * fSal).toFixed(2));
    o.pilarFis.setAttribute('transform', `translate(-166, ${(356 + (1 - pFis) * 22).toFixed(1)})`);
    o.pilarJue.setAttribute('opacity', (pJue * fSal).toFixed(2));
    o.pilarJue.setAttribute('transform', `translate(166, ${(356 + (1 - pJue) * 22).toFixed(1)})`);

    o.ecoIzq.setAttribute('transform', `translate(0, 706) rotate(${(-pFin * 54).toFixed(1)})`);
    o.ecoIzq.setAttribute('opacity', (pFin * 0.45 * (1 - pLoop)).toFixed(2));
    o.ecoDer.setAttribute('transform', `translate(0, 706) rotate(${(pFin * 54).toFixed(1)})`);
    o.ecoDer.setAttribute('opacity', (pFin * 0.45 * (1 - pLoop)).toFixed(2));

    o.gFinal.setAttribute('opacity', (pFin * fSal).toFixed(2));
    o.tLoop.textContent = escribirTexto('la próxima vez sabrás qué pasó realmente', pFin);

    // Balón entra desde abajo-izquierda al cierre empatando con t=0 de beat_01!
    o.bolaLoop.setAttribute('cx', (-225 + pLoop * 60).toFixed(1));
    o.bolaLoop.setAttribute('cy', (995 - pLoop * 75).toFixed(1));
    o.bolaLoop.setAttribute('opacity', pLoop.toFixed(2));
  },
});
