// Helpers SVG deterministas reutilizables para Papel 2D Cinético (@libreria/papel2d/svgPapel.js).
// Unifica las utilidades SVG repetidas en `utileria/` de proyectos sin depender de estado global.
import { C, FUENTE } from './papel2d.js';

export const NS_SVG = 'http://www.w3.org/2000/svg';

/** Crea un elemento SVG con atributos y opcionalmente lo adjunta a `padre`. */
export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  if (attrs && typeof attrs === 'object') {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      el.setAttribute(k, String(v));
    }
  }
  if (padre) padre.appendChild(el);
  return el;
}

/**
 * Crea o reutiliza un lienzo `<svg>` 720×1280 dentro de una capa HTML de `papel2d`.
 */
export function asegurarSVG(capa, id = null, { w = 720, h = 1280 } = {}) {
  if (!capa) return null;
  const selector = id ? `:scope > svg[data-vc-svg="${id}"]` : ':scope > svg[data-vc-svg-raiz="1"]';
  const existente = capa.querySelector(selector);
  if (existente) return existente;

  const svg = svgEl('svg', {
    width: w,
    height: h,
    viewBox: `0 0 ${w} ${h}`,
    'data-vc-svg-raiz': id ? undefined : '1',
    'data-vc-svg': id || undefined,
  });
  Object.assign(svg.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${w}px`,
    height: `${h}px`,
    display: 'block',
    overflow: 'visible',
    pointerEvents: 'none',
  });
  capa.appendChild(svg);
  return svg;
}

/**
 * Crea un `<g>` posicionable en coordenadas de lienzo con transformación inicial.
 */
export function crearGrupoPapel(
  svg,
  id = null,
  { x = 360, y = 560, escala = 1, rot = 0, opacidad = 1 } = {}
) {
  const attrs = id ? { id } : {};
  const g = svgEl('g', attrs, svg);
  posicionarGrupo(g, { x, y, escala, rot, opacidad });
  return g;
}

/**
 * Aplica posición, rotación, escala (uniforme o sx/sy) y opacidad a un `<g>` SVG de forma determinista.
 */
export function posicionarGrupo(
  g,
  { x = 360, y = 560, escala = 1, sx = null, sy = null, rot = 0, opacidad = 1 } = {}
) {
  if (!g) return;
  const op = Math.max(0, Math.min(1, Number.isFinite(opacidad) ? opacidad : 1));
  if (op <= 0.002) {
    g.style.display = 'none';
    g.setAttribute('opacity', '0');
    return;
  }
  const ex = sx !== null && Number.isFinite(sx) ? sx : Number.isFinite(escala) ? escala : 1;
  const ey = sy !== null && Number.isFinite(sy) ? sy : Number.isFinite(escala) ? escala : 1;
  const r = Number.isFinite(rot) ? rot : 0;
  g.style.display = '';
  g.setAttribute('opacity', op.toFixed(4));
  g.setAttribute(
    'transform',
    `translate(${Number(x).toFixed(2)} ${Number(y).toFixed(2)}) rotate(${r.toFixed(3)}) scale(${ex.toFixed(4)} ${ey.toFixed(4)})`
  );
}

/**
 * Registra (de forma idempotente) un filtro SVG de sombra dura estilo recorte de papel en `<defs>`
 * y devuelve la cadena `url(#idFiltro)`.
 */
export function sombraPapel(
  svg,
  idFiltro = 'vc-sombra-papel',
  { dx = 6, dy = 8, color = C.tinta, opacidad = 0.92 } = {}
) {
  if (!svg) return '';
  let defs = svg.querySelector(':scope > defs');
  if (!defs) {
    defs = svgEl('defs', {});
    svg.insertBefore(defs, svg.firstChild);
  }
  if (!defs.querySelector(`#${idFiltro}`)) {
    const filtro = svgEl(
      'filter',
      { id: idFiltro, x: '-20%', y: '-20%', width: '150%', height: '150%' },
      defs
    );
    svgEl(
      'feDropShadow',
      {
        dx,
        dy,
        stdDeviation: 0,
        'flood-color': color,
        'flood-opacity': opacidad,
      },
      filtro
    );
  }
  return `url(#${idFiltro})`;
}

/**
 * Crea un `<text>` SVG estilizado con tipografía de estudio y soporte de trazos/anclaje.
 */
export function textoSvg(
  padre,
  texto = '',
  {
    x = 0,
    y = 0,
    fs = 28,
    peso = 900,
    color = C.tinta,
    fuente = FUENTE,
    ancla = 'middle',
    trazo = null,
    grosorTrazo = 0,
    espaciado = null,
  } = {}
) {
  const attrs = {
    x,
    y,
    'text-anchor': ancla,
    'font-family': fuente,
    'font-size': fs,
    'font-weight': peso,
    fill: color,
  };
  if (trazo && grosorTrazo > 0) {
    attrs.stroke = trazo;
    attrs['stroke-width'] = grosorTrazo;
    attrs['paint-order'] = 'stroke';
    attrs['stroke-linejoin'] = 'round';
  }
  if (espaciado !== null && espaciado !== undefined) {
    attrs['letter-spacing'] = espaciado;
  }
  const el = svgEl('text', attrs, padre);
  el.textContent = String(texto ?? '');
  return el;
}
