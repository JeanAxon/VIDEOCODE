// utileria/tinta2d.js
// Sistema de arte editorial "tinta y cómic sobre papel" en PLANO SECUENCIA CONTINUO:
// - Lienzo infinito panorámico (4 distritos babilónicos conectados sin cortes:
//   plaza → taller → mercado → palacio + calles puente con paralaje multicapa real).
// - Cámara virtual continua con física de resortes analítica (oscilador amortiguado closed-form,
//   continuidad C¹ exacta entre beats, arco aéreo en paneos largos y 100 % determinista en scrub).
// - Permanencia visual (object permanence): reparto y props persistentes, entradas/salidas
//   caminando en perfil, elementos antiguos que salen de cuadro naturalmente y morphs coordinados.
// - Atmósferas (dia, amanecer, atardecer, noche) con fundido continuo y tiempo global `ctx.tGlobal`.

import {
  convertirCamara2Da3D,
  convertirCamara3Da2D,
  sacudidaImpacto,
  sincronizarCapa2D,
} from '@libreria/estudio3d/index.js';
import { crearSubtitulosKaraoke } from './subtitulosKaraoke.js';
import {
  crearPersonajeTinta,
  EXPRESIONES_TINTA,
  EXPRESION_POR_ACCION,
} from './tintaPersonajes.js';

export { crearPersonajeTinta, EXPRESIONES_TINTA, EXPRESION_POR_ACCION };

const ANCHO = 720;
const ALTO = 1280;
const HORIZONTE_BASE = 560;

export const PAPEL = '#f5e7c6';
export const PAPEL_SOMBRA = '#e5cf9d';
export const ROPA = '#fff8ea';
export const TINTA = '#231811';
export const TINTA_SUAVE = '#5e4936';
export const ACENTO = '#d14b2a';
export const ACENTO_AZUL = '#2f6ea8';
export const TURQUESA = '#3d99b8';
export const VERDE_PALMA = '#529447';
export const VERDE_CLARO = '#75b560';
export const ORO = '#f2be38';
export const GRIS = '#d2b88c';

const TRAZO = 2.9;

// Estaciones conectadas en el lienzo infinito panorámico (separadas 1120 px con puentes escénicos)
export const ESTACIONES_MUNDO = Object.freeze({
  plaza: Object.freeze({ offsetX: 0, nombre: 'Puerta de Ishtar' }),
  taller: Object.freeze({ offsetX: 1120, nombre: 'Taller del Escriba' }),
  mercado: Object.freeze({ offsetX: 2240, nombre: 'Gran Bazar y Jardines' }),
  palacio: Object.freeze({ offsetX: 3360, nombre: 'Palacio Real' }),
});

const MUNDO_MIN_X = -380;
const MUNDO_MAX_X = 4460;
const MODOS_ATMOSFERA = ['dia', 'amanecer', 'atardecer', 'noche'];

function lim(v, a, b) {
  const n = Number(v);
  if (!Number.isFinite(n)) return a;
  return Math.max(a, Math.min(b, n));
}

function mezcla(a, b, k) {
  return a + (b - a) * lim(k, 0, 1);
}

function smoothstep(x) {
  const u = lim(x, 0, 1);
  return u * u * (3 - 2 * u);
}

/**
 * Ecuación analítica cerrada de oscilador armónico amortiguado (física de resortes).
 * 100 % determinista para cualquier t >= 0 (sin integración frame-a-frame `dt`).
 * Devuelve el error residual e(t) dado error inicial e0 y velocidad inicial v0.
 */
export function evaluarResorteError(e0, v0, t, { omega = 6.4, zeta = 0.9 } = {}) {
  const dt = Number(t) || 0;
  if (dt <= 0) return e0;
  if (Math.abs(e0) < 1e-6 && Math.abs(v0) < 1e-6) return 0;
  const z = Math.max(0.28, Number(zeta) || 0.9);
  const w = Math.max(0.6, Number(omega) || 6.4);

  if (Math.abs(z - 1) < 1e-4) {
    return Math.exp(-w * dt) * (e0 + (v0 + w * e0) * dt);
  }
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    const decay = Math.exp(-z * w * dt);
    return decay * (e0 * Math.cos(wd * dt) + ((v0 + z * w * e0) / wd) * Math.sin(wd * dt));
  }
  const s = w * Math.sqrt(z * z - 1);
  const r1 = -z * w + s;
  const r2 = -z * w - s;
  const c1 = (v0 - r2 * e0) / (r1 - r2);
  const c2 = e0 - c1;
  return c1 * Math.exp(r1 * dt) + c2 * Math.exp(r2 * dt);
}

/**
 * Curva de progreso con física de resortes analítica normalizada:
 * 0 en u=0, tiende suavemente a 1 en u=1 con ligero asentamiento elástico.
 */
export function resorteProgreso(u, { omega = 7.4, zeta = 0.84, ventanaSeg = 1.0 } = {}) {
  const p = lim(u, 0, 1);
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const t = p * ventanaSeg;
  const errActual = evaluarResorteError(1, 0, t, { omega, zeta });
  const errFinal = evaluarResorteError(1, 0, ventanaSeg, { omega, zeta });
  const k = 1 - (errActual - errFinal * p);
  return lim(k, -0.08, 1.08);
}

function svg(tag, atributos = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, String(v));
  return el;
}

function path(d, { relleno = 'none', grosor = TRAZO, color = TINTA, extra = {} } = {}) {
  return svg('path', {
    d,
    fill: relleno,
    stroke: color,
    'stroke-width': grosor,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...extra,
  });
}

function elipse(cx, cy, rx, ry, { relleno = 'none', grosor = TRAZO, color = TINTA, extra = {} } = {}) {
  return svg('ellipse', {
    cx,
    cy,
    rx,
    ry,
    fill: relleno,
    stroke: color,
    'stroke-width': grosor,
    ...extra,
  });
}

// ---------------------------------------------------------------------------
// Patrones SVG de cómic y degradados editoriales
// ---------------------------------------------------------------------------

function construirDefsComic(raiz) {
  const defs = svg('defs', { id: 'tinta-defs-comic' });

  const patPuntosCielo = svg('pattern', {
    id: 'patron-puntos-cielo', width: 14, height: 14, patternUnits: 'userSpaceOnUse',
  });
  patPuntosCielo.append(
    svg('circle', { cx: 3.5, cy: 3.5, r: 1.5, fill: '#ffffff', opacity: 0.34 }),
    svg('circle', { cx: 10.5, cy: 10.5, r: 1.2, fill: '#ffffff', opacity: 0.24 }),
  );
  defs.appendChild(patPuntosCielo);

  const patPuntosSombra = svg('pattern', {
    id: 'patron-puntos-sombra', width: 10, height: 10, patternUnits: 'userSpaceOnUse',
  });
  patPuntosSombra.append(
    svg('circle', { cx: 2.5, cy: 2.5, r: 1.25, fill: TINTA, opacity: 0.14 }),
    svg('circle', { cx: 7.5, cy: 7.5, r: 1.0, fill: TINTA, opacity: 0.10 }),
  );
  defs.appendChild(patPuntosSombra);

  const patPuntosOro = svg('pattern', {
    id: 'patron-puntos-oro', width: 11, height: 11, patternUnits: 'userSpaceOnUse',
  });
  patPuntosOro.append(
    svg('circle', { cx: 3, cy: 3, r: 1.4, fill: '#f29f24', opacity: 0.28 }),
    svg('circle', { cx: 8.5, cy: 8.5, r: 1.1, fill: '#ffd966', opacity: 0.32 }),
  );
  defs.appendChild(patPuntosOro);

  const patLineasDiag = svg('pattern', {
    id: 'patron-lineas-diag', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(38)',
  });
  patLineasDiag.append(
    svg('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: TINTA, 'stroke-width': 1.15, opacity: 0.14 }),
  );
  defs.appendChild(patLineasDiag);

  const patGranoPapel = svg('pattern', {
    id: 'patron-grano-papel', width: 24, height: 24, patternUnits: 'userSpaceOnUse',
  });
  patGranoPapel.append(
    svg('circle', { cx: 4, cy: 6, r: 0.75, fill: TINTA_SUAVE, opacity: 0.11 }),
    svg('circle', { cx: 16, cy: 4, r: 0.65, fill: '#ffffff', opacity: 0.22 }),
    svg('circle', { cx: 19, cy: 17, r: 0.85, fill: TINTA_SUAVE, opacity: 0.1 }),
    svg('circle', { cx: 9, cy: 20, r: 0.7, fill: '#d18a3a', opacity: 0.11 }),
    svg('line', { x1: 2, y1: 13, x2: 10, y2: 13, stroke: TINTA_SUAVE, 'stroke-width': 0.5, opacity: 0.08 }),
  );
  defs.appendChild(patGranoPapel);

  const cielos = {
    dia: ['#5abbe6', '#a2dff5', '#fce9bc'],
    amanecer: ['#e88a68', '#f7be85', '#fdf0c4'],
    atardecer: ['#d97154', '#f0a663', '#fae0a5'],
    noche: ['#355180', '#5a7dab', '#9eb5cf'],
  };
  for (const [modo, stops] of Object.entries(cielos)) {
    const grad = svg('linearGradient', { id: `grad-cielo-${modo}`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    grad.append(
      svg('stop', { offset: '0%', 'stop-color': stops[0] }),
      svg('stop', { offset: '58%', 'stop-color': stops[1] }),
      svg('stop', { offset: '100%', 'stop-color': stops[2] }),
    );
    defs.appendChild(grad);
  }

  const suelos = {
    dia: ['#f7df9f', '#e8c47d', '#d8ab62'],
    amanecer: ['#f4d498', '#e5b874', '#d49d5a'],
    atardecer: ['#e8be7d', '#d9a461', '#c48a48'],
    noche: ['#cfc09c', '#baa782', '#a38f6a'],
  };
  for (const [modo, stops] of Object.entries(suelos)) {
    const grad = svg('linearGradient', { id: `grad-suelo-${modo}`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    grad.append(
      svg('stop', { offset: '0%', 'stop-color': stops[0] }),
      svg('stop', { offset: '55%', 'stop-color': stops[1] }),
      svg('stop', { offset: '100%', 'stop-color': stops[2] }),
    );
    defs.appendChild(grad);
  }

  raiz.appendChild(defs);
  return defs;
}

// ---------------------------------------------------------------------------
// Constructores de arquitectura panorámica en el lienzo infinito
// ---------------------------------------------------------------------------

function crearNubeComic(escala = 1, opacidad = 0.94) {
  const g = svg('g', { opacity: opacidad });
  const s = escala;
  g.append(
    path(
      `M ${-54 * s} ${10 * s} Q ${-62 * s} ${-8 * s} ${-38 * s} ${-14 * s} Q ${-30 * s} ${-38 * s} ${-2 * s} ${-34 * s} Q ${22 * s} ${-44 * s} ${38 * s} ${-18 * s} Q ${60 * s} ${-14 * s} ${54 * s} ${10 * s} Z`,
      { relleno: '#fffdf4', grosor: 2.3, color: TINTA_SUAVE }
    ),
    path(
      `M ${-48 * s} ${9 * s} Q 0 ${2 * s} ${48 * s} ${9 * s} Q 0 ${13 * s} ${-48 * s} ${9 * s} Z`,
      { relleno: '#b7d6e6', grosor: 0, extra: { opacity: 0.65 } }
    ),
    path(
      `M ${-44 * s} ${8 * s} Q 0 ${-4 * s} ${44 * s} ${8 * s} Z`,
      { relleno: 'url(#patron-puntos-sombra)', grosor: 0 }
    ),
  );
  return g;
}

function agregarPalmera(contenedor, palmeras, px, py, esc = 1) {
  const tronco = svg('g');
  tronco.append(path(
    `M ${px - 6 * esc} ${py} C ${px + 4 * esc} ${py - 120} ${px - 8 * esc} ${py - 216} ${px} ${py - 294 * esc} L ${px + 8 * esc} ${py - 294 * esc} C ${px} ${py - 216} ${px + 14 * esc} ${py - 120} ${px + 6 * esc} ${py} Z`,
    { relleno: '#9e683b', grosor: 2.5 }
  ));
  for (let seg = 1; seg <= 6; seg += 1) {
    const sy = py - seg * 42 * esc;
    tronco.append(path(`M ${px - 4 * esc} ${sy} Q ${px + 2 * esc} ${sy + 3} ${px + 8 * esc} ${sy}`, { grosor: 1.4, color: TINTA_SUAVE }));
  }
  const copa = svg('g');
  const cxP = px + 4 * esc;
  const cyP = py - 294 * esc;
  copa.append(
    elipse(cxP - 6 * esc, cyP + 10 * esc, 5 * esc, 8 * esc, { relleno: ORO, grosor: 1.5 }),
    elipse(cxP + 7 * esc, cyP + 10 * esc, 5 * esc, 8 * esc, { relleno: ORO, grosor: 1.5 }),
  );
  for (let i = 0; i < 7; i += 1) {
    const ang = (-162 + i * 28) * (Math.PI / 180);
    const x2 = cxP + Math.cos(ang) * 86 * esc;
    const y2 = cyP + Math.sin(ang) * 58 * esc;
    const mx = (cxP + x2) * 0.5;
    const my = Math.min(cyP, y2) - 22 * esc;
    const colHoja = i % 2 === 0 ? VERDE_PALMA : VERDE_CLARO;
    copa.append(
      path(`M ${cxP} ${cyP} Q ${mx} ${my} ${x2} ${y2} Q ${mx} ${my + 18 * esc} ${cxP} ${cyP} Z`, { relleno: colHoja, grosor: 2.1 }),
      path(`M ${cxP} ${cyP} Q ${mx} ${my + 6 * esc} ${x2} ${y2}`, { grosor: 1.3, color: TINTA_SUAVE }),
    );
  }
  tronco.appendChild(copa);
  contenedor.appendChild(tronco);
  palmeras.push({ nodo: copa, x: cxP, y: cyP });
}

function construirDistritoPlaza(baseY, animables) {
  const g = svg('g', { class: 'distrito-plaza', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const azulPuerta = '#3d79b5';
  const azulClaro = '#5390cc';
  const muroArena = '#ecd19c';

  g.append(
    svg('rect', { x: -40, y: baseY - 178, width: 800, height: 178, fill: muroArena, stroke: TINTA, 'stroke-width': 2.6 }),
    svg('rect', { x: -40, y: baseY - 178, width: 800, height: 178, fill: 'url(#patron-puntos-sombra)', opacity: 0.65 }),
    svg('rect', { x: 212, y: baseY - 270, width: 296, height: 270, fill: azulPuerta, stroke: TINTA, 'stroke-width': 2.8 }),
    svg('rect', { x: 212, y: baseY - 270, width: 296, height: 270, fill: 'url(#patron-lineas-diag)', opacity: 0.45 }),
  );

  for (const cx of [150, 570]) {
    g.append(
      svg('rect', { x: cx - 64, y: baseY - 298, width: 128, height: 298, fill: azulClaro, stroke: TINTA, 'stroke-width': 2.8 }),
      svg('rect', { x: cx + 22, y: baseY - 298, width: 42, height: 298, fill: '#1c3554', opacity: 0.24 }),
      svg('rect', { x: cx - 64, y: baseY - 298, width: 128, height: 298, fill: 'url(#patron-puntos-sombra)', opacity: 0.55 }),
    );
    for (let i = 0; i < 5; i += 1) {
      g.append(svg('rect', { x: cx - 64 + i * 26, y: baseY - 320, width: 17, height: 23, fill: azulClaro, stroke: TINTA, 'stroke-width': 2.3 }));
    }
    g.append(
      svg('rect', { x: cx - 64, y: baseY - 246, width: 128, height: 18, fill: ORO, stroke: TINTA, 'stroke-width': 2 }),
      svg('rect', { x: cx - 64, y: baseY - 120, width: 128, height: 12, fill: ORO, stroke: TINTA, 'stroke-width': 1.8 }),
    );
    for (let rx = cx - 44; rx <= cx + 44; rx += 22) {
      g.append(elipse(rx, baseY - 237, 4.2, 4.2, { relleno: '#fff5c4', grosor: 1.3 }));
    }
    g.append(path(`M ${cx - 14} ${baseY - 160} L ${cx - 14} ${baseY - 196} Q ${cx} ${baseY - 212} ${cx + 14} ${baseY - 196} L ${cx + 14} ${baseY - 160} Z`, {
      relleno: '#263f61', grosor: 2.2,
    }));
  }

  g.append(
    path(`M 268 ${baseY} L 268 ${baseY - 188} Q 360 ${baseY - 288} 452 ${baseY - 188} L 452 ${baseY}`, { relleno: ORO, grosor: 2.6 }),
    path(`M 284 ${baseY} L 284 ${baseY - 178} Q 360 ${baseY - 266} 436 ${baseY - 178} L 436 ${baseY}`, { relleno: azulPuerta, grosor: 2.4 }),
    path(`M 300 ${baseY} L 300 ${baseY - 148} Q 360 ${baseY - 238} 420 ${baseY - 148} L 420 ${baseY} Z`, { relleno: '#f2d39c', grosor: 2.8 }),
    path(`M 300 ${baseY} L 300 ${baseY - 148} Q 360 ${baseY - 238} 420 ${baseY - 148} L 420 ${baseY} Z`, { relleno: 'url(#patron-lineas-diag)', grosor: 0, extra: { opacity: 0.45 } }),
  );

  for (const [bx, col] of [[248, ACENTO], [472, '#2b8a8a']]) {
    g.append(path(`M ${bx - 20} ${baseY - 206} L ${bx + 20} ${baseY - 206}`, { grosor: 2.6 }));
    const gEst = svg('g');
    gEst.append(
      svg('path', {
        d: `M ${bx - 16} ${baseY - 206} L ${bx + 16} ${baseY - 206} L ${bx + 12} ${baseY - 134} L ${bx} ${baseY - 144} L ${bx - 12} ${baseY - 134} Z`,
        fill: col, stroke: TINTA, 'stroke-width': 2.2,
      }),
      elipse(bx, baseY - 172, 6, 6, { relleno: ORO, grosor: 1.5 }),
    );
    g.append(gEst);
    animables.estandartes.push({ nodo: gEst, bx, by: baseY - 206 });
  }

  for (const bx of [266, 454]) {
    const halo = elipse(bx, baseY - 128, 28, 28, { relleno: '#ffbe42', grosor: 0, extra: { opacity: 0.24 } });
    const gLlama = svg('g');
    gLlama.append(
      path(`M ${bx - 7} ${baseY - 118} Q ${bx - 9} ${baseY - 134} ${bx} ${baseY - 144} Q ${bx + 9} ${baseY - 134} ${bx + 7} ${baseY - 118} Z`, { relleno: '#ff7b29', grosor: 1.8 }),
      path(`M ${bx - 3.5} ${baseY - 118} Q ${bx} ${baseY - 133} ${bx + 3.5} ${baseY - 118} Z`, { relleno: '#ffe873', grosor: 0 }),
    );
    g.append(
      halo,
      path(`M ${bx} ${baseY - 106} L ${bx} ${baseY - 72}`, { grosor: 2.6 }),
      path(`M ${bx - 10} ${baseY - 118} L ${bx + 10} ${baseY - 118} L ${bx + 6} ${baseY - 106} L ${bx - 6} ${baseY - 106} Z`, { relleno: '#b87638', grosor: 2.0 }),
      gLlama,
    );
    animables.llamas.push({ nodo: gLlama, halo, bx, by: baseY - 118 });
  }

  // Ánforas y palmeras laterales de la plaza
  for (const ax of [196, 520]) {
    g.append(
      path(`M ${ax - 12} ${baseY + 4} Q ${ax - 21} ${baseY - 30} ${ax - 6} ${baseY - 42} L ${ax + 6} ${baseY - 42} Q ${ax + 21} ${baseY - 30} ${ax + 12} ${baseY + 4} Z`, { relleno: '#d87c4a', grosor: 2.3 }),
      path(`M ${ax - 14} ${baseY - 22} L ${ax + 14} ${baseY - 22}`, { grosor: 3.0, color: ORO }),
      path(`M ${ax - 10} ${baseY - 42} L ${ax + 10} ${baseY - 42}`, { grosor: 2.4 }),
    );
  }
  agregarPalmera(g, animables.palmeras, 42, baseY, 1.0);
  agregarPalmera(g, animables.palmeras, 678, baseY - 6, 0.9);
  return g;
}

function construirDistritoTaller(baseY, animables) {
  const g = svg('g', { class: 'distrito-taller', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const colMuro = '#e8c48b';
  const colColumna = '#f5deb3';

  g.append(
    path(`M -40 ${baseY - 260} L ${ANCHO + 40} ${baseY - 260} L ${ANCHO + 40} ${baseY - 220} L -40 ${baseY - 220} Z`, { relleno: '#c77c48', grosor: 2.6 }),
    svg('rect', { x: -40, y: baseY - 220, width: ANCHO + 80, height: 14, fill: ORO, stroke: TINTA, 'stroke-width': 2 }),
  );
  for (const px of [48, 252, 468, 672]) {
    g.append(
      svg('rect', { x: px - 24, y: baseY - 208, width: 48, height: 208, fill: colColumna, stroke: TINTA, 'stroke-width': 2.6 }),
      svg('rect', { x: px + 4, y: baseY - 208, width: 20, height: 208, fill: 'url(#patron-lineas-diag)', opacity: 0.55 }),
      svg('rect', { x: px - 30, y: baseY - 216, width: 60, height: 14, rx: 2, fill: '#d69952', stroke: TINTA, 'stroke-width': 2.2 }),
    );
  }
  for (const [ax1, ax2] of [[72, 228], [276, 444], [492, 648]]) {
    const mid = (ax1 + ax2) * 0.5;
    g.append(
      path(`M ${ax1} ${baseY - 148} Q ${mid} ${baseY - 226} ${ax2} ${baseY - 148} L ${ax2} ${baseY - 206} L ${ax1} ${baseY - 206} Z`, { relleno: colMuro, grosor: 2.4 }),
      path(`M ${ax1} ${baseY - 148} Q ${mid} ${baseY - 226} ${ax2} ${baseY - 148}`, { grosor: 3.0, color: TINTA }),
    );
  }
  for (const ex of [146, 574]) {
    g.append(
      svg('rect', { x: ex - 44, y: baseY - 112, width: 88, height: 112, fill: '#b87640', stroke: TINTA, 'stroke-width': 2.4 }),
      svg('rect', { x: ex - 44, y: baseY - 112, width: 88, height: 112, fill: 'url(#patron-puntos-sombra)', opacity: 0.45 }),
    );
    for (const ry of [baseY - 82, baseY - 46]) {
      g.append(path(`M ${ex - 42} ${ry} L ${ex + 42} ${ry}`, { grosor: 2.4 }));
      for (let k = -26; k <= 26; k += 17) {
        g.append(svg('rect', { x: ex + k - 6, y: ry - 20, width: 12, height: 18, rx: 2, fill: '#f3dec0', stroke: TINTA, 'stroke-width': 1.5 }));
      }
    }
  }
  for (const [bx, col] of [[252, '#c84b31'], [468, '#2f7a78']]) {
    const gEst = svg('g');
    gEst.append(
      path(`M ${bx - 14} ${baseY - 196} L ${bx + 14} ${baseY - 196} L ${bx + 11} ${baseY - 116} L ${bx} ${baseY - 126} L ${bx - 11} ${baseY - 116} Z`, { relleno: col, grosor: 2.1 }),
      elipse(bx, baseY - 158, 5.5, 5.5, { relleno: ORO, grosor: 1.4 }),
    );
    g.append(gEst);
    animables.estandartes.push({ nodo: gEst, bx, by: baseY - 196 });
  }
  for (const bx of [162, 360, 558]) {
    const halo = elipse(bx, baseY - 154, 24, 24, { relleno: '#ffbe42', grosor: 0, extra: { opacity: 0.28 } });
    const gLlama = svg('g');
    gLlama.append(path(`M ${bx - 5} ${baseY - 166} Q ${bx} ${baseY - 184} ${bx + 5} ${baseY - 166} Z`, { relleno: '#ff7b29', grosor: 1.5 }));
    g.append(
      halo,
      path(`M ${bx} ${baseY - 206} L ${bx} ${baseY - 166}`, { grosor: 2.0 }),
      path(`M ${bx - 11} ${baseY - 166} L ${bx + 11} ${baseY - 166} L ${bx + 6} ${baseY - 156} L ${bx - 6} ${baseY - 156} Z`, { relleno: ORO, grosor: 1.8 }),
      gLlama,
    );
    animables.llamas.push({ nodo: gLlama, halo, bx, by: baseY - 166 });
  }
  return g;
}

function construirDistritoMercado(baseY, animables) {
  const g = svg('g', { class: 'distrito-mercado', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const coloresBazar = [ACENTO, TURQUESA, '#d98c2b', '#8d4b7a'];

  g.append(
    svg('rect', { x: 64, y: baseY - 178, width: 592, height: 178, fill: '#ebd09a', stroke: TINTA, 'stroke-width': 2.6 }),
    svg('rect', { x: 152, y: baseY - 252, width: 416, height: 76, fill: '#f0d8a8', stroke: TINTA, 'stroke-width': 2.4 }),
    svg('rect', { x: 64, y: baseY - 178, width: 592, height: 178, fill: 'url(#patron-puntos-sombra)', opacity: 0.45 }),
    path(`M 294 ${baseY - 252} Q 360 ${baseY - 344} 426 ${baseY - 252} Z`, { relleno: ORO, grosor: 2.6 }),
    path(`M 360 ${baseY - 318} L 360 ${baseY - 344}`, { grosor: 2.6 }),
    elipse(360, baseY - 348, 6, 6, { relleno: '#fff5b8', grosor: 1.8 }),
  );
  for (const cx of [214, 506]) {
    g.append(path(`M ${cx - 42} ${baseY - 252} Q ${cx} ${baseY - 310} ${cx + 42} ${baseY - 252} Z`, { relleno: TURQUESA, grosor: 2.4 }));
  }
  for (let x = 92; x <= 628; x += 48) {
    g.append(
      elipse(x, baseY - 176, 26, 15, { relleno: x % 96 === 44 ? VERDE_PALMA : VERDE_CLARO, grosor: 2.0 }),
      path(`M ${x - 8} ${baseY - 166} Q ${x - 14} ${baseY - 134} ${x - 4} ${baseY - 118}`, { grosor: 3.0, color: VERDE_PALMA }),
    );
  }
  for (let x = 180; x <= 540; x += 52) {
    g.append(elipse(x, baseY - 250, 24, 14, { relleno: VERDE_CLARO, grosor: 1.9 }));
  }
  for (let i = 0; i < 4; i += 1) {
    const bx = 136 + i * 148;
    g.append(
      path(`M ${bx - 42} ${baseY} L ${bx - 42} ${baseY - 96} Q ${bx} ${baseY - 138} ${bx + 42} ${baseY - 96} L ${bx + 42} ${baseY} Z`, { relleno: '#5c4330', grosor: 2.4, extra: { 'fill-opacity': 0.35 } }),
      path(`M ${bx - 52} ${baseY - 98} L ${bx + 52} ${baseY - 98} L ${bx + 46} ${baseY - 72} L ${bx - 46} ${baseY - 72} Z`, { relleno: coloresBazar[i], grosor: 2.2 }),
      path(`M ${bx - 24} ${baseY - 98} L ${bx - 20} ${baseY - 72} M ${bx + 24} ${baseY - 98} L ${bx + 20} ${baseY - 72}`, { grosor: 6, color: '#fff7e0' }),
    );
  }
  const gEst = svg('g');
  gEst.append(path(`M 90 ${baseY - 216} Q 360 ${baseY - 172} 630 ${baseY - 216}`, { grosor: 1.8, color: TINTA_SUAVE }));
  for (let i = 0; i < 9; i += 1) {
    const tB = (i + 0.5) / 9;
    const fx = mezcla(104, 616, tB);
    const fy = baseY - 214 + Math.sin(tB * Math.PI) * 24;
    gEst.append(path(`M ${fx - 10} ${fy} L ${fx + 10} ${fy} L ${fx} ${fy + 20} Z`, { relleno: coloresBazar[i % coloresBazar.length], grosor: 1.5 }));
  }
  g.append(gEst);
  animables.estandartes.push({ nodo: gEst, bx: 360, by: baseY - 210 });

  agregarPalmera(g, animables.palmeras, 40, baseY, 0.96);
  agregarPalmera(g, animables.palmeras, 680, baseY - 4, 0.92);
  return g;
}

function construirDistritoPalacio(baseY, animables) {
  const g = svg('g', { class: 'distrito-palacio', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const azulClaro = '#5390cc';

  g.append(
    svg('rect', { x: -40, y: baseY - 82, width: ANCHO + 80, height: 82, fill: '#fcf0d2', stroke: TINTA, 'stroke-width': 2.6 }),
    svg('rect', { x: -40, y: baseY - 86, width: ANCHO + 80, height: 14, fill: ORO, stroke: TINTA, 'stroke-width': 2.2 }),
  );
  for (let x = 24; x <= ANCHO - 24; x += 42) {
    g.append(svg('rect', { x: x - 7, y: baseY - 70, width: 14, height: 66, rx: 4, fill: '#e8d0a0', stroke: TINTA, 'stroke-width': 1.8 }));
  }
  for (const cx of [96, 624]) {
    g.append(
      svg('rect', { x: cx - 32, y: baseY - 350, width: 64, height: 350, fill: azulClaro, stroke: TINTA, 'stroke-width': 2.8 }),
      svg('rect', { x: cx - 32, y: baseY - 350, width: 64, height: 350, fill: 'url(#patron-lineas-diag)', opacity: 0.45 }),
      svg('rect', { x: cx - 42, y: baseY - 368, width: 84, height: 24, rx: 4, fill: ORO, stroke: TINTA, 'stroke-width': 2.4 }),
      svg('rect', { x: cx - 40, y: baseY - 22, width: 80, height: 22, rx: 3, fill: ORO, stroke: TINTA, 'stroke-width': 2.2 }),
      path(`M ${cx - 34} ${baseY - 340} Q ${cx} ${baseY - 294} ${cx + 34} ${baseY - 340}`, { grosor: 6, color: VERDE_PALMA }),
      elipse(cx, baseY - 318, 8, 8, { relleno: ORO, grosor: 1.6 }),
    );
  }
  g.append(
    path(`M 260 ${baseY - 86} L 260 ${baseY - 156} Q 360 ${baseY - 226} 460 ${baseY - 156} L 460 ${baseY - 86} Z`, { relleno: '#f5d993', grosor: 2.2, color: TINTA_SUAVE }),
    path(`M 284 ${baseY - 156} Q 360 ${baseY - 224} 436 ${baseY - 156} Z`, { relleno: ORO, grosor: 2.2 }),
  );
  for (const bx of [178, 542]) {
    const halo = elipse(bx, baseY - 118, 30, 30, { relleno: '#ffbe42', grosor: 0, extra: { opacity: 0.28 } });
    const gLlama = svg('g');
    gLlama.append(
      path(`M ${bx - 8} ${baseY - 108} Q ${bx - 10} ${baseY - 128} ${bx} ${baseY - 142} Q ${bx + 10} ${baseY - 128} ${bx + 8} ${baseY - 108} Z`, { relleno: '#ff7b29', grosor: 1.8 }),
      path(`M ${bx - 4} ${baseY - 108} Q ${bx} ${baseY - 126} ${bx + 4} ${baseY - 108} Z`, { relleno: '#ffe873', grosor: 0 }),
    );
    g.append(
      halo,
      path(`M ${bx - 14} ${baseY - 108} L ${bx + 14} ${baseY - 108} L ${bx + 8} ${baseY - 86} L ${bx - 8} ${baseY - 86} Z`, { relleno: ORO, grosor: 2.2 }),
      gLlama,
    );
    animables.llamas.push({ nodo: gLlama, halo, bx, by: baseY - 108 });
  }
  agregarPalmera(g, animables.palmeras, 22, baseY - 14, 0.9);
  agregarPalmera(g, animables.palmeras, 698, baseY - 14, 0.9);
  return g;
}

/** Construye una calle puente escénica (400 px) entre dos distritos para paneos continuos sin huecos. */
function construirPuenteCalle(xInicio, baseY, variante, animables) {
  const g = svg('g', { transform: `translate(${xInicio} 0)`, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const colToldo = variante % 2 === 0 ? ACENTO : TURQUESA;

  // Muro de arenisca con arco abierto y guirnalda conectora
  g.append(
    svg('rect', { x: 0, y: baseY - 134, width: 400, height: 134, fill: '#ebd09a', stroke: TINTA, 'stroke-width': 2.4 }),
    svg('rect', { x: 0, y: baseY - 134, width: 400, height: 134, fill: 'url(#patron-puntos-sombra)', opacity: 0.45 }),
    svg('rect', { x: 0, y: baseY - 142, width: 400, height: 10, fill: ORO, stroke: TINTA, 'stroke-width': 1.8 }),
    // Arco de paso peatonal babilónico
    path(`M 140 ${baseY} L 140 ${baseY - 78} Q 200 ${baseY - 132} 260 ${baseY - 78} L 260 ${baseY} Z`, { relleno: '#f7e1b5', grosor: 2.4 }),
    path(`M 140 ${baseY} L 140 ${baseY - 78} Q 200 ${baseY - 132} 260 ${baseY - 78} L 260 ${baseY} Z`, { relleno: 'url(#patron-lineas-diag)', grosor: 0, extra: { opacity: 0.4 } }),
  );

  // Puesto callejero con toldo rayado y ánfora
  const px0 = 24;
  const px1 = 128;
  g.append(
    path(`M ${px0} ${baseY + 6} L ${px0} ${baseY - 118}`, { grosor: 2.8 }),
    path(`M ${px1} ${baseY + 6} L ${px1} ${baseY - 106}`, { grosor: 2.8 }),
  );
  for (let i = 0; i < 5; i += 1) {
    const xa = mezcla(px0, px1, i / 5);
    const xb = mezcla(px0, px1, (i + 1) / 5);
    const ya = mezcla(baseY - 120, baseY - 108, i / 5);
    const yb = mezcla(baseY - 120, baseY - 108, (i + 1) / 5);
    g.append(path(`M ${xa} ${ya} L ${xb} ${yb} L ${xb} ${yb + 26} Q ${(xa + xb) * 0.5} ${ya + 32} ${xa} ${ya + 26} Z`, {
      relleno: i % 2 === 0 ? colToldo : '#fff7e0', grosor: 1.9,
    }));
  }

  // Farol colgante vivo bajo el arco
  const fx = 200;
  const halo = elipse(fx, baseY - 94, 22, 22, { relleno: '#ffbe42', grosor: 0, extra: { opacity: 0.26 } });
  const gLlama = svg('g');
  gLlama.append(path(`M ${fx - 4.5} ${baseY - 98} Q ${fx} ${baseY - 114} ${fx + 4.5} ${baseY - 98} Z`, { relleno: '#ff7b29', grosor: 1.4 }));
  g.append(
    halo,
    path(`M ${fx} ${baseY - 122} L ${fx} ${baseY - 98}`, { grosor: 1.8 }),
    path(`M ${fx - 9} ${baseY - 98} L ${fx + 9} ${baseY - 98} L ${fx + 5} ${baseY - 88} L ${fx - 5} ${baseY - 88} Z`, { relleno: ORO, grosor: 1.6 }),
    gLlama,
  );
  animables.llamas.push({ nodo: gLlama, halo, bx: fx, by: baseY - 98 });

  // Palmera y ánforas en el puente
  agregarPalmera(g, animables.palmeras, 326, baseY, 0.94);
  g.append(
    path(`M 278 ${baseY + 4} Q 268 ${baseY - 26} 282 ${baseY - 38} L 292 ${baseY - 38} Q 306 ${baseY - 26} 296 ${baseY + 4} Z`, { relleno: '#d87c4a', grosor: 2.1 }),
    path(`M 276 ${baseY - 20} L 298 ${baseY - 20}`, { grosor: 2.6, color: ORO }),
  );
  return g;
}

/** Construye una sola vez todo el lienzo infinito panorámico + atmósferas + capas de paralaje. */
function construirMundoInfinito(escena) {
  const baseY = HORIZONTE_BASE;
  const animables = {
    rayosSol: null,
    solGrupo: null,
    lunaGrupo: null,
    estrellasAnim: [],
    nubes: [],
    aves: [],
    estandartes: [],
    llamas: [],
    palmeras: [],
    paseantes: [],
    motas: [],
    cielosModo: {},
    suelosModo: {},
    tinteNoche: null,
  };

  // 1. CAPA ATMÓSFERA (fija en viewport, permite cross-fade fluido día/amanecer/atardecer/noche)
  for (const modo of MODOS_ATMOSFERA) {
    const rCielo = svg('rect', {
      x: -220, y: -220, width: ANCHO + 440, height: baseY + 340,
      fill: `url(#grad-cielo-${modo})`, opacity: modo === 'dia' ? 1 : 0,
    });
    escena.capaAtmosfera.appendChild(rCielo);
    animables.cielosModo[modo] = rCielo;
  }
  escena.capaAtmosfera.appendChild(svg('rect', {
    x: -220, y: -220, width: ANCHO + 440, height: baseY * 0.78 + 260, fill: 'url(#patron-puntos-cielo)',
  }));
  for (let i = 0; i < 8; i += 1) {
    const y = 76 + i * 54;
    if (y > baseY - 30) break;
    escena.capaAtmosfera.appendChild(path(`M -120 ${y} L ${ANCHO + 120} ${y - 24}`, { grosor: 0.9, color: '#ffffff', extra: { opacity: 0.2 } }));
  }

  // Sol cómic con rayos giratorios (visible en día/amanecer/atardecer)
  const solGrupo = svg('g');
  const cxS = 560;
  const cyS = 198;
  solGrupo.append(
    elipse(cxS, cyS, 118, 118, { relleno: 'url(#patron-puntos-oro)', grosor: 0 }),
    elipse(cxS, cyS, 84, 84, { relleno: '#ffe999', grosor: 0, extra: { opacity: 0.34 } }),
  );
  const rayosSol = svg('g', { 'data-cx': cxS, 'data-cy': cyS });
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const r1 = 62;
    const r2 = i % 2 === 0 ? 114 : 90;
    rayosSol.appendChild(path(
      `M ${(cxS + Math.cos(ang - 0.075) * r1).toFixed(1)} ${(cyS + Math.sin(ang - 0.075) * r1).toFixed(1)} L ${(cxS + Math.cos(ang) * r2).toFixed(1)} ${(cyS + Math.sin(ang) * r2).toFixed(1)} L ${(cxS + Math.cos(ang + 0.075) * r1).toFixed(1)} ${(cyS + Math.sin(ang + 0.075) * r1).toFixed(1)} Z`,
      { relleno: '#ffe999', grosor: 1.4, color: '#e69d35', extra: { opacity: 0.52 } }
    ));
  }
  solGrupo.append(
    rayosSol,
    elipse(cxS, cyS, 50, 50, { relleno: '#ffd54f', grosor: 2.6, color: TINTA }),
    elipse(cxS - 11, cyS - 12, 16, 11, { relleno: '#fff9d6', grosor: 0, extra: { opacity: 0.65 } }),
  );
  escena.capaAtmosfera.appendChild(solGrupo);
  animables.rayosSol = rayosSol;
  animables.solGrupo = solGrupo;

  // Luna creciente + estrellas titilantes (visible en noche con fundido suave)
  const lunaGrupo = svg('g', { opacity: 0 });
  const cxL = 565;
  const cyL = 198;
  lunaGrupo.append(
    elipse(cxL, cyL, 74, 74, { relleno: 'url(#patron-puntos-cielo)', grosor: 0, extra: { opacity: 0.7 } }),
    elipse(cxL, cyL, 52, 52, { relleno: '#fff6d1', grosor: 0, extra: { opacity: 0.22 } }),
    path('M 572 154 A 42 42 0 1 0 572 238 A 31 31 0 1 1 572 154 Z', { relleno: '#fff7d6', grosor: 2.4, color: TINTA }),
  );
  const coordsEstrellas = [
    [96, 138, 7], [186, 198, 5.5], [278, 128, 8], [392, 166, 6],
    [476, 122, 7.5], [642, 248, 6], [134, 258, 5], [336, 224, 5.5],
  ];
  coordsEstrellas.forEach(([ex, ey, r], idx) => {
    const est = path(
      `M ${ex} ${ey - r} Q ${ex + r * 0.18} ${ey - r * 0.18} ${ex + r} ${ey} Q ${ex + r * 0.18} ${ey + r * 0.18} ${ex} ${ey + r} Q ${ex - r * 0.18} ${ey + r * 0.18} ${ex - r} ${ey} Q ${ex - r * 0.18} ${ey - r * 0.18} ${ex} ${ey - r} Z`,
      { relleno: '#fff5b8', grosor: 1.1, color: TINTA_SUAVE }
    );
    lunaGrupo.appendChild(est);
    animables.estrellasAnim.push({ nodo: est, fase: idx * 1.15 });
  });
  escena.capaAtmosfera.appendChild(lunaGrupo);
  animables.lunaGrupo = lunaGrupo;

  // 2. CAPA CIELO PARALAJE (0.18×): nubes de cómic y aves en un bucle continuo amplio
  const defsNubes = [
    { x0: 110, y: 158, esc: 0.92, vel: 14, op: 0.94 },
    { x0: 410, y: 112, esc: 0.72, vel: 9.5, op: 0.86 },
    { x0: 720, y: 215, esc: 0.84, vel: 17, op: 0.9 },
    { x0: 1020, y: 146, esc: 0.78, vel: 12, op: 0.88 },
    { x0: 1340, y: 238, esc: 0.66, vel: 10.5, op: 0.82 },
    { x0: 1620, y: 132, esc: 0.88, vel: 15, op: 0.9 },
  ];
  for (const dn of defsNubes) {
    const n = crearNubeComic(dn.esc, dn.op);
    escena.capaCieloParalaje.appendChild(n);
    animables.nubes.push({ nodo: n, ...dn });
  }
  const defsAves = [
    { x0: 180, y0: 214, vel: 26, esc: 1.0, fase: 0.2 },
    { x0: 230, y0: 196, vel: 24, esc: 0.82, fase: 1.6 },
    { x0: 610, y0: 248, vel: -20, esc: 0.76, fase: 3.1 },
    { x0: 1120, y0: 182, vel: 22, esc: 0.9, fase: 4.5 },
    { x0: 1490, y0: 226, vel: -18, esc: 0.74, fase: 2.2 },
  ];
  for (const da of defsAves) {
    const ala = path('M -12 0 Q -5 -8 0 0 Q 5 -8 12 0', { grosor: 2.1, color: TINTA_SUAVE });
    const gAve = svg('g');
    gAve.appendChild(ala);
    escena.capaCieloParalaje.appendChild(gAve);
    animables.aves.push({ grupo: gAve, ala, ...da });
  }

  // 3. CAPA LEJANO (0.38×): dunas cálidas + zigurats y cúpulas en horizonte continuo
  const dunas = svg('g');
  dunas.append(path(
    `M -400 ${baseY + 20} Q 40 ${baseY - 48} 420 ${baseY - 14} Q 860 ${baseY - 56} 1280 ${baseY - 18} Q 1700 ${baseY - 52} 2140 ${baseY - 12} Q 2580 ${baseY - 46} 3000 ${baseY + 20} Z`,
    { relleno: '#ecc182', grosor: 1.8, color: TINTA_SUAVE }
  ));
  for (const zx of [260, 1080, 1860]) {
    dunas.append(
      svg('rect', { x: zx, y: baseY - 210, width: 208, height: 210, fill: '#dfa870', stroke: TINTA_SUAVE, 'stroke-width': 2 }),
      svg('rect', { x: zx + 32, y: baseY - 266, width: 144, height: 58, fill: '#dfa870', stroke: TINTA_SUAVE, 'stroke-width': 2 }),
      svg('rect', { x: zx + 64, y: baseY - 314, width: 80, height: 50, fill: '#e8b674', stroke: TINTA_SUAVE, 'stroke-width': 2 }),
      svg('rect', { x: zx, y: baseY - 210, width: 208, height: 210, fill: 'url(#patron-lineas-diag)', opacity: 0.55 }),
    );
  }
  escena.capaLejano.appendChild(dunas);

  // 4. CAPA ARQUITECTURA EN MUNDO (1.0×): los 4 distritos + 3 puentes escénicos + avenida continua
  const arq = escena.capaArquitectura;

  // Suelo panorámico continuo con cross-fade por atmósfera
  for (const modo of MODOS_ATMOSFERA) {
    const rSuelo = svg('rect', {
      x: MUNDO_MIN_X - 300, y: baseY, width: MUNDO_MAX_X - MUNDO_MIN_X + 600, height: ALTO + 260,
      fill: `url(#grad-suelo-${modo})`, opacity: modo === 'dia' ? 1 : 0,
    });
    arq.appendChild(rSuelo);
    animables.suelosModo[modo] = rSuelo;
  }
  arq.appendChild(svg('rect', {
    x: MUNDO_MIN_X - 300, y: baseY, width: MUNDO_MAX_X - MUNDO_MIN_X + 600, height: 84,
    fill: 'url(#patron-puntos-sombra)', opacity: 0.45,
  }));

  // 4 distritos + 3 puentes callejeros conectados lado a lado
  const gPlaza = construirDistritoPlaza(baseY, animables);
  gPlaza.setAttribute('transform', `translate(${ESTACIONES_MUNDO.plaza.offsetX} 0)`);
  const gPuente1 = construirPuenteCalle(720, baseY, 0, animables);
  const gTaller = construirDistritoTaller(baseY, animables);
  gTaller.setAttribute('transform', `translate(${ESTACIONES_MUNDO.taller.offsetX} 0)`);
  const gPuente2 = construirPuenteCalle(1840, baseY, 1, animables);
  const gMercado = construirDistritoMercado(baseY, animables);
  gMercado.setAttribute('transform', `translate(${ESTACIONES_MUNDO.mercado.offsetX} 0)`);
  const gPuente3 = construirPuenteCalle(2960, baseY, 2, animables);
  const gPalacio = construirDistritoPalacio(baseY, animables);
  gPalacio.setAttribute('transform', `translate(${ESTACIONES_MUNDO.palacio.offsetX} 0)`);

  // Remates izquierdo (-400..0) y derecho (4080..4480) para margen de encuadre seguro
  const gBordeIzq = construirPuenteCalle(-400, baseY, 1, animables);
  const gBordeDer = construirPuenteCalle(4080, baseY, 0, animables);

  arq.append(gBordeIzq, gPlaza, gPuente1, gTaller, gPuente2, gMercado, gPuente3, gPalacio, gBordeDer);

  // Línea de horizonte + losas de piedra continuas a lo largo de los 4800 px
  arq.appendChild(path(`M ${MUNDO_MIN_X - 240} ${baseY} L ${MUNDO_MAX_X + 240} ${baseY}`, { grosor: 3.2 }));
  for (let i = 0; i < 11; i += 1) {
    const y = baseY + 26 + i * 58;
    const sep = 62 + i * 10;
    arq.appendChild(path(`M ${MUNDO_MIN_X - 200} ${y} L ${MUNDO_MAX_X + 200} ${y}`, {
      grosor: 1.1, color: TINTA_SUAVE, extra: { opacity: 0.3 + i * 0.014 },
    }));
    for (let x = MUNDO_MIN_X - 100 + (i % 2) * sep * 0.5; x < MUNDO_MAX_X + 180; x += sep) {
      arq.appendChild(path(`M ${x} ${y} L ${x - 20} ${y + 58}`, {
        grosor: 0.85, color: TINTA_SUAVE, extra: { opacity: 0.2 },
      }));
    }
  }

  // Paseantes lejanos recorriendo toda la avenida babilónica de forma continua
  const defsPaseantes = [
    { x0: 140, vel: 18, dir: 1, esc: 0.34, fase: 0.4 },
    { x0: 880, vel: -15, dir: -1, esc: 0.31, fase: 2.1 },
    { x0: 1580, vel: 16, dir: 1, esc: 0.33, fase: 1.2 },
    { x0: 2480, vel: -17, dir: -1, esc: 0.32, fase: 3.4 },
    { x0: 3560, vel: 14, dir: 1, esc: 0.33, fase: 0.9 },
  ];
  for (const dp of defsPaseantes) {
    const gPas = svg('g', { opacity: 0.34 });
    gPas.append(
      elipse(0, -56, 9, 10, { relleno: TINTA_SUAVE, grosor: 0 }),
      path('M -11 -44 Q 0 -48 11 -44 L 13 -12 L -13 -12 Z', { relleno: dp.dir > 0 ? '#7c553b' : '#4a647a', grosor: 1.4, color: TINTA_SUAVE }),
      path('M -5 -12 L -7 0 M 5 -12 L 7 0', { grosor: 3.2, color: TINTA_SUAVE }),
    );
    arq.appendChild(gPas);
    animables.paseantes.push({ nodo: gPas, ...dp, y: baseY + 14 });
  }

  // Tinte nocturno muy sutil sobre la arquitectura (suave para no romper brillo QA > 0.55)
  const tinteNoche = svg('rect', {
    x: MUNDO_MIN_X - 300, y: -260, width: MUNDO_MAX_X - MUNDO_MIN_X + 600, height: ALTO + 520,
    fill: '#1e355c', opacity: 0,
  });
  arq.appendChild(tinteNoche);
  animables.tinteNoche = tinteNoche;

  // 5. CAPA FRENTE PARALAJE (1.16×): hojas de palmera en primer plano centradas exactamente en cada puente
  for (const bridgeX of [920, 2040, 3160]) {
    const pxF = bridgeX + (bridgeX - ANCHO * 0.5) * 0.16;
    const hoja = svg('g', { opacity: 0.42 });
    hoja.append(
      path(`M ${pxF - 26} -40 Q ${pxF + 18} 90 ${pxF - 14} 230 Q ${pxF - 38} 110 ${pxF - 26} -40 Z`, { relleno: VERDE_PALMA, grosor: 2.2 }),
      path(`M ${pxF + 14} -40 Q ${pxF + 56} 70 ${pxF + 26} 185 Q ${pxF + 2} 95 ${pxF + 14} -40 Z`, { relleno: VERDE_CLARO, grosor: 2.0 }),
    );
    escena.capaFrente.appendChild(hoja);
  }

  // Motas doradas flotantes distribuidas en la capa frente (en coordenadas viewport para presencia constante)
  for (let i = 0; i < 12; i += 1) {
    const mx = 50 + ((i * 67) % 620);
    const my = 240 + ((i * 93) % 540);
    const r = 2.0 + (i % 3) * 1.1;
    const mota = svg('circle', {
      cx: mx, cy: my, r, fill: '#fff8d6', stroke: '#f29f24', 'stroke-width': 0.7, opacity: 0.52,
    });
    escena.capaMotas.appendChild(mota);
    animables.motas.push({ nodo: mota, x0: mx, y0: my, fase: i * 0.9, ampX: 16 + (i % 3) * 8, ampY: 12 + (i % 4) * 5 });
  }

  escena.animablesFondo = animables;
}

/** Aplica mezcla continua entre dos atmósferas (ej. dia→noche) sin cortes secos. */
function actualizarAtmosferaContinua(escena, modoA, modoB, mezclaModo, tGlobal) {
  const anim = escena.animablesFondo;
  if (!anim) return;
  const a = MODOS_ATMOSFERA.includes(modoA) ? modoA : 'dia';
  const b = MODOS_ATMOSFERA.includes(modoB) ? modoB : a;
  const k = smoothstep(lim(mezclaModo, 0, 1));

  const pesos = { dia: 0, amanecer: 0, atardecer: 0, noche: 0 };
  pesos[a] += 1 - k;
  pesos[b] += k;

  for (const m of MODOS_ATMOSFERA) {
    const w = pesos[m];
    if (anim.cielosModo[m]) anim.cielosModo[m].setAttribute('opacity', w.toFixed(3));
    if (anim.suelosModo[m]) anim.suelosModo[m].setAttribute('opacity', w.toFixed(3));
  }

  const pesoNoche = pesos.noche;
  const pesoCalido = pesos.amanecer + pesos.atardecer;
  if (anim.solGrupo) {
    const opSol = lim(1 - pesoNoche * 1.25, 0, 1);
    const yDesplSol = pesoCalido * 118 + pesoNoche * 190;
    anim.solGrupo.setAttribute('opacity', opSol.toFixed(3));
    anim.solGrupo.setAttribute('transform', `translate(0 ${yDesplSol.toFixed(2)})`);
  }
  if (anim.lunaGrupo) {
    const opLuna = lim(pesoNoche, 0, 1);
    const yDesplLuna = (1 - pesoNoche) * 140;
    anim.lunaGrupo.setAttribute('opacity', opLuna.toFixed(3));
    anim.lunaGrupo.setAttribute('transform', `translate(0 ${yDesplLuna.toFixed(2)})`);
  }
  if (anim.tinteNoche) {
    anim.tinteNoche.setAttribute('opacity', (pesoNoche * 0.14).toFixed(3));
  }
  // Nubes más traslúcidas de noche
  const opBaseNube = mezcla(0.92, 0.38, pesoNoche);
  for (const n of anim.nubes) {
    n.nodo.setAttribute('opacity', (opBaseNube * (n.op / 0.94)).toFixed(3));
  }
  // Halos de llamas más brillantes de noche
  const opBaseHalo = mezcla(0.24, 0.48, pesoNoche);
  for (const ll of anim.llamas) {
    const opHalo = opBaseHalo + 0.08 * Math.sin(tGlobal * 9 + ll.bx);
    ll.halo.setAttribute('opacity', opHalo.toFixed(3));
  }
}

/** Anima determinísticamente todos los elementos vivos del lienzo infinito usando `tGlobal`. */
function animarFondoVivo(escena, tGlobal = 0) {
  const anim = escena.animablesFondo;
  if (!anim) return;

  if (anim.rayosSol) {
    const cx = Number(anim.rayosSol.getAttribute('data-cx')) || 560;
    const cy = Number(anim.rayosSol.getAttribute('data-cy')) || 198;
    anim.rayosSol.setAttribute('transform', `rotate(${(tGlobal * 7.5).toFixed(2)} ${cx} ${cy})`);
  }

  for (const est of anim.estrellasAnim) {
    const op = 0.42 + 0.55 * (0.5 + 0.5 * Math.sin(tGlobal * 3.2 + est.fase));
    est.nodo.setAttribute('opacity', op.toFixed(3));
  }

  for (const n of anim.nubes) {
    const span = 1900;
    const x = (((n.x0 + tGlobal * n.vel + 220) % span) + span) % span - 220;
    const y = n.y + Math.sin(tGlobal * 0.9 + n.x0 * 0.02) * 3.5;
    n.nodo.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  }

  for (const ave of anim.aves) {
    const span = 1900;
    const x = (((ave.x0 + tGlobal * ave.vel + 220) % span) + span) % span - 220;
    const y = ave.y0 + Math.sin(tGlobal * 1.8 + ave.fase) * 8;
    const aleteo = Math.sin(tGlobal * 7.5 + ave.fase) * 7.5;
    ave.ala.setAttribute('d', `M -12 ${aleteo.toFixed(1)} Q -5 ${(-6 - aleteo * 0.4).toFixed(1)} 0 0 Q 5 ${(-6 - aleteo * 0.4).toFixed(1)} 12 ${aleteo.toFixed(1)}`);
    ave.grupo.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${ave.esc})`);
  }

  for (const est of anim.estandartes) {
    const ang = Math.sin(tGlobal * 3.2 + est.bx * 0.02) * 4.2;
    est.nodo.setAttribute('transform', `rotate(${ang.toFixed(2)} ${est.bx} ${est.by})`);
  }

  for (const ll of anim.llamas) {
    const escY = 0.88 + 0.24 * Math.sin(tGlobal * 10.5 + ll.bx * 0.1);
    const incl = Math.sin(tGlobal * 7.2 + ll.bx * 0.07) * 6;
    ll.nodo.setAttribute(
      'transform',
      `translate(${ll.bx} ${ll.by}) rotate(${incl.toFixed(2)}) scale(1 ${escY.toFixed(3)}) translate(${-ll.bx} ${-ll.by})`
    );
  }

  anim.palmeras.forEach((palm, idx) => {
    const osc = Math.sin(tGlobal * 1.65 + idx * 1.7) * 3.4;
    palm.nodo.setAttribute('transform', `rotate(${osc.toFixed(2)} ${palm.x} ${palm.y})`);
  });

  const anchoAvenida = MUNDO_MAX_X - MUNDO_MIN_X;
  for (const pas of anim.paseantes) {
    const x = (((pas.x0 + tGlobal * pas.vel - MUNDO_MIN_X) % anchoAvenida) + anchoAvenida) % anchoAvenida + MUNDO_MIN_X;
    const pasoY = Math.abs(Math.sin(tGlobal * 5.2 + pas.fase)) * 2.4;
    pas.nodo.setAttribute(
      'transform',
      `translate(${x.toFixed(2)} ${(pas.y - pasoY).toFixed(2)}) scale(${(pas.esc * pas.dir).toFixed(3)} ${pas.esc})`
    );
  }

  for (const m of anim.motas) {
    const x = m.x0 + Math.sin(tGlobal * 0.85 + m.fase) * m.ampX;
    const y = m.y0 - ((tGlobal * 14 + m.fase * 28) % 160) + 60;
    const op = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(tGlobal * 2.6 + m.fase));
    m.nodo.setAttribute('cx', x.toFixed(2));
    m.nodo.setAttribute('cy', y.toFixed(2));
    m.nodo.setAttribute('opacity', op.toFixed(3));
  }
}

// Compatibilidad legacy por si un beat externo invoca pintarFondo directamente
export function pintarFondo(escena, { modo = 'dia' } = {}) {
  actualizarAtmosferaContinua(escena, modo, modo, 1, 0);
}

// ---------------------------------------------------------------------------
// Escena raíz persistente con lienzo infinito y capas de paralaje
// ---------------------------------------------------------------------------

export function obtenerEscenaTinta(ctx) {
  if (ctx?.objetos?.escenaTinta) return ctx.objetos.escenaTinta;
  const host = ctx?.contenedor || document.getElementById('app') || document.body;

  const raiz = svg('svg', {
    id: 'tinta-escena',
    viewBox: `0 0 ${ANCHO} ${ALTO}`,
    width: ANCHO,
    height: ALTO,
    preserveAspectRatio: 'xMidYMid slice',
  });
  Object.assign(raiz.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '3000',
    pointerEvents: 'none',
    background: PAPEL,
    transformOrigin: '50% 50%',
  });
  host.appendChild(raiz);

  construirDefsComic(raiz);

  // Capas de fondo con paralaje real
  const capaAtmosfera = svg('g', { id: 'tinta-capa-atmosfera' });
  const capaCieloParalaje = svg('g', { id: 'tinta-capa-cielo-paralaje' });
  const capaLejano = svg('g', { id: 'tinta-capa-lejano' });

  // Cámara del mundo infinito
  const capaCamara = svg('g', { id: 'tinta-camara' });
  const capaArquitectura = svg('g', { id: 'tinta-capa-arquitectura' });
  const capaFondo = capaArquitectura; // alias retrocompatible
  const capaSalida = svg('g', { id: 'tinta-capa-salida' });
  const capaMedios = svg('g', { id: 'tinta-capa-medios' });
  const capaPropsFondo = svg('g', { id: 'tinta-capa-props-fondo' });
  const capaPersonajes = svg('g', { id: 'tinta-capa-personajes' });
  const capaProps = svg('g', { id: 'tinta-capa-props' });
  const capaVFX = svg('g', { id: 'tinta-capa-vfx' });
  const capaFrente = svg('g', { id: 'tinta-capa-frente' });

  // Capas en espacio viewport
  const capaMotas = svg('g', { id: 'tinta-capa-motas' });
  const capaTexturaGlobal = svg('g', { id: 'tinta-capa-textura', opacity: 0.72 });
  capaTexturaGlobal.appendChild(svg('rect', { x: 0, y: 0, width: ANCHO, height: ALTO, fill: 'url(#patron-grano-papel)' }));
  const capaTitulos = svg('g', { id: 'tinta-capa-titulos' });

  capaCamara.append(
    capaArquitectura, capaSalida, capaMedios, capaPropsFondo,
    capaPersonajes, capaProps, capaVFX, capaFrente,
  );
  raiz.append(
    capaAtmosfera, capaCieloParalaje, capaLejano,
    capaCamara, capaMotas, capaTexturaGlobal, capaTitulos,
  );

  const escena = {
    raiz,
    capaAtmosfera,
    capaCieloParalaje,
    capaLejano,
    capaCamara,
    capaArquitectura,
    capaFondo,
    capaSalida,
    capaMedios,
    capaPropsFondo,
    capaProps,
    capaPersonajes,
    capaVFX,
    capaFrente,
    capaMotas,
    capaTitulos,
    personajes: {},
    props: {},
    sombras: {},
    animablesFondo: null,
    beatActivo: null,
    titulos: null,
    planBeats: [],
    planPorId: {},
    repartoPersistente: {},
    sombrasPersistentes: {},
    propsPorBeat: {},
    titulosPorBeat: {},
    camaraGlobal: null,
    subtitulos: crearSubtitulosKaraoke(host),
    registrarPersonaje(id, el) { this.personajes[id] = el; },
    registrarProp(id, el) { this.props[id] = el; },
    mostrar(visible = true, opacidad = 1) {
      const op = visible ? lim(opacidad, 0, 1) : 0;
      raiz.style.display = op > 0.001 ? 'block' : 'none';
      raiz.style.opacity = op.toFixed(4);
      if (!visible || op >= 0.999) raiz.style.transform = 'none';
    },
    acoplarTransicion3D(progreso, {
      direccion = '2d_a_3d',
      camaraCine = null,
      estado2D = { x: 360, y: 640, zoom: 1 },
      centro3D = [0, 1.35, 0],
      pos3D = null,
      objetivo3D = null,
      fov2D = 18,
      fov3D = 44,
      altoMundo = 5.4,
    } = {}) {
      const p = lim(progreso, 0, 1);
      const altoVisible = altoMundo / Math.max(0.25, estado2D.zoom || 1);
      const conv = convertirCamara2Da3D({
        x: estado2D.x ?? 360, y: estado2D.y ?? 640, zoom: estado2D.zoom ?? 1,
        altoMundo, centroMundo: centro3D, fov: fov2D,
      });
      if (camaraCine && typeof camaraCine.transicion2Da3D === 'function') {
        return camaraCine.transicion2Da3D({
          progreso: p, direccion, centro: conv.objetivo, altoVisible,
          fov2D, fov3D, pos3D, objetivo3D: objetivo3D || conv.objetivo, elementoCapa2D: raiz,
        });
      }
      const u = direccion === '3d_a_2d' ? 1 - smoothstep(p) : smoothstep(p);
      sincronizarCapa2D(raiz, null, { escalaExtra: 1 + u * 0.04, opacidad: 1 - u });
      return { factor3D: u };
    },
    reiniciar() {
      // No destruye el mundo infinito ni el reparto persistente; solo limpia capas temporales si se pide explícitamente
      capaVFX.replaceChildren();
      raiz.style.transform = 'none';
      raiz.style.opacity = '1';
    },
  };

  construirMundoInfinito(escena);
  escena.camaraGlobal = crearCamaraTinta(escena);

  ctx.objetos = ctx.objetos || {};
  ctx.objetos.escenaTinta = escena;
  return escena;
}

// ---------------------------------------------------------------------------
// Cámara 2D continua sobre lienzo infinito con paralaje y física de resortes
// ---------------------------------------------------------------------------

function acotarEncuadreSeguro({ x, y, zoom }, cajas = [], { activar = true, pesoCabeza = 1 } = {}) {
  const z = lim(Number(zoom) || 1, 0.78, 1.52);
  let cx = Number(x);
  if (!Number.isFinite(cx)) cx = ANCHO * 0.5;
  let cy = Number(y);
  if (!Number.isFinite(cy)) cy = ALTO * 0.5;

  const halfW = (ANCHO * 0.5) / z;
  const halfH = (ALTO * 0.5) / z;
  const minCx = MUNDO_MIN_X + halfW;
  const maxCx = MUNDO_MAX_X - halfW;
  if (minCx <= maxCx) cx = lim(cx, minCx, maxCx);
  cy = lim(cy, Math.max(halfH - 130, 350), Math.min(ALTO - halfH + 130, 960));

  if (activar && pesoCabeza > 0.01 && Array.isArray(cajas) && cajas.length > 0 && z > 1.05) {
    let cabezaMin = Infinity;
    for (const caja of cajas) {
      if (Math.abs(caja.centroX - cx) < halfW * 0.92) {
        cabezaMin = Math.min(cabezaMin, caja.yMin);
      }
    }
    if (Number.isFinite(cabezaMin)) {
      const topVisible = cy - halfH;
      const margenCabeza = 135 / z;
      if (cabezaMin < topVisible + margenCabeza) {
        const ajuste = Math.min(topVisible + margenCabeza - cabezaMin, 140);
        cy -= ajuste * lim(pesoCabeza, 0, 1);
      }
    }
  }

  return { x: cx, y: cy, zoom: z };
}

export function crearCamaraTinta(escena) {
  const g = escena.capaCamara;
  let ultimoEstado = { x: ANCHO * 0.5, y: ALTO * 0.5, zoom: 1, roll: 0, sacudida: [0, 0, 0] };

  function aplicar({
    x = ANCHO * 0.5,
    y = ALTO * 0.5,
    zoom = 1,
    roll = 0,
    sacudida = null,
    cajas = [],
    encuadreSeguro = true,
    pesoCabeza = 1,
  } = {}) {
    const seg = acotarEncuadreSeguro({ x, y, zoom }, cajas, { activar: encuadreSeguro, pesoCabeza });
    const sac = Array.isArray(sacudida) ? sacudida : [0, 0, 0];
    const sxPx = (Number(sac[0]) || 0) * 60;
    const syPx = -(Number(sac[1]) || 0) * 60;
    const rollGrados = ((Number(roll) || 0) + (Number(sac[2]) || 0)) * (180 / Math.PI);

    const tx = ANCHO * 0.5 - seg.x * seg.zoom + sxPx;
    const ty = ALTO * 0.5 - seg.y * seg.zoom + syPx;
    const rotStr = Math.abs(rollGrados) > 0.01 ? ` rotate(${rollGrados.toFixed(3)} ${seg.x.toFixed(2)} ${seg.y.toFixed(2)})` : '';
    g.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${seg.zoom.toFixed(4)})${rotStr}`);

    // Paralaje multicapa real a lo largo del lienzo infinito (horizonte lejano siempre anclado)
    const panX = seg.x - ANCHO * 0.5;
    const panY = seg.y - ALTO * 0.5;
    const horizPantallaY = ALTO * 0.5 + (HORIZONTE_BASE - seg.y) * seg.zoom;
    escena.capaCieloParalaje.setAttribute(
      'transform',
      `translate(${(-panX * 0.16).toFixed(2)} ${(-panY * 0.08).toFixed(2)})`
    );
    escena.capaLejano.setAttribute(
      'transform',
      `translate(${(-panX * 0.36).toFixed(2)} ${(horizPantallaY - HORIZONTE_BASE).toFixed(2)})`
    );
    escena.capaFrente.setAttribute(
      'transform',
      `translate(${(-panX * 0.16).toFixed(2)} ${(-panY * 0.06).toFixed(2)})`
    );

    ultimoEstado = { x: seg.x, y: seg.y, zoom: seg.zoom, roll: Number(roll) || 0, sacudida: sac };
    return ultimoEstado;
  }

  aplicar({});

  function evaluarPlano(pl, tLocal, offsetX = 0) {
    const t0 = Number(pl.t0) || 0;
    const t1 = Math.max(Number(pl.t1) || t0 + 0.001, t0 + 0.001);
    const p = lim((tLocal - t0) / (t1 - t0), 0, 1);
    const k = smoothstep(p);
    const desde = pl.desde || {};
    const hasta = pl.hasta || desde;
    return {
      x: offsetX + mezcla(desde.x ?? ANCHO * 0.5, hasta.x ?? desde.x ?? ANCHO * 0.5, k),
      y: mezcla(desde.y ?? ALTO * 0.5, hasta.y ?? desde.y ?? ALTO * 0.5, k),
      zoom: mezcla(desde.zoom ?? 1, hasta.zoom ?? desde.zoom ?? 1, k),
      roll: mezcla(desde.roll ?? pl.roll ?? 0, hasta.roll ?? pl.roll ?? 0, k),
      progreso: p,
    };
  }

  /** Evalúa la trayectoria interna de un beat usando resorte analítico en cambios de plano. */
  function evaluarPlanosBeat(tLocal, planos = [], offsetX = 0) {
    if (!Array.isArray(planos) || !planos.length) {
      return { x: offsetX + ANCHO * 0.5, y: ALTO * 0.5, zoom: 1, roll: 0, sacudida: null, encuadreSeguro: true };
    }
    const orden = [...planos].sort((a, b) => (Number(a.t0) || 0) - (Number(b.t0) || 0));
    let indice = 0;
    for (let i = 0; i < orden.length; i += 1) {
      if (tLocal >= (Number(orden[i].t0) || 0)) indice = i;
    }

    const actual = orden[indice];
    const evalAct = evaluarPlano(actual, tLocal, offsetX);

    // Transición suave con física de resortes analítica entre planos internos (evita cortes secos)
    if (indice > 0) {
      const prev = orden[indice - 1];
      const durMezcla = Math.max(0.42, Number(actual.transicionSeg) || 0.55);
      const dtPlano = tLocal - (Number(actual.t0) || 0);
      if (dtPlano < durMezcla * 1.45) {
        const evalPrev = evaluarPlano(prev, prev.t1, offsetX);
        const kRes = resorteProgreso(dtPlano / durMezcla, { omega: 7.4, zeta: 0.84, ventanaSeg: 1.0 });
        evalAct.x = evalPrev.x + (evalAct.x - evalPrev.x) * kRes;
        evalAct.y = evalPrev.y + (evalAct.y - evalPrev.y) * kRes;
        evalAct.zoom = evalPrev.zoom + (evalAct.zoom - evalPrev.zoom) * kRes;
        evalAct.roll = evalPrev.roll + (evalAct.roll - evalPrev.roll) * kRes;
      }
    }

    let sacudida = null;
    if (actual.sacudida && typeof actual.sacudida === 'object') {
      sacudida = sacudidaImpacto(tLocal, actual.sacudida.tImpacto ?? actual.t0, actual.sacudida);
    }

    return {
      x: evalAct.x,
      y: evalAct.y,
      zoom: evalAct.zoom,
      roll: evalAct.roll,
      sacudida,
      encuadreSeguro: actual.encuadreSeguro !== false,
    };
  }

  function plano(tLocal, planos = [], { cajas = [], encuadreSeguro = true, offsetX = 0 } = {}) {
    const ev = evaluarPlanosBeat(tLocal, planos, offsetX);
    return aplicar({
      x: ev.x, y: ev.y, zoom: ev.zoom, roll: ev.roll,
      sacudida: ev.sacudida, cajas, encuadreSeguro: ev.encuadreSeguro && encuadreSeguro,
    });
  }

  return {
    aplicar,
    plano,
    evaluarPlanosBeat,
    grupo: g,
    obtenerEstado: () => ({ ...ultimoEstado }),
    aCamara3D(estado2D = ultimoEstado, opts = {}) {
      return convertirCamara2Da3D({ ...estado2D, ...opts });
    },
    desdeCamara3D(estado3D, opts = {}) {
      const conv = convertirCamara3Da2D({ ...estado3D, ...opts });
      return aplicar({ x: conv.x, y: conv.y, zoom: conv.zoom, encuadreSeguro: false });
    },
  };
}

// ---------------------------------------------------------------------------
// Props vibrantes de cómic con texturas halftone, brillos y permanencia visual
// ---------------------------------------------------------------------------

export function crearPropTinta(escena, id, tipo, { x = ANCHO * 0.5, y = 845, escala = 1, detras = false, capa = null } = {}) {
  const g = svg('g', { class: `prop-tinta prop-${tipo}`, transform: `translate(${x} ${y}) scale(${escala})` });
  const extrasAnim = {};

  if (tipo === 'mesa') {
    g.append(
      svg('rect', { x: -72, y: -56, width: 144, height: 12, rx: 3, fill: '#c98e54', stroke: TINTA, 'stroke-width': 2.8 }),
      svg('rect', { x: -70, y: -55, width: 140, height: 5, fill: '#e0ad74', opacity: 0.7 }),
    );
    for (const dx of [-58, 58]) g.append(path(`M ${dx} -44 L ${dx - 3} 0`, { grosor: 3.4 }));
    g.append(
      path('M -56 -16 L 56 -16', { grosor: 2.2, color: TINTA_SUAVE }),
      elipse(46, -61, 8, 5.5, { relleno: '#d14b2a', grosor: 2 }),
    );
  } else if (tipo === 'banco') {
    g.append(
      svg('rect', { x: -46, y: -36, width: 92, height: 10, rx: 2, fill: '#d6a26b', stroke: TINTA, 'stroke-width': 2.8 }),
      path('M -32 -26 L -34 0 M 32 -26 L 34 0', { grosor: 3.2 }),
    );
  } else if (tipo === 'tablilla') {
    g.append(
      svg('rect', { x: -34, y: -42, width: 68, height: 42, rx: 4, fill: '#e3b884', stroke: TINTA, 'stroke-width': 2.8 }),
      svg('rect', { x: -34, y: -42, width: 68, height: 42, rx: 4, fill: 'url(#patron-puntos-sombra)', opacity: 0.5 }),
    );
    for (let i = 0; i < 4; i += 1) {
      g.append(path(`M -24 ${-32 + i * 8.5} L 24 ${-32 + i * 8.5}`, { grosor: 1.5, color: TINTA_SUAVE }));
    }
  } else if (tipo === 'bolsa') {
    g.append(
      path('M -22 -30 Q -31 -4 -14 0 Q 0 5 14 0 Q 31 -4 22 -30 Q 15 -42 0 -42 Q -15 -42 -22 -30 Z', { relleno: '#cc8f54', grosor: 2.8 }),
      path('M 4 -40 Q 26 -24 14 0 Q 2 4 -4 1 Q 10 -16 4 -40 Z', { relleno: 'url(#patron-puntos-sombra)', grosor: 0 }),
      path('M -14 -40 L 0 -52 L 14 -40', { relleno: '#d9a168', grosor: 2.4 }),
      path('M -12 -38 Q 0 -32 12 -38', { grosor: 2.8, color: ACENTO }),
    );
  } else if (tipo === 'monedas') {
    const grupoMon = svg('g');
    for (let i = 0; i < 6; i += 1) {
      const mx = -30 + i * 12;
      const my = -5 - (i % 3) * 6;
      grupoMon.append(
        elipse(mx, my, 10.5, 4.4, { relleno: ORO, grosor: 2.0 }),
        elipse(mx - 2.5, my - 1, 3.8, 1.4, { relleno: '#fff7c2', grosor: 0 }),
      );
    }
    const destello = path('M 0 -36 L 2.4 -28 L 10 -25.5 L 2.4 -23 L 0 -15 L -2.4 -23 L -10 -25.5 L -2.4 -28 Z', { relleno: '#fff9cc', grosor: 1.4, color: TINTA });
    grupoMon.append(destello);
    g.append(grupoMon);
    extrasAnim.destello = destello;
  } else if (tipo === 'cofre') {
    const rayos = svg('g', { opacity: 0.45 });
    for (let i = 0; i < 5; i += 1) {
      const ang = (-140 + i * 25) * (Math.PI / 180);
      rayos.append(path(`M 0 -48 L ${(Math.cos(ang) * 76).toFixed(1)} ${(-48 + Math.sin(ang) * 60).toFixed(1)}`, { grosor: 2.4, color: ORO }));
    }
    g.append(
      rayos,
      svg('rect', { x: -46, y: -38, width: 92, height: 38, rx: 4, fill: '#b86f38', stroke: TINTA, 'stroke-width': 2.8 }),
      path('M -46 -38 Q 0 -66 46 -38 Z', { relleno: '#cf8344', grosor: 2.8 }),
      svg('rect', { x: -46, y: -26, width: 92, height: 7, fill: ORO, stroke: TINTA, 'stroke-width': 1.8 }),
      elipse(0, -34, 6.5, 6.5, { relleno: '#ffe266', grosor: 2 }),
    );
    const brillo = path('M 0 -80 L 3 -70 L 13 -67 L 3 -64 L 0 -54 L -3 -64 L -13 -67 L -3 -70 Z', { relleno: '#fff7bd', grosor: 1.4, color: TINTA });
    g.append(brillo);
    extrasAnim.destello = brillo;
    extrasAnim.rayos = rayos;
  } else if (tipo === 'escudo') {
    g.append(
      elipse(0, -44, 38, 44, { relleno: '#d99e48', grosor: 3 }),
      elipse(0, -44, 38, 44, { relleno: 'url(#patron-lineas-diag)', grosor: 0, extra: { opacity: 0.4 } }),
      elipse(0, -44, 28, 34, { relleno: 'none', grosor: 2.0, color: '#fff3ba' }),
      elipse(0, -44, 10, 10, { relleno: ORO, grosor: 2.4 }),
    );
  } else if (tipo === 'joyas') {
    g.append(path('M -54 -4 Q 0 -13 54 -4 L 48 4 Q 0 -2 -48 4 Z', { relleno: '#fff7e4', grosor: 2.2 }));
    const coloresGemas = ['#2ec486', '#e6485c', '#3b82f6', '#f5b82e'];
    const piezas = [];
    for (let i = 0; i < 4; i += 1) {
      const px = -32 + i * 21;
      const gema = path(`M ${px} -6 L ${px + 8} -25 L ${px + 16} -6 Z`, { relleno: coloresGemas[i % coloresGemas.length], grosor: 2.1 });
      g.append(gema);
      piezas.push(gema);
    }
    extrasAnim.piezas = piezas;
  } else if (tipo === 'arbolOro') {
    g.append(path('M -5 0 C -9 -40 4 -66 -2 -102 L 4 -102 C 10 -66 -1 -40 5 0 Z', { relleno: '#9a6234', grosor: 2.6 }));
    const copa = svg('g');
    copa.append(elipse(0, -104, 48, 34, { relleno: 'url(#patron-puntos-oro)', grosor: 0 }));
    for (let i = 0; i < 9; i += 1) {
      const ang = (-166 + i * 24) * (Math.PI / 180);
      const rad = i % 2 === 0 ? 38 : 26;
      const cxM = Math.cos(ang) * rad;
      const cyM = -102 + Math.sin(ang) * 28;
      copa.append(
        elipse(cxM, cyM, 11, 7, { relleno: i % 2 === 0 ? ORO : '#ffe169', grosor: 2 }),
        elipse(cxM - 2, cyM - 1.5, 3.5, 2, { relleno: '#fffbe0', grosor: 0 }),
      );
    }
    g.append(copa);
    extrasAnim.copa = copa;
  } else if (tipo === 'cartel') {
    g.append(
      svg('rect', { x: -66, y: -34, width: 132, height: 38, rx: 4, fill: '#fff7e4', stroke: TINTA, 'stroke-width': 3 }),
      path('M -54 -34 L -54 -56 M 54 -34 L 54 -56', { grosor: 1.8, color: TINTA_SUAVE }),
    );
  }

  const capaDestino = capa || (detras || tipo === 'banco' ? escena.capaPropsFondo : escena.capaProps);
  capaDestino.appendChild(g);

  const prop = {
    id,
    tipo,
    elemento: g,
    extrasAnim,
    xBase: x,
    yBase: y,
    escala,
    sombra: null,
    posicionar(nx, ny, esc = escala, opacidad = 1) {
      g.setAttribute('transform', `translate(${nx.toFixed(2)} ${ny.toFixed(2)}) scale(${esc.toFixed(4)})`);
      const op = lim(opacidad, 0, 1);
      g.style.display = op > 0.002 ? 'inline' : 'none';
      g.setAttribute('opacity', op.toFixed(3));
      if (this.sombra) {
        this.sombra.setAttribute('cx', nx.toFixed(2));
        this.sombra.setAttribute('cy', ny.toFixed(2));
        this.sombra.setAttribute('opacity', (0.16 * op).toFixed(3));
        this.sombra.style.display = op > 0.002 ? 'inline' : 'none';
      }
    },
    mostrar(visible = true, opacidad = 1) {
      const op = visible ? lim(opacidad, 0, 1) : 0;
      g.style.display = op > 0.002 ? 'inline' : 'none';
      g.setAttribute('opacity', op.toFixed(3));
      if (this.sombra) {
        this.sombra.style.display = op > 0.002 ? 'inline' : 'none';
        this.sombra.setAttribute('opacity', (0.16 * op).toFixed(3));
      }
    },
    animar(t = 0) {
      if (extrasAnim.destello) {
        const s = 0.65 + 0.35 * Math.sin(t * 5.2 + x * 0.05);
        extrasAnim.destello.setAttribute('opacity', lim(s, 0.25, 1).toFixed(3));
      }
      if (extrasAnim.rayos) {
        const op = 0.3 + 0.28 * (0.5 + 0.5 * Math.sin(t * 3.8));
        extrasAnim.rayos.setAttribute('opacity', op.toFixed(3));
      }
      if (extrasAnim.copa) {
        const ang = Math.sin(t * 2.2) * 3.2;
        extrasAnim.copa.setAttribute('transform', `rotate(${ang.toFixed(2)} 0 -102)`);
      }
    },
  };
  escena.registrarProp(id, prop);
  return prop;
}

export function textoTinta(texto, { x = 360, y = 200, tamano = 42, color = TINTA, ancla = 'middle', peso = 700 } = {}) {
  const t = svg('text', {
    x, y, fill: color,
    'font-family': '"Georgia", "Times New Roman", serif',
    'font-size': tamano, 'font-weight': peso, 'text-anchor': ancla, 'letter-spacing': '0.02em',
  });
  t.textContent = texto;
  return t;
}

function calcularHablaDesdeAnclas(anclas, tLocal) {
  const palabras = anclas?.palabras || [];
  if (!palabras.length) return 0.42 + 0.38 * Math.abs(Math.sin(tLocal * 7.2));
  for (let i = 0; i < palabras.length; i += 1) {
    const pal = palabras[i];
    const t0 = pal.t0 ?? pal.inicio ?? 0;
    const t1 = pal.t1 ?? pal.fin ?? t0 + 0.22;
    if (tLocal >= t0 - 0.02 && tLocal <= t1 + 0.03) {
      const dur = Math.max(0.06, t1 - t0);
      const u = lim((tLocal - t0) / dur, 0, 1);
      const texto = String(pal.txt ?? pal.texto ?? '');
      const silabas = Math.max(1, Math.min(4, Math.ceil(texto.length / 3.2)));
      return lim(Math.sin(u * Math.PI) * (0.55 + 0.45 * Math.abs(Math.sin(u * Math.PI * silabas))), 0, 1);
    }
  }
  return 0;
}

export const POSES_TINTA = {
  dePie: { brazoIzq: 8, brazoDer: -8 },
  hablar: { brazoIzq: 6, brazoDer: -34, cabezaRot: -2 },
  senalar: { brazoIzq: 6, brazoDer: -82, cabezaRot: -3 },
  entregar: { brazoIzq: 4, brazoDer: -62, cabezaRot: -4, torsoRot: 2 },
  recibir: { brazoIzq: 30, brazoDer: -30, cabezaRot: 3, torsoRot: 3 },
  decepcion: { brazoIzq: 26, brazoDer: -26, cabezaRot: 7, torsoRot: 3 },
  risa: { brazoIzq: 44, brazoDer: -44, cabezaRot: -8, torsoRot: -3 },
  erguido: { brazoIzq: 4, brazoDer: -4, cabezaRot: -4, torsoRot: -2 },
  encogido: { brazoIzq: 74, brazoDer: -74, cabezaRot: 9, torsoRot: 5 },
  festejar: { brazoIzq: 16, brazoDer: -146, cabezaRot: -6, torsoRot: -2 },
  escribir: { brazoIzq: 24, brazoDer: -24, cabezaRot: 13, torsoRot: 8 },
  arrodillado: { brazoIzq: 12, brazoDer: -12, cabezaRot: 16, torsoRot: 14 },
};

function crearGrupoTitulo(lineas = []) {
  const g = svg('g');
  if (!lineas.length) return g;
  const altoFondo = 26 + lineas.length * 52;
  g.append(
    svg('rect', { x: 70, y: 72, width: ANCHO - 128, height: altoFondo, rx: 14, fill: TINTA, opacity: 0.24 }),
    svg('rect', { x: 64, y: 66, width: ANCHO - 128, height: altoFondo, rx: 14, fill: '#fff9e8', 'fill-opacity': 0.96, stroke: TINTA, 'stroke-width': 2.8 }),
    svg('rect', { x: 68, y: 70, width: ANCHO - 136, height: altoFondo - 8, rx: 11, fill: 'url(#patron-puntos-oro)', opacity: 0.35, stroke: ORO, 'stroke-width': 1.5 }),
  );
  lineas.forEach((linea, i) => {
    g.appendChild(textoTinta(linea.texto, {
      x: 360, y: 114 + i * 50, tamano: linea.tamano || 40, color: linea.color || TINTA,
    }));
  });
  return g;
}

function resolverOrientacionDef(def, todosDefs) {
  if (def.orientacion === 'izq' || def.orientacion === 'der' || def.orientacion === 'frente') return def.orientacion;
  if (todosDefs.length >= 2) {
    const otros = todosDefs.filter((p) => p.id !== def.id);
    const mediaOtrosX = otros.reduce((acc, p) => acc + (Number(p.x) || 360), 0) / otros.length;
    return (Number(def.x) || 360) <= mediaOtrosX ? 'der' : 'izq';
  }
  return 'frente';
}

function normalizarAccion(nombre, def) {
  let acc = nombre || (def?.sentado ? 'sentarse' : 'reposo');
  if (acc === 'dePie') acc = 'reposo';
  if (def?.sentado && acc === 'escribir') acc = 'escribirSentado';
  if (def?.sentado && acc === 'reposo') acc = 'sentarse';
  return acc;
}

const ACCIONES_CON_HABLA = new Set(['hablar', 'senalar', 'risa', 'festejar', 'entregar', 'erguido']);

// Pares de transformación narrativa (morph) entre props consecutivos
const PARES_MORPH_PROP = {
  monedas: ['bolsa'],
  arbolOro: ['monedas', 'bolsa'],
  cofre: ['arbolOro', 'monedas', 'bolsa'],
  joyas: ['bolsa', 'monedas'],
  bolsa: ['monedas', 'joyas', 'tablilla'],
};

function obtenerOffsetEscenario(escenario) {
  return (ESTACIONES_MUNDO[escenario] || ESTACIONES_MUNDO.plaza).offsetX;
}

/** Obtiene o crea una única instancia persistente de cada actor en el lienzo infinito. */
function asegurarActorPersistente(escena, def) {
  if (escena.repartoPersistente[def.id]) return escena.repartoPersistente[def.id];
  const pj = crearPersonajeTinta(escena, def.id, {
    escala: def.escala || 1.48,
    pelo: def.pelo || 'corto',
    barba: def.barba || 'ninguna',
    vestuario: def.vestuario || (def.ropa === 'tunica' ? 'tunica' : 'traje'),
    tono: def.tono || ROPA,
    accesorios: def.accesorios || [],
    complexion: def.complexion || 'media',
    hombros: def.hombros || 'medios',
    orientacion: def.orientacion || 'der',
    expresion: def.expresion || 'neutral',
  });
  pj.mostrar(false, 0);
  const sombra = svg('ellipse', { cx: 0, cy: 843, rx: (42 * (def.escala || 1.48)).toFixed(2), ry: (8.5 * (def.escala || 1.48)).toFixed(2), fill: TINTA, opacity: 0 });
  sombra.style.display = 'none';
  escena.capaMedios.appendChild(sombra);
  escena.repartoPersistente[def.id] = pj;
  escena.sombrasPersistentes[def.id] = sombra;
  return pj;
}

/** Obtiene o crea los props anclados a un beat en sus coordenadas del lienzo infinito. */
function asegurarPropsBeat(escena, config, offsetX) {
  if (escena.propsPorBeat[config.id]) return escena.propsPorBeat[config.id];
  const mapa = {};
  for (const def of config.props || []) {
    const wx = offsetX + (Number(def.x) || 360);
    const wy = Number(def.y) || 845;
    const esc = Number(def.escala) || 1;
    const prop = crearPropTinta(escena, `${config.id}_${def.id}`, def.tipo, {
      x: wx, y: wy, escala: esc, detras: Boolean(def.detras),
    });
    const escalaSombra = def.tipo === 'mesa' || def.tipo === 'banco' ? 1.15 : 0.78;
    const sombra = svg('ellipse', {
      cx: wx, cy: wy, rx: (48 * esc * escalaSombra).toFixed(2), ry: (8.5 * esc * escalaSombra).toFixed(2),
      fill: TINTA, opacity: 0,
    });
    sombra.style.display = 'none';
    escena.capaMedios.appendChild(sombra);
    prop.sombra = sombra;
    prop.idLogico = def.id;
    prop.mostrar(false, 0);
    mapa[def.id] = prop;
  }
  escena.propsPorBeat[config.id] = mapa;
  return mapa;
}

/** Crea un destello radial breve al ejecutarse un morph de prop. */
function dibujarDestelloMorph(capaVFX, wx, wy, u) {
  if (u <= 0.02 || u >= 0.92) return;
  const pico = Math.sin((u / 0.92) * Math.PI);
  const radio = 18 + u * 54;
  const g = svg('g', { opacity: (pico * 0.85).toFixed(3) });
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + u * 0.6;
    const r0 = radio * 0.45;
    const r1 = radio;
    g.appendChild(path(
      `M ${(wx + Math.cos(ang) * r0).toFixed(1)} ${(wy - 30 + Math.sin(ang) * r0).toFixed(1)} L ${(wx + Math.cos(ang) * r1).toFixed(1)} ${(wy - 30 + Math.sin(ang) * r1).toFixed(1)}`,
      { grosor: 2.6, color: ORO }
    ));
  }
  g.appendChild(elipse(wx, wy - 30, radio * 0.35, radio * 0.35, { relleno: '#fff8c7', grosor: 0, extra: { opacity: 0.45 } }));
  capaVFX.appendChild(g);
}

/** Calcula el estado final (posición + velocidad) de la cámara de un beat en el lienzo infinito. */
function calcularEstadoFinalBeat(camara, item) {
  const dur = Math.max(0.5, Number(item.duracion) || 7.5);
  const planos = item.config.camara || [{ t0: 0, t1: dur, desde: { x: 360, y: 640, zoom: 1 }, hasta: { x: 366, y: 644, zoom: 1.05 } }];
  const dt = 0.02;
  const fin = camara.evaluarPlanosBeat(dur, planos, item.offsetX);
  const antes = camara.evaluarPlanosBeat(Math.max(0, dur - dt), planos, item.offsetX);
  return {
    x: fin.x,
    y: fin.y,
    zoom: fin.zoom,
    roll: fin.roll,
    vx: (fin.x - antes.x) / dt,
    vy: (fin.y - antes.y) / dt,
    vz: (fin.zoom - antes.zoom) / dt,
    vroll: (fin.roll - antes.roll) / dt,
  };
}

/** Obtiene la fase final de un beat (para continuidad de poses/expresiones entre beats). */
function obtenerFaseFinalBeat(config) {
  const fases = (config.fases || []).length ? config.fases : [{ desde: 0, poses: {} }];
  return fases[fases.length - 1];
}

// ---------------------------------------------------------------------------
// Fábrica determinista de beats en Plano Secuencia Continuo
// ---------------------------------------------------------------------------

export function crearBeatTinta(config) {
  const escenario = config.escenario || 'plaza';
  const offsetX = obtenerOffsetEscenario(escenario);

  function registrarEnPlan(ctx, duracionReal) {
    const escena = obtenerEscenaTinta(ctx);
    let item = escena.planPorId[config.id];
    if (!item) {
      item = {
        id: config.id,
        indice: escena.planBeats.length,
        config,
        escenario,
        modo: config.modo || 'dia',
        offsetX,
        duracion: Number(duracionReal) || Number(config.duracion) || 7.5,
      };
      escena.planBeats.push(item);
      escena.planPorId[config.id] = item;

      // Crea reparto persistente, props en coordenadas mundo y título de este beat UNA SOLA VEZ
      for (const def of config.personajes || []) {
        asegurarActorPersistente(escena, def);
      }
      asegurarPropsBeat(escena, config, offsetX);
      if (!escena.titulosPorBeat[config.id]) {
        const gTit = crearGrupoTitulo(config.titulo || []);
        gTit.style.display = 'none';
        escena.capaTitulos.appendChild(gTit);
        escena.titulosPorBeat[config.id] = gTit;
      }
    } else if (Number.isFinite(Number(duracionReal)) && Number(duracionReal) > 0) {
      item.duracion = Number(duracionReal);
    }
    return { escena, item };
  }

  return {
    id: config.id,
    duracion: config.duracion,

    preparar(ctx) {
      registrarEnPlan(ctx, this?.duracion || config.duracion);
    },

    actualizar(ctx, tLocal = 0, progreso = 0) {
      const duracion = Math.max(0.5, Number(this?.duracion) || Number(config.duracion) || 7.5);
      const { escena, item } = registrarEnPlan(ctx, duracion);
      escena.mostrar(true, 1);
      escena.beatActivo = config.id;
      escena.capaVFX.replaceChildren();

      const t = Math.max(0, Number(tLocal) || 0);
      const tGlobal = Number.isFinite(Number(ctx?.tGlobal)) ? Number(ctx.tGlobal) : t;
      const p = lim(progreso, 0, 1);

      const prevItem = item.indice > 0 ? escena.planBeats[item.indice - 1] : null;
      const mismoDistrito = Boolean(prevItem && prevItem.escenario === item.escenario);
      const cambioDistrito = Boolean(prevItem && prevItem.escenario !== item.escenario);
      const durTransicion = cambioDistrito ? 0.88 : prevItem ? 0.62 : 0.001;
      const uTrans = prevItem ? lim(t / durTransicion, 0, 1) : 1;
      const kTransResorte = prevItem
        ? resorteProgreso(uTrans, { omega: cambioDistrito ? 6.4 : 7.6, zeta: cambioDistrito ? 0.92 : 0.84, ventanaSeg: 1.0 })
        : 1;

      // 1. ATMÓSFERA CONTINUA (fundido fluido entre modo del beat previo y el actual)
      const modoPrev = prevItem ? prevItem.modo : item.modo;
      actualizarAtmosferaContinua(escena, modoPrev, item.modo, uTrans, tGlobal);

      // 2. FONDO VIVO CON TIEMPO GLOBAL CONTINUO (cero saltos de nubes/sol/aves/palmeras)
      animarFondoVivo(escena, tGlobal);

      // 3. FASES DEL BEAT ACTUAL
      const fases = (config.fases || []).length ? config.fases : [{ desde: 0, poses: {} }];
      let idxFase = 0;
      for (let i = 0; i < fases.length; i += 1) {
        if (p >= (fases[i].desde ?? 0)) idxFase = i;
      }
      const faseActual = fases[idxFase];
      const faseAnterior = idxFase > 0 ? fases[idxFase - 1] : null;
      const tInicioFase = (faseActual.desde ?? 0) * duracion;
      const durMezcla = Math.max(0.12, Number(faseActual.mezclaSeg) || 0.36);
      const mezclaFase = faseAnterior ? lim((t - tInicioFase) / durMezcla, 0, 1) : 1;

      const energiaHabla = calcularHablaDesdeAnclas(config.anclas, t);
      const defsPersonajes = config.personajes || [];
      const defsPrev = prevItem?.config?.personajes || [];
      const faseFinPrev = prevItem ? obtenerFaseFinalBeat(prevItem.config) : null;
      const idsActivos = new Set(defsPersonajes.map((d) => d.id));
      const cajas = [];

      // Oculta actores no usados en este beat (salvo quienes salen caminando de forma coordinada)
      for (const [idPj, pj] of Object.entries(escena.repartoPersistente)) {
        const sombra = escena.sombrasPersistentes[idPj];
        if (idsActivos.has(idPj)) continue;

        const defPrev = defsPrev.find((d) => d.id === idPj);
        if (defPrev && prevItem && t < 1.25) {
          const wxPrev = prevItem.offsetX + (Number(defPrev.x) || 360);
          const yPrev = Number(defPrev.yPies) || 845;
          const escPrev = Number(defPrev.escala) || 1.48;
          if (cambioDistrito) {
            // Permanencia espacial: el personaje anterior se queda plantado en su estación
            // y sale de cuadro de manera natural al panear la cámara
            const accPrev = normalizarAccion(faseFinPrev?.poses?.[idPj], defPrev);
            const expPrev = faseFinPrev?.expresiones?.[idPj] || defPrev.expresion || EXPRESION_POR_ACCION[accPrev] || 'neutral';
            pj.mostrar(true, 1);
            pj.actualizar({
              accion: accPrev,
              t: tGlobal,
              expresion: expPrev,
              habla: 0,
              orientacion: resolverOrientacionDef(defPrev, defsPrev),
              sentado: Boolean(defPrev.sentado),
            });
            pj.colocarPies(wxPrev, yPrev, escPrev);
            if (sombra) {
              sombra.style.display = 'inline';
              sombra.setAttribute('cx', wxPrev.toFixed(2));
              sombra.setAttribute('cy', (yPrev - 2).toFixed(2));
              sombra.setAttribute('opacity', '0.19');
            }
          } else {
            // En el mismo distrito: el personaje antiguo sale caminando en perfil hacia el borde más cercano
            const dirSalida = (Number(defPrev.x) || 360) < 360 ? -1 : 1;
            const uSal = lim(t / 0.72, 0, 1);
            const wxSal = wxPrev + dirSalida * 320 * smoothstep(uSal);
            const opSal = lim(1 - Math.max(0, (uSal - 0.65) / 0.35), 0, 1);
            pj.mostrar(opSal > 0.01, opSal);
            pj.actualizar({
              accion: 'caminar',
              t: tGlobal,
              expresion: 'neutral',
              habla: 0,
              orientacion: dirSalida > 0 ? 'der' : 'izq',
              vista: 'perfil',
              sentado: false,
            });
            pj.colocarPies(wxSal, yPrev, escPrev);
            if (sombra) {
              sombra.style.display = opSal > 0.01 ? 'inline' : 'none';
              sombra.setAttribute('cx', wxSal.toFixed(2));
              sombra.setAttribute('cy', (yPrev - 2).toFixed(2));
              sombra.setAttribute('opacity', (0.19 * opSal).toFixed(3));
            }
          }
        } else {
          pj.mostrar(false, 0);
          if (sombra) {
            sombra.style.display = 'none';
            sombra.setAttribute('opacity', '0');
          }
        }
      }

      // Actores activos del beat actual con permanencia, caminata de entrada/traslado y blending continuo
      for (const def of defsPersonajes) {
        const pj = asegurarActorPersistente(escena, def);
        const sombra = escena.sombrasPersistentes[def.id];
        const defPrev = defsPrev.find((d) => d.id === def.id);

        const accActual = normalizarAccion(faseActual.poses?.[def.id], def);
        const accPrevLocal = faseAnterior ? normalizarAccion(faseAnterior.poses?.[def.id], def) : null;
        const expActual = faseActual.expresiones?.[def.id] || def.expresion || EXPRESION_POR_ACCION[accActual] || 'neutral';
        const expPrevLocal = faseAnterior
          ? faseAnterior.expresiones?.[def.id] || def.expresion || EXPRESION_POR_ACCION[accPrevLocal] || 'neutral'
          : null;
        const orientDestino = faseActual.orientaciones?.[def.id] || resolverOrientacionDef(def, defsPersonajes);
        const escDest = Number(def.escala) || 1.48;
        const nyDest = Number(def.yPies) || 845;
        const nxLocalDest = (Number(def.x) || 360) + (typeof def.deriva === 'function' ? def.deriva(t, p) : 0);
        const wxDest = offsetX + nxLocalDest;

        let wxFinal = wxDest;
        let nyFinal = nyDest;
        let escFinal = escDest;
        let accFinal = accActual;
        let accBlendPrev = accPrevLocal;
        let kBlendAcc = mezclaFase;
        let expBlendPrev = expPrevLocal;
        let kBlendExp = mezclaFase;
        let orientFinal = orientDestino;
        let vistaFinal = def.vista || 'auto';
        let opPj = 1;

        // Continuidad física entre beats en los primeros instantes del beat (`idxFase === 0`)
        if (prevItem && idxFase === 0 && t < durTransicion + 0.25) {
          if (mismoDistrito && defPrev) {
            // Mismo distrito + mismo personaje: traslado continuo real (camina en perfil si se mueve > 24 px)
            const wxPrev = prevItem.offsetX + (Number(defPrev.x) || 360);
            const nyPrev = Number(defPrev.yPies) || 845;
            const escPrev = Number(defPrev.escala) || 1.48;
            const dx = wxDest - wxPrev;
            const uMov = lim(t / 0.65, 0, 1);
            const kMov = smoothstep(uMov);
            wxFinal = mezcla(wxPrev, wxDest, kMov);
            nyFinal = mezcla(nyPrev, nyDest, kMov);
            escFinal = mezcla(escPrev, escDest, kMov);

            const accPrevBeat = normalizarAccion(faseFinPrev?.poses?.[def.id], defPrev);
            const expPrevBeat = faseFinPrev?.expresiones?.[def.id] || defPrev.expresion || EXPRESION_POR_ACCION[accPrevBeat] || 'neutral';
            if (Math.abs(dx) > 26 && !def.sentado && uMov < 0.88) {
              accFinal = 'caminar';
              accBlendPrev = accPrevBeat;
              kBlendAcc = lim(uMov / 0.22, 0, 1);
              orientFinal = dx > 0 ? 'der' : 'izq';
              vistaFinal = 'perfil';
            } else {
              accBlendPrev = Math.abs(dx) > 26 && !def.sentado ? 'caminar' : accPrevBeat;
              kBlendAcc = lim((t - (Math.abs(dx) > 26 ? 0.52 : 0)) / 0.32, 0, 1);
            }
            expBlendPrev = expPrevBeat;
            kBlendExp = lim(t / 0.45, 0, 1);
          } else if (mismoDistrito && !defPrev && !def.sentado) {
            // Personaje nuevo en el mismo distrito: entra caminando en perfil desde el borde cercano
            const dirEntrada = nxLocalDest < 360 ? 1 : -1;
            const uEnt = lim(t / 0.68, 0, 1);
            wxFinal = wxDest - dirEntrada * 210 * (1 - smoothstep(uEnt));
            opPj = lim(uEnt / 0.2, 0, 1);
            if (uEnt < 0.84) {
              accFinal = 'caminar';
              orientFinal = dirEntrada > 0 ? 'der' : 'izq';
              vistaFinal = 'perfil';
            } else {
              accBlendPrev = 'caminar';
              kBlendAcc = lim((uEnt - 0.84) / 0.16, 0, 1);
            }
          } else if (cambioDistrito && !def.sentado && def.id === 'arkad' && accActual !== 'arrodillado' && accActual !== 'escribirSentado') {
            // Protagonista llegando a nuevo distrito tras paneo: da 2 pasos naturales en perfil al asentarse la cámara
            const dirViaje = offsetX >= prevItem.offsetX ? 1 : -1;
            const uEnt = lim(t / 0.82, 0, 1);
            const kEnt = smoothstep(uEnt);
            wxFinal = wxDest - dirViaje * 86 * (1 - kEnt);
            if (uEnt < 0.72) {
              accFinal = 'caminar';
              orientFinal = dirViaje > 0 ? 'der' : 'izq';
              vistaFinal = 'perfil';
            } else {
              accBlendPrev = 'caminar';
              kBlendAcc = lim((uEnt - 0.72) / 0.28, 0, 1);
            }
          }
        }

        let mirada = faseActual.miradas?.[def.id] || null;
        if (!mirada) {
          if (defsPersonajes.length >= 2) {
            mirada = { x: orientFinal === 'izq' ? -0.65 : 0.65, y: 0 };
          } else {
            mirada = { x: Math.sin(tGlobal * 0.8) * 0.25, y: accFinal === 'arrodillado' || accFinal === 'escribirSentado' ? 0.45 : 0 };
          }
        }

        const hablaForzada = faseActual.hablan?.[def.id];
        const estaHablando = hablaForzada !== undefined ? Boolean(hablaForzada) : ACCIONES_CON_HABLA.has(accFinal);
        const habla = estaHablando && accFinal !== 'caminar' ? energiaHabla : 0;

        pj.mostrar(opPj > 0.01, opPj);
        pj.actualizar({
          accion: accFinal,
          accionAnterior: accBlendPrev,
          mezclaAccion: kBlendAcc,
          t: tGlobal,
          expresion: expActual,
          expresionAnterior: expBlendPrev,
          mezclaExpresion: kBlendExp,
          habla,
          mirada,
          orientacion: orientFinal,
          vista: vistaFinal,
          sentado: Boolean(def.sentado),
        });
        pj.colocarPies(wxFinal, nyFinal, escFinal);
        cajas.push(pj.obtenerCajaEscena());

        if (sombra) {
          const salto = Math.abs(pj.obtenerSaltoY());
          const factorSombra = lim(1 - salto * 0.015, 0.62, 1);
          sombra.style.display = opPj > 0.01 ? 'inline' : 'none';
          sombra.setAttribute('cx', wxFinal.toFixed(2));
          sombra.setAttribute('cy', (nyFinal - 2).toFixed(2));
          sombra.setAttribute('rx', (42 * escFinal * factorSombra).toFixed(2));
          sombra.setAttribute('opacity', (0.19 * factorSombra * opPj).toFixed(3));
        }
      }

      // 4. PERMANENCIA VISUAL DE PROPS + MORPHS COORDINADOS
      const propsActuales = asegurarPropsBeat(escena, config, offsetX);
      const propsPrevios = prevItem ? asegurarPropsBeat(escena, prevItem.config, prevItem.offsetX) : {};

      // Oculta props de todos los beats salvo actual y previo (durante transición)
      for (const [idB, mapaProps] of Object.entries(escena.propsPorBeat)) {
        if (idB === config.id || (prevItem && idB === prevItem.id && t < 1.25)) continue;
        for (const pr of Object.values(mapaProps)) pr.mostrar(false, 0);
      }

      // Empareja props previos con actuales (mismo tipo = traslado; tipo compatible = morph)
      const prevUsados = new Set();
      const mapaEntradaProp = {};

      if (prevItem && t < durTransicion + 0.35) {
        for (const prAct of Object.values(propsActuales)) {
          // 1) Mismo tipo en el mismo distrito: traslado continuo
          const mismoTipo = mismoDistrito
            ? Object.values(propsPrevios).find((pOld) => !prevUsados.has(pOld.id) && pOld.tipo === prAct.tipo)
            : null;
          if (mismoTipo) {
            prevUsados.add(mismoTipo.id);
            mapaEntradaProp[prAct.id] = { modo: 'traslado', origen: mismoTipo };
            continue;
          }
          // 2) Transformación narrativa (morph) en el mismo distrito (ej. bolsa → monedas → arbolOro → cofre)
          const tiposOrigen = PARES_MORPH_PROP[prAct.tipo] || [];
          const candidatoMorph = mismoDistrito
            ? Object.values(propsPrevios).find((pOld) => !prevUsados.has(pOld.id) && tiposOrigen.includes(pOld.tipo))
            : null;
          if (candidatoMorph) {
            prevUsados.add(candidatoMorph.id);
            mapaEntradaProp[prAct.id] = { modo: 'morph', origen: candidatoMorph };
          }
        }
      }

      // Props salientes del beat anterior (salen del cuadro por paneo o se desplazan/encogen coordinadamente)
      if (prevItem && t < 1.25) {
        for (const prOld of Object.values(propsPrevios)) {
          if (prevUsados.has(prOld.id)) {
            prOld.mostrar(false, 0);
            continue;
          }
          if (cambioDistrito) {
            // Permanencia espacial: se quedan en su calle original y salen de cuadro con la cámara
            prOld.posicionar(prOld.xBase, prOld.yBase, prOld.escala, 1);
            prOld.animar(tGlobal);
          } else {
            // Mismo distrito: se deslizan suavemente hacia afuera con resorte
            const uOut = lim(t / 0.55, 0, 1);
            const kOut = smoothstep(uOut);
            const dirOut = prOld.xBase - prevItem.offsetX < 360 ? -1 : 1;
            const opOut = lim(1 - uOut, 0, 1);
            prOld.posicionar(prOld.xBase + dirOut * 160 * kOut, prOld.yBase, prOld.escala * (1 - 0.25 * kOut), opOut);
          }
        }
      }

      // Props activos del beat actual
      for (const prAct of Object.values(propsActuales)) {
        const entrada = mapaEntradaProp[prAct.id];
        if (entrada && t < durTransicion + 0.15) {
          const uP = lim(t / 0.62, 0, 1);
          const kP = resorteProgreso(uP, { omega: 8.6, zeta: 0.76, ventanaSeg: 1.0 });
          const orig = entrada.origen;
          if (entrada.modo === 'traslado') {
            const nx = mezcla(orig.xBase, prAct.xBase, lim(kP, 0, 1.05));
            const ny = mezcla(orig.yBase, prAct.yBase, lim(kP, 0, 1.05)) - Math.sin(uP * Math.PI) * 18;
            const esc = mezcla(orig.escala, prAct.escala, lim(kP, 0, 1.05));
            prAct.posicionar(nx, ny, esc, 1);
          } else if (entrada.modo === 'morph') {
            // Morph coordinado: el prop previo gira/encoge hacia el nuevo mientras el nuevo brota con destello
            const nxM = mezcla(orig.xBase, prAct.xBase, smoothstep(uP));
            const nyM = mezcla(orig.yBase, prAct.yBase, smoothstep(uP));
            if (uP < 0.55) {
              const fOld = 1 - uP / 0.55;
              orig.posicionar(nxM, nyM - (1 - fOld) * 12, orig.escala * (0.4 + 0.6 * fOld), fOld);
            } else {
              orig.mostrar(false, 0);
            }
            const uNew = lim((uP - 0.18) / 0.82, 0, 1);
            const kNew = resorteProgreso(uNew, { omega: 9.2, zeta: 0.7, ventanaSeg: 1.0 });
            prAct.posicionar(nxM, nyM, prAct.escala * Math.max(0.15, kNew), lim(uNew * 2.2, 0, 1));
            dibujarDestelloMorph(escena.capaVFX, nxM, nyM, uP);
          }
        } else if (prevItem && mismoDistrito && t < 0.65) {
          // Prop nuevo entrando en el mismo distrito: brote suave con resorte elástico
          const uPop = lim(t / 0.55, 0, 1);
          const kPop = resorteProgreso(uPop, { omega: 9.0, zeta: 0.74, ventanaSeg: 1.0 });
          prAct.posicionar(prAct.xBase, prAct.yBase + (1 - lim(kPop, 0, 1)) * 22, prAct.escala * Math.max(0.2, kPop), lim(uPop * 2.4, 0, 1));
        } else {
          prAct.posicionar(prAct.xBase, prAct.yBase, prAct.escala, 1);
        }
        prAct.animar(tGlobal);
      }

      // 5. CÁMARA CONTINUA EN PLANO SECUENCIA CON RESORTE ANALÍTICO (C¹ entre beats)
      const planosAct = config.camara || [{ t0: 0, t1: duracion, desde: { x: 360, y: 640, zoom: 1 }, hasta: { x: 366, y: 644, zoom: 1.05 } }];
      const objetivoCam = escena.camaraGlobal.evaluarPlanosBeat(t, planosAct, offsetX);

      let camX = objetivoCam.x;
      let camY = objetivoCam.y;
      let camZoom = objetivoCam.zoom;
      let camRoll = objetivoCam.roll;

      if (prevItem) {
        const finPrev = calcularEstadoFinalBeat(escena.camaraGlobal, prevItem);
        const iniAct = escena.camaraGlobal.evaluarPlanosBeat(0, planosAct, offsetX);
        const iniActDt = escena.camaraGlobal.evaluarPlanosBeat(0.02, planosAct, offsetX);
        const vIniX = (iniActDt.x - iniAct.x) / 0.02;
        const vIniY = (iniActDt.y - iniAct.y) / 0.02;
        const vIniZ = (iniActDt.zoom - iniAct.zoom) / 0.02;
        const vIniR = (iniActDt.roll - iniAct.roll) / 0.02;

        const e0x = finPrev.x - iniAct.x;
        const e0y = finPrev.y - iniAct.y;
        const e0z = finPrev.zoom - iniAct.zoom;
        const e0r = finPrev.roll - iniAct.roll;

        const panLargo = Math.abs(e0x) > 360;
        const paramsPan = panLargo ? { omega: 6.0, zeta: 0.93 } : { omega: 7.4, zeta: 0.85 };

        camX += evaluarResorteError(e0x, finPrev.vx - vIniX, t, paramsPan);
        camY += evaluarResorteError(e0y, finPrev.vy - vIniY, t, paramsPan);
        camZoom += evaluarResorteError(e0z, finPrev.vz - vIniZ, t, paramsPan);
        camRoll += evaluarResorteError(e0r, finPrev.vroll - vIniR, t, paramsPan);

        // Respiración aérea (pull-back sutil durante paneos largos entre distritos para que el ojo siga el viaje)
        if (panLargo && t < 1.15) {
          const arco = Math.sin(lim(t / 0.85, 0, 1) * Math.PI) * Math.exp(-t * 1.15);
          const pullBack = Math.min(0.14, Math.abs(e0x) / 9500) * arco;
          camZoom -= pullBack;
          // Inclinación imperceptible de cámara en movimiento (sensación orgánica de travelling)
          camRoll += Math.sign(e0x) * 0.012 * arco;
        }
      }

      const pesoCabeza = prevItem ? smoothstep(lim((t - 0.15) / 0.65, 0, 1)) : 1;
      const estadoCam2D = escena.camaraGlobal.aplicar({
        x: camX,
        y: camY,
        zoom: camZoom,
        roll: camRoll,
        sacudida: objetivoCam.sacudida,
        cajas,
        encuadreSeguro: objetivoCam.encuadreSeguro && config.encuadreSeguro !== false,
        pesoCabeza,
      });

      // Objeto de compatibilidad para hooks `actualizarExtra` y `puente3D`
      const estadoHook = {
        escena,
        camara: escena.camaraGlobal,
        personajes: escena.repartoPersistente,
        sombrasPersonajes: escena.sombrasPersistentes,
        props: propsActuales,
      };
      if (config.puente3D && typeof config.puente3D === 'function') {
        config.puente3D({ ctx, estado: estadoHook, estadoCam2D, tLocal: t, progreso: p });
      }
      if (typeof config.actualizarExtra === 'function') {
        config.actualizarExtra(estadoHook, t, p, estadoCam2D);
      }

      // 6. TÍTULOS CON ENTRADA/SALIDA ELÁSTICA POR RESORTE
      for (const [idB, gTit] of Object.entries(escena.titulosPorBeat)) {
        if (idB !== config.id) {
          gTit.style.display = 'none';
          continue;
        }
        const tieneTexto = (config.titulo || []).length > 0;
        if (!tieneTexto) {
          gTit.style.display = 'none';
          continue;
        }
        gTit.style.display = 'inline';
        const uEntT = lim((t - (cambioDistrito ? 0.25 : 0.04)) / 0.45, 0, 1);
        const kEntT = resorteProgreso(uEntT, { omega: 9.4, zeta: 0.76, ventanaSeg: 1.0 });
        const uSalT = lim((0.96 - p) / 0.06, 0, 1);
        const opTit = lim(uEntT * 2.5, 0, 1) * smoothstep(uSalT);
        const dyTit = (1 - kEntT) * -28 - (1 - smoothstep(uSalT)) * 18;
        gTit.setAttribute('opacity', opTit.toFixed(3));
        gTit.setAttribute('transform', `translate(0 ${dyTit.toFixed(2)})`);
      }

      // 7. SUBTÍTULOS KARAOKE SINCRONIZADOS
      escena.subtitulos.actualizar(config.anclas || null, t);
    },

    destruir() {},
  };
}
