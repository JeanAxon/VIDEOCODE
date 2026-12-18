// beat_10 — «CASI UN TERCIO AL CENTRO» · Continuidad en papel crema #F2EEE6 + 3 tercios reales + mito tachado (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaPapelStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: C_PENAL.papel,
  velos: { color: C_PENAL.papel, opacidadSup: 0.92, opacidadInf: 0.88 },
  titular: {
    texto: 'CASI UN TERCIO AL CENTRO',
    palabraAcento: 'AL CENTRO',
    relleno: '#111116',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 42,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.06],
    rot: [-0.4, 0.4],
    pan: [[0, 0], [0, -10]],
    orig: [360, 560],
    punch: [{ t: duracion * 0.64, amp: 0.055 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'papel', { semilla: 1010 });
    // Misma posición exacta de portería negra que beat_09 para continuidad 100% invisible!
    const porteria = armarPorteriaPapelStudio(capas.heroe, { prefijo: 'st10', yTop: 486, alto: 186, mitadW: 312 });
    porteria.trazar(1);

    // Mito tachado arriba de la portería ("TODOS BUSCAN LAS ESQUINAS")
    const gMito = svgEl('g', { transform: 'translate(0, 290)' }, porteria.g);
    const tMitoSub = svgEl('text', { x: 0, y: -36, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 17, fill: '#666674' }, gMito);
    tMitoSub.textContent = 'EL MITO DEL PENAL';
    const tMito = svgEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 32, fill: '#111116' }, gMito);
    tMito.textContent = '«TODOS VAN A LAS ESQUINAS»';
    const tachon = svgEl('line', {
      x1: -268, y1: -6, x2: 268, y2: -6, stroke: C_PENAL.bermellon,
      'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '540', 'stroke-dashoffset': '540',
    }, gMito);
    const tRoto = svgEl('text', { x: 0, y: 46, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: C_PENAL.bermellon, opacity: 0 }, gMito);
    tRoto.textContent = 'FALSO · REPARTO CASI EN TERCIOS';

    // 3 zonas dentro de la portería (Izquierda 32,2% · Centro 28,7% · Derecha 39,2%)
    const zIzq = svgEl('rect', { x: -312, y: 486, width: 208, height: 186, fill: '#3347FF', opacity: 0 }, porteria.gMalla);
    const zCen = svgEl('rect', { x: -104, y: 486, width: 208, height: 186, fill: C_PENAL.bermellon, opacity: 0 }, porteria.gMalla);
    const zDer = svgEl('rect', { x: 104, y: 486, width: 208, height: 186, fill: '#3347FF', opacity: 0 }, porteria.gMalla);
    const marcoCen = svgEl('rect', { x: -104, y: 486, width: 208, height: 186, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 4.5, opacity: 0 }, porteria.gFrente);

    // Los mismos 286 puntos de disparo de beat_09 (coloreados por zona conforme se enciende cada tercio!)
    const puntos = [];
    for (let i = 0; i < 286; i += 1) {
      const h1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
      const u1 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 78.233 + 1.919) * 28461.137;
      const u2 = h2 - Math.floor(h2);
      const px = -298 + u1 * 596;
      const py = 500 + u2 * 160;
      const zona = px < -104 ? 0 : px > 104 ? 2 : 1;
      const c = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 3.1, fill: '#111116', opacity: 0.85 }, porteria.gPuntos);
      puntos.push({ c, zona });
    }

    // 3 columnas de lectura limpia debajo de la portería (Izq / Centro destacado / Der)
    function armarCol(cx, titulo, pct, sub, col) {
      const gc = svgEl('g', { transform: `translate(${cx}, 742)`, opacity: 0 }, porteria.g);
      const tPct = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 46, fill: col }, gc);
      tPct.textContent = pct;
      const tTit = svgEl('text', { x: 0, y: 32, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: '#111116' }, gc);
      tTit.textContent = titulo;
      const tSub = svgEl('text', { x: 0, y: 56, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 15, fill: '#666674' }, gc);
      tSub.textContent = sub;
      return gc;
    }

    const colIzq = armarCol(-208, 'IZQUIERDA', '32,2%', '92 tiros', '#3347FF');
    const colCen = armarCol(0, 'CENTRO', '28,7%', '82 tiros · ~1/3', C_PENAL.bermellon);
    const colDer = armarCol(208, 'DERECHA', '39,2%', '112 tiros', '#3347FF');

    // Nota final limpia entre el mito tachado y la portería (100% despejada de subtítulos)
    const tNota = svgEl('text', { x: 0, y: 446, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 18, fill: '#111116', opacity: 0 }, porteria.g);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, tachon, tRoto, zIzq, zCen, zDer, marcoCen, puntos, colIzq, colCen, colDer, tNota, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pTacha = tramo(t, 0.12, duracion * 0.34, ease.out);
    const pLados = tramo(t, duracion * 0.36, duracion * 0.64, ease.out);
    const pCentro = tramo(t, duracion * 0.62, duracion * 0.92, ease.out);

    o.tachon.setAttribute('stroke-dashoffset', (540 * (1 - pTacha)).toFixed(1));
    o.tRoto.setAttribute('opacity', Math.max(0, (pTacha - 0.45) / 0.55).toFixed(2));

    o.zIzq.setAttribute('opacity', (pLados * 0.18).toFixed(2));
    o.zDer.setAttribute('opacity', (pLados * 0.18).toFixed(2));
    o.zCen.setAttribute('opacity', (pCentro * (0.24 + 0.08 * Math.sin(t * 7))).toFixed(2));
    o.marcoCen.setAttribute('opacity', pCentro.toFixed(2));

    for (const pt of o.puntos) {
      if (pt.zona === 1 && pCentro > 0.2) {
        pt.c.setAttribute('fill', C_PENAL.bermellon);
        pt.c.setAttribute('r', (3.1 + pCentro * 1.1).toFixed(1));
      } else if (pt.zona !== 1 && pLados > 0.2) {
        pt.c.setAttribute('fill', '#2434CC');
      } else {
        pt.c.setAttribute('fill', '#111116');
      }
    }

    o.colIzq.setAttribute('opacity', pLados.toFixed(2));
    o.colDer.setAttribute('opacity', pLados.toFixed(2));
    o.colCen.setAttribute('opacity', pCentro.toFixed(2));
    o.colCen.setAttribute('transform', `translate(0, ${(742 + (1 - pCentro) * 20).toFixed(1)}) scale(${(0.94 + pCentro * 0.12).toFixed(3)})`);

    o.tNota.setAttribute('opacity', pCentro.toFixed(2));
    o.tNota.textContent = escribirTexto('casi 1 de cada 3 penales va directo al centro', pCentro);
  },
});
