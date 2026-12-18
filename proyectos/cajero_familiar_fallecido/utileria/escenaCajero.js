// Utilería Papel 2D Cinético para `cajero_familiar_fallecido`.
// Paletas por acto, transiciones exactas de Fase 2, fondo vivo en 4 capas y primitivas SVG deterministas.
import { FUENTE, FUENTE_MONO, hash01, mezcla, lim } from '@libreria/papel2d/index.js';

export const NS_SVG = 'http://www.w3.org/2000/svg';
export { FUENTE, FUENTE_MONO };

export const C_CAJERO = {
  // Acto 1 (beats 1-5) — papel crema cálido saturado editorial
  crema: '#FAE8BE',
  tinta: '#181A1F',
  verde: '#1E8E5A',
  verdeClaro: '#AEE8CA',
  rojo: '#D93829',
  rojoClaro: '#FABDB6',
  ambar: '#E59A1A',
  ambarClaro: '#FAD48A',
  // Acto 2 (beats 6-11) — azul pizarra pastel banco
  azulFondo: '#CCE0FC',
  azul: '#1E4D7B',
  azulClaro: '#A6CBF7',
  oro: '#E6B422',
  // Acto 3 (beats 12-15) — pergamino legal cálido
  pergamino: '#F3DBB8',
  acero: '#3A82A8',
  aceroClaro: '#A9D6EC',
  carmesi: '#C62828',
  cafe: '#6D4424',
  cafeClaro: '#E6C29F',
  // Acto 4 (beats 16-21) — menta resolución
  mentaFondo: '#BFEFD7',
  verdeRes: '#1B7F4C',
  doradoRes: '#D49B1A',
  azulSocial: '#1877F2',
  blanco: '#FFFFFF',
  gris: '#6B7280',
  grisClaro: '#D0DAE8',
};

export function hexNum(hex) {
  return Number.parseInt(String(hex).replace('#', ''), 16);
}

export const PALETA_POR_BEAT = {
  1: { fondo: '#FAE8BE', acento: '#1E8E5A', alerta: '#D93829', suave: '#FAD285', estilo: 'radial' },
  2: { fondo: '#FAE8BE', acento: '#E59A1A', alerta: '#D93829', suave: '#F3C79B', estilo: 'bandaDiag' },
  3: { fondo: '#FAE8BE', acento: '#1E8E5A', alerta: '#D93829', suave: '#ADE7CA', estilo: 'mitadDiag' },
  4: { fondo: '#FAE8BE', acento: '#1E8E5A', alerta: '#E59A1A', suave: '#FAD285', estilo: 'tablero' },
  5: { fondo: '#FAE8BE', acento: '#D93829', alerta: '#181A1F', suave: '#F8B9B2', estilo: 'visor' },
  6: { fondo: '#CCE0FC', acento: '#1E4D7B', alerta: '#D93829', suave: '#A2C9F7', estilo: 'rayos' },
  7: { fondo: '#CCE0FC', acento: '#1E4D7B', alerta: '#D93829', suave: '#B0D0F7', estilo: 'bandaHoriz' },
  8: { fondo: '#CCE0FC', acento: '#D93829', alerta: '#E6B422', suave: '#F6BAB3', estilo: 'marco' },
  9: { fondo: '#CCE0FC', acento: '#1E4D7B', alerta: '#D93829', suave: '#A6CCF5', estilo: 'mitadVert' },
  10: { fondo: '#CCE0FC', acento: '#D93829', alerta: '#E6B422', suave: '#FAD48B', estilo: 'dobleCol' },
  11: { fondo: '#CCE0FC', acento: '#1E4D7B', alerta: '#D93829', suave: '#9FC8F5', estilo: 'radar' },
  12: { fondo: '#F3DBB8', acento: '#3A82A8', alerta: '#C62828', suave: '#E5BE92', estilo: 'bandaDiag' },
  13: { fondo: '#F3DBB8', acento: '#3A82A8', alerta: '#C62828', suave: '#A7D4EC', estilo: 'radial' },
  14: { fondo: '#F3DBB8', acento: '#C62828', alerta: '#6D4424', suave: '#F6B8B0', estilo: 'marco' },
  15: { fondo: '#F3DBB8', acento: '#6D4424', alerta: '#C62828', suave: '#EAC394', estilo: 'tablero' },
  16: { fondo: '#BFEFD7', acento: '#1B7F4C', alerta: '#D49B1A', suave: '#9AE3BF', estilo: 'rayos' },
  17: { fondo: '#BFEFD7', acento: '#D49B1A', alerta: '#1B7F4C', suave: '#F9DB8E', estilo: 'radial' },
  18: { fondo: '#BFEFD7', acento: '#1B7F4C', alerta: '#D49B1A', suave: '#A3E5C5', estilo: 'bandaHoriz' },
  19: { fondo: '#BFEFD7', acento: '#1877F2', alerta: '#1B7F4C', suave: '#A9CEFB', estilo: 'marco' },
  20: { fondo: '#BFEFD7', acento: '#1B7F4C', alerta: '#1877F2', suave: '#9FE3C2', estilo: 'mitadVert' },
  21: { fondo: '#BFEFD7', acento: '#1B7F4C', alerta: '#D49B1A', suave: '#9AE3BF', estilo: 'radial' },
};

const ENTRA_NOMBRE = {
  1: null,
  2: 'deslizaIzq',
  3: 'cortePapel',
  4: 'empujeAbajo',
  5: 'zoomCorte',
  6: 'deslizaDer',
  7: 'deslizaIzq',
  8: 'empujeArriba',
  9: 'cortePapel',
  10: 'deslizaIzq',
  11: 'empujeAbajo',
  12: 'cortePapel',
  13: 'zoomCorte',
  14: 'empujeArriba',
  15: 'deslizaDer',
  16: 'deslizaIzq',
  17: 'empujeAbajo',
  18: 'deslizaIzq',
  19: 'empujeArriba',
  20: 'cortePapel',
  21: 'empujeAbajo',
};

function mapearTransicion(nombre, color) {
  if (!nombre) return null;
  switch (nombre) {
    case 'deslizaIzq':
      return { tipo: 'X1', dir: 'izq', color };
    case 'deslizaDer':
      return { tipo: 'X1', dir: 'der', color };
    case 'empujeAbajo':
      return { tipo: 'X1', dir: 'abajo', color };
    case 'empujeArriba':
      return { tipo: 'X1', dir: 'arriba', color };
    case 'cortePapel':
      return { tipo: 'X2', color };
    case 'zoomCorte':
      return { tipo: 'X6', foco: [360, 560], color: C_CAJERO.tinta };
    default:
      return { tipo: 'X1', dir: 'izq', color };
  }
}

export function transicionBeatNumero(numBeat) {
  const pal = PALETA_POR_BEAT[numBeat] || PALETA_POR_BEAT[1];
  const palSig = PALETA_POR_BEAT[numBeat + 1] || pal;
  return {
    entra: mapearTransicion(ENTRA_NOMBRE[numBeat], pal.acento),
    sale: numBeat < 21 ? mapearTransicion(ENTRA_NOMBRE[numBeat + 1], palSig.acento) : null,
  };
}

export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (padre) padre.appendChild(el);
  return el;
}

export function asegurarSVG(padre) {
  if (!padre || padre instanceof SVGElement) return padre;
  let svg = padre.querySelector(':scope > svg.papel-svg-capa');
  if (!svg) {
    svg = document.createElementNS(NS_SVG, 'svg');
    svg.setAttribute('class', 'papel-svg-capa');
    svg.setAttribute('viewBox', '0 0 720 1280');
    svg.setAttribute('width', '720');
    svg.setAttribute('height', '1280');
    svg.style.cssText = 'position:absolute;inset:0;width:720px;height:1280px;overflow:visible;pointer-events:none;';
    padre.appendChild(svg);
  }
  return svg;
}

export function grupoPapel(padre, x = 360, y = 590) {
  return svgEl('g', { transform: `translate(${x}, ${y})` }, asegurarSVG(padre));
}

export function ponerGrupo(el, { x = 360, y = 590, s = 1, r = 0, op = 1 } = {}) {
  el.setAttribute(
    'transform',
    `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`
  );
  el.style.opacity = String(lim(op));
}

export function sombraPapel(g, x, y, w, h, rx = 16, dx = 6, dy = 8) {
  return svgEl(
    'rect',
    { x: x + dx, y: y + dy, width: w, height: h, rx, fill: C_CAJERO.tinta, opacity: 0.9 },
    g
  );
}

export function textoSvg(g, texto, { x = 0, y = 0, fs = 28, peso = 900, color = C_CAJERO.tinta, ancla = 'middle', mono = false } = {}) {
  const el = svgEl(
    'text',
    {
      x,
      y,
      'text-anchor': ancla,
      'font-family': mono ? FUENTE_MONO : FUENTE,
      'font-weight': peso,
      'font-size': fs,
      fill: color,
    },
    g
  );
  el.textContent = texto;
  return el;
}

/**
 * Puebla las capas `fondo`, `medio` y `frente` de forma determinista y diferenciada por beat.
 * Garantiza contraste controlado, textura editorial y partículas continuas dentro del área segura.
 */
export function poblarFondoCajero(capas, numBeat = 1, { semilla = 101 } = {}) {
  const pal = PALETA_POR_BEAT[numBeat] || PALETA_POR_BEAT[1];

  // 1) capas.fondo: geometría pastel diferenciada por beat para evitar similitud entre beats
  const gFondo = grupoPapel(capas.fondo, 360, 590);
  if (pal.estilo === 'radial') {
    svgEl('circle', { cx: 0, cy: -10, r: 300, fill: pal.suave, opacity: 0.85 }, gFondo);
    svgEl('circle', { cx: 0, cy: -10, r: 215, fill: 'none', stroke: pal.acento, 'stroke-width': 3, 'stroke-dasharray': '14 10', opacity: 0.35 }, gFondo);
  } else if (pal.estilo === 'bandaDiag' || pal.estilo === 'mitadDiag') {
    svgEl('polygon', { points: '-420,-180 420,-420 420,160 -420,400', fill: pal.suave, opacity: 0.8 }, gFondo);
    if (pal.estilo === 'mitadDiag') {
      svgEl('line', { x1: -400, y1: 120, x2: 400, y2: -140, stroke: pal.acento, 'stroke-width': 5, opacity: 0.35 }, gFondo);
    }
  } else if (pal.estilo === 'tablero') {
    for (let gx = -300; gx <= 300; gx += 75) {
      svgEl('line', { x1: gx, y1: -500, x2: gx, y2: 420, stroke: C_CAJERO.tinta, 'stroke-width': 1.5, opacity: 0.08 }, gFondo);
    }
    for (let gy = -420; gy <= 380; gy += 75) {
      svgEl('line', { x1: -340, y1: gy, x2: 340, y2: gy, stroke: C_CAJERO.tinta, 'stroke-width': 1.5, opacity: 0.08 }, gFondo);
    }
    svgEl('rect', { x: -290, y: -250, width: 580, height: 470, rx: 28, fill: pal.suave, opacity: 0.55 }, gFondo);
  } else if (pal.estilo === 'visor') {
    svgEl('rect', { x: -310, y: -260, width: 620, height: 500, rx: 24, fill: pal.suave, opacity: 0.65 }, gFondo);
    svgEl('circle', { cx: 0, cy: -10, r: 230, fill: 'none', stroke: pal.acento, 'stroke-width': 3, opacity: 0.28 }, gFondo);
  } else if (pal.estilo === 'rayos') {
    for (let k = 0; k < 10; k += 1) {
      const ang = (k / 10) * Math.PI * 2;
      svgEl('line', {
        x1: 0,
        y1: -10,
        x2: (Math.cos(ang) * 380).toFixed(1),
        y2: (-10 + Math.sin(ang) * 380).toFixed(1),
        stroke: pal.suave,
        'stroke-width': 36,
        opacity: 0.72,
      }, gFondo);
    }
  } else if (pal.estilo === 'mitadVert' || pal.estilo === 'dobleCol') {
    svgEl('rect', { x: -320, y: -250, width: 310, height: 490, rx: 22, fill: pal.suave, opacity: 0.78 }, gFondo);
    svgEl('rect', { x: 10, y: -250, width: 310, height: 490, rx: 22, fill: pal.acento, opacity: 0.14 }, gFondo);
  } else if (pal.estilo === 'radar') {
    for (const r of [110, 195, 280]) {
      svgEl('circle', { cx: 0, cy: -10, r, fill: 'none', stroke: pal.acento, 'stroke-width': 3, opacity: 0.22 }, gFondo);
    }
    svgEl('circle', { cx: 0, cy: -10, r: 240, fill: pal.suave, opacity: 0.48 }, gFondo);
  } else {
    svgEl('rect', { x: -305, y: -245, width: 610, height: 475, rx: 26, fill: pal.suave, opacity: 0.72 }, gFondo);
    svgEl('rect', { x: -285, y: -225, width: 570, height: 435, rx: 18, fill: 'none', stroke: pal.acento, 'stroke-width': 3, opacity: 0.28 }, gFondo);
  }

  // 2) capas.medio: formas geométricas de papel flotando en profundidad media
  const gMedio = grupoPapel(capas.medio, 360, 590);
  const piezasMedio = [];
  for (let i = 0; i < 6; i += 1) {
    const sem = semilla * 31 + numBeat * 17 + i * 13;
    const xBase = (hash01(sem + 1) - 0.5) * 480;
    const yBase = -210 + (i / 5) * 410 + (hash01(sem + 2) - 0.5) * 35;
    const tam = 16 + hash01(sem + 3) * 18;
    const col = i % 2 === 0 ? pal.acento : pal.alerta;
    const fig = i % 3 === 0
      ? svgEl('rect', { x: -tam / 2, y: -tam / 2, width: tam, height: tam, rx: 4, fill: col, stroke: C_CAJERO.tinta, 'stroke-width': 2.5, opacity: 0.36 }, gMedio)
      : i % 3 === 1
        ? svgEl('circle', { cx: 0, cy: 0, r: tam * 0.5, fill: col, stroke: C_CAJERO.tinta, 'stroke-width': 2.5, opacity: 0.34 }, gMedio)
        : svgEl('polygon', { points: `0,${-tam * 0.6} ${tam * 0.55},${tam * 0.5} ${-tam * 0.55},${tam * 0.5}`, fill: col, stroke: C_CAJERO.tinta, 'stroke-width': 2.5, opacity: 0.34 }, gMedio);
    piezasMedio.push({ el: fig, xBase, yBase, freq: 1.4 + hash01(sem + 4) * 1.3, fase: hash01(sem + 5) * 6.28 });
  }

  // 3) capas.frente: partículas vivas en primer plano dentro de zona segura (x: 56..644, y: 350..845)
  const gFrente = grupoPapel(capas.frente, 0, 0);
  const particulas = [];
  for (let i = 0; i < 10; i += 1) {
    const sem = semilla * 53 + numBeat * 23 + i * 19;
    const px = 64 + hash01(sem + 1) * 580;
    const py = 355 + hash01(sem + 2) * 480;
    const r = 4 + hash01(sem + 3) * 6;
    const col = i % 3 === 0 ? pal.alerta : i % 3 === 1 ? pal.acento : C_CAJERO.tinta;
    const el = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: r.toFixed(1), fill: col, opacity: 0.42 }, gFrente);
    particulas.push({
      el,
      px,
      py,
      vx: (hash01(sem + 4) - 0.5) * 26,
      vy: -12 - hash01(sem + 5) * 22,
      fase: hash01(sem + 6) * 6.28,
    });
  }

  return {
    paleta: pal,
    animar(t) {
      gFondo.setAttribute(
        'transform',
        `translate(360, ${(590 + Math.sin(t * 0.9 + numBeat) * 4).toFixed(1)})`
      );
      for (const pm of piezasMedio) {
        const dx = pm.xBase + Math.sin(t * pm.freq + pm.fase) * 14;
        const dy = pm.yBase + Math.cos(t * pm.freq * 0.8 + pm.fase) * 10;
        const rot = Math.sin(t * 1.1 + pm.fase) * 14;
        pm.el.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)}) rotate(${rot.toFixed(1)})`);
      }
      for (const pt of particulas) {
        const cx = 64 + (((pt.px - 64 + pt.vx * t) % 580) + 580) % 580;
        const cy = 355 + (((pt.py - 355 + pt.vy * t) % 480) + 480) % 480;
        const sc = 0.78 + 0.32 * Math.sin(t * 3.4 + pt.fase);
        pt.el.setAttribute('cx', cx.toFixed(1));
        pt.el.setAttribute('cy', cy.toFixed(1));
        pt.el.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${sc.toFixed(2)}) translate(${(-cx).toFixed(1)}, ${(-cy).toFixed(1)})`);
      }
    },
  };
}
