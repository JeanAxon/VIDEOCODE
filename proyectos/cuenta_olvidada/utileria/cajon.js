// Fábrica y tema visual Papel 2D Cinético — `cuenta_olvidada` (21 beats · Testigo EL CAJÓN).
// Paleta cerrada pastel clara, plano secuencia real, avatar en primer plano, determinismo puro (hash01).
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

/** Paleta cerrada oficial v4 (plan §6.1). Ningún hex fuera de esta tabla en componentes. */
export const C = {
  papel: '#FDF6E8',
  tinta: '#1A1A1A',
  oro: '#E8A92C',
  oroRealce: '#F6C95A',
  oroBorde: '#A9771A',
  azul: '#1D4E89',
  azulClaro: '#D6E4F5',
  azulPapel: '#DEE6EE',
  rojo: '#C43B2E',
  verde: '#2E8B57',
  verdePapel: '#E4EBD8',
  ambar: '#E07B2E',
  gris: '#9A938A',
  madera: '#8A5A33',
  blanco: '#FFFFFF',
  crema: '#F6E8C9',
  arena: '#EFE2CF',
  durazno: '#F1D8CE',
};

/** 5 actos según plan §6.1 con testigo EL CAJÓN en (618, 276). */
export const ACTOS = [
  {
    id: 1, inicio: 1, fin: 4, fondo: '#F6E3A1', acento: C.rojo, etiqueta: 'EL CAJÓN', estado: 'LLENO',
    pintura: ['rgba(232,169,44,0.42)', 'rgba(224,123,46,0.30)', 'rgba(246,201,90,0.40)', 'rgba(196,59,46,0.16)'],
  },
  {
    id: 2, inicio: 5, fin: 8, fondo: '#CDE3F2', acento: C.azul, etiqueta: 'EL CAJÓN', estado: 'GLOBAL',
    pintura: ['rgba(29,78,137,0.34)', 'rgba(56,189,248,0.40)', 'rgba(125,184,212,0.38)', 'rgba(232,169,44,0.22)'],
  },
  {
    id: 3, inicio: 9, fin: 10, fondo: '#F7CBBE', acento: C.rojo, etiqueta: 'EL CAJÓN', estado: 'NO REGRESA',
    pintura: ['rgba(196,59,46,0.30)', 'rgba(241,216,206,0.55)', 'rgba(224,123,46,0.28)', 'rgba(167,119,26,0.24)'],
  },
  {
    id: 4, inicio: 11, fin: 14, fondo: '#F3EAD7', acento: C.ambar, etiqueta: 'EL CAJÓN', estado: '¿PLAZO?',
    pintura: ['rgba(224,123,46,0.32)', 'rgba(232,169,44,0.34)', 'rgba(138,90,51,0.22)', 'rgba(29,78,137,0.24)'],
  },
  {
    id: 5, inicio: 15, fin: 21, fondo: '#CFE9D6', acento: C.verde, etiqueta: 'EL CAJÓN', estado: 'ABIERTO',
    pintura: ['rgba(46,139,87,0.34)', 'rgba(110,231,183,0.40)', 'rgba(186,230,201,0.45)', 'rgba(232,169,44,0.22)'],
  },
];

/** Coreografía del avatar según plan §6.1 (4 cambios de costado). */
const COREOGRAFIA_AVATAR = {
  1:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'alerta',  s: 1.06 },
  2:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  3:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  4:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'duda',    s: 1.04 },
  5:  { lado: 'der', focoX: 350, focoY: 540, modo: 'explica', s: 1.04 },
  6:  { lado: 'der', focoX: 350, focoY: 540, modo: 'alerta',  s: 1.04 },
  7:  { lado: 'der', focoX: 350, focoY: 540, modo: 'duda',    s: 1.04 },
  8:  { lado: 'der', focoX: 350, focoY: 540, modo: 'alerta',  s: 1.04 },
  9:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'alerta',  s: 1.04 },
  10: { lado: 'izq', focoX: 380, focoY: 540, modo: 'duda',    s: 1.04 },
  11: { lado: 'der', focoX: 350, focoY: 540, modo: 'explica', s: 1.04 },
  12: { lado: 'der', focoX: 350, focoY: 540, modo: 'explica', s: 1.04 },
  13: { lado: 'der', focoX: 350, focoY: 540, modo: 'feliz',   s: 1.04 },
  14: { lado: 'der', focoX: 350, focoY: 540, modo: 'explica', s: 1.04 },
  15: { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  16: { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  17: { lado: 'izq', focoX: 380, focoY: 540, modo: 'feliz',   s: 1.04 },
  18: { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  19: { lado: 'izq', focoX: 380, focoY: 540, modo: 'feliz',   s: 1.04 },
  20: { lado: 'izq', focoX: 380, focoY: 540, modo: 'alerta',  s: 1.04 },
  21: { lado: 'izq', focoX: 380, focoY: 540, modo: 'saludo',  s: 1.14 },
};

const TOTAL_BEATS = 21;
const PLANO_SEC = crearPlanoSecuencia2D({ totalBeats: TOTAL_BEATS, durViajeMitad: 0.36 });
const DUR_VIAJE_MITAD = PLANO_SEC.durViajeMitad;
const POS_MUNDO = PLANO_SEC.posMundo;

const REGISTRO_BEATS = new Map();

export function actoDeBeat(n) {
  return ACTOS.find((a) => n >= a.inicio && n <= a.fin) || ACTOS[0];
}

export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: TOTAL_BEATS }, (_, i) => [i + 1, actoDeBeat(i + 1).fondo])
);

export function tiempoEnActo(n, tLocal) {
  const acto = actoDeBeat(n);
  let acum = 0;
  for (let i = acto.inicio; i < n; i += 1) {
    const Ai = ANCLAS[`beat_${String(i).padStart(2, '0')}`];
    acum += Ai?.duracion || 6;
  }
  return acum + tLocal;
}

/** Bombas por beat según plan §6.2 (palabra literal de la locución). */
export const BOMBAS = {
  1:  { texto: 'PERDER',      fondo: C.rojo,  color: C.blanco, fs: 70, palabra: 'perder',       occ: 0 },
  2:  { texto: 'OLVIDÓ',      fondo: C.ambar, color: C.tinta,  fs: 70, palabra: 'olvido',       occ: 0 },
  3:  { texto: 'BAJA',        fondo: C.rojo,  color: C.blanco, fs: 72, palabra: 'baja',         occ: 0 },
  4:  { texto: '3 ETAPAS',    fondo: C.azul,  color: C.blanco, fs: 64, palabra: 'tres',         occ: 0 },
  5:  { texto: 'SE DUERME',   fondo: C.azul,  color: C.blanco, fs: 60, palabra: 'duerme',       occ: 0 },
  6:  { texto: 'GLOBAL',      fondo: C.oro,   color: C.tinta,  fs: 70, palabra: 'global',       occ: 0 },
  7:  { texto: 'NUNCA',       fondo: C.rojo,  color: C.blanco, fs: 72, palabra: 'nunca',        occ: 0 },
  8:  { texto: 'ES TUYO',     fondo: C.verde, color: C.blanco, fs: 64, palabra: 'tuyo',         occ: 0 },
  9:  { texto: 'NO REGRESA',  fondo: C.rojo,  color: C.blanco, fs: 56, palabra: 'beneficencia', occ: 0 },
  10: { texto: 'SE QUEDA',    fondo: C.azul,  color: C.blanco, fs: 62, palabra: 'queda',        occ: 0 },
  11: { texto: 'MÁNDALO',     fondo: C.verde, color: C.blanco, fs: 64, palabra: 'mandale',      occ: 0 },
  12: { texto: 'AL ESTADO',   fondo: C.azul,  color: C.blanco, fs: 60, palabra: 'estatal',      occ: 0 },
  13: { texto: 'RECLAMAR',    fondo: C.verde, color: C.blanco, fs: 60, palabra: 'reclamar',     occ: 0 },
  14: { texto: 'INACTIVAS',   fondo: C.ambar, color: C.tinta,  fs: 60, palabra: 'inactivas',    occ: 0 },
  15: { texto: '4 PASOS',     fondo: C.verde, color: C.blanco, fs: 68, palabra: 'cuatro',       occ: 0 },
  16: { texto: 'TU LISTA',    fondo: C.azul,  color: C.blanco, fs: 64, palabra: 'lista',        occ: 0 },
  17: { texto: 'MOVIMIENTO',  fondo: C.verde, color: C.blanco, fs: 54, palabra: 'movimiento',   occ: 0 },
  18: { texto: 'TUS DATOS',   fondo: C.azul,  color: C.blanco, fs: 62, palabra: 'domicilio',    occ: 0 },
  19: { texto: 'TU FAMILIA',  fondo: C.verde, color: C.blanco, fs: 58, palabra: 'beneficiarios',occ: 0 },
  20: { texto: 'CIÉRRALA',    fondo: C.rojo,  color: C.blanco, fs: 64, palabra: 'cerrar',       occ: 0 },
  21: { texto: '¿CUÁNTAS?',   fondo: C.oro,   color: C.tinta,  fs: 60, palabra: 'cuantas',      occ: 0 },
};

/** Titulares por beat según plan §6.2. */
export const TITULO = {
  1:  { texto: '¿CUENTA OLVIDADA?',      acento: 'OLVIDADA',     color: C.rojo },
  2:  { texto: 'MARTA SE OLVIDÓ',        acento: 'OLVIDÓ',       color: C.ambar },
  3:  { texto: 'EL SALDO BAJA SOLO',     acento: 'BAJA',         color: C.rojo },
  4:  { texto: '3 ETAPAS',               acento: '3 ETAPAS',     color: C.azul },
  5:  { texto: '1: SE DUERME',           acento: 'DUERME',       color: C.azul },
  6:  { texto: '2: SALE DE TU CUENTA',   acento: 'SALE',         color: C.oroBorde },
  7:  { texto: 'EL AVISO',               acento: 'AVISO',        color: C.rojo },
  8:  { texto: 'TODAVÍA ES TUYO',        acento: 'TUYO',         color: C.verde },
  9:  { texto: '3: YA NO REGRESA',       acento: 'NO REGRESA',   color: C.rojo },
  10: { texto: '¿Y SI ES MÁS?',          acento: 'MÁS',          color: C.azul },
  11: { texto: 'MÁNDASELO',              acento: 'MÁNDASELO',    color: C.verde },
  12: { texto: 'EN EE. UU.',             acento: 'EE. UU.',      color: C.azul },
  13: { texto: 'SE PUEDE RECLAMAR',      acento: 'RECLAMAR',     color: C.verde },
  14: { texto: 'RESTO DE LATINOAMÉRICA', acento: 'LATINOAMÉRICA',color: C.ambar },
  15: { texto: '4 PASOS',                acento: '4 PASOS',      color: C.verde },
  16: { texto: '1: HAZ LA LISTA',        acento: 'LISTA',        color: C.azul },
  17: { texto: '2: MUÉVELA',             acento: 'MUÉVELA',      color: C.verde },
  18: { texto: '3: TUS DATOS',           acento: 'DATOS',        color: C.azul },
  19: { texto: '4: BENEFICIARIOS',       acento: 'BENEFICIARIOS',color: C.verde },
  20: { texto: 'LA QUE NO USES',         acento: 'NO USES',      color: C.rojo },
  21: { texto: 'REVISA HOY',             acento: 'HOY',          color: C.oroBorde },
};

/** Cero cortinillas opacas: todo fluye en plano secuencia real. */
export const TRANSICIONES = {};

const NODOS_CAMARA_ACTO = {
  1: [
    [1.00, -0.20, -8,  4],
    [1.03,  0.14,  4, -2],
    [1.05, -0.10,  8,  3],
    [1.02,  0.14, -4, -2],
    [1.00, -0.06,  0,  1],
  ],
  2: [
    [1.00,  0.18,  8, -4],
    [1.04, -0.16, -4,  4],
    [1.06,  0.12, -8, -2],
    [1.03, -0.10,  4,  2],
    [1.01,  0.08,  0, -1],
  ],
  3: [
    [1.00, -0.18, -8,  3],
    [1.05,  0.10,  4, -2],
    [1.02, -0.04,  0,  0],
  ],
  4: [
    [1.00,  0.18,  8,  3],
    [1.04, -0.14, -6, -3],
    [1.05,  0.12, -8,  3],
    [1.02, -0.08,  4, -2],
    [1.00,  0.02,  0,  0],
  ],
  5: [
    [1.00, -0.16, -8, -2],
    [1.03,  0.14,  6,  2],
    [1.04, -0.10, -4, -3],
    [1.02,  0.08,  4,  1],
    [1.03, -0.06, -2,  0],
    [1.01,  0.04,  2, -1],
    [1.00,  0.00,  0,  0],
    [1.00,  0.00,  0,  0],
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

// ---------------------------------------------------------------- glifos SVG propios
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

  const veloTitular = document.createElement('div');
  Object.assign(veloTitular.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '280px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.44) 0%, rgba(255,255,255,0.16) 62%, transparent 100%)',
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

  // Testigo EL CAJÓN permanente en (618, 276): cambia de estado por acto/beat (plan §6.1)
  const testigo = objeto(
    capaFrente,
    `<svg width="102" height="114" viewBox="0 0 102 114" style="display:block;overflow:visible;font-family:${FUENTE}">
      <!-- Cuerpo del cajón -->
      <rect class="cj-cuerpo" x="11" y="8" width="80" height="64" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="cj-hdr" x="11" y="8" width="80" height="24" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="cj-hdr" x="11" y="22" width="80" height="10" fill="${C.rojo}"/>
      <text class="cj-hdr-txt" x="51" y="24" text-anchor="middle" font-weight="900" font-size="11" fill="${C.blanco}">EL CAJÓN</text>
      <!-- Monedas del ahorro -->
      <g class="cj-monedas">
        <circle cx="32" cy="52" r="9" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
        <circle cx="51" cy="48" r="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
        <circle cx="70" cy="52" r="9" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
      </g>
      <!-- Signo de duda (acto países) -->
      <text class="cj-signo" x="51" y="62" text-anchor="middle" font-weight="900" font-size="27" fill="${C.ambar}" opacity="0">?</text>
      <!-- Pomo -->
      <rect class="cj-pomo" x="41" y="62" width="20" height="7" rx="3.5" fill="${C.tinta}"/>
      <!-- Polvo -->
      <g class="cj-polvo" opacity="0" stroke="${C.tinta}" stroke-width="3" stroke-linecap="round" fill="none">
        <path d="M18 40 C34 32 48 44 66 36 C76 32 84 38 88 36"/>
        <path d="M22 62 C38 55 54 66 74 58" opacity="0.7"/>
      </g>
      <!-- Insignia estado abajo -->
      <rect class="cj-pill" x="2" y="88" width="98" height="22" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="2.5"/>
      <text class="cj-est" x="51" y="103" text-anchor="middle" font-weight="900" font-size="11" fill="${C.blanco}">LLENO</text>
    </svg>`,
    102,
    114,
    { sombra: 4 }
  );

  const capaVecina = crearCapaDom(papel.raiz, 10);
  const escenasVecinas = new Map();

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
    const col0 = FONDO_BEAT[viaje.desde];
    const col1 = FONDO_BEAT[viaje.hasta];
    if (col0 && col1 && col0 !== col1 && papel.raiz.firstElementChild) {
      papel.raiz.firstElementChild.style.background = mezclaColor(col0, col1, viaje.u);
    }
  }

  if (mp.ultimoActoId !== acto.id) {
    mp.ultimoActoId = acto.id;
    const cols = acto.pintura || ['rgba(232,169,44,0.42)', 'rgba(224,123,46,0.30)', 'rgba(246,201,90,0.40)', 'rgba(196,59,46,0.18)'];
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
  }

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

  [
    [118, 290, 6],
    [606, 680, -5],
    [270, 990, 8],
  ].forEach(([x, y, vel], idx) => {
    const g = mp.fondoObj.el.querySelector(`.mp-anillo-${idx}`);
    if (g) g.setAttribute('transform', `translate(${x} ${y}) rotate(${(tActo * vel).toFixed(2)})`);
  });

  mp.motas.forEach(({ obj, idx }) => {
    const baseSem = acto.id * 41 + idx * 29;
    const bx = 72 + hash01(baseSem + 1) * 560;
    const by = 360 + ((hash01(baseSem + 2) * 440 + tActo * (16 + idx * 4)) % 460);
    const ang = tActo * (18 + idx * 7) + hash01(baseSem + 3) * 180;
    obj.poner({ x: bx + Math.sin(tActo * 1.4 + idx) * 14, y: by, r: ang, op: 0.55 });
  });

  // Actualizar testigo EL CAJÓN en (618, 276) según acto y beat (plan §6.1)
  const dtB = Math.max(0, tLocal - tBomba);
  const pulso = tLocal >= tBomba ? 1 + 0.10 * Math.sin(dtB * 16) * Math.exp(-dtB * 4.0) : 1;
  mp.testigo.poner({
    x: 618,
    y: 276 + Math.sin(tActo * 1.8) * 3,
    s: 0.84 * pulso,
    r: Math.sin(tActo * 1.2) * 2.0,
    op: 0.96,
  });

  const hdrEls = mp.testigo.el.querySelectorAll('.cj-hdr');
  const hdrTxt = mp.testigo.el.querySelector('.cj-hdr-txt');
  const cuerpo = mp.testigo.el.querySelector('.cj-cuerpo');
  const monedas = mp.testigo.el.querySelector('.cj-monedas');
  const signo = mp.testigo.el.querySelector('.cj-signo');
  const polvo = mp.testigo.el.querySelector('.cj-polvo');
  const pill = mp.testigo.el.querySelector('.cj-pill');
  const est = mp.testigo.el.querySelector('.cj-est');

  let fillHdr = C.rojo;
  let txtHdr = C.blanco;
  let fillCuerpo = C.papel;
  let pillFill = C.rojo;
  let txtPill = C.blanco;
  let labelEst = 'LLENO';
  let opMonedas = '1';
  let opPolvo = '0';
  let opSigno = '0';
  let fsEst = '11';

  if (acto.id === 1) {
    fillHdr = C.rojo; txtHdr = C.blanco; fillCuerpo = C.papel;
    pillFill = C.rojo; labelEst = 'LLENO'; opMonedas = '1';
  } else if (acto.id === 2) {
    fillHdr = C.azul; txtHdr = C.blanco; fillCuerpo = C.gris;
    pillFill = C.azul; labelEst = n === 5 ? 'CON POLVO' : 'GLOBAL';
    opMonedas = '0.3'; opPolvo = '0.85';
  } else if (acto.id === 3) {
    fillHdr = C.rojo; txtHdr = C.blanco; fillCuerpo = C.rojo;
    pillFill = C.rojo; labelEst = 'NO REGRESA'; opMonedas = '0'; fsEst = '10';
  } else if (acto.id === 4) {
    const blink = Math.sin(tActo * 8) > 0;
    fillHdr = C.ambar; txtHdr = C.tinta; fillCuerpo = C.papel;
    pillFill = C.ambar; txtPill = C.tinta; labelEst = '¿PLAZO?';
    opMonedas = blink ? '0.35' : '0.7'; opSigno = blink ? '1' : '0.25';
  } else {
    fillHdr = C.verde; txtHdr = C.blanco; fillCuerpo = C.verdePapel;
    pillFill = C.verde; labelEst = n === 21 ? 'TUYO' : 'ABIERTO'; opMonedas = '1';
  }

  hdrEls.forEach((el) => el.setAttribute('fill', fillHdr));
  if (hdrTxt) hdrTxt.setAttribute('fill', txtHdr);
  if (cuerpo) cuerpo.setAttribute('fill', fillCuerpo);
  if (monedas) monedas.setAttribute('opacity', opMonedas);
  if (signo) signo.setAttribute('opacity', opSigno);
  if (polvo) polvo.setAttribute('opacity', opPolvo);
  if (pill) pill.setAttribute('fill', pillFill);
  if (est) { est.textContent = labelEst; est.setAttribute('fill', txtPill); est.setAttribute('font-size', fsEst); }

  if (esc && esc.capas) {
    mp.capaFondo.style.transformOrigin = esc.capas.fondo.style.transformOrigin;
    mp.capaFondo.style.transform = esc.capas.fondo.style.transform;
    mp.capaFondo.style.filter = esc.capas.fondo.style.filter;

    mp.capaMedio.style.transformOrigin = esc.capas.medio.style.transformOrigin;
    mp.capaMedio.style.transform = esc.capas.medio.style.transform;
    mp.capaMedio.style.filter = esc.capas.medio.style.filter;

    mp.capaAvatar.style.transform = 'none';

    mp.capaFrente.style.transformOrigin = esc.capas.frente.style.transformOrigin;
    mp.capaFrente.style.transform = esc.capas.frente.style.transform;
  }

  const cfg = COREOGRAFIA_AVATAR[n] || COREOGRAFIA_AVATAR[1];
  const xLado = (lado) => (lado === 'der' ? 628 : 92);
  let avX = xLado(cfg.lado);
  let avS = cfg.s;
  let caminando = 0;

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

  const avY = 976;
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

// ---------------------------------------------------------------- decorado y helpers de escena (4 capas activas)
export function poblarFondoPapel(capas, { semilla = 1, acento = C.oro } = {}) {
  const marcaFondo = objeto(
    capas.fondo,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4,
    4,
    { sombra: 0 }
  );
  marcaFondo.poner({ x: 360, y: 640, op: 0.01 });

  const marcaMedio = objeto(
    capas.medio,
    `<svg width="560" height="32" viewBox="0 0 560 32" style="display:block">
      <line x1="20" y1="16" x2="540" y2="16" stroke="${acento}" stroke-width="3" stroke-dasharray="14 14" opacity="0.22"/>
    </svg>`,
    560,
    32,
    { sombra: 0 }
  );
  marcaMedio.poner({ x: 360, y: 790, op: 0.85 });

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
      marcaMedio.poner({ x: 360 + Math.sin(t * 1.1 + semilla) * 6, y: 790, op: 0.85 });
      marcaFrente.poner({ x: 360 + Math.sin(t + semilla) * 2, y: 640, op: 0.01 });
    },
  };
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
  if (papel._cuentaOlvidada) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._cuentaOlvidada = true;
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

export function armarBeat(n, { construir, render, camara = {}, fxImpacto = false, sacudidaFuerte = false }) {
  const A = ANCLAS[idBeat(n)];
  const S = sfxEn(ANCLAS, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) =>
    S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo;
  const palabra = (txt, occ = 0, respaldo = A.duracion * 0.45) => buscarPalabra(A, txt, respaldo, occ);
  const tBomba = resolverTBomba(A, n);
  const ctxT = { A, S, sfx, palabra, tBomba, duracion: A.duracion };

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
    sale: n === TOTAL_BEATS ? null : TRANSICIONES[n] || null,
  });
}
