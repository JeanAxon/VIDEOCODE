// beat_09 — «BAR-ELI · 2007 · 286 PENALES» · Calco editorial crema #F2EEE6 con trazado stroke-dashoffset + log suizo (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaPapelStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: C_PENAL.papel,
  velos: { color: C_PENAL.papel, opacidadSup: 0.92, opacidadInf: 0.88 },
  titular: {
    texto: 'EL ESTUDIO DE 286 PENALES',
    palabraAcento: '286 PENALES',
    relleno: '#111116',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 42,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.04],
    rot: [0.3, -0.3],
    pan: [[0, 6], [0, -8]],
    orig: [360, 560],
    punch: [{ t: duracion * 0.42, amp: 0.04 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'papel', { semilla: 909 });
    const porteria = armarPorteriaPapelStudio(capas.heroe, { prefijo: 'st9', yTop: 486, alto: 186, mitadW: 312 });

    // Cabecera editorial estilo Bar-Eli · 2007 con línea fina y cursor bermellón parpadeante
    svgEl('line', { x1: -312, y1: 196, x2: 312, y2: 196, stroke: '#111116', 'stroke-width': 1, opacity: 0.25 }, porteria.g);
    const tHeader = svgEl('text', { x: -10, y: 224, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 21, fill: '#111116' }, porteria.g);
    const cursor = svgEl('rect', { x: 86, y: 207, width: 10, height: 19, fill: C_PENAL.bermellon }, porteria.g);
    const tSub = svgEl('text', { x: 0, y: 256, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: '#555562' }, porteria.g);

    // Contador masivo limpio 000 -> 286
    const tNum = svgEl('text', { x: 0, y: 376, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 124, fill: '#111116' }, porteria.g);
    tNum.textContent = '000';
    const tEtiq = svgEl('text', { x: 0, y: 416, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: '#111116' }, porteria.g);
    const tLigas = svgEl('text', { x: 0, y: 446, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 16, fill: '#666674' }, porteria.g);

    // 286 puntos deterministas dentro del marco negro (distribución real ~32% izq, 29% centro, 39% der)
    const puntos = [];
    for (let i = 0; i < 286; i += 1) {
      const h1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
      const u1 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 78.233 + 1.919) * 28461.137;
      const u2 = h2 - Math.floor(h2);
      const px = -298 + u1 * 596;
      const py = 500 + u2 * 160;
      const c = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 3.1, fill: '#111116', opacity: 0 }, porteria.gPuntos);
      puntos.push(c);
    }

    // Tabla de registro suiza (n° | balón | portero) fiel al referente Stupy Doo!
    const gTabla = svgEl('g', { transform: 'translate(-300, 706)', opacity: 0 }, porteria.g);
    svgEl('line', { x1: 0, y1: 0, x2: 600, y2: 0, stroke: '#111116', 'stroke-width': 1.2, opacity: 0.35 }, gTabla);
    svgEl('line', { x1: 0, y1: 30, x2: 600, y2: 30, stroke: '#111116', 'stroke-width': 0.9, opacity: 0.25 }, gTabla);
    for (const xCol of [96, 348]) {
      svgEl('line', { x1: xCol, y1: 0, x2: xCol, y2: 186, stroke: '#111116', 'stroke-width': 0.8, opacity: 0.2 }, gTabla);
    }
    for (const [xx, lb] of [[48, 'n°'], [222, 'balón'], [474, 'portero']]) {
      const th = svgEl('text', { x: xx, y: 21, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: '#111116' }, gTabla);
      th.textContent = lb;
    }
    const filasDatos = [
      { id: '001', bx: 156, dir: 1, col: '#3347FF' },
      { id: '048', bx: 222, dir: -1, col: '#3347FF' },
      { id: '119', bx: 286, dir: 1, col: '#3347FF' },
      { id: '204', bx: 220, dir: 0, col: C_PENAL.bermellon },
      { id: '286', bx: 168, dir: -1, col: '#3347FF' },
    ];
    const filasEls = filasDatos.map((fd, idx) => {
      const gf = svgEl('g', { transform: `translate(0, ${56 + idx * 29})`, opacity: 0 }, gTabla);
      const tId = svgEl('text', { x: 48, y: 0, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 15, fill: '#555562' }, gf);
      tId.textContent = fd.id;
      svgEl('circle', { cx: fd.bx, cy: -5, r: 4.5, fill: '#111116' }, gf);
      // Mini cápsula inclinada o recta del salto del portero
      const rot = fd.dir * 52;
      svgEl('rect', {
        x: 470, y: -13, width: 8, height: 18, rx: 4,
        fill: fd.col, transform: `rotate(${rot} 474 -4)`,
      }, gf);
      const tSalto = svgEl('text', { x: 525, y: 0, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 13, fill: fd.col }, gf);
      tSalto.textContent = fd.dir === 0 ? 'QUIETO' : fd.dir > 0 ? 'DER →' : '← IZQ';
      return gf;
    });

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, tHeader, cursor, tSub, tNum, tEtiq, tLigas, puntos, gTabla, filasEls, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pHead = tramo(t, 0.0, duracion * 0.22);
    const pNum = tramo(t, duracion * 0.14, duracion * 0.56, ease.out);
    const pMarco = tramo(t, duracion * 0.34, duracion * 0.64, ease.inOut);
    const pPuntos = tramo(t, duracion * 0.50, duracion * 0.94, ease.out);
    const pTabla = tramo(t, duracion * 0.62, duracion * 0.96, ease.out);

    o.tHeader.textContent = escribirTexto('Bar-Eli · 2007', pHead);
    o.cursor.setAttribute('opacity', Math.sin(t * 14) > 0 ? '1' : '0');
    o.tSub.textContent = escribirTexto('Michael Bar-Eli · psicólogo israelí', tramo(t, duracion * 0.12, duracion * 0.36));

    const val = Math.round(pNum * 286);
    o.tNum.textContent = String(val).padStart(3, '0');
    o.tEtiq.textContent = escribirTexto('penales de élite', tramo(t, duracion * 0.40, duracion * 0.58));
    o.tLigas.textContent = escribirTexto('anotó dirección del balón y salto del arquero', tramo(t, duracion * 0.52, duracion * 0.78));

    o.porteria.trazar(pMarco);
    const nVis = Math.floor(pPuntos * o.puntos.length);
    for (let i = 0; i < o.puntos.length; i += 1) {
      o.puntos[i].setAttribute('opacity', i < nVis ? '0.88' : '0');
    }

    o.gTabla.setAttribute('opacity', Math.min(1, pTabla * 2.2).toFixed(2));
    o.filasEls.forEach((gf, idx) => {
      const f = tramo(pTabla, idx * 0.18, idx * 0.18 + 0.28, ease.out);
      gf.setAttribute('opacity', f.toFixed(2));
    });
  },
});
