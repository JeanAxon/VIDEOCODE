// Fondos del Laboratorio 2D (@libreria/laboratorio2d/fondos.js).
// Noche casi negra con viñeta, polvo que deriva lento y, opcionalmente, una rejilla o un campo
// de puntos muy tenue. Nunca un color plano muerto, nunca blanco o negro puro en masa.
import { LAB, svgEl, hash01, lienzo, nuevoId } from './estilo.js';
import { FONDOS_LAB } from './catalogo.js';

export { FONDOS_LAB };

/**
 * @param {HTMLElement} capa capa `fondo` del beat
 * @param {object} op `{ variante, semilla, tinte }`
 * @returns {{ actualizar(t:number):void, color:string, claro:boolean }}
 */
export function crearFondoLab(capa, { variante = 'noche', semilla = 1, tinte = null, suelo = null } = {}) {
  const svg = lienzo(capa, 'fondo');
  const defs = svgEl('defs', {}, svg);
  const claro = variante === 'papel';
  const base = claro ? LAB.papel : variante === 'profundo' ? '#0A0C1C' : '#0B0C10';
  const centro = claro ? '#F6F3EC' : tinte || (variante === 'profundo' ? '#141B44' : '#14151C');

  const idVi = nuevoId('vineta');
  const rad = svgEl('radialGradient', { id: idVi, cx: '50%', cy: '44%', r: '75%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': centro }, rad);
  svgEl('stop', { offset: '100%', 'stop-color': base }, rad);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: base }, svg);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idVi})` }, svg);

  const deriva = svgEl('g', {}, svg);
  if (!claro && variante !== 'rejilla') {
    // Bandas diagonales de luz muy sutiles estilo Stupy Doo (pez_1 / pez_2): profundidad sin distraer.
    for (const [x, w, op] of [[95, 76, 0.032], [295, 110, 0.024], [520, 84, 0.03]]) {
      svgEl('polygon', {
        points: `${x},-80 ${x + w},-80 ${x + w + 190},1360 ${x + 190},1360`,
        fill: '#9FB8FF',
        opacity: String(op),
      }, deriva);
    }
  }
  if (variante === 'rejilla') {
    const linea = claro ? '#D6D0C2' : '#25293D';
    for (let x = 0; x <= 720; x += 48) svgEl('line', { x1: x, y1: -60, x2: x, y2: 1340, stroke: linea, 'stroke-width': 1.2 }, deriva);
    for (let y = -48; y <= 1328; y += 48) svgEl('line', { x1: -60, y1: y, x2: 780, y2: y, stroke: linea, 'stroke-width': 1.2 }, deriva);
  }

  // Polvo / plancton: puntos diminutos que derivan (profundidad sin distraer).
  const motas = [];
  const nMotas = claro ? 26 : 46;
  for (let i = 0; i < nMotas; i += 1) {
    const r = 0.8 + hash01(semilla * 31 + i * 7) * 1.8;
    const c = svgEl(
      'circle',
      {
        r,
        fill: claro ? '#B9B2A2' : i % 7 === 0 ? LAB.lila : '#D9D6E8',
        'fill-opacity': (claro ? 0.35 : 0.1 + hash01(i * 13 + semilla) * 0.22).toFixed(2),
      },
      svg
    );
    motas.push({
      c,
      x: hash01(semilla * 11 + i * 3.1) * 720,
      y: hash01(semilla * 17 + i * 5.3) * 1280,
      vy: -(4 + hash01(i * 19 + semilla) * 10),
      fase: hash01(i * 23) * 6.28,
    });
  }

  // Suelo de puntos en perspectiva (como la superficie del virus en las referencias):
  // filas que avanzan lentamente hacia la cámara. `suelo` = y del horizonte.
  const filas = [];
  const grupoSuelo = svgEl('g', {}, svg);
  if (Number.isFinite(suelo)) {
    // Plano de suelo real (tono apenas más claro que el cielo): los objetos se apoyan aquí.
    const idSuelo = nuevoId('suelo');
    const lin = svgEl('linearGradient', { id: idSuelo, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': claro ? '#E4DFD3' : '#15151F' }, lin);
    svgEl('stop', { offset: '100%', 'stop-color': claro ? '#D8D2C4' : '#0F1020' }, lin);
    svgEl('rect', { x: 0, y: suelo, width: 720, height: 1280 - suelo, fill: `url(#${idSuelo})`, 'data-vc-superficie': 'suelo' }, grupoSuelo);
    svgEl('line', { x1: 0, y1: suelo, x2: 720, y2: suelo, stroke: claro ? '#C9C3B5' : '#262636', 'stroke-width': 2 }, grupoSuelo);
    const N = 16;
    const colorPunto = claro ? '#B9B2A2' : '#4C526B';
    for (let j = 0; j < N; j += 1) {
      const fila = svgEl('g', {}, grupoSuelo);
      for (let k = -22; k <= 22; k += 1) {
        svgEl('circle', { cx: k + (j % 2 ? 0.5 : 0), cy: 0, r: 0.068, fill: colorPunto }, fila);
      }
      filas.push(fila);
    }
  }
  let sueloVisible = true;
  function ponerSuelo(t) {
    if (!filas.length) return;
    grupoSuelo.setAttribute('display', sueloVisible ? 'inline' : 'none');
    const N = filas.length;
    filas.forEach((fila, j) => {
      const z = (((j + t * 0.35) % N) + N) % N / N;
      const y = suelo + (1280 - suelo + 80) * Math.pow(z, 1.9);
      const esc = 14 + 120 * Math.pow(z, 1.6);
      fila.setAttribute('transform', `translate(360 ${y.toFixed(1)}) scale(${esc.toFixed(2)})`);
      fila.setAttribute('opacity', (Math.min(1, z * 3) * (claro ? 0.38 : 0.22)).toFixed(3));
    });
  }

  return {
    color: base,
    claro,
    mostrarSuelo(v) {
      sueloVisible = !!v;
    },
    actualizar(t) {
      ponerSuelo(t);
      deriva.setAttribute('transform', `translate(${(-t * 3).toFixed(2)} ${(-t * 6).toFixed(2)})`);
      for (const m of motas) {
        const y = (((m.y + m.vy * t) % 1280) + 1280) % 1280;
        const x = m.x + Math.sin(t * 0.6 + m.fase) * 6;
        m.c.setAttribute('cx', x.toFixed(1));
        m.c.setAttribute('cy', y.toFixed(1));
      }
    },
  };
}
