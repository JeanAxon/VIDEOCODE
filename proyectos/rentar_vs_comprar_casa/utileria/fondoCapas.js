// utileria/fondoCapas.js — helper de fondo 4 capas (Papel 2D Cinético).
// Español obligatorio. Determinista: sin Math.random / Date.now / performance.now.
// `capas.medio` / `capas.frente` son <div>; se inserta un <svg> real dentro.
import { crearFXPantalla } from '@libreria/fxPantalla.js';

const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const nodo = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) nodo.setAttribute(k, String(v));
  return nodo;
}

function limpiar(capa) {
  while (capa.firstChild) capa.removeChild(capa.firstChild);
}

function crearSvgCapa() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 720 1280');
  svg.setAttribute('width', '720');
  svg.setAttribute('height', '1280');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.style.position = 'absolute';
  svg.style.left = '0';
  svg.style.top = '0';
  svg.style.width = '720px';
  svg.style.height = '1280px';
  svg.style.pointerEvents = 'none';
  return svg;
}

// PRNG determinista 0..1 por semilla (hash01). Sin Math.random.
export function hash01(semilla) {
  const n = Math.sin(semilla * 12.9898) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Puebla capas.medio + capas.frente con un <svg> real (rect/line/circle).
 * @param {object} capas { fondo, medio, heroe, frente }
 * @param {object} opts { semilla=1, colorMedio, colorFrente }
 */
export function poblarFondo4Capas(capas, opts = {}) {
  const semilla = Number.isFinite(opts.semilla) ? opts.semilla : 1;
  const colorMedio = opts.colorMedio || '#161B26';
  const colorFrente = opts.colorFrente || '#EAB308';

  if (capas.medio) {
    const medio = capas.medio;
    limpiar(medio);
    const svg = crearSvgCapa();
    svg.appendChild(el('rect', { x: -40, y: -40, width: 800, height: 1360, fill: 'none', stroke: colorMedio, 'stroke-width': 0.6, opacity: 0.18 }));
    for (let i = 0; i < 6; i += 1) {
      const h = 90 + hash01(semilla + i * 3.7) * 120;
      const x = 30 + i * 115;
      svg.appendChild(el('rect', { x, y: 850 - h, width: 70, height: h, fill: colorMedio, opacity: 0.06 }));
    }
    svg.appendChild(el('line', { x1: -40, y1: 860, x2: 760, y2: 860, stroke: colorMedio, 'stroke-width': 1.2, opacity: 0.25 }));
    medio.appendChild(svg);
  }

  let fx = null;
  if (capas.frente) {
    const frente = capas.frente;
    limpiar(frente);
    const svg = crearSvgCapa();
    for (let i = 0; i < 28; i += 1) {
      const r = hash01(semilla * 7 + i * 1.13);
      const x = 30 + r * 660;
      const y = 340 + hash01(semilla + i * 2.9) * 500;
      const rad = 2.2 + hash01(i + semilla) * 4.5;
      const p = el('circle', { cx: x, cy: y, r: rad, fill: colorFrente, opacity: 0.45 + r * 0.45 });
      p.setAttribute('class', `particula-frente fase-${i}`);
      p.setAttribute('data-fase', String(hash01(semilla + i) * 6.283));
      p.setAttribute('data-base-y', String(y));
      p.setAttribute('data-base-x', String(x));
      svg.appendChild(p);
    }
    frente.appendChild(svg);
    fx = crearFXPantalla(frente.parentNode || frente, {});
    fx.ocultarTodo();
  }
  return { fx };
}

// Anima un hijo dentro de capas.heroe (camaraCapas solo toca el div padre).
export function animarHeroe(capas, t, opts = {}) {
  const heroe = capas && capas.heroe;
  if (!heroe) return;
  let rect = heroe.querySelector('.heroe-rect-vivo');
  if (!rect) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 720 1280');
    svg.setAttribute('width', '720');
    svg.setAttribute('height', '1280');
    svg.setAttribute('class', 'heroe-vivo');
    svg.style.position = 'absolute';
    svg.style.left = '0';
    svg.style.top = '0';
    svg.style.pointerEvents = 'none';
    rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('class', 'heroe-rect-vivo');
    rect.setAttribute('x', '180');
    rect.setAttribute('y', '440');
    rect.setAttribute('width', '200');
    rect.setAttribute('height', '200');
    rect.setAttribute('fill', opts.color || '#EAB308');
    rect.setAttribute('opacity', '0.5');
    svg.appendChild(rect);
    heroe.appendChild(svg);
  }
  const amp = opts.amplitud || 120;
  const dx = Math.sin(t * 1.7) * amp;
  const dy = Math.cos(t * 1.3) * amp;
  const sc = 1 + Math.sin(t * 1.9) * 0.55;
  const rot = Math.sin(t * 1.1) * 35;
  rect.setAttribute('transform', 'translate(' + dx + ' ' + dy + ') rotate(' + rot + ' 280 540) scale(' + sc + ')');
  rect.setAttribute('opacity', String(0.0 + 1.0 * Math.abs(Math.sin(t * 2.2))));
  rect.setAttribute('fill', '#EAB308');
}

/** Anima partículas capas.frente (<svg><circle>) como función pura de t (segundos). */
export function animarFrente(capas, t, opts = {}) {
  const frente = capas && (capas.frente || (capas.esc && capas.esc.capas && capas.esc.capas.frente));
  if (!frente) return;
  const amp = opts.amplitud || 70;
  const nodos = frente.querySelectorAll('circle.particula-frente');
  nodos.forEach((n, i) => {
    const fase = Number(n.getAttribute('data-fase')) || 0;
    const baseY = Number(n.getAttribute('data-base-y')) || 0;
    const baseX = Number(n.getAttribute('data-base-x')) || 0;
    const dy = Math.cos(t * 0.9 + fase) * amp;
    const dx = Math.sin(t * 1.1 + fase + i * 0.3) * amp;
    n.setAttribute('cy', String(baseY + dy));
    n.setAttribute('cx', String(baseX + dx));
    n.setAttribute('opacity', String(0.05 + 0.95 * Math.sin(t * 1.6 + fase + i * 0.4)));
    n.setAttribute('transform', 'rotate(' + (t * 30 + i * 13) + ' ' + baseX + ' ' + baseY + ')');
  });
}
