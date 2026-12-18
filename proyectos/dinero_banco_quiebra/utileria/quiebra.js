// Fábrica y tema visual Papel 2D Cinético — `dinero_banco_quiebra` («LA BÓVEDA Y EL COLCHÓN»).
// Paleta cerrada (§2.A.2 y §2.A.4), tipografía Poppins + JetBrains Mono, determinismo puro (hash01).
import {
  objeto, crearPegatina, crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearAnillo, obtenerPapel, sfxEn, ease, tramo, mezcla, mezclaColor, lim, hash01, FUENTE, FUENTE_MONO,
  crearAvatarAutorEstilizado, crearPlanoSecuencia2D,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from './anclasPalabras.js';

export {
  objeto, crearPegatina, crearAnillo, sfxEn, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO, ANCLAS,
};

export function hexNum(hex) {
  const h = String(hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return parseInt(full, 16) || 0;
}

/** Paleta cerrada oficial (§2.A.2 + §2.A.4). Ningún hex fuera de esta tabla. */
export const C = {
  papel: '#FDF6E8',
  tinta: '#1A1A1A',
  oro: '#E8A92C',
  oroRealce: '#F6C95A',
  oroBorde: '#A9771A',
  azul: '#1D4E89',
  azulClaro: '#D6E4F5',
  rojo: '#C43B2E',
  verde: '#2E8B57',
  hielo: '#BFE3F2',
  hieloOsc: '#7FB8D4',
  violeta: '#6B4E9B',
  ambar: '#E07B2E',
  gris: '#9A938A',
  madera: '#8A5A33',
  blanco: '#FFFFFF',
  // Fondos por acto
  crema: '#F6E8C9',
  durazno: '#F1D8CE',
  azulPapel: '#DEE6EE',
  arena: '#EFE2CF',
  verdePapel: '#E4EBD8',
};

/** Definición de los 6 actos: paleta llamativa azul y verde con pintura fluida en movimiento. */
export const ACTOS = [
  {
    id: 1, inicio: 1, fin: 4, fondo: '#C6E4FF', acento: C.azul, etiqueta: 'ACTO 1',
    pintura: ['rgba(32,126,245,0.48)', 'rgba(0,196,180,0.46)', 'rgba(46,204,113,0.36)', 'rgba(56,189,248,0.44)'],
  },
  {
    id: 2, inicio: 5, fin: 8, fondo: '#C4F2E8', acento: C.verde, etiqueta: 'ACTO 2',
    pintura: ['rgba(14,165,164,0.48)', 'rgba(37,99,235,0.42)', 'rgba(16,185,129,0.44)', 'rgba(56,189,248,0.40)'],
  },
  {
    id: 3, inicio: 9, fin: 12, fondo: '#BFD9FF', acento: C.azul, etiqueta: 'ACTO 3',
    pintura: ['rgba(37,99,235,0.50)', 'rgba(6,182,212,0.46)', 'rgba(20,184,166,0.40)', 'rgba(96,165,250,0.44)'],
  },
  {
    id: 4, inicio: 13, fin: 16, fondo: '#C8F5DC', acento: C.verde, etiqueta: 'ACTO 4',
    pintura: ['rgba(16,185,129,0.50)', 'rgba(14,165,233,0.44)', 'rgba(74,222,128,0.40)', 'rgba(37,99,235,0.34)'],
  },
  {
    id: 5, inicio: 17, fin: 19, fondo: '#B9F2D4', acento: C.verde, etiqueta: 'ACTO 5',
    pintura: ['rgba(5,150,105,0.48)', 'rgba(20,184,166,0.46)', 'rgba(59,130,246,0.38)', 'rgba(110,231,183,0.46)'],
  },
  {
    id: 6, inicio: 20, fin: 24, fondo: '#C2EAFF', acento: C.azul, etiqueta: 'ACTO 6',
    pintura: ['rgba(29,116,245,0.48)', 'rgba(16,185,129,0.46)', 'rgba(6,182,212,0.46)', 'rgba(125,211,252,0.44)'],
  },
];

/**
 * Coreografía estable en PRIMER PLANO del Avatar Estilizado del Autor:
 * se mantiene anclado por bloques/actos (evita marear cruzando de lado a lado en cada beat)
 * y juega con escala/profundidad y mirada hacia los planos activos.
 */
const COREOGRAFIA_AVATAR = {
  1:  { lado: 'izq', focoX: 280, focoY: 530, modo: 'explica', s: 1.04 },
  2:  { lado: 'der', focoX: 430, focoY: 540, modo: 'explica', s: 1.04 },
  3:  { lado: 'der', focoX: 390, focoY: 498, modo: 'explica', s: 1.04 },
  4:  { lado: 'der', focoX: 410, focoY: 515, modo: 'alerta',  s: 1.04 },
  5:  { lado: 'der', focoX: 450, focoY: 555, modo: 'duda',    s: 1.04 },
  6:  { lado: 'izq', focoX: 386, focoY: 548, modo: 'duda',    s: 1.04 },
  7:  { lado: 'izq', focoX: 280, focoY: 545, modo: 'alerta',  s: 1.04 },
  8:  { lado: 'izq', focoX: 438, focoY: 610, modo: 'feliz',   s: 1.06 },
  9:  { lado: 'izq', focoX: 350, focoY: 470, modo: 'alerta',  s: 1.04 },
  10: { lado: 'izq', focoX: 320, focoY: 500, modo: 'duda',    s: 1.04 },
  11: { lado: 'izq', focoX: 340, focoY: 560, modo: 'alerta',  s: 1.04 },
  12: { lado: 'izq', focoX: 360, focoY: 540, modo: 'saludo',  s: 1.14 },
  13: { lado: 'der', focoX: 382, focoY: 490, modo: 'duda',    s: 1.04 },
  14: { lado: 'der', focoX: 280, focoY: 505, modo: 'alerta',  s: 1.04 },
  15: { lado: 'der', focoX: 380, focoY: 535, modo: 'feliz',   s: 1.04 },
  16: { lado: 'der', focoX: 320, focoY: 545, modo: 'alerta',  s: 1.08 },
  17: { lado: 'izq', focoX: 425, focoY: 525, modo: 'explica', s: 1.04 },
  18: { lado: 'izq', focoX: 372, focoY: 505, modo: 'explica', s: 1.04 },
  19: { lado: 'izq', focoX: 420, focoY: 600, modo: 'explica', s: 1.04 },
  20: { lado: 'der', focoX: 260, focoY: 495, modo: 'alerta',  s: 1.04 },
  21: { lado: 'der', focoX: 310, focoY: 545, modo: 'explica', s: 1.04 },
  22: { lado: 'izq', focoX: 406, focoY: 520, modo: 'explica', s: 1.04 },
  23: { lado: 'izq', focoX: 400, focoY: 540, modo: 'feliz',   s: 1.06 },
  24: { lado: 'izq', focoX: 340, focoY: 510, modo: 'saludo',  s: 1.14 },
};

// Planificador oficial de plano secuencia del motor (combina zoomIn, zoomOut y travelling lateral/vertical)
const PLANO_SEC = crearPlanoSecuencia2D({ totalBeats: 24, durViajeMitad: 0.36 });
const DUR_VIAJE_MITAD = PLANO_SEC.durViajeMitad;
const POS_MUNDO = PLANO_SEC.posMundo;

// Registro de los 24 beats para poder renderizar escenas vecinas durante zoom/travelling de cámara
const REGISTRO_BEATS = new Map();

export function actoDeBeat(n) {
  return ACTOS.find((a) => n >= a.inicio && n <= a.fin) || ACTOS[0];
}

/** Fondo de beat (un solo pastel por acto, §2.A.4). */
export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: 24 }, (_, i) => [i + 1, actoDeBeat(i + 1).fondo])
);

/** Tiempo acumulado determinista desde el inicio del acto (garantiza continuidad en irAFrame). */
export function tiempoEnActo(n, tLocal) {
  const acto = actoDeBeat(n);
  let acum = 0;
  for (let i = acto.inicio; i < n; i += 1) {
    const Ai = ANCLAS[`beat_${String(i).padStart(2, '0')}`];
    acum += Ai?.duracion || 6;
  }
  return acum + tLocal;
}

/** Bombas por beat (≤ 12 caracteres, color semántico, palabraBomba exacta en ANCLAS). */
export const BOMBAS = {
  1:  { texto: 'QUIEBRA',    fondo: C.rojo,    color: C.blanco, fs: 68, palabra: 'quiebra',      occ: 0 },
  2:  { texto: 'SEGURO',     fondo: C.azul,    color: C.blanco, fs: 68, palabra: 'seguro',       occ: 0 },
  3:  { texto: 'FICTICIO',   fondo: C.violeta, color: C.blanco, fs: 64, palabra: 'ficticia',     occ: 0 },
  4:  { texto: 'CERRADO',    fondo: C.rojo,    color: C.blanco, fs: 66, palabra: 'cerrada',      occ: 0 },
  5:  { texto: 'SIN RED',    fondo: C.rojo,    color: C.blanco, fs: 66, palabra: 'fila',         occ: 0 },
  6:  { texto: 'CONGELADO',  fondo: C.hielo,   color: C.tinta,  fs: 58, palabra: 'tocar',        occ: 0 },
  7:  { texto: 'FALSO',      fondo: C.rojo,    color: C.blanco, fs: 72, palabra: 'falso',        occ: 0 },
  8:  { texto: '$32.000',    fondo: C.azul,    color: C.blanco, fs: 70, palabra: 'treinta',      occ: 0 },
  9:  { texto: 'NO CUBRE',   fondo: C.rojo,    color: C.blanco, fs: 62, palabra: 'cubre',        occ: 1 },
  10: { texto: 'PLAZO',      fondo: C.ambar,   color: C.tinta,  fs: 70, palabra: 'primero',      occ: 0 },
  11: { texto: '1999',       fondo: C.rojo,    color: C.blanco, fs: 74, palabra: 'feriado',      occ: 0 },
  12: { texto: 'COMPÁRTELO', fondo: '#1877F2', color: C.blanco, fs: 56, palabra: 'compartelo',   occ: 0 },
  13: { texto: 'COLCHÓN',    fondo: C.violeta, color: C.blanco, fs: 64, palabra: 'divide',       occ: 0 },
  14: { texto: 'INFLACIÓN',  fondo: C.rojo,    color: C.blanco, fs: 58, palabra: 'inflacion',    occ: 0 },
  15: { texto: 'SEGURO',     fondo: C.azul,    color: C.blanco, fs: 68, palabra: 'seguro',       occ: 0 },
  16: { texto: 'CONCENTRAR', fondo: C.rojo,    color: C.blanco, fs: 54, palabra: 'concentrar',   occ: 0 },
  17: { texto: 'VERIFICA',   fondo: C.verde,   color: C.blanco, fs: 64, palabra: 'verifica',     occ: 0 },
  18: { texto: 'REPARTE',    fondo: C.verde,   color: C.blanco, fs: 66, palabra: 'reparte',      occ: 0 },
  19: { texto: 'LÍMITE',     fondo: C.verde,   color: C.blanco, fs: 68, palabra: 'limite',       occ: 0 },
  20: { texto: 'PÁNICO',     fondo: C.rojo,    color: C.blanco, fs: 70, palabra: 'panico',       occ: 0 },
  21: { texto: 'PROCESO',    fondo: C.azul,    color: C.blanco, fs: 64, palabra: 'comprobantes', occ: 0 },
  22: { texto: 'COMPARA',    fondo: C.azul,    color: C.blanco, fs: 64, palabra: 'compara',      occ: 0 },
  23: { texto: 'LÍMITE',     fondo: C.violeta, color: C.blanco, fs: 68, palabra: 'limite',       occ: 0 },
  24: { texto: 'LISTA',      fondo: C.verde,   color: C.blanco, fs: 72, palabra: 'guarda',       occ: 0 },
};

/** Titulares por beat y palabra acento semántica (§2.A.4). */
export const TITULO = {
  1:  { texto: 'SI EL BANCO QUIEBRA',         acento: 'QUIEBRA',      color: C.rojo },
  2:  { texto: 'NO SE QUEDA TU DINERO',       acento: 'NO SE QUEDA',  color: C.azul },
  3:  { texto: 'EJEMPLO: DON CARLOS',         acento: 'EJEMPLO:',     color: C.violeta },
  4:  { texto: 'LA PUERTA CERRADA',           acento: 'CERRADA',      color: C.rojo },
  5:  { texto: 'LA FILA DEL CAJERO',          acento: 'FILA',         color: C.rojo },
  6:  { texto: 'CONGELADO, NO PERDIDO',       acento: 'CONGELADO,',   color: C.azul },
  7:  { texto: 'MITO: LO PIERDES TODO',       acento: 'MITO:',        color: C.rojo },
  8:  { texto: 'QUIÉN PAGA: EL SEGURO',       acento: 'SEGURO',       color: C.azul },
  9:  { texto: 'LO QUE NO CUBRE',             acento: 'NO CUBRE',     color: C.rojo },
  10: { texto: 'NADIE COBRA AL DÍA SIGUIENTE', acento: 'NADIE COBRA', color: C.ambar },
  11: { texto: 'EL FERIADO BANCARIO',         acento: 'FERIADO',      color: C.rojo },
  12: { texto: 'PAUSA: COMPÁRTELO',           acento: 'COMPÁRTELO',   color: C.violeta },
  13: { texto: 'BANCO O COLCHÓN',             acento: 'COLCHÓN',      color: C.violeta },
  14: { texto: 'EL COLCHÓN TAMBIÉN FALLA',    acento: 'FALLA',        color: C.rojo },
  15: { texto: 'A FAVOR DEL BANCO',           acento: 'BANCO',        color: C.azul },
  16: { texto: 'EL RIESGO ES CONCENTRAR',     acento: 'CONCENTRAR',   color: C.rojo },
  17: { texto: 'PROTECCIÓN 1: VERIFICA',      acento: 'VERIFICA',     color: C.verde },
  18: { texto: 'PROTECCIÓN 2: REPARTE',       acento: 'REPARTE',      color: C.verde },
  19: { texto: 'PROTECCIÓN 3: REVISA',        acento: 'REVISA',       color: C.verde },
  20: { texto: 'EL PÁNICO SÍ RETIRA',         acento: 'PÁNICO',       color: C.rojo },
  21: { texto: 'SI CIERRAN TU BANCO',         acento: 'CIERRAN',      color: C.azul },
  22: { texto: 'COMPARA CON CALMA',           acento: 'COMPARA',      color: C.azul },
  23: { texto: 'NI TODO NI NADA',             acento: 'NI TODO',      color: C.violeta },
  24: { texto: 'GUARDA ESTA LISTA',           acento: 'LISTA',        color: C.verde },
};

/** Sin cortinillas opacas: todo el video fluye por travelling real de cámara en plano secuencia. */
export const TRANSICIONES = {};

/**
 * Nodos de cámara en plano secuencia por acto:
 * el estado final [zoom, rot, panX, panY] de beat_N es el estado inicial EXACTO de beat_(N+1).
 */
const NODOS_CAMARA_ACTO = {
  1: [
    [1.00, -0.25, -10,  4],
    [1.03,  0.15,   4, -2],
    [1.05, -0.10,  12,  3],
    [1.02,  0.22,  -4, -5],
    [1.06, -0.18,   8,  2],
  ],
  2: [
    [1.00,  0.20,  10, -4],
    [1.04, -0.18,  -4,  4],
    [1.06,  0.12, -12, -2],
    [1.03, -0.22,   6,  5],
    [1.05,  0.15,  12, -4],
  ],
  3: [
    [1.00, -0.20,  -8,  5],
    [1.03,  0.22,   6, -3],
    [1.06, -0.15,  12,  4],
    [1.02,  0.18,  -6, -4],
    [1.05, -0.12,   4,  3],
  ],
  4: [
    [1.00,  0.22,   8,  4],
    [1.04, -0.16,  -6, -4],
    [1.06,  0.20, -10,  5],
    [1.03, -0.20,   8, -3],
    [1.06,  0.10,  12,  2],
  ],
  5: [
    [1.00, -0.18, -10, -3],
    [1.04,  0.16,   2,  4],
    [1.06, -0.14,  10, -4],
    [1.03,  0.12,  -4,  2],
  ],
  6: [
    [1.00,  0.18,   8, -4],
    [1.03, -0.20,  -6,  3],
    [1.05,  0.16, -10, -3],
    [1.02, -0.14,   6,  4],
    [1.05,  0.10,  10, -2],
    [1.01,  0.00,   0,  0],
  ],
};

function camaraPlanoSecuencia(n) {
  const acto = actoDeBeat(n);
  const idx = n - acto.inicio;
  const nodos = NODOS_CAMARA_ACTO[acto.id] || NODOS_CAMARA_ACTO[1];
  const a = nodos[idx] || nodos[0];
  const b = nodos[idx + 1] || nodos[nodos.length - 1];
  return {
    zoom: [a[0], b[0]],
    rot: [a[1], b[1]],
    pan: [[a[2], a[3]], [b[2], b[3]]],
    dirPaneo: b[2] >= a[2] ? 1 : -1,
  };
}

/** Catálogo K1–K9 mantenido por compatibilidad con utilidades externas. */
export const CAMARA_K = {
  K1: { zoom: [1.0, 1.06], rot: [-0.35, 0.35], pan: [[-10, 4], [10, -4]] },
  K2: { zoom: [1.0, 1.05], rot: [0.4, -0.3],  pan: [[12, -4], [-10, 6]] },
  K3: { zoom: [1.0, 1.06], rot: [-0.25, 0.45], pan: [[0, 8], [0, -10]], pullBack: true },
  K4: { zoom: [1.0, 1.05], rot: [0.3, -0.4],  pan: [[-12, -6], [12, 6]] },
  K5: { zoom: [1.0, 1.06], rot: [-0.4, 0.25], pan: [[8, 6], [-12, -6]] },
  K6: { zoom: [1.0, 1.05], rot: [0.25, -0.35], pan: [[-8, 0], [10, -8]], pullBack: true },
  K7: { zoom: [1.0, 1.06], rot: [-0.3, 0.4],  pan: [[10, -6], [-8, 8]] },
  K8: { zoom: [1.0, 1.05], rot: [0.35, -0.25], pan: [[0, -8], [0, 10]] },
  K9: { zoom: [1.0, 1.06], rot: [-0.2, 0.3],  pan: [[-6, -4], [8, 4]] },
};

// ---------------------------------------------------------------- glifos SVG propios (sin copos)
const trazoDoble = (d, color, trazo) =>
  `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="${trazo + 3.5}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${trazo}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const SVG_CHECK = (color = C.verde, tam = 30) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">${trazoDoble('M5 16L12 23L26 7', color, 5)}</svg>`;

export const SVG_X = (color = C.rojo, tam = 30) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">${trazoDoble('M7 7L23 23M23 7L7 23', color, 5)}</svg>`;

export const SVG_MONEDA = (tam = 36, base = C.oro, realce = C.oroRealce) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 40 40" style="display:block;overflow:visible">
    <circle cx="20" cy="20" r="17" fill="${base}" stroke="${C.tinta}" stroke-width="4"/>
    <circle cx="20" cy="20" r="12" fill="${realce}" stroke="${C.oroBorde}" stroke-width="2"/>
    <text x="20" y="26" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.tinta}">$</text>
  </svg>`;

export const SVG_ESCUDO = (color = C.azul, tam = 46) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 48 52" style="display:block;overflow:visible">
    <path d="M24 3 L43 11 V24 C43 36 33 44 24 49 C15 44 5 36 5 24 V11 Z" fill="${color}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M16 25 L22 31 L33 18" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

// ---------------------------------------------------------------- mundo persistente por acto (plano secuencia)
function crearCapaDom(padre, zIndex) {
  const d = document.createElement('div');
  Object.assign(d.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '1280px',
    transformOrigin: '360px 560px',
    pointerEvents: 'none',
    zIndex: String(zIndex),
  });
  padre.appendChild(d);
  return d;
}

function asegurarMundoPersistente(papel) {
  if (papel._mundoPersistente) return papel._mundoPersistente;

  // Capa de pintura fluida vibrante (4 manchas radiales azul-verde en órbita continua por acto, 0 filter:blur)
  const capaPintura = crearCapaDom(papel.raiz, 5);
  const manchasPintura = [
    { w: 740, h: 740, bx: 150, by: 270, rx: 125, ry: 85, vx: 0.36, vy: 0.26, fase: 0.0 },
    { w: 780, h: 780, bx: 575, by: 560, rx: 135, ry: 95, vx: -0.30, vy: 0.34, fase: 1.7 },
    { w: 700, h: 700, bx: 210, by: 950, rx: 110, ry: 85, vx: 0.32, vy: -0.28, fase: 3.1 },
    { w: 620, h: 620, bx: 530, by: 190, rx: 95,  ry: 70, vx: -0.26, vy: -0.30, fase: 4.5 },
  ].map((m) => {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${m.w}px`,
      height: `${m.h}px`,
      borderRadius: '50%',
      pointerEvents: 'none',
      willChange: 'transform',
    });
    capaPintura.appendChild(el);
    return { ...m, el };
  });

  // Velo luminoso suave en la franja del titular para garantizar legibilidad 100 % sobre azul/verde vivo
  const veloTitular = document.createElement('div');
  Object.assign(veloTitular.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '280px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.16) 62%, transparent 100%)',
    pointerEvents: 'none',
  });
  capaPintura.appendChild(veloTitular);

  const capaFondo = crearCapaDom(papel.raiz, 6);
  const capaMedio = crearCapaDom(papel.raiz, 7);
  const capaFrente = crearCapaDom(papel.raiz, 14);

  const lineas = Array.from({ length: 8 }, (_, i) =>
    `<line x1="${-240 + i * 156}" y1="1300" x2="${150 + i * 156}" y2="-40"/>`
  ).join('');
  const anillos = [
    [118, 290, 68],
    [606, 680, 86],
    [270, 990, 56],
  ].map(([x, y, r], idx) =>
    `<g class="mp-anillo-${idx}" transform="translate(${x} ${y})" opacity="0.22">
      <circle class="mp-acento" cx="0" cy="0" r="${r}" fill="none" stroke="${C.oro}" stroke-width="5" stroke-dasharray="14 10"/>
      <circle cx="0" cy="0" r="${(r * 0.68).toFixed(1)}" fill="none" stroke="${C.tinta}" stroke-width="2.5" opacity="0.35"/>
    </g>`
  ).join('');

  const fondoObj = objeto(
    capaFondo,
    `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block">
      <g stroke="rgba(26,26,26,0.065)" stroke-width="2.5">${lineas}</g>
      ${anillos}
    </svg>`,
    720,
    1280,
    { sombra: 0 }
  );

  // Horizonte / suelo continuo de mesa que permanece intacto durante todo el acto
  const suelo = objeto(
    capaMedio,
    `<svg width="660" height="140" viewBox="0 0 660 140" style="display:block">
      <ellipse cx="330" cy="112" rx="290" ry="22" fill="rgba(26,26,26,0.09)"/>
      <line x1="60" y1="108" x2="600" y2="108" stroke="rgba(26,26,26,0.16)" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 14"/>
    </svg>`,
    660,
    140,
    { sombra: 0 }
  );
  suelo.poner({ x: 356, y: 782, op: 0.92 });

  // 6 motas de papel continuas (vuelan con tActo sin saltar entre beats)
  const motas = Array.from({ length: 6 }, (_, i) => {
    const tam = 10 + Math.round(hash01(73 + i * 11) * 8);
    const obj = objeto(
      capaFrente,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 20 20" style="display:block">
        <rect class="mp-mota-rect" x="3" y="3" width="14" height="14" rx="4" fill="${i % 2 === 0 ? C.oro : C.papel}" stroke="${C.tinta}" stroke-width="2.5"/>
      </svg>`,
      tam,
      tam,
      { sombra: 0 }
    );
    return { obj, idx: i, esAcento: i % 2 === 0 };
  });

  // Elemento permanente del concepto rector: mini-bóveda testigo + riel de puntos del acto (zona segura sup-der)
  const testigo = objeto(
    capaFrente,
    `<svg width="96" height="96" viewBox="0 0 96 96" style="display:block;overflow:visible">
      <rect x="10" y="10" width="76" height="62" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="mp-borde-acto" x="17" y="17" width="62" height="48" rx="9" fill="${C.oro}" fill-opacity="0.22" stroke="${C.tinta}" stroke-width="3"/>
      <g class="mp-dial" transform="translate(48 41)">
        <circle cx="0" cy="0" r="15" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
        <line x1="-10" y1="0" x2="10" y2="0" stroke="${C.tinta}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="0" y1="-10" x2="0" y2="10" stroke="${C.tinta}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="4.5" fill="${C.tinta}"/>
      </g>
      <g class="mp-puntos" transform="translate(48 84)">
        ${Array.from({ length: 5 }, (_, k) =>
          `<circle class="mp-pt-${k}" cx="${(k - 2) * 14}" cy="0" r="4.2" fill="${C.papel}" stroke="${C.tinta}" stroke-width="2.2"/>`
        ).join('')}
      </g>
    </svg>`,
    96,
    96,
    { sombra: 4 }
  );

  // Contenedor de escenas vecinas para travelling real de cámara (dos escenas visibles simultáneamente)
  const capaVecina = crearCapaDom(papel.raiz, 10);
  const escenasVecinas = new Map();

  // Avatar Estilizado del Autor en PRIMER PLANO (zIndex 19, montado SOBRE la explicación, más cerca de cámara)
  const capaAvatar = crearCapaDom(papel.raiz, 19);
  const avatar = crearAvatarAutorEstilizado(capaAvatar, C, { primerPlano: true });

  papel._mundoPersistente = {
    capaPintura,
    manchasPintura,
    capaFondo,
    capaMedio,
    capaVecina,
    escenasVecinas,
    capaAvatar,
    avatar,
    capaFrente,
    fondoObj,
    suelo,
    motas,
    testigo,
    ultimoActoId: null,
  };
  return papel._mundoPersistente;
}

function asegurarEscenaVecina(papel, m) {
  const mp = asegurarMundoPersistente(papel);
  if (mp.escenasVecinas.has(m)) return mp.escenasVecinas.get(m);
  const reg = REGISTRO_BEATS.get(m);
  if (!reg) return null;
  const cont = crearCapaDom(mp.capaVecina, 1);
  const capas = {
    fondo: crearCapaDom(cont, 1),
    medio: crearCapaDom(cont, 2),
    heroe: crearCapaDom(cont, 3),
    frente: crearCapaDom(cont, 4),
  };
  cont.capas = capas;
  const api = reg.construir(cont) || {};
  const escVec = { raiz: cont, capas, api, reg };
  mp.escenasVecinas.set(m, escVec);
  return escVec;
}

function actualizarMundoPersistente(papel, { n, tLocal, tBomba, esc, viaje = null }) {
  const mp = asegurarMundoPersistente(papel);
  const acto = actoDeBeat(n);
  const tActo = tiempoEnActo(n, tLocal);
  const totalActo = acto.fin - acto.inicio + 1;
  const idxActo = n - acto.inicio;

  // Posición continua de cámara en el mundo infinito (para parallax fluido durante el travelling)
  const [mxA, myA] = POS_MUNDO[n] || [0, 0];
  let camMundoX = mxA;
  let camMundoY = myA;
  let inerciaViaje = 0;
  if (viaje) {
    const [mx0, my0] = POS_MUNDO[viaje.desde] || [0, 0];
    const [mx1, my1] = POS_MUNDO[viaje.hasta] || [0, 0];
    camMundoX = mezcla(mx0, mx1, viaje.u);
    camMundoY = mezcla(my0, my1, viaje.u);
    inerciaViaje = Math.sin(viaje.u * Math.PI) * (viaje.vx !== 0 ? Math.sign(viaje.vx) : 0.4);
    // Interpolación suave de color de fondo cuando el travelling cruza de un acto a otro
    const col0 = FONDO_BEAT[viaje.desde];
    const col1 = FONDO_BEAT[viaje.hasta];
    if (col0 && col1 && col0 !== col1 && papel.raiz.firstElementChild) {
      papel.raiz.firstElementChild.style.background = mezclaColor(col0, col1, viaje.u);
    }
  }

  // Actualizar paleta de pintura fluida y acento solo al cambiar de acto
  if (mp.ultimoActoId !== acto.id) {
    mp.ultimoActoId = acto.id;
    const cols = acto.pintura || ['rgba(32,126,245,0.48)', 'rgba(0,196,180,0.46)', 'rgba(46,204,113,0.36)', 'rgba(56,189,248,0.44)'];
    mp.manchasPintura.forEach((m, idx) => {
      const col = cols[idx % cols.length];
      m.el.style.background = `radial-gradient(circle at 50% 50%, ${col} 0%, ${col.replace(/[\d.]+\)$/, '0.14)')} 48%, transparent 74%)`;
    });
    mp.fondoObj.el.querySelectorAll('.mp-acento').forEach((el) => el.setAttribute('stroke', acto.acento));
    mp.motas.forEach((m) => {
      if (m.esAcento) {
        const rect = m.obj.el.querySelector('.mp-mota-rect');
        if (rect) rect.setAttribute('fill', acto.acento);
      }
    });
    const borde = mp.testigo.el.querySelector('.mp-borde-acto');
    if (borde) borde.setAttribute('fill', acto.acento);
  }

  // Órbita continua + desplazamiento parallax con la cámara del mundo infinito
  const dtBP = Math.max(0, tLocal - tBomba);
  const pulsoPint = tLocal >= tBomba ? 1 + 0.055 * Math.sin(dtBP * 9) * Math.exp(-dtBP * 3.0) : 1;
  const parFondoX = -((camMundoX * 0.24) % 720);
  const parFondoY = -((camMundoY * 0.18) % 1280);
  mp.manchasPintura.forEach((m, idx) => {
    const ox = ((m.bx + parFondoX * (0.4 + idx * 0.12)) % 920 + 920) % 920 - 100;
    const oy = ((m.by + parFondoY * (0.4 + idx * 0.12)) % 1480 + 1480) % 1480 - 100;
    const x = ox + Math.sin(tActo * m.vx + m.fase) * m.rx - m.w / 2;
    const y = oy + Math.cos(tActo * m.vy + m.fase) * m.ry - m.h / 2;
    const sc = (1 + 0.08 * Math.sin(tActo * 0.45 + idx)) * pulsoPint;
    m.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
  });

  // Rotación continua de los anillos de fondo con tActo (sin saltos al cambiar de beat)
  [
    [118, 290, 6],
    [606, 680, -5],
    [270, 990, 8],
  ].forEach(([x, y, vel], idx) => {
    const g = mp.fondoObj.el.querySelector(`.mp-anillo-${idx}`);
    if (g) g.setAttribute('transform', `translate(${x} ${y}) rotate(${(tActo * vel).toFixed(2)})`);
  });

  // Motas continuas con tActo
  mp.motas.forEach(({ obj, idx }) => {
    const baseSem = acto.id * 41 + idx * 29;
    const bx = 72 + hash01(baseSem + 1) * 560;
    const by = 360 + ((hash01(baseSem + 2) * 440 + tActo * (16 + idx * 4)) % 460);
    const ang = tActo * (18 + idx * 7) + hash01(baseSem + 3) * 180;
    obj.poner({ x: bx + Math.sin(tActo * 1.4 + idx) * 14, y: by, r: ang, op: 0.55 });
  });

  // Mini-bóveda testigo permanente en zona segura sup-der (entre titular y héroe, sin rozar titulares largos)
  const dtB = Math.max(0, tLocal - tBomba);
  const pulso = tLocal >= tBomba ? 1 + 0.10 * Math.sin(dtB * 16) * Math.exp(-dtB * 4.0) : 1;
  mp.testigo.poner({
    x: 618,
    y: 276 + Math.sin(tActo * 1.8) * 3,
    s: 0.76 * pulso,
    r: Math.sin(tActo * 1.2) * 2.2,
    op: 0.96,
  });
  const dial = mp.testigo.el.querySelector('.mp-dial');
  if (dial) dial.setAttribute('transform', `translate(48 41) rotate(${(tActo * 28).toFixed(1)})`);

  for (let k = 0; k < 5; k += 1) {
    const pt = mp.testigo.el.querySelector(`.mp-pt-${k}`);
    if (!pt) continue;
    if (k >= totalActo) {
      pt.style.display = 'none';
    } else {
      pt.style.display = 'inline';
      const offset = (k - (totalActo - 1) / 2) * 14;
      pt.setAttribute('cx', offset.toFixed(1));
      pt.setAttribute('fill', k <= idxActo ? acto.acento : C.papel);
      pt.setAttribute('r', k === idxActo ? '5.0' : '3.8');
    }
  }

  // Sincronizar parallax exacto con las capas transformadas por camaraCapas
  if (esc && esc.capas) {
    mp.capaFondo.style.transformOrigin = esc.capas.fondo.style.transformOrigin;
    mp.capaFondo.style.transform = esc.capas.fondo.style.transform;
    mp.capaFondo.style.filter = esc.capas.fondo.style.filter;

    mp.capaMedio.style.transformOrigin = esc.capas.medio.style.transformOrigin;
    mp.capaMedio.style.transform = esc.capas.medio.style.transform;
    mp.capaMedio.style.filter = esc.capas.medio.style.filter;

    // El avatar vive en PRIMER PLANO independiente de la escena explicativa (no se encoge ni se oculta con ella)
    mp.capaAvatar.style.transform = 'none';

    mp.capaFrente.style.transformOrigin = esc.capas.frente.style.transformOrigin;
    mp.capaFrente.style.transform = esc.capas.frente.style.transform;
  }

  // Coreografía en PRIMER PLANO del Avatar Estilizado del Autor (montado SOBRE la explicación, más cerca de cámara)
  const cfg = COREOGRAFIA_AVATAR[n] || COREOGRAFIA_AVATAR[1];
  const xLado = (lado) => (lado === 'der' ? 628 : 92);
  let avX = xLado(cfg.lado);
  let avS = cfg.s;
  let caminando = 0;

  // Si hay transición de plano secuencia, adapta suavemente la posición/escala sin marear
  if (viaje && viaje.modo !== 'quieto') {
    const c0 = COREOGRAFIA_AVATAR[viaje.desde] || cfg;
    const c1 = COREOGRAFIA_AVATAR[viaje.hasta] || cfg;
    const x0 = xLado(c0.lado);
    const x1 = xLado(c1.lado);
    avX = mezcla(x0, x1, viaje.u);
    const pulsoZoomAv = viaje.tipo === 'zoomIn' ? 0.07 : viaje.tipo === 'zoomOut' ? -0.05 : 0.03;
    avS = mezcla(c0.s, c1.s, viaje.u) + Math.sin(viaje.u * Math.PI) * pulsoZoomAv;
    caminando = Math.abs(x1 - x0) > 40 ? Math.sin(viaje.u * Math.PI) * 0.65 : 0;
    if (Math.abs(x1 - x0) < 10 && viaje.vx !== 0) {
      avX -= Math.sin(viaje.u * Math.PI) * Math.sign(viaje.vx) * 20;
    }
  }

  const avY = 976; // Primer plano cercano en borde inferior (más cerca de cámara, despeja explicación y karaoke)
  const dir = cfg.focoX >= avX ? 1 : -1;
  const pulsoAv = tLocal >= tBomba ? Math.exp(-Math.max(0, tLocal - tBomba) * 3.8) : 0;
  const senalar = lim(0.42 + 0.50 * tramo(tLocal, tBomba - 0.25, tBomba + 0.25, ease.out) - caminando * 0.35);
  const durBeat = ANCLAS[idBeat(n)]?.duracion || 6;
  const hablando = tLocal > 0.12 && tLocal < durBeat - 0.30 ? 0.85 : 0.1;

  mp.avatar.actualizar({
    x: avX,
    y: avY,
    s: avS * 1.08,
    t: tActo,
    dir,
    caminando,
    focoX: cfg.focoX,
    focoY: cfg.focoY,
    senalar,
    modo: cfg.modo,
    hablando,
    pulsoBomba: pulsoAv,
    inerciaViaje,
    op: 1,
  });
}

// ---------------------------------------------------------------- decorado y helpers de escena
/**
 * Delegado de fondo/horizonte/motas: ahora viven en la capa persistente por acto para
 * no parpadear ni resetearse entre beats del mismo plano secuencia.
 * Deja un ancla invisible liviana en fondo/frente del beat para preservar el contrato de 4 capas.
 */
export function poblarFondoPapel(capas, { semilla = 1, acento = C.oro } = {}) {
  const marcaFondo = objeto(
    capas.fondo,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4,
    4,
    { sombra: 0 }
  );
  marcaFondo.poner({ x: 360, y: 640, op: 0.01 });

  const marcaFrente = objeto(
    capas.frente,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4,
    4,
    { sombra: 0 }
  );
  marcaFrente.poner({ x: 360, y: 640, op: 0.01 });

  return {
    actualizar(t) {
      marcaFrente.poner({ x: 360 + Math.sin(t + semilla) * 2, y: 640, op: 0.01 });
    },
  };
}

/** Etiqueta vertical pegada al margen seguro (§2.A.8). */
export function etiquetaVertical(p, { texto, fondo = C.papel, color = C.tinta, x = 84, y = 600, s = 1, op = 1 }) {
  p.poner({ texto, fondo, color, x: Math.min(640, Math.max(46, x)), y: Math.min(840, Math.max(360, y)), s, r: -90, op });
}

// ---------------------------------------------------------------- buscador determinista de palabras
function normPal(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

export function buscarPalabra(A, texto, respaldo = null, occ = 0) {
  const pals = (A && A.palabras) || [];
  const obj = normPal(texto);
  let vistas = 0;
  for (const p of pals) {
    if (normPal(p.txt) === obj) {
      if (vistas === occ) return p.t0;
      vistas += 1;
    }
  }
  return respaldo ?? Number(((A?.duracion || 6) * 0.42).toFixed(3));
}

// ---------------------------------------------------------------- fábrica de beats
const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

function personalizarFondo(papel) {
  if (papel._quiebra) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._quiebra = true;
}

function resolverTBomba(A, n) {
  const B = BOMBAS[n];
  const raw = B && B.palabra ? buscarPalabra(A, B.palabra, A.duracion * 0.42, B.occ || 0) : A.duracion * 0.42;
  return lim(raw, 0.52, Math.max(0.8, A.duracion - 0.85));
}

function crearUI(esc, n, tBomba) {
  const A = ANCLAS[idBeat(n)];
  const B = BOMBAS[n];
  const T = TITULO[n] || {};
  return {
    tBomba: Math.max(0.25, tBomba - 0.04),
    titular: crearTitular(esc.ui.titular, {
      texto: T.texto || A.titular,
      palabraAcento: T.acento || '',
      colorAcento: T.color || B.fondo,
    }),
    bomba: crearBomba(esc.ui.bomba, {
      texto: B.texto,
      fondo: B.fondo,
      color: B.color,
      fs: B.fs,
      x: 360,
      y: 290,
      rotFinal: n % 2 ? -2.4 : 2.4,
      extrusion: true,
    }),
    subtitulos: crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: B.fondo, fg: B.color } }),
  };
}

/**
 * Fábrica común Papel 2D Cinético para `dinero_banco_quiebra`.
 * Aplica plano secuencia continuo dentro de cada acto (cámara enlazada sin cortes,
 * entrada/salida deslizada de props y mundo persistente por acto) + cortinillas X1–X4
 * únicamente en cambios de acto.
 */
export function armarBeat(n, { construir, render, camara = {}, fxImpacto = false, sacudidaFuerte = false }) {
  const A = ANCLAS[idBeat(n)];
  const S = sfxEn(ANCLAS, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) =>
    S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo;
  const palabra = (txt, occ = 0, respaldo = A.duracion * 0.45) => buscarPalabra(A, txt, respaldo, occ);
  const tBomba = resolverTBomba(A, n);
  const ctxT = { A, S, sfx, palabra, tBomba, duracion: A.duracion };

  // Registrar el beat para que los vecinos puedan renderizarlo durante el travelling de cámara
  REGISTRO_BEATS.set(n, { construir, render, ctxT, tBomba, A });

  const planoCam = camaraPlanoSecuencia(n);
  const baseCam = {
    zoom: planoCam.zoom,
    rot: planoCam.rot,
    pan: planoCam.pan,
    punch: [{ t: tBomba, amp: sacudidaFuerte ? 0.08 : 0.06 }],
    ...(sacudidaFuerte ? { sacudidas: [[tBomba, 0.12, 8]] } : {}),
  };

  return {
    id: idBeat(n),
    duracion: A.duracion,
    papel2d: true,
    actualizar(ctx, tLocal, progreso) {
      const papel = obtenerPapel(ctx);
      personalizarFondo(papel);
      const esc = papel.escena(
        n,
        FONDO_BEAT[n],
        (cont) => ({ ...(construir(cont) || {}), ui: crearUI(cont, n, tBomba) }),
        progreso
      );
      const o = esc.api;
      // En beats tras travelling de cámara, la escena ya está poblada cuando la cámara llega (empate exacto en u=0.5)
      const tRenderEsc = n > 1 && tLocal < DUR_VIAJE_MITAD ? DUR_VIAJE_MITAD : tLocal;
      render(o, tRenderEsc, ctxT);
      o.ui.titular.poner(tLocal);
      o.ui.bomba.poner(tLocal, o.ui.tBomba, { durBeat: A.duracion });
      o.ui.subtitulos.poner(tLocal);

      const fx = crearFXPantalla(null, { ctx });
      fx.ocultarTodo();
      if (fxImpacto) {
        const pBomba = lim(tBomba / Math.max(0.1, A.duracion), 0, 0.96);
        fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.06, color: C.blanco, intensidad: 0.34 });
        fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.16, color: C.tinta });
      }

      const extra = typeof camara === 'function' ? camara(tLocal, ctxT) : camara;
      camaraCapas(esc, progreso, A.duracion, {
        ...baseCam,
        ...extra,
        punch: extra.punch || baseCam.punch,
      });

      // PLANO SECUENCIA REAL CON ZOOM-IN, ZOOM-OUT Y PANEO VARIADOS (empate exacto en u=0.5).
      const mp = asegurarMundoPersistente(papel);
      mp.escenasVecinas.forEach((ev) => { ev.raiz.style.display = 'none'; });

      const vPlan = PLANO_SEC.evaluarViaje({ n, tLocal, duracion: A.duracion });
      const viaje = vPlan.modo !== 'quieto' ? vPlan : null;

      const aplicarTransformEscena = (el, tr) => {
        el.style.transformOrigin = '360px 560px';
        el.style.opacity = tr.op.toFixed(3);
        const esId = Math.abs(tr.tx) < 0.1 && Math.abs(tr.ty) < 0.1 && Math.abs(tr.sc - 1) < 0.001;
        el.style.transform = esId
          ? 'none'
          : `translate(${tr.tx.toFixed(1)}px,${tr.ty.toFixed(1)}px) scale(${tr.sc.toFixed(4)})`;
      };

      if (viaje && viaje.vecino) {
        const escVec = asegurarEscenaVecina(papel, viaje.vecino);
        if (escVec) {
          escVec.raiz.style.display = 'block';
          const tVec = viaje.modo === 'entra' ? escVec.reg.A.duracion : DUR_VIAJE_MITAD;
          escVec.reg.render(escVec.api, tVec, escVec.reg.ctxT);
          aplicarTransformEscena(escVec.raiz, viaje.vec);
        }
      }

      aplicarTransformEscena(esc.raiz, vPlan.actual);

      actualizarMundoPersistente(papel, { n, tLocal, tBomba, esc, viaje });
      transicionEntre(papel, progreso, A.duracion, n);
    },
  };
}

export const crearBeat = armarBeat;

export function transicionEntre(papel, p, durSeg, n) {
  transicionBeat(papel, p, durSeg, {
    entra: n === 1 ? null : TRANSICIONES[n - 1] || null,
    sale: n === 24 ? null : TRANSICIONES[n] || null,
  });
}
