// Props cel-shaded reutilizables para tres_comidas_al_dia (estándar Fase B1).
// Todos exponen .poner({ x, y, s, r, op, ... }), usan contorno C.tinta, sombreado 2 tonos y cero #000/#FFF crudos.
import {
  C,
  asegurarSVG,
  svgEl,
  lim,
  mezcla,
  crearGradienteCel,
} from '@libreria/papel2d/index.js';

function prepararSvg(padre, id) {
  return padre.tagName && padre.tagName.toLowerCase() === 'svg' ? padre : asegurarSVG(padre, id);
}

/**
 * Etiqueta legible: conserva su tamaño en escena (36 px) aunque el prop se dibuje pequeño.
 * `ajustar(s)` compensa la escala del prop; `yTop` es el borde superior en coordenadas del prop.
 */
function crearChip(g, { texto, x = 0, yTop = 12, fondo = '#1D2533', borde = '#E6D6BC', color = '#F7EFE0' }) {
  const chip = svgEl('g', {}, g);
  const w = Math.max(84, texto.length * 25 + 30);
  svgEl('rect', { x: -w / 2, y: 0, width: w, height: 48, rx: 11, fill: fondo, stroke: borde, 'stroke-width': 2.6 }, chip);
  const tx = svgEl('text', { x: 0, y: 37, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 36, fill: color }, chip);
  tx.textContent = texto;
  return {
    ajustar(s = 1) {
      chip.setAttribute('transform', `translate(${x} ${yTop}) scale(${(1 / Math.max(0.3, s)).toFixed(3)})`);
    },
  };
}

/**
 * Reloj industrial de bronce con engranajes girando y marcas de 3 comidas (08:00 · 13:00 · 20:00).
 */
export function crearRelojFabricaCine(padre, { id = 'rfab', etiqueta = '3×', conEngranajes = true } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const gEng = svgEl('g', {}, g);

  if (conEngranajes) {
    const dientes = 12;
    let d = '';
    for (let i = 0; i < dientes * 2; i++) {
      const a = (i / (dientes * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 116 : 98;
      d += `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)} `;
    }
    svgEl('path', { d: `${d}Z`, fill: '#8B6239', stroke: '#3B2614', 'stroke-width': 3.5 }, gEng);
    svgEl('circle', { r: 78, fill: '#573B21', stroke: '#3B2614', 'stroke-width': 3 }, gEng);
  }

  const brass = crearGradienteCel(svg, `${id}-br`, '#D89E52', { tinteSombra: '#5E3B15', tinteLuz: '#FFE2A6' });
  svgEl('circle', { r: 92, fill: brass, stroke: '#3B2614', 'stroke-width': 4 }, g);
  svgEl('circle', { r: 76, fill: '#F7EEDB', stroke: '#5C3C1D', 'stroke-width': 3 }, g);

  // Sectores para 3 turnos únicamente en reloj industrial con engranajes (evita rozar etiquetas largas como "10 PM")
  if (conEngranajes) {
    const marcas = [-90, 30, 150];
    for (const deg of marcas) {
      const rad = (deg * Math.PI) / 180;
      svgEl('circle', { cx: Math.cos(rad) * 58, cy: Math.sin(rad) * 58, r: 9, fill: '#C94E3E', stroke: '#5A1F18', 'stroke-width': 2 }, g);
    }
  }

  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    svgEl('line', {
      x1: Math.sin(a) * 63, y1: -Math.cos(a) * 63,
      x2: Math.sin(a) * 72, y2: -Math.cos(a) * 72,
      stroke: '#3B2614', 'stroke-width': h % 3 === 0 ? 4 : 2,
    }, g);
  }

  if (etiqueta) {
    const fsEt = etiqueta.length > 3 ? 25 : 30;
    const txt = svgEl('text', { x: 0, y: 38, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': fsEt, fill: '#8F2E24' }, g);
    txt.textContent = etiqueta;
  }

  const manH = svgEl('line', { x1: 0, y1: 6, x2: 0, y2: -40, stroke: '#2B2019', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  const manM = svgEl('line', { x1: 0, y1: 8, x2: 0, y2: -56, stroke: '#C94E3E', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  svgEl('circle', { r: 7, fill: '#3B2614', stroke: '#F7EEDB', 'stroke-width': 2 }, g);

  return {
    el: g,
    poner({ x = 360, y = 420, s = 1, r = 0, op = 1, horaDeg = 30, minDeg = 120, engDeg = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      manH.setAttribute('transform', `rotate(${horaDeg.toFixed(1)})`);
      manM.setAttribute('transform', `rotate(${minDeg.toFixed(1)})`);
      gEng.setAttribute('transform', `rotate(${engDeg.toFixed(1)})`);
    },
  };
}

/**
 * Plato de comida cel-shaded con variantes ('normal', 'banquete', 'cuenco', 'chico', 'noche').
 */
export function crearPlatoComidaCine(padre, { id = 'plato', tipo = 'normal', etiqueta = '', flota = false } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const ceramica = crearGradienteCel(svg, `${id}-cer`, tipo === 'cuenco' ? '#8F603B' : '#F3EBDD', { tinteSombra: tipo === 'cuenco' ? '#4A2F1C' : '#B5A894' });
  const rX = tipo === 'banquete' ? 112 : tipo === 'chico' ? 42 : 64;
  const rY = tipo === 'banquete' ? 38 : tipo === 'chico' ? 16 : 24;

  // Sombra de contacto
  svgEl('ellipse', { cx: 0, cy: 14, rx: rX * 1.04, ry: rY * 0.85, fill: '#1D1512', opacity: flota ? 0 : 0.32, ...(flota ? {} : { 'data-vc-apoyo': id }) }, g);

  if (tipo === 'cuenco') {
    svgEl('path', { d: `M${-rX} -10 Q0 42 ${rX} -10 Z`, fill: ceramica, stroke: C.tinta, 'stroke-width': 3 }, g);
    svgEl('ellipse', { cx: 0, cy: -10, rx: rX, ry: 16, fill: '#D99B52', stroke: C.tinta, 'stroke-width': 3 }, g);
    svgEl('ellipse', { cx: -8, cy: -12, rx: rX * 0.55, ry: 8, fill: '#F0BC72', opacity: 0.8 }, g);
  } else {
    svgEl('ellipse', { cx: 0, cy: 4, rx: rX, ry: rY, fill: ceramica, stroke: C.tinta, 'stroke-width': 3 }, g);
    svgEl('ellipse', { cx: 0, cy: 0, rx: rX * 0.74, ry: rY * 0.66, fill: '#E4D8C5' }, g);

    if (tipo === 'banquete') {
      svgEl('ellipse', { cx: -28, cy: -6, rx: 32, ry: 18, fill: '#C87846', stroke: C.tinta, 'stroke-width': 2.5 }, g);
      svgEl('ellipse', { cx: 26, cy: -10, rx: 28, ry: 16, fill: '#D99B52', stroke: C.tinta, 'stroke-width': 2.5 }, g);
      svgEl('circle', { cx: -6, cy: -16, r: 10, fill: '#5F9650', stroke: C.tinta, 'stroke-width': 1.8 }, g);
      svgEl('circle', { cx: 12, cy: -18, r: 9, fill: '#C94E3E', stroke: C.tinta, 'stroke-width': 1.8 }, g);
    } else if (tipo === 'noche') {
      // Proteína asada con marcas de parrilla + guarnición dorada + ensalada
      svgEl('ellipse', { cx: -14, cy: -5, rx: 24, ry: 13, fill: '#C96D3B', stroke: C.tinta, 'stroke-width': 2.2 }, g);
      svgEl('line', { x1: -24, y1: -10, x2: -14, y2: 1, stroke: '#5C2C18', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
      svgEl('line', { x1: -12, y1: -12, x2: -2, y2: -1, stroke: '#5C2C18', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
      svgEl('ellipse', { cx: 18, cy: -6, rx: 19, ry: 11, fill: '#E8B858', stroke: C.tinta, 'stroke-width': 2.2 }, g);
      svgEl('circle', { cx: 4, cy: 4, r: 9, fill: '#579655', stroke: C.tinta, 'stroke-width': 2 }, g);
    } else {
      svgEl('ellipse', { cx: -14, cy: -4, rx: rX * 0.34, ry: rY * 0.45, fill: '#D48C42', stroke: C.tinta, 'stroke-width': 2.2 }, g);
      svgEl('ellipse', { cx: 16, cy: -6, rx: rX * 0.28, ry: rY * 0.38, fill: '#579655', stroke: C.tinta, 'stroke-width': 2.2 }, g);
      svgEl('circle', { cx: 0, cy: -8, r: Math.max(5, rX * 0.14), fill: '#D45746', stroke: C.tinta, 'stroke-width': 1.8 }, g);
    }
  }

  const vapores = [];
  for (let i = -1; i <= 1; i++) {
    const v = svgEl('path', {
      d: `M${i * 18} -24 Q${i * 18 - 8} -44 ${i * 18} -64`,
      fill: 'none', stroke: '#F7F0E3', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.5,
    }, g);
    vapores.push(v);
  }

  const chip = etiqueta ? crearChip(g, { texto: etiqueta, yTop: 8 }) : null;


  const tachon = svgEl('g', { opacity: 0 }, g);
  svgEl('line', { x1: -rX * 0.7, y1: -28, x2: rX * 0.7, y2: 18, stroke: '#D4483B', 'stroke-width': 9, 'stroke-linecap': 'round' }, tachon);
  svgEl('line', { x1: rX * 0.7, y1: -28, x2: -rX * 0.7, y2: 18, stroke: '#D4483B', 'stroke-width': 9, 'stroke-linecap': 'round' }, tachon);

  return {
    el: g,
    poner({ x = 360, y = 660, s = 1, r = 0, op = 1, t = 0, vapor = 0.6, tachado = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      if (chip) chip.ajustar(s);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      tachon.setAttribute('opacity', lim(tachado, 0, 1).toFixed(3));
      for (let i = 0; i < vapores.length; i++) {
        const ph = (t * 0.9 + i * 0.33) % 1;
        vapores[i].setAttribute('transform', `translate(0, ${(-ph * 18).toFixed(1)})`);
        vapores[i].setAttribute('opacity', (Math.sin(ph * Math.PI) * vapor).toFixed(3));
      }
    },
  };
}

function oscurecerHex(hex, q = 0.5) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - q) + 16 * q);
  const g = Math.round(((n >> 8) & 255) * (1 - q) + 24 * q);
  const b = Math.round((n & 255) * (1 - q) + 32 * q);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function crearSelloCine(padre, { id = 'sello', texto = 'REGLA 3×', color = '#C9443A' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const w = Math.max(180, texto.length * 22 + 56);
  svgEl('rect', { x: -w / 2, y: -38, width: w, height: 76, rx: 12, fill: '#F7F0E3', opacity: 0.94, stroke: color, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -w / 2 + 8, y: -30, width: w - 16, height: 60, rx: 7, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': '8 5' }, g);
  const tx = svgEl('text', { x: 0, y: 11, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 32, 'letter-spacing': 3, fill: oscurecerHex(color, 0.55) }, g);
  tx.textContent = texto;
  return {
    el: g,
    poner({ x = 360, y = 500, s = 1, r = -6, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Comparativa de 3 columnas (2× / 3× / 6×) mostrando el mismo nivel de grasa perdida (Beat 05).
 */
export function crearComparativaGrasaCine(padre, { id = 'cg5' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('rect', { x: -290, y: -232, width: 580, height: 396, rx: 18, fill: '#223B54', stroke: '#7CC6DE', 'stroke-width': 4 }, g);
  const tit = svgEl('text', { x: 0, y: -178, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 42, 'letter-spacing': 2, fill: '#A2E7F5', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  tit.textContent = 'GRASA PERDIDA';
  const sub = svgEl('text', { x: 0, y: -132, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 800, 'font-size': 36, fill: '#EAF3FA' }, g);
  sub.textContent = 'MISMAS CALORÍAS';

  const items = [
    { label: '2× DÍA', x: -180, col: '#48C4A0' },
    { label: '3× DÍA', x: 0, col: '#F0B44C' },
    { label: '6× DÍA', x: 180, col: '#E3725B' },
  ];
  const barras = [];
  const valTexts = [];
  for (const it of items) {
    svgEl('rect', { x: it.x - 46, y: -80, width: 92, height: 180, rx: 10, fill: '#16283C', stroke: '#325673', 'stroke-width': 2.5 }, g);
    const bar = svgEl('rect', { x: it.x - 42, y: 96, width: 84, height: 0, rx: 8, fill: it.col }, g);
    const lbl = svgEl('text', { x: it.x, y: 143, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 38, fill: '#EAF3FA', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
    lbl.textContent = it.label;
    const vt = svgEl('text', { x: it.x, y: -88, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 800, 'font-size': 30, fill: it.col, opacity: 0 }, g);
    vt.textContent = '= IGUAL';
    barras.push(bar);
    valTexts.push(vt);
  }
  const lineaRef = svgEl('line', { x1: -255, y1: -12, x2: 255, y2: -12, stroke: '#FFE69C', 'stroke-width': 3.5, 'stroke-dasharray': '10 8', opacity: 0 }, g);

  return {
    el: g,
    poner({ x = 360, y = 550, s = 1, op = 1, progreso = 0, revelarIgual = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const h = lim(progreso, 0, 1) * 108;
      for (let i = 0; i < barras.length; i++) {
        barras[i].setAttribute('y', (96 - h).toFixed(1));
        barras[i].setAttribute('height', h.toFixed(1));
        valTexts[i].setAttribute('opacity', lim(revelarIgual, 0, 1).toFixed(3));
      }
      lineaRef.setAttribute('opacity', lim(revelarIgual, 0, 1).toFixed(3));
    },
  };
}

/**
 * Balanza de calorías (Beat 06).
 */
export function crearBalanzaCaloriasCine(padre, { id = 'bal6' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('ellipse', { cx: 0, cy: 168, rx: 104, ry: 12, fill: '#14121B', opacity: 0.32, 'data-vc-apoyo': id }, g);
  svgEl('rect', { x: -86, y: 140, width: 172, height: 28, rx: 8, fill: '#3A506B', stroke: '#152230', 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: -12, y: -115, width: 24, height: 260, rx: 6, fill: '#5B7C99', stroke: '#152230', 'stroke-width': 3.5 }, g);
  svgEl('circle', { cx: 0, cy: -115, r: 18, fill: '#F0B44C', stroke: '#5C3A12', 'stroke-width': 3.5 }, g);

  const brazo = svgEl('g', { transform: 'translate(0, -115)' }, g);
  svgEl('rect', { x: -215, y: -10, width: 430, height: 20, rx: 10, fill: '#D9A052', stroke: '#4A2F12', 'stroke-width': 3.5 }, brazo);

  const platIzq = svgEl('g', { transform: 'translate(-185, 8)' }, brazo);
  svgEl('line', { x1: 0, y1: 0, x2: -62, y2: 118, stroke: '#8BA8C2', 'stroke-width': 3 }, platIzq);
  svgEl('line', { x1: 0, y1: 0, x2: 62, y2: 118, stroke: '#8BA8C2', 'stroke-width': 3 }, platIzq);
  svgEl('rect', { x: -82, y: 118, width: 164, height: 18, rx: 6, fill: '#4BA4C4', stroke: '#132738', 'stroke-width': 3 }, platIzq);
  for (let i = 0; i < 6; i++) {
    const cx = -50 + (i % 3) * 50;
    const cy = i < 3 ? 102 : 76;
    svgEl('ellipse', { cx, cy, rx: 20, ry: 9, fill: '#F3EBDD', stroke: C.tinta, 'stroke-width': 2 }, platIzq);
    svgEl('ellipse', { cx: cx - 4, cy: cy - 3, rx: 8, ry: 4, fill: '#D47B46' }, platIzq);
    svgEl('circle', { cx: cx + 6, cy: cy - 3, r: 4, fill: '#579655' }, platIzq);
  }
  const tI = svgEl('text', { x: 0, y: 178, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 44, fill: '#FFE2A6', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, platIzq);
  tI.textContent = '6×';

  const platDer = svgEl('g', { transform: 'translate(185, 8)' }, brazo);
  svgEl('line', { x1: 0, y1: 0, x2: -62, y2: 118, stroke: '#8BA8C2', 'stroke-width': 3 }, platDer);
  svgEl('line', { x1: 0, y1: 0, x2: 62, y2: 118, stroke: '#8BA8C2', 'stroke-width': 3 }, platDer);
  svgEl('rect', { x: -82, y: 118, width: 164, height: 18, rx: 6, fill: '#48C4A0', stroke: '#12362C', 'stroke-width': 3 }, platDer);
  for (let i = 0; i < 3; i++) {
    const cx = -42 + i * 42;
    svgEl('ellipse', { cx, cy: 100, rx: 26, ry: 11, fill: '#F3EBDD', stroke: C.tinta, 'stroke-width': 2 }, platDer);
    svgEl('ellipse', { cx: cx - 5, cy: 96, rx: 11, ry: 5, fill: '#C87846' }, platDer);
    svgEl('ellipse', { cx: cx + 7, cy: 96, rx: 8, ry: 4, fill: '#579655' }, platDer);
  }
  const tD = svgEl('text', { x: 0, y: 178, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 44, fill: '#A2F0D8', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, platDer);
  tD.textContent = '3×';

  return {
    el: g,
    poner({ x = 360, y = 535, s = 1, op = 1, anguloDeg = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      brazo.setAttribute('transform', `translate(0, -115) rotate(${anguloDeg.toFixed(2)})`);
      platIzq.setAttribute('transform', `translate(-185, 8) rotate(${(-anguloDeg).toFixed(2)})`);
      platDer.setAttribute('transform', `translate(185, 8) rotate(${(-anguloDeg).toFixed(2)})`);
    },
  };
}

/**
 * Medidor de hambre vertical (Beat 07).
 */
export function crearMedidorHambreCine(padre, { id = 'mh7' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('rect', { x: -260, y: -180, width: 520, height: 350, rx: 18, fill: '#223B54', stroke: '#7CC6DE', 'stroke-width': 4 }, g);
  const tit = svgEl('text', { x: 0, y: -130, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 36, 'letter-spacing': 1, fill: '#FFE2A6', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  tit.textContent = 'NIVEL DE HAMBRE';

  svgEl('rect', { x: -165, y: -85, width: 94, height: 180, rx: 14, fill: '#16283C', stroke: '#3A5E82', 'stroke-width': 3 }, g);
  const bar3 = svgEl('rect', { x: -158, y: 88, width: 80, height: 0, rx: 10, fill: '#48C4A0' }, g);
  const l3 = svgEl('text', { x: -118, y: 134, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 30, fill: '#A2F0D8', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  l3.textContent = '3× DÍA';

  svgEl('rect', { x: 71, y: -85, width: 94, height: 180, rx: 14, fill: '#16283C', stroke: '#3A5E82', 'stroke-width': 3 }, g);
  const bar6 = svgEl('rect', { x: 78, y: 88, width: 80, height: 0, rx: 10, fill: '#E35B4B' }, g);
  const l6 = svgEl('text', { x: 118, y: 134, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 30, fill: '#FFB3A8', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  l6.textContent = '6× DÍA';

  const alerta = svgEl('text', { x: 118, y: -95, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 30, fill: '#FF8C7A', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round', opacity: 0 }, g);
  alerta.textContent = '+ HAMBRE';

  return {
    el: g,
    poner({ x = 360, y = 525, s = 1, op = 1, p = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const q = lim(p, 0, 1);
      const h3 = q * 82;
      const h6 = q * 158;
      bar3.setAttribute('y', (88 - h3).toFixed(1));
      bar3.setAttribute('height', h3.toFixed(1));
      bar6.setAttribute('y', (88 - h6).toFixed(1));
      bar6.setAttribute('height', h6.toFixed(1));
      alerta.setAttribute('opacity', lim((q - 0.55) * 3, 0, 1).toFixed(3));
    },
  };
}

/**
 * Curva de glucosa e insulina comparando DÍA (suave verde) vs 10 PM NOCHE (pico rojo alto) (Beats 09, 10, 11).
 * Corregida en B1: cero colisión entre `lblDia` y la curva roja nocturna; lectura inmediata con leyenda separada.
 */
export function crearCurvaGlucosaCine(padre, { id = 'cg10', titulo = 'AZÚCAR EN SANGRE', modo = 'comparar' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);

  // Tarjeta monitor oscura de alto contraste
  svgEl('rect', { x: -292, y: -190, width: 584, height: 376, rx: 20, fill: '#17253B', stroke: '#7CA8D6', 'stroke-width': 4 }, g);
  svgEl('rect', { x: -274, y: -110, width: 548, height: 222, rx: 12, fill: '#0F1A2C', stroke: '#294163', 'stroke-width': 2 }, g);

  const tit = svgEl('text', {
    x: 0, y: -140, 'text-anchor': 'middle',
    'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 38, 'letter-spacing': 1,
    fill: '#ECF4FF', stroke: '#0D1524', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round',
  }, g);
  tit.textContent = titulo;

  // Líneas guía horizontales
  for (let i = 0; i < 4; i++) {
    const yy = -74 + i * 54;
    svgEl('line', { x1: -252, y1: yy, x2: 252, y2: yy, stroke: '#223552', 'stroke-width': 2, 'stroke-dasharray': i === 3 ? 'none' : '6 6' }, g);
  }

  // Curva día (verde suave, estable)
  const dDia = 'M-240 86 Q-120 42 -20 48 Q95 56 240 84';
  const pathDia = svgEl('path', {
    d: dDia, fill: 'none', stroke: '#48D1A0', 'stroke-width': 9, 'stroke-linecap': 'round',
    'stroke-dasharray': 560, 'stroke-dashoffset': 560,
  }, g);

  // Curva noche (pico rojo alto desplazado a la izquierda-centro)
  const dNoche = 'M-240 86 Q-160 72 -96 -68 Q-54 -96 14 -6 Q105 64 240 74';
  const pathNoche = svgEl('path', {
    d: dNoche, fill: 'none', stroke: '#F05B4B', 'stroke-width': 10, 'stroke-linecap': 'round',
    'stroke-dasharray': 660, 'stroke-dashoffset': 660,
  }, g);

  // Punto luminoso en el pico nocturno
  const dot = svgEl('circle', { cx: -68, cy: -78, r: 11, fill: '#FFE2A6', stroke: '#F05B4B', 'stroke-width': 4, opacity: 0 }, g);

  // Etiqueta NOCHE despejada a la derecha del pico (sin chocar con la curva ni con el título)
  const gLblNoche = svgEl('g', { opacity: 0 }, g);
  svgEl('rect', { x: -34, y: -106, width: 280, height: 42, rx: 10, fill: '#4A1B1E', stroke: '#F05B4B', 'stroke-width': 2.5 }, gLblNoche);
  const lblNoche = svgEl('text', {
    x: 106, y: -76, 'text-anchor': 'middle',
    'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 27,
    fill: '#FFD0C7',
  }, gLblNoche);
  lblNoche.textContent = modo === 'bajada' ? 'ESTABLE' : '10:00 PM · PICO';

  // Etiqueta DÍA en la franja inferior limpia (cero colisión con la curva roja nocturna)
  const gLblDia = svgEl('g', { opacity: 0 }, g);
  svgEl('circle', { cx: -270, cy: 147, r: 8, fill: '#48D1A0' }, gLblDia);
  const lblDia = svgEl('text', {
    x: -254, y: 157, 'text-anchor': 'start',
    'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': modo === 'bajada' ? 31 : 27,
    fill: '#72EDBE',
  }, gLblDia);
  lblDia.textContent = modo === 'bajada' ? 'DE DÍA · INSULINA ESTABLE' : 'DE DÍA · CURVA SUAVE';

  // Indicador visual derecho de la barra inferior (si modo !== 'bajada')
  const gLblNochePie = svgEl('g', { opacity: 0 }, g);
  if (modo !== 'bajada') {
    svgEl('circle', { cx: 134, cy: 147, r: 8, fill: '#F05B4B' }, gLblNochePie);
    const lblNP = svgEl('text', {
      x: 148, y: 157, 'text-anchor': 'start',
      'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 27,
      fill: '#FFA496',
    }, gLblNochePie);
    lblNP.textContent = '10:00 PM';
  }

  return {
    el: g,
    poner({ x = 360, y = 520, s = 1, op = 1, avanceDia = 1, avanceNoche = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const qD = lim(avanceDia, 0, 1);
      const qN = lim(avanceNoche, 0, 1);
      pathDia.setAttribute('stroke-dashoffset', ((1 - qD) * 560).toFixed(1));
      gLblDia.setAttribute('opacity', lim((qD - 0.25) * 2.5, 0, 1).toFixed(3));
      pathNoche.setAttribute('stroke-dashoffset', ((1 - qN) * 660).toFixed(1));
      gLblNoche.setAttribute('opacity', lim((qN - 0.42) * 2.5, 0, 1).toFixed(3));
      gLblNochePie.setAttribute('opacity', lim((qN - 0.25) * 2.5, 0, 1).toFixed(3));
      dot.setAttribute('opacity', lim((qN - 0.42) * 3, 0, 1).toFixed(3));
    },
  };
}

/**
 * Arco solar diurno vs noche cerrada (Beats 11 & 14).
 */
export function crearArcoSolarCine(padre, { id = 'sol11' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('rect', { x: -275, y: -185, width: 550, height: 345, rx: 22, fill: '#1E3552', stroke: '#84B5DE', 'stroke-width': 4 }, g);
  svgEl('path', { d: 'M-210 80 A210 190 0 0 1 210 80', fill: 'none', stroke: '#2F4A6E', 'stroke-width': 26, 'stroke-linecap': 'round' }, g);
  const arcoLuz = svgEl('path', { d: 'M-210 80 A210 190 0 0 1 210 80', fill: 'none', stroke: '#F7C96B', 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-dasharray': 660, 'stroke-dashoffset': 660 }, g);
  svgEl('line', { x1: -240, y1: 82, x2: 240, y2: 82, stroke: '#8BA8C4', 'stroke-width': 4 }, g);

  const lAm = svgEl('text', { x: -185, y: 138, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 31, fill: '#FFE2A6', stroke: '#121D2E', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  lAm.textContent = '07:00';
  const lPm = svgEl('text', { x: 185, y: 138, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 31, fill: '#94B2D8', stroke: '#121D2E', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  lPm.textContent = '19:00';
  const lCen = svgEl('text', { x: 0, y: 138, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 31, fill: '#6EE7B7', stroke: '#121D2E', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  lCen.textContent = 'LUZ SOLAR';

  const sol = svgEl('g', {}, g);
  svgEl('circle', { r: 34, fill: '#F7C96B', opacity: 0.35 }, sol);
  svgEl('circle', { r: 22, fill: '#FFE68F', stroke: '#D48A2C', 'stroke-width': 3 }, sol);

  return {
    el: g,
    poner({ x = 360, y = 490, s = 1, op = 1, progresoSol = 0.5 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const q = lim(progresoSol, 0, 1);
      arcoLuz.setAttribute('stroke-dashoffset', ((1 - q) * 660).toFixed(1));
      const ang = Math.PI - q * Math.PI;
      const sx = Math.cos(ang) * 210;
      const sy = 80 - Math.sin(ang) * 190;
      sol.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`);
    },
  };
}

/**
 * Metáfora visual de reposo metabólico nocturno (Beat 10 P3):
 * Páncreas estilizado en modo reposo con luna creciente, gotas de insulina al mínimo y ondas lentas de sueño.
 * Cero píldoras See-Say: comunica el concepto 100 % en mudo.
 */
export function crearPancreasReposoCine(padre, { id = 'panc10' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);

  // Halo nocturno circular
  svgEl('circle', { cx: 0, cy: 0, r: 148, fill: '#13223A', stroke: '#5B88B8', 'stroke-width': 4 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 128, fill: '#0E192C', stroke: '#294469', 'stroke-width': 2.5, 'stroke-dasharray': '10 8' }, g);

  // Luna creciente arriba a la izquierda (modo nocturno activo)
  const gLuna = svgEl('g', { transform: 'translate(-78, -74)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 22, fill: '#F7DF99' }, gLuna);
  svgEl('circle', { cx: 9, cy: -5, r: 18, fill: '#0E192C' }, gLuna);

  // Páncreas estilizado cel-shaded (forma anatómica reconocible amigable, sombreado 2 tonos)
  const gOrgano = svgEl('g', { transform: 'translate(0, 6)' }, g);
  const gradPan = crearGradienteCel(svg, `${id}-pan`, '#E8A86C', { tinteSombra: '#8F5330', tinteLuz: '#FFD5A8' });
  svgEl('path', {
    d: 'M-92 22 C-98 -18 -56 -42 -10 -34 C38 -26 78 -36 102 -12 C114 0 104 28 76 34 C38 42 -6 28 -44 40 C-74 48 -90 42 -92 22 Z',
    fill: gradPan, stroke: C.tinta, 'stroke-width': 4,
  }, gOrgano);
  // Conducto interno sutil
  svgEl('path', {
    d: 'M-64 14 Q-12 2 76 4',
    fill: 'none', stroke: '#FFE6C4', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.72,
  }, gOrgano);
  // Ojos cerrados durmiendo (metáfora clara de reposo en mudo)
  svgEl('path', { d: 'M-42 -4 Q-32 4 -22 -4', fill: 'none', stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gOrgano);
  svgEl('path', { d: 'M-2 -6 Q8 2 18 -6', fill: 'none', stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gOrgano);

  // Letras "Z z z" flotando suavemente (ícono universal mudo de reposo)
  const zetas = [];
  const posZ = [[58, -56, 26], [84, -84, 21], [104, -108, 16]];
  for (let i = 0; i < posZ.length; i++) {
    const [zx, zy, fs] = posZ[i];
    const tz = svgEl('text', {
      x: zx, y: zy, 'text-anchor': 'middle',
      'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': fs,
      fill: '#9BD4F7', stroke: '#0E192C', 'stroke-width': 3, 'paint-order': 'stroke',
    }, g);
    tz.textContent = 'Z';
    zetas.push({ el: tz, x0: zx, y0: zy });
  }

  // Barra mínima de insulina abajo (1 sola gota activa frente a 4 apagadas -> lectura instantánea sin texto)
  const gBarra = svgEl('g', { transform: 'translate(0, 82)' }, g);
  svgEl('rect', { x: -82, y: -14, width: 164, height: 28, rx: 14, fill: '#172942', stroke: '#4A739C', 'stroke-width': 2.5 }, gBarra);
  const gotas = [];
  for (let i = 0; i < 4; i++) {
    const gx = -54 + i * 36;
    const gt = svgEl('path', {
      d: `M${gx} -9 C${gx + 7} -1 ${gx + 8} 6 ${gx} 9 C${gx - 8} 6 ${gx - 7} -1 ${gx} -9 Z`,
      fill: i === 0 ? '#72DDF7' : '#2C4363',
      stroke: C.tinta, 'stroke-width': 1.8,
    }, gBarra);
    gotas.push(gt);
  }

  return {
    el: g,
    poner({ x = 360, y = 470, s = 1, op = 1, t = 0, nivelInsulina = 0.25 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const resp = 1 + Math.sin(t * 2.0) * 0.035;
      gOrgano.setAttribute('transform', `translate(0, 6) scale(${resp.toFixed(3)}, ${(2 - resp).toFixed(3)})`);
      for (let i = 0; i < zetas.length; i++) {
        const ph = (t * 0.55 + i * 0.28) % 1;
        zetas[i].el.setAttribute('transform', `translate(${(Math.sin(ph * Math.PI * 2) * 4).toFixed(1)}, ${(-ph * 16).toFixed(1)})`);
        zetas[i].el.setAttribute('opacity', (Math.sin(ph * Math.PI) * 0.92).toFixed(3));
      }
      const activas = Math.max(1, Math.round(lim(nivelInsulina, 0, 1) * 4));
      for (let i = 0; i < gotas.length; i++) {
        gotas[i].setAttribute('fill', i < activas ? '#72DDF7' : '#283E5C');
        gotas[i].setAttribute('opacity', i < activas ? '1' : '0.45');
      }
    },
  };
}

/**
 * Ilustración de escena en viñeta Papel 2D Cinético para grupos con demanda energética continua (Beat 13).
 * Sin tarjetas pastel desconectadas ni rótulos See-Say: personajes ilustrados + contexto físico y barra de energía viva.
 */
export function crearVinetaGrupoCine(padre, { id = 'vg13', tipo = 'embarazo', color = '#D97B59' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);

  // Marco circular/escudo editorial integrado a la paleta cinematográfica
  const fondoGrad = crearGradienteCel(svg, `${id}-fg`, tipo === 'embarazo' ? '#3B2A38' : tipo === 'ninez' ? '#1E3E3B' : '#1E314A', {
    tinteSombra: '#111824',
    tinteLuz: color,
  });
  svgEl('rect', { x: -240, y: -210, width: 480, height: 420, rx: 34, fill: fondoGrad, stroke: color, 'stroke-width': 5 }, g);
  svgEl('rect', { x: -224, y: -194, width: 448, height: 388, rx: 24, fill: 'none', stroke: '#F7EFE0', 'stroke-width': 2, opacity: 0.28 }, g);

  // Suelo interno dentro de la viñeta
  svgEl('path', { d: 'M-236 120 L236 120 L236 176 Q236 206 206 206 L-206 206 Q-236 206 -236 176 Z', fill: '#121926', opacity: 0.45 }, g);

  const gEscena = svgEl('g', {}, g);
  const gPulso = svgEl('g', {}, g);
  const barrasEnergia = [];

  if (tipo === 'embarazo') {
    // Ventana cálida interior + figura materna ilustrada con panza luminosa + cuenco nutritivo
    svgEl('circle', { cx: 0, cy: -18, r: 122, fill: color, opacity: 0.16 }, gEscena);
    // Cabello largo y cabeza expresiva
    svgEl('path', { d: 'M-44 -116 C-62 -86 -66 -32 -48 6 L-12 6 L-12 -116 Z', fill: '#2B1F1E', stroke: C.tinta, 'stroke-width': 3.5 }, gEscena);
    svgEl('circle', { cx: -12, cy: -102, r: 30, fill: '#F0BD99', stroke: C.tinta, 'stroke-width': 3.5 }, gEscena);
    svgEl('path', { d: 'M-42 -106 C-38 -134 12 -136 18 -108 C4 -116 -24 -116 -42 -106 Z', fill: '#2B1F1E', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    // Ojo sereno y sonrisa cálida
    svgEl('path', { d: 'M-2 -102 Q4 -107 10 -102', fill: 'none', stroke: C.tinta, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, gEscena);
    svgEl('path', { d: 'M-4 -88 Q4 -82 12 -88', fill: 'none', stroke: C.tinta, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, gEscena);
    // Vestido cálido + silueta gestante suave
    svgEl('path', {
      d: 'M-42 -68 L14 -68 C36 -56 64 -26 62 18 C60 66 26 112 22 128 L-58 128 C-56 62 -52 -24 -42 -68 Z',
      fill: '#D97B59', stroke: C.tinta, 'stroke-width': 4,
    }, gEscena);
    // Halo de vida/energía en el vientre + brazo acunando
    svgEl('circle', { cx: 24, cy: 14, r: 34, fill: '#FFE2A6', opacity: 0.35 }, gPulso);
    svgEl('path', { d: 'M-14 -42 Q-26 6 24 20', fill: 'none', stroke: '#F0BD99', 'stroke-width': 13, 'stroke-linecap': 'round' }, gEscena);
    svgEl('path', { d: 'M-14 -42 Q-26 6 24 20', fill: 'none', stroke: C.tinta, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, gEscena);
    // Pequeño corazón cálido luminoso
    svgEl('path', { d: 'M24 2 C24 -6 14 -6 14 2 C14 10 24 18 24 18 C24 18 34 10 34 2 C34 -6 24 -6 24 2 Z', fill: '#FFE6A8', stroke: C.tinta, 'stroke-width': 2 }, gPulso);
    // Plato nutritivo en mesa lateral derecha
    svgEl('ellipse', { cx: 132, cy: 96, rx: 46, ry: 16, fill: '#F3EBDD', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    svgEl('ellipse', { cx: 124, cy: 90, rx: 16, ry: 9, fill: '#579655', stroke: C.tinta, 'stroke-width': 2 }, gEscena);
    svgEl('ellipse', { cx: 142, cy: 90, rx: 14, ry: 8, fill: '#E8B858', stroke: C.tinta, 'stroke-width': 2 }, gEscena);
  } else if (tipo === 'ninez') {
    // Escala de crecimiento en pared + niño sonriente con brazos arriba + manzana/plato saludable
    for (let i = 0; i < 6; i++) {
      const yy = 96 - i * 38;
      svgEl('line', { x1: -188, y1: yy, x2: i % 2 === 0 ? -144 : -162, y2: yy, stroke: '#A2F0D8', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.72 }, gEscena);
    }
    // Flecha ascendente de crecimiento
    svgEl('path', { d: 'M-166 104 L-166 -124 M-182 -106 L-166 -128 L-150 -106', fill: 'none', stroke: '#FFE2A6', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gPulso);

    // Niño ilustrado cel-shaded
    svgEl('rect', { x: -34, y: -32, width: 68, height: 84, rx: 20, fill: '#48C4A0', stroke: C.tinta, 'stroke-width': 4 }, gEscena);
    svgEl('rect', { x: -28, y: 48, width: 22, height: 68, rx: 10, fill: '#2B4A66', stroke: C.tinta, 'stroke-width': 3.5 }, gEscena);
    svgEl('rect', { x: 6, y: 48, width: 22, height: 68, rx: 10, fill: '#2B4A66', stroke: C.tinta, 'stroke-width': 3.5 }, gEscena);
    // Brazos celebrando crecimiento
    svgEl('path', { d: 'M-34 -16 L-76 -58', fill: 'none', stroke: '#48C4A0', 'stroke-width': 18, 'stroke-linecap': 'round' }, gEscena);
    svgEl('path', { d: 'M-34 -16 L-76 -58', fill: 'none', stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gEscena);
    svgEl('circle', { cx: -78, cy: -60, r: 10, fill: '#F0BD99', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    svgEl('path', { d: 'M34 -16 L76 -58', fill: 'none', stroke: '#48C4A0', 'stroke-width': 18, 'stroke-linecap': 'round' }, gEscena);
    svgEl('path', { d: 'M34 -16 L76 -58', fill: 'none', stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gEscena);
    svgEl('circle', { cx: 78, cy: -60, r: 10, fill: '#F0BD99', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    // Cabeza alegre
    svgEl('circle', { cx: 0, cy: -74, r: 36, fill: '#F0BD99', stroke: C.tinta, 'stroke-width': 4 }, gEscena);
    svgEl('circle', { cx: -18, cy: -102, r: 14, fill: '#2D221D', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    svgEl('circle', { cx: 2, cy: -108, r: 16, fill: '#2D221D', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    svgEl('circle', { cx: 22, cy: -100, r: 13, fill: '#2D221D', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    svgEl('circle', { cx: -12, cy: -76, r: 4.5, fill: C.tinta }, gEscena);
    svgEl('circle', { cx: 12, cy: -76, r: 4.5, fill: C.tinta }, gEscena);
    svgEl('path', { d: 'M-12 -60 Q0 -48 12 -60 Z', fill: '#FFF7EB', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    // Lonchera/manzana derecha
    svgEl('circle', { cx: 136, cy: 90, r: 22, fill: '#E05A47', stroke: C.tinta, 'stroke-width': 3 }, gEscena);
    svgEl('path', { d: 'M136 68 Q144 56 154 62', fill: 'none', stroke: '#579655', 'stroke-width': 4, 'stroke-linecap': 'round' }, gEscena);
  } else {
    // Atleta en zancada dinámica + líneas de velocidad + batería de energía compartida
    for (let i = 0; i < 4; i++) {
      svgEl('line', { x1: -206, y1: -92 + i * 54, x2: -94 - (i % 2) * 30, y2: -92 + i * 54, stroke: '#7FE3F4', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.55 }, gPulso);
    }
    // Torso inclinado hacia adelante en carrera
    svgEl('g', { transform: 'translate(-12, 0)' }, gEscena);
    svgEl('path', { d: 'M-18 18 L-68 78 L-102 68', fill: 'none', stroke: '#233044', 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEscena);
    svgEl('path', { d: 'M12 18 L58 64 L32 114', fill: 'none', stroke: '#1B2536', 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEscena);
    svgEl('path', { d: 'M-12 -64 L28 -54 L14 26 L-26 16 Z', fill: '#3A82C4', stroke: C.tinta, 'stroke-width': 4, 'stroke-linejoin': 'round' }, gEscena);
    // Brazos en braceo de sprint
    svgEl('path', { d: 'M18 -46 L68 -24 L94 -54', fill: 'none', stroke: '#F0BD99', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEscena);
    svgEl('path', { d: 'M-10 -46 L-56 -22 L-42 12', fill: 'none', stroke: '#E0AC88', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEscena);
    // Cabeza con banda deportiva
    svgEl('circle', { cx: 24, cy: -94, r: 28, fill: '#F0BD99', stroke: C.tinta, 'stroke-width': 4 }, gEscena);
    svgEl('rect', { x: -2, y: -112, width: 52, height: 10, rx: 4, fill: '#F0B44C', stroke: C.tinta, 'stroke-width': 2.5 }, gEscena);
    svgEl('circle', { cx: 34, cy: -94, r: 4, fill: C.tinta }, gEscena);
    svgEl('path', { d: 'M24 -80 Q34 -76 42 -82', fill: 'none', stroke: C.tinta, 'stroke-width': 3, 'stroke-linecap': 'round' }, gEscena);
  }

  // Barra de energía repartida (4 bloques que se cargan secuencialmente — metáfora pura sin texto See-Say)
  svgEl('rect', { x: -154, y: 144, width: 308, height: 34, rx: 14, fill: '#121B29', stroke: '#8CA8C8', 'stroke-width': 3 }, g);
  for (let i = 0; i < 4; i++) {
    const b = svgEl('rect', {
      x: -144 + i * 74, y: 151, width: 64, height: 20, rx: 7,
      fill: color, opacity: 0.25,
    }, g);
    barrasEnergia.push(b);
  }

  return {
    el: g,
    poner({ x = 360, y = 500, s = 1, r = 0, op = 1, t = 0, energia = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const pPulso = 1 + Math.sin(t * 4.2) * 0.05;
      gPulso.setAttribute('transform', `scale(${pPulso.toFixed(3)})`);
      const qE = lim(energia, 0, 1);
      for (let i = 0; i < barrasEnergia.length; i++) {
        const umbral = i / barrasEnergia.length;
        const activo = lim((qE - umbral) * barrasEnergia.length, 0, 1);
        barrasEnergia[i].setAttribute('opacity', (0.2 + activo * 0.8).toFixed(3));
      }
    },
  };
}

/**
 * Tarjeta editorial para grupos especiales (conservada por compatibilidad con Beat 12; visual mejorado).
 */
export function crearTarjetaGrupoCine(padre, { id = 'tg12', tipo = 'insulina', titulo = 'DIABETES', subtitulo = 'INSULINA', color = '#D4483B' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('rect', { x: -195, y: -125, width: 390, height: 250, rx: 22, fill: '#F5ECDC', stroke: color, 'stroke-width': 6 }, g);
  if (titulo) {
    svgEl('rect', { x: -195, y: -125, width: 390, height: 58, rx: 16, fill: color }, g);
    const t1 = svgEl('text', { x: 0, y: -86, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 26, 'letter-spacing': 3, fill: '#FFF7EB', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
    t1.textContent = titulo;
  }
  if (subtitulo) {
    const t2 = svgEl('text', { x: 0, y: 94, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 800, 'font-size': 21, 'letter-spacing': 2, fill: '#2B3140' }, g);
    t2.textContent = subtitulo;
  }

  const ic = svgEl('g', { transform: 'translate(0, 8)' }, g);
  if (tipo === 'insulina') {
    svgEl('path', { d: 'M0 -42 C24 -10 30 14 0 38 C-30 14 -24 -10 0 -42 Z', fill: color, stroke: C.tinta, 'stroke-width': 3 }, ic);
    svgEl('path', { d: 'M-8 -8 L-8 16 M8 -8 L8 16 M-8 16 L8 16', fill: 'none', stroke: '#FFF7EB', 'stroke-width': 4, 'stroke-linecap': 'round' }, ic);
  } else if (tipo === 'embarazo') {
    svgEl('circle', { cx: 0, cy: -34, r: 16, fill: color, stroke: C.tinta, 'stroke-width': 2.5 }, ic);
    svgEl('path', { d: 'M-18 44 C-20 -6 -8 -14 2 -14 C24 -14 34 8 24 28 C18 40 6 44 -18 44 Z', fill: color, stroke: C.tinta, 'stroke-width': 2.5 }, ic);
  } else if (tipo === 'ninez') {
    svgEl('circle', { cx: 0, cy: -22, r: 22, fill: color, stroke: C.tinta, 'stroke-width': 2.5 }, ic);
    svgEl('rect', { x: -24, y: 4, width: 48, height: 38, rx: 14, fill: color, stroke: C.tinta, 'stroke-width': 2.5 }, ic);
  } else {
    svgEl('circle', { cx: 14, cy: -36, r: 14, fill: color, stroke: C.tinta, 'stroke-width': 2.5 }, ic);
    svgEl('path', { d: 'M-16 38 L0 0 L24 12 M0 0 L-22 -10 M-8 -16 L24 -18', fill: 'none', stroke: color, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ic);
  }

  return {
    el: g,
    poner({ x = 360, y = 500, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Etiqueta tipo píldora editorial (conservada por compatibilidad con beats aún no migrados).
 */
export function crearEtiquetaPildoraCine(padre, { id = 'pill', texto = 'DATO', fondo = '#243447', colorTexto = '#FFF7EB', borde = '#FFE2A6' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const w = Math.max(190, texto.length * 20 + 64);
  svgEl('rect', { x: -w / 2, y: -32, width: w, height: 64, rx: 32, fill: fondo, stroke: borde, 'stroke-width': 4 }, g);
  const tx = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 27, 'letter-spacing': 2.5, fill: colorTexto }, g);
  tx.textContent = texto;
  return {
    el: g,
    poner({ x = 360, y = 400, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Insignia circular editorial (conservada por compatibilidad con beats aún no migrados).
 */
export function crearMedallonCine(padre, { id = 'medc', linea1 = 'SIN', linea2 = 'VENTAJA', color = '#3E8E6B' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('circle', { r: 78, fill: color, stroke: '#FFF7EB', 'stroke-width': 6 }, g);
  svgEl('circle', { r: 66, fill: 'none', stroke: '#FFF7EB', 'stroke-width': 2.5, opacity: 0.65 }, g);
  const t1 = svgEl('text', { x: 0, y: -4, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 26, fill: '#FFF7EB', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  t1.textContent = linea1;
  const t2 = svgEl('text', { x: 0, y: 26, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 800, 'font-size': 20, fill: '#FFEBA8', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
  t2.textContent = linea2;
  return {
    el: g,
    poner({ x = 360, y = 500, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Bandeja ilustrada cel-shaded en Papel 2D Cinético con platos de comida reconocible (1, 2, 3 o 6 porciones).
 * Rediseñada en B1: elimina por completo las elipses blancas con punto central que parecían ojos / cíclope.
 */
export function crearBandejaMultiCine(padre, { id = 'bmulti', cantidad = 3, etiqueta = '3×', color = '#48C4A0' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);

  const gradBandeja = crearGradienteCel(svg, `${id}-tray`, '#C99560', { tinteSombra: '#6E4826', tinteLuz: '#F0CA9A' });
  const gradCer = crearGradienteCel(svg, `${id}-cer`, '#F5EDE0', { tinteSombra: '#BDB09B' });

  // Sombra de contacto + bandeja de madera con asas laterales y sombreado 2 tonos
  svgEl('ellipse', { cx: 0, cy: 52, rx: 132, ry: 22, fill: '#14121B', opacity: 0.34, 'data-vc-apoyo': id }, g);
  // Asas metálicas
  svgEl('rect', { x: -136, y: 6, width: 18, height: 24, rx: 6, fill: '#6E4826', stroke: C.tinta, 'stroke-width': 3 }, g);
  svgEl('rect', { x: 118, y: 6, width: 18, height: 24, rx: 6, fill: '#6E4826', stroke: C.tinta, 'stroke-width': 3 }, g);
  // Base de bandeja
  svgEl('rect', { x: -124, y: -26, width: 248, height: 76, rx: 16, fill: gradBandeja, stroke: C.tinta, 'stroke-width': 3.8 }, g);
  svgEl('rect', { x: -114, y: -18, width: 228, height: 60, rx: 10, fill: '#A87444', stroke: '#6E4826', 'stroke-width': 2 }, g);

  const cols = cantidad <= 3 ? cantidad : 3;
  const rows = cantidad <= 3 ? 1 : 2;
  const esUnico = cantidad === 1;
  const rxP = esUnico ? 56 : cantidad === 2 ? 38 : 28;
  const ryP = esUnico ? 24 : cantidad === 2 ? 17 : 13;

  for (let i = 0; i < cantidad; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const dx = cols === 1 ? 0 : (col - (cols - 1) / 2) * (cantidad === 2 ? 96 : 70);
    const dy = rows === 1 ? 12 : row === 0 ? -1 : 26;

    const gp = svgEl('g', { transform: `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})` }, g);
    // Sombra bajo plato
    svgEl('ellipse', { cx: 0, cy: 5, rx: rxP * 0.98, ry: ryP * 0.85, fill: '#4A2F18', opacity: 0.4 }, gp);
    // Plato de cerámica con borde de tinta y pozo interior
    svgEl('ellipse', { cx: 0, cy: 0, rx: rxP, ry: ryP, fill: gradCer, stroke: C.tinta, 'stroke-width': 2.6 }, gp);
    svgEl('ellipse', { cx: 0, cy: -1, rx: rxP * 0.72, ry: ryP * 0.64, fill: '#E3D7C4' }, gp);

    // Comida ilustrada reconocible (proteína + verdura + carbohidrato dorado, nunca un punto redondo tipo pupila)
    svgEl('ellipse', { cx: -rxP * 0.24, cy: -ryP * 0.14, rx: rxP * 0.34, ry: ryP * 0.42, fill: '#C86E3B', stroke: C.tinta, 'stroke-width': 1.8 }, gp);
    svgEl('ellipse', { cx: rxP * 0.24, cy: -ryP * 0.16, rx: rxP * 0.28, ry: ryP * 0.38, fill: '#549653', stroke: C.tinta, 'stroke-width': 1.8 }, gp);
    svgEl('ellipse', { cx: 0, cy: ryP * 0.18, rx: rxP * 0.24, ry: ryP * 0.28, fill: '#E6B958', stroke: C.tinta, 'stroke-width': 1.5 }, gp);
    if (esUnico) {
      // Marcas de parrilla y cubiertos laterales cuando es el plato protagonista
      svgEl('line', { x1: -22, y1: -8, x2: -12, y2: 1, stroke: '#5C2B14', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, gp);
      svgEl('line', { x1: -10, y1: -9, x2: 0, y2: 0, stroke: '#5C2B14', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, gp);
      // Tenedor izquierdo y cuchillo derecho sobre la bandeja
      svgEl('rect', { x: -82, y: -14, width: 6, height: 32, rx: 3, fill: '#D5DCE6', stroke: C.tinta, 'stroke-width': 2 }, gp);
      svgEl('rect', { x: 76, y: -14, width: 7, height: 32, rx: 3, fill: '#D5DCE6', stroke: C.tinta, 'stroke-width': 2 }, gp);
    }
  }

  const chip = etiqueta ? crearChip(g, { texto: etiqueta, yTop: 30, fondo: '#192638', borde: color, color: '#FFF7EB' }) : null;


  return {
    el: g,
    poner({ x = 360, y = 610, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      if (chip) chip.ajustar(s);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Banquete romano de terracota y bronce (Beat 02): gran fuente con hogaza, uvas, aceitunas y ánfora.
 * Vajilla y alimentos 100 % diferenciados de los platos modernos.
 */
export function crearBanqueteRomanoCine(padre, { id = 'bqrom', etiqueta = 'CENA' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const terra = crearGradienteCel(svg, `${id}-ter`, '#C97B4B', { tinteSombra: '#6E391E', tinteLuz: '#F2B688' });
  const bronce = crearGradienteCel(svg, `${id}-brz`, '#D49A4A', { tinteSombra: '#6B4616', tinteLuz: '#FFE2A6' });

  // Sombra de contacto
  svgEl('ellipse', { cx: 0, cy: 22, rx: 128, ry: 34, fill: '#2B1A10', opacity: 0.34, 'data-vc-apoyo': id }, g);
  // Ánfora romana a la derecha
  const gAnf = svgEl('g', { transform: 'translate(108, -28)' }, g);
  svgEl('path', { d: 'M-14 -36 L-10 -18 C-24 -6 -22 30 0 46 C22 30 24 -6 10 -18 L14 -36 Z', fill: terra, stroke: C.tinta, 'stroke-width': 3 }, gAnf);
  svgEl('path', { d: 'M-12 -26 C-26 -24 -26 -8 -16 -6 M12 -26 C26 -24 26 -8 16 -6', fill: 'none', stroke: '#9E542D', 'stroke-width': 4, 'stroke-linecap': 'round' }, gAnf);
  svgEl('rect', { x: -16, y: -42, width: 32, height: 8, rx: 3, fill: '#DF9564', stroke: C.tinta, 'stroke-width': 2.5 }, gAnf);

  // Gran fuente ovalada de bronce/terracota (lanx)
  svgEl('ellipse', { cx: -12, cy: 8, rx: 108, ry: 34, fill: bronce, stroke: C.tinta, 'stroke-width': 3.5 }, g);
  svgEl('ellipse', { cx: -12, cy: 4, rx: 86, ry: 23, fill: '#E8C58E', stroke: '#8F5B24', 'stroke-width': 2 }, g);

  // Hogaza romana redonda cortada en cuñas (panis quadratus)
  svgEl('ellipse', { cx: -46, cy: -8, rx: 36, ry: 20, fill: '#D99648', stroke: C.tinta, 'stroke-width': 2.8 }, g);
  svgEl('path', { d: 'M-74 -8 Q-46 -18 -18 -8 M-46 -26 L-46 10', fill: 'none', stroke: '#8F521E', 'stroke-width': 2.4 }, g);
  // Pieza asada + hojas de laurel
  svgEl('ellipse', { cx: 18, cy: -10, rx: 30, ry: 16, fill: '#B55532', stroke: C.tinta, 'stroke-width': 2.5 }, g);
  svgEl('ellipse', { cx: -2, cy: -18, rx: 14, ry: 6, fill: '#57874B', stroke: C.tinta, 'stroke-width': 1.8 }, g);
  // Racimo de uvas moradas colgando del borde
  const uvas = [[-26, 6], [-16, 12], [-34, 14], [-22, 20], [-10, 18], [-28, 24]];
  for (const [ux, uy] of uvas) {
    svgEl('circle', { cx: ux, cy: uy, r: 7.5, fill: '#6E356B', stroke: C.tinta, 'stroke-width': 1.8 }, g);
    svgEl('circle', { cx: ux - 2, cy: uy - 2, r: 2, fill: '#C996C7', opacity: 0.7 }, g);
  }

  // Vapor cálido
  const vapores = [];
  for (let i = -1; i <= 1; i++) {
    const v = svgEl('path', {
      d: `M${-12 + i * 24} -32 Q${-18 + i * 24} -54 ${-10 + i * 24} -74`,
      fill: 'none', stroke: '#FFF2D6', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.55,
    }, g);
    vapores.push(v);
  }

  const chip = etiqueta ? crearChip(g, { texto: etiqueta, x: -12, yTop: 20, fondo: '#4A2B18', borde: '#F0C987', color: '#FFF2D6' }) : null;


  return {
    el: g,
    poner({ x = 360, y = 660, s = 1, r = 0, op = 1, t = 0, vapor = 0.7 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      if (chip) chip.ajustar(s);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      for (let i = 0; i < vapores.length; i++) {
        const ph = (t * 0.85 + i * 0.33) % 1;
        vapores[i].setAttribute('transform', `translate(0, ${(-ph * 18).toFixed(1)})`);
        vapores[i].setAttribute('opacity', (Math.sin(ph * Math.PI) * vapor).toFixed(3));
      }
    },
  };
}

/**
 * Cuenco pequeño de terracota romana (Beat 02 P3 para comidas extra tachadas).
 */
export function crearCuencoTerracotaCine(padre, { id = 'cterr' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const terra = crearGradienteCel(svg, `${id}-t`, '#C26C42', { tinteSombra: '#6E351B', tinteLuz: '#E8A57D' });
  svgEl('ellipse', { cx: 0, cy: 18, rx: 46, ry: 14, fill: '#2B1A10', opacity: 0.3, 'data-vc-apoyo': id }, g);
  svgEl('path', { d: 'M-44 -4 Q0 36 44 -4 Z', fill: terra, stroke: C.tinta, 'stroke-width': 3 }, g);
  svgEl('ellipse', { cx: 0, cy: -4, rx: 44, ry: 13, fill: '#D99B52', stroke: C.tinta, 'stroke-width': 3 }, g);
  svgEl('circle', { cx: -10, cy: -7, r: 8, fill: '#7B3E6E', stroke: C.tinta, 'stroke-width': 1.8 }, g);
  svgEl('circle', { cx: 10, cy: -6, r: 7, fill: '#57874B', stroke: C.tinta, 'stroke-width': 1.8 }, g);

  const tachon = svgEl('g', { opacity: 0 }, g);
  svgEl('line', { x1: -42, y1: -26, x2: 42, y2: 20, stroke: '#D4483B', 'stroke-width': 8, 'stroke-linecap': 'round' }, tachon);
  svgEl('line', { x1: 42, y1: -26, x2: -42, y2: 20, stroke: '#D4483B', 'stroke-width': 8, 'stroke-linecap': 'round' }, tachon);

  return {
    el: g,
    poner({ x = 360, y = 620, s = 1, r = 0, op = 1, tachado = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      tachon.setAttribute('opacity', lim(tachado, 0, 1).toFixed(3));
    },
  };
}

/**
 * Cuenco medieval tallado en madera con guiso dorado, cuchara de palo y pan rústico (Beat 03).
 */
export function crearCuencoMedievalCine(padre, { id = 'cmed', conPan = true } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const madera = crearGradienteCel(svg, `${id}-mad`, '#85522E', { tinteSombra: '#3E2413', tinteLuz: '#BA7E4E' });
  svgEl('ellipse', { cx: 0, cy: 22, rx: 68, ry: 18, fill: '#1C130C', opacity: 0.36, 'data-vc-apoyo': id }, g);
  // Cuchara de madera asomando
  svgEl('line', { x1: 24, y1: -8, x2: 58, y2: -38, stroke: '#B57B48', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
  svgEl('line', { x1: 24, y1: -8, x2: 58, y2: -38, stroke: C.tinta, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
  // Cuenco de madera con aro de hierro
  svgEl('path', { d: 'M-62 -8 Q0 46 62 -8 Z', fill: madera, stroke: C.tinta, 'stroke-width': 3.5 }, g);
  svgEl('path', { d: 'M-52 6 Q0 24 52 6', fill: 'none', stroke: '#4A4E59', 'stroke-width': 4 }, g);
  svgEl('ellipse', { cx: 0, cy: -8, rx: 62, ry: 17, fill: '#D6943F', stroke: C.tinta, 'stroke-width': 3.2 }, g);
  svgEl('ellipse', { cx: -14, cy: -10, rx: 14, ry: 6, fill: '#F0BC66', opacity: 0.85 }, g);
  svgEl('circle', { cx: 14, cy: -8, r: 5.5, fill: '#57874B' }, g);
  if (conPan) {
    svgEl('path', { d: 'M-78 16 Q-64 -6 -44 14 L-48 24 L-76 24 Z', fill: '#B87A42', stroke: C.tinta, 'stroke-width': 2.5 }, g);
  }
  const vapores = [];
  for (let i = -1; i <= 1; i++) {
    const v = svgEl('path', {
      d: `M${i * 18} -26 Q${i * 18 - 8} -48 ${i * 18} -68`,
      fill: 'none', stroke: '#F7EBD4', 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0.5,
    }, g);
    vapores.push(v);
  }
  return {
    el: g,
    poner({ x = 360, y = 660, s = 1, r = 0, op = 1, t = 0, vapor = 0.75 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      for (let i = 0; i < vapores.length; i++) {
        const ph = (t * 0.85 + i * 0.33) % 1;
        vapores[i].setAttribute('transform', `translate(0, ${(-ph * 16).toFixed(1)})`);
        vapores[i].setAttribute('opacity', (Math.sin(ph * Math.PI) * vapor).toFixed(3));
      }
    },
  };
}

/**
 * Pequeña tabla medieval de pan y jarra de barro para enfermos/ancianos/viajeros (Beat 03).
 */
export function crearBandejaViajeroCine(padre, { id = 'bviaj' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('ellipse', { cx: 0, cy: 18, rx: 66, ry: 16, fill: '#1C130C', opacity: 0.32, 'data-vc-apoyo': id }, g);
  // Tabla rústica de madera
  svgEl('rect', { x: -64, y: -4, width: 128, height: 18, rx: 6, fill: '#9C683C', stroke: C.tinta, 'stroke-width': 3 }, g);
  // Trozo de pan rústico
  svgEl('path', { d: 'M-48 -4 C-48 -28 -6 -28 -2 -4 Z', fill: '#D49452', stroke: C.tinta, 'stroke-width': 2.8 }, g);
  svgEl('line', { x1: -34, y1: -18, x2: -24, y2: -8, stroke: '#8A5222', 'stroke-width': 2.2 }, g);
  // Jarra pequeña de barro
  svgEl('path', { d: 'M16 -4 C12 -22 18 -38 28 -40 C38 -38 44 -22 40 -4 Z', fill: '#B56B45', stroke: C.tinta, 'stroke-width': 2.8 }, g);
  svgEl('path', { d: 'M40 -32 C50 -30 50 -14 40 -12', fill: 'none', stroke: '#8A4C2E', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
  return {
    el: g,
    poner({ x = 360, y = 660, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Fiambrera metálica de obrero industrial con remaches y placa horaria (Beat 04).
 */
export function crearFiambreraIndustrialCine(padre, { id = 'fiam', hora = '06:00', color = '#D98A42' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const acero = crearGradienteCel(svg, `${id}-ac`, '#7E8FA3', { tinteSombra: '#3B4859', tinteLuz: '#C4D2E0' });
  svgEl('ellipse', { cx: 0, cy: 52, rx: 72, ry: 14, fill: '#14171F', opacity: 0.36, 'data-vc-apoyo': id }, g);
  // Asa superior de acero
  svgEl('path', { d: 'M-28 -44 C-28 -68 28 -68 28 -44', fill: 'none', stroke: '#3B4859', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  svgEl('path', { d: 'M-28 -44 C-28 -68 28 -68 28 -44', fill: 'none', stroke: C.tinta, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
  // Tapa abovedada + caja metálica
  svgEl('path', { d: 'M-64 -20 C-64 -48 64 -48 64 -20 Z', fill: acero, stroke: C.tinta, 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: -64, y: -22, width: 128, height: 68, rx: 8, fill: acero, stroke: C.tinta, 'stroke-width': 3.5 }, g);
  // Broches y remaches
  svgEl('rect', { x: -46, y: -28, width: 12, height: 20, rx: 3, fill: '#D49A4A', stroke: C.tinta, 'stroke-width': 2.2 }, g);
  svgEl('rect', { x: 34, y: -28, width: 12, height: 20, rx: 3, fill: '#D49A4A', stroke: C.tinta, 'stroke-width': 2.2 }, g);
  // Placa horaria diegética
  svgEl('rect', { x: -50, y: 0, width: 100, height: 36, rx: 6, fill: '#1E2530', stroke: color, 'stroke-width': 2.8 }, g);
  const tx = svgEl('text', { x: 0, y: 28, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 27, fill: '#FFF2D6' }, g);
  tx.textContent = hora;

  return {
    el: g,
    poner({ x = 360, y = 620, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
    },
  };
}

/**
 * Calorímetro metabólico dual (Beat 06): compara la llama de gasto energético en 6× vs 3× al mismo nivel.
 */
export function crearCalorimetroCine(padre, { id = 'cal6', modo = 'dual' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  svgEl('rect', { x: -245, y: -160, width: 490, height: 322, rx: 20, fill: '#17283D', stroke: '#7CC6DE', 'stroke-width': 4 }, g);
  const tit = svgEl('text', { x: 0, y: -110, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 37, 'letter-spacing': 0, fill: '#A2E7F5' }, g);
  tit.textContent = modo === 'mito' ? 'METABOLISMO' : 'CALORÍAS';

  const crearCamara = (cx, lbl, col) => {
    const gc = svgEl('g', { transform: `translate(${cx}, 12)` }, g);
    svgEl('rect', { x: -78, y: -92, width: 156, height: 158, rx: 16, fill: '#0F1B2B', stroke: col, 'stroke-width': 3 }, gc);
    const llama = svgEl('g', { transform: 'translate(0, 44)' }, gc);
    svgEl('path', { d: 'M0 -96 C34 -46 38 -8 0 0 C-38 -8 -34 -46 0 -96 Z', fill: col }, llama);
    svgEl('path', { d: 'M0 -62 C18 -30 18 -6 0 0 C-18 -6 -18 -30 0 -62 Z', fill: '#FFE69C' }, llama);
    const t = svgEl('text', { x: 0, y: 110, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 36, fill: '#F0F6FC' }, gc);
    t.textContent = lbl;
    return llama;
  };

  const llamaIzq = crearCamara(modo === 'mito' ? 0 : -118, modo === 'mito' ? '6× DÍA' : '6× DÍA', '#F09B4B');
  const llamaDer = modo === 'dual' ? crearCamara(118, '3× DÍA', '#48C4A0') : null;
  const lineaNivel = modo === 'dual'
    ? svgEl('line', { x1: -210, y1: -32, x2: 210, y2: -32, stroke: '#FFE69C', 'stroke-width': 3.5, 'stroke-dasharray': '10 8', opacity: 0 }, g)
    : null;

  return {
    el: g,
    poner({ x = 360, y = 520, s = 1, op = 1, t = 0, nivelIzq = 1, nivelDer = 1, mostrarNivel = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const f1 = lim(nivelIzq, 0.2, 1.35) + Math.sin(t * 9.5) * 0.05;
      llamaIzq.setAttribute('transform', `translate(0, 44) scale(${(0.85 + f1 * 0.15).toFixed(3)}, ${f1.toFixed(3)})`);
      if (llamaDer) {
        const f2 = lim(nivelDer, 0.2, 1.35) + Math.cos(t * 8.8) * 0.05;
        llamaDer.setAttribute('transform', `translate(0, 44) scale(${(0.85 + f2 * 0.15).toFixed(3)}, ${f2.toFixed(3)})`);
      }
      if (lineaNivel) lineaNivel.setAttribute('opacity', lim(mostrarNivel, 0, 1).toFixed(3));
    },
  };
}

/**
 * Medidor visual de energía repartida y recuperación para atletas (Beat 13 P4 — composición diferenciada).
 */
export function crearEnergiaRepartidaCine(padre, { id = 'en13' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);

  // Tarjeta de rendimiento limpia y luminosa (contraste fuerte respecto a P3 oscuro)
  svgEl('rect', { x: -240, y: -165, width: 480, height: 330, rx: 28, fill: '#F4ECDC', stroke: '#2A7A6B', 'stroke-width': 5 }, g);
  svgEl('rect', { x: -222, y: -147, width: 444, height: 294, rx: 20, fill: '#EAE0CC', stroke: '#B8AD99', 'stroke-width': 2 }, g);

  // 4 mini-platos repartidos a lo largo de la jornada conectando hacia la batería central
  const xs = [-150, -50, 50, 150];
  const bloques = [];
  const rayos = [];
  for (let i = 0; i < 4; i++) {
    const cx = xs[i];
    // Mini plato ilustrado
    svgEl('ellipse', { cx, cy: -74, rx: 32, ry: 14, fill: '#FAF5EB', stroke: C.tinta, 'stroke-width': 2.6 }, g);
    svgEl('ellipse', { cx: cx - 7, cy: -76, rx: 11, ry: 6, fill: '#D47B46', stroke: C.tinta, 'stroke-width': 1.5 }, g);
    svgEl('ellipse', { cx: cx + 8, cy: -76, rx: 9, ry: 5, fill: '#549653', stroke: C.tinta, 'stroke-width': 1.5 }, g);
    // Flecha de aporte hacia la barra
    const r = svgEl('path', { d: `M${cx} -52 L${cx} -12`, fill: 'none', stroke: '#2A7A6B', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-dasharray': '8 6' }, g);
    rayos.push(r);
  }

  // Batería de alto rendimiento al 100 % con ícono de rayo + corazón de recuperación
  svgEl('rect', { x: -192, y: 2, width: 384, height: 82, rx: 18, fill: '#17293B', stroke: C.tinta, 'stroke-width': 4 }, g);
  svgEl('rect', { x: 192, y: 24, width: 14, height: 38, rx: 5, fill: '#17293B', stroke: C.tinta, 'stroke-width': 3 }, g);
  for (let i = 0; i < 4; i++) {
    const b = svgEl('rect', { x: -178 + i * 91, y: 14, width: 79, height: 58, rx: 10, fill: '#48C4A0', opacity: 0.2 }, g);
    bloques.push(b);
  }
  // Rayo dorado de rendimiento en el centro
  svgEl('polygon', { points: '8,18 -14,48 2,48 -8,72 18,40 2,40', fill: '#FFE28A', stroke: C.tinta, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, g);

  return {
    el: g,
    poner({ x = 360, y = 510, s = 1, op = 1, progreso = 1, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const q = lim(progreso, 0, 1);
      for (let i = 0; i < 4; i++) {
        const activo = lim((q - i * 0.22) * 4.2, 0, 1);
        bloques[i].setAttribute('opacity', (0.18 + activo * 0.82).toFixed(3));
        rayos[i].setAttribute('stroke-dashoffset', (-t * 28).toFixed(1));
        rayos[i].setAttribute('opacity', (0.25 + activo * 0.75).toFixed(3));
      }
    },
  };
}

/**
 * Pluma de insulina cel-shaded + glucómetro digital clínico marcando caída de glucosa (Beat 12).
 * Narra diabetes/hipoglucemia en modo mudo sin tarjetas See-Say.
 */
export function crearGlucometroInsulinaCine(padre, { id = 'glu12' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const cuerpoGrad = crearGradienteCel(svg, `${id}-body`, '#E6EDF5', { tinteSombra: '#95A7BC', tinteLuz: '#FFFFFF' });
  const plumaGrad = crearGradienteCel(svg, `${id}-pen`, '#3D7EA6', { tinteSombra: '#1E4661', tinteLuz: '#7CC0E8' });

  // Sombra base suave
  svgEl('ellipse', { cx: 0, cy: 138, rx: 195, ry: 22, fill: '#0E1926', opacity: 0.3, 'data-vc-apoyo': id }, g);

  // Pluma de insulina a la izquierda (inclinada dinámicamente)
  const gPen = svgEl('g', { transform: 'translate(-128, 12) rotate(-14)' }, g);
  svgEl('rect', { x: -24, y: -118, width: 48, height: 204, rx: 16, fill: plumaGrad, stroke: C.tinta, 'stroke-width': 3.5 }, gPen);
  // Ventanilla dosificadora de insulina
  svgEl('rect', { x: -12, y: -62, width: 24, height: 78, rx: 8, fill: '#D9F4FF', stroke: C.tinta, 'stroke-width': 2.2 }, gPen);
  for (let i = 0; i < 4; i++) {
    svgEl('line', { x1: -8, y1: -44 + i * 18, x2: 8, y2: -44 + i * 18, stroke: '#2A5A78', 'stroke-width': 2 }, gPen);
  }
  // Botón superior dosificador + punta fina
  svgEl('rect', { x: -16, y: -136, width: 32, height: 22, rx: 6, fill: '#E35B4B', stroke: C.tinta, 'stroke-width': 2.8 }, gPen);
  svgEl('path', { d: 'M-16 86 L16 86 L8 112 L-8 112 Z', fill: '#C8D6E5', stroke: C.tinta, 'stroke-width': 2.6 }, gPen);
  svgEl('line', { x1: 0, y1: 112, x2: 0, y2: 132, stroke: '#DCE8F5', 'stroke-width': 3, 'stroke-linecap': 'round' }, gPen);

  // Glucómetro digital clínico a la derecha
  const gMet = svgEl('g', { transform: 'translate(78, 0)' }, g);
  svgEl('rect', { x: -102, y: -124, width: 204, height: 248, rx: 32, fill: cuerpoGrad, stroke: C.tinta, 'stroke-width': 4 }, gMet);
  svgEl('rect', { x: -78, y: -96, width: 156, height: 122, rx: 14, fill: '#122030', stroke: '#4A6884', 'stroke-width': 3 }, gMet);

  // Tira reactiva + gota de sangre entrando abajo
  svgEl('rect', { x: -14, y: 118, width: 28, height: 34, rx: 4, fill: '#F7F2E8', stroke: C.tinta, 'stroke-width': 2.5 }, gMet);
  svgEl('path', { d: 'M0 132 C8 142 10 150 0 154 C-10 150 -8 142 0 132 Z', fill: '#D93E36', stroke: C.tinta, 'stroke-width': 1.8 }, gMet);

  // Lectura numérica diegética de glucosa (95 -> 54 mg/dL)
  const txtVal = svgEl('text', {
    x: 0, y: -26, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif',
    'font-weight': 900, 'font-size': 52, fill: '#5EE0A8',
  }, gMet);
  txtVal.textContent = '95';
  const txtUni = svgEl('text', {
    x: 0, y: 12, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif',
    'font-weight': 800, 'font-size': 27, 'letter-spacing': 0, fill: '#9AC2DC',
  }, gMet);
  txtUni.textContent = 'mg/dL';

  // Barra indicadora de nivel dentro de la carcasa
  svgEl('rect', { x: -64, y: 46, width: 128, height: 18, rx: 9, fill: '#26384C', stroke: C.tinta, 'stroke-width': 2 }, gMet);
  const barra = svgEl('rect', { x: -62, y: 48, width: 96, height: 14, rx: 7, fill: '#48C4A0' }, gMet);

  // Indicador LED de alerta
  const led = svgEl('circle', { cx: 0, cy: 90, r: 12, fill: '#48C4A0', stroke: C.tinta, 'stroke-width': 2.5 }, gMet);
  const flechaBaja = svgEl('polygon', {
    points: '52,-54 68,-54 60,-36',
    fill: '#FF6B5C',
    opacity: 0,
  }, gMet);

  return {
    el: g,
    poner({ x = 360, y = 540, s = 1, op = 1, progresoBaja = 0, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const q = lim(progresoBaja, 0, 1);
      const val = Math.round(mezcla(95, 54, q));
      txtVal.textContent = String(val);
      const alerta = q > 0.55;
      const col = alerta ? '#FF5E52' : '#5EE0A8';
      txtVal.setAttribute('fill', col);
      barra.setAttribute('width', mezcla(98, 28, q).toFixed(1));
      barra.setAttribute('fill', col);
      const pulso = alerta ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7.5)) : 0.85;
      led.setAttribute('fill', col);
      led.setAttribute('opacity', pulso.toFixed(3));
      flechaBaja.setAttribute('opacity', alerta ? pulso.toFixed(3) : '0');
    },
  };
}

/**
 * Celular diegético enviando un mensaje/video con avioncito de papel (Beat 15 P3).
 * Narra "Mándaselo a ese familiar" sin medallones See-Say.
 */
export function crearCelularCompartirCine(padre, { id = 'cel15' } = {}) {
  const svg = prepararSvg(padre, `${id}-svg`);
  const g = svgEl('g', {}, svg);
  const marco = crearGradienteCel(svg, `${id}-fr`, '#2C3A4E', { tinteSombra: '#141C29', tinteLuz: '#4A5E7A' });

  svgEl('rect', { x: -58, y: -96, width: 116, height: 192, rx: 20, fill: marco, stroke: C.tinta, 'stroke-width': 3.6 }, g);
  svgEl('rect', { x: -48, y: -78, width: 96, height: 152, rx: 10, fill: '#F4ECDC' }, g);
  svgEl('rect', { x: -16, y: -88, width: 32, height: 5, rx: 2.5, fill: '#121822' }, g);

  // Miniatura soleada del video dentro de la pantalla del celular
  svgEl('rect', { x: -40, y: -68, width: 80, height: 58, rx: 8, fill: '#57A4D4', stroke: C.tinta, 'stroke-width': 2 }, g);
  svgEl('circle', { cx: 0, cy: -42, r: 14, fill: '#FFE68A' }, g);
  svgEl('path', { d: 'M-40 -22 Q0 -34 40 -22 L40 -10 L-40 -10 Z', fill: '#5C9E6B' }, g);
  // Botón play
  svgEl('polygon', { points: '-6,-48 10,-39 -6,-30', fill: '#FFFFFF', opacity: 0.92 }, g);

  // Burbujas de chat enviadas
  svgEl('rect', { x: -38, y: 2, width: 58, height: 16, rx: 8, fill: '#3E8E6B' }, g);
  svgEl('rect', { x: -18, y: 26, width: 56, height: 16, rx: 8, fill: '#D98A42' }, g);

  // Avioncito de compartir saliendo en arco hacia la derecha
  const avion = svgEl('g', {}, g);
  svgEl('polygon', {
    points: '-18,-10 22,0 -18,12 -10,1',
    fill: '#FFE28A',
    stroke: C.tinta,
    'stroke-width': 2.6,
    'stroke-linejoin': 'round',
  }, avion);

  return {
    el: g,
    poner({ x = 360, y = 520, s = 1, r = 0, op = 1, envio = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      const q = lim(envio, 0, 1);
      const ax = mezcla(34, 96, q);
      const ay = mezcla(42, -52, q) - Math.sin(q * Math.PI) * 24;
      const asc = mezcla(0.55, 1.15, q);
      avion.setAttribute('transform', `translate(${ax.toFixed(1)}, ${ay.toFixed(1)}) rotate(${(-24 + q * 10).toFixed(1)}) scale(${asc.toFixed(2)})`);
      avion.setAttribute('opacity', lim(q * 2.5, 0, 1).toFixed(3));
    },
  };
}


