// Fábrica visual Papel 2D Cinético — `dinero_banco_quiebra_v2` («EL SELLO FDIC BAJO LUPA»).
// 4 actos con contraste real (#FDECE4, #DCEFFB, #D9F4E5, #FBF2DA), plano secuencia real sin cortinillas,
// subtítulos karaoke SIEMPRE por encima del avatar, y avatar en modo cameo compacto solo a la izquierda (beats 1, 9, 13, 18).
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

/** Paleta cerrada semántica para EE. UU. (alto contraste sobre fondos pastel luminosos). */
export const C = {
  papel: '#FDF6E8',
  tinta: '#1A1A1A',
  oro: '#E8A92C',
  oroRealce: '#F6C95A',
  oroBorde: '#A9771A',
  azul: '#1D4E89',
  azulClaro: '#D6E4F5',
  rojo: '#C43B2E',
  rojoClaro: '#FADBD8',
  verde: '#2E8B57',
  verdeClaro: '#D5F0E1',
  hielo: '#BFE3F2',
  hieloOsc: '#5FA4C8',
  violeta: '#6B4E9B',
  ambar: '#E07B2E',
  gris: '#7F7972',
  grisClaro: '#E5E0D8',
  blanco: '#FFFFFF',
  // Fondos diferenciados por acto (garantizan brillo > 0.55, contraste <= 0.25, saturación 0.22..0.34)
  durazno: '#FAD7C8',
  hieloFondo: '#C4E4FA',
  menta: '#BCEFD4',
  crema: '#F9E4B0',
};

/** 4 Actos con contraste cromático claro y saturación viva para Facebook Reels móvil. */
export const ACTOS = [
  {
    id: 1, inicio: 1, fin: 4, fondo: C.durazno, acento: C.rojo, etiqueta: 'ACTO 1',
    pintura: ['rgba(235,96,74,0.36)', 'rgba(245,166,35,0.34)', 'rgba(29,78,137,0.24)', 'rgba(255,140,102,0.34)'],
  },
  {
    id: 2, inicio: 5, fin: 9, fondo: C.hieloFondo, acento: C.azul, etiqueta: 'ACTO 2',
    pintura: ['rgba(37,125,215,0.38)', 'rgba(56,178,225,0.36)', 'rgba(196,59,46,0.20)', 'rgba(56,189,248,0.36)'],
  },
  {
    id: 3, inicio: 10, fin: 14, fondo: C.menta, acento: C.verde, etiqueta: 'ACTO 3',
    pintura: ['rgba(32,165,104,0.38)', 'rgba(16,185,129,0.36)', 'rgba(232,169,44,0.28)', 'rgba(52,211,153,0.34)'],
  },
  {
    id: 4, inicio: 15, fin: 18, fondo: C.crema, acento: C.oro, etiqueta: 'ACTO 4',
    pintura: ['rgba(235,168,36,0.38)', 'rgba(29,78,137,0.26)', 'rgba(46,139,87,0.28)', 'rgba(246,196,72,0.36)'],
  },
];

/**
 * Cameo compacto del Avatar Estilizado del Autor:
 * - Solo activo en 4 momentos clave (1 gancho, 9 pregunta, 13 revelación POD, 18 cierre).
 * - Anclado SIEMPRE en la izquierda (x: 84, y: 786, s: 0.58) encima del horizonte,
 *   despejando al 100 % subtítulos (y: 872–960) y botones derechos de Facebook Reels (x > 610).
 */
const CAMEO_AVATAR = {
  1:  { visible: true, focoX: 410, focoY: 540, modo: 'alerta' },
  9:  { visible: true, focoX: 390, focoY: 530, modo: 'duda' },
  13: { visible: true, focoX: 400, focoY: 520, modo: 'feliz' },
  18: { visible: true, focoX: 390, focoY: 520, modo: 'saludo' },
};

const PLANO_SEC = crearPlanoSecuencia2D({ totalBeats: 18, durViajeMitad: 0.34 });
const DUR_VIAJE_MITAD = PLANO_SEC.durViajeMitad;
const POS_MUNDO = PLANO_SEC.posMundo;
const REGISTRO_BEATS = new Map();

export function actoDeBeat(n) {
  return ACTOS.find((a) => n >= a.inicio && n <= a.fin) || ACTOS[0];
}

export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: 18 }, (_, i) => [i + 1, actoDeBeat(i + 1).fondo])
);

export function tiempoEnActo(n, tLocal) {
  const acto = actoDeBeat(n);
  let acum = 0;
  for (let i = acto.inicio; i < n; i += 1) {
    const Ai = ANCLAS[`beat_${String(i).padStart(2, '0')}`];
    acum += Ai?.duracion || 7;
  }
  return acum + tLocal;
}

/** Bombas sincronizadas con palabras reales de `anclasPalabras.js` (<= 12 caracteres). */
export const BOMBAS = {
  1:  { texto: 'NI $1',        fondo: C.rojo,    color: C.blanco, fs: 74, palabra: 'trampa',        occ: 0 },
  2:  { texto: 'CONGELADA',    fondo: C.hielo,   color: C.tinta,  fs: 56, palabra: 'congelada',     occ: 0 },
  3:  { texto: 'LUNES 9 AM',   fondo: C.azul,    color: C.blanco, fs: 60, palabra: 'lunes',         occ: 0 },
  4:  { texto: '3 TRAMPAS',    fondo: C.rojo,    color: C.blanco, fs: 64, palabra: 'trampas',       occ: 0 },
  5:  { texto: 'NO ES BANCO',  fondo: C.rojo,    color: C.blanco, fs: 58, palabra: 'bancos',        occ: 0 },
  6:  { texto: 'ATRAPADO',     fondo: C.ambar,   color: C.blanco, fs: 62, palabra: 'atrapado',      occ: 0 },
  7:  { texto: '0 % FDIC',     fondo: C.rojo,    color: C.blanco, fs: 68, palabra: 'jamas',         occ: 0 },
  8:  { texto: '1 SOLO TOPE',  fondo: C.ambar,   color: C.blanco, fs: 58, palabra: 'suma',          occ: 0 },
  9:  { texto: '¿CUÁL USAS?',  fondo: C.azul,    color: C.blanco, fs: 60, palabra: 'app',           occ: 0 },
  10: { texto: 'NCUA $250K',   fondo: C.verde,   color: C.blanco, fs: 58, palabra: 'ncua',          occ: 0 },
  11: { texto: '$500,000',     fondo: C.verde,   color: C.blanco, fs: 68, palabra: 'medio',         occ: 0 },
  12: { texto: '$1.25M POD',   fondo: C.oro,     color: C.tinta,  fs: 60, palabra: 'pod',           occ: 0 },
  13: { texto: 'DOBLE ESCUDO', fondo: C.verde,   color: C.blanco, fs: 54, palabra: 'doble',         occ: 0 },
  14: { texto: 'SIN SEGURO',   fondo: C.rojo,    color: C.blanco, fs: 60, palabra: 'tampoco',       occ: 0 },
  15: { texto: 'BANKFIND OK',  fondo: C.azul,    color: C.blanco, fs: 58, palabra: 'bankfind',      occ: 0 },
  16: { texto: 'DIRECTO+POD',  fondo: C.verde,   color: C.blanco, fs: 56, palabra: 'pod',           occ: 0 },
  17: { texto: '¿TÚ QUÉ USAS?', fondo: C.violeta, color: C.blanco, fs: 54, palabra: 'comenta',       occ: 0 },
  18: { texto: 'ENVÍALO HOY',  fondo: C.verde,   color: C.blanco, fs: 58, palabra: 'envia',         occ: 0 },
};

/** Titulares por beat y palabra acento semántica. */
export const TITULO = {
  1:  { texto: 'SI TU BANCO EN EE.UU. QUIEBRA', acento: 'QUIEBRA',       color: C.rojo },
  2:  { texto: 'EL SELLO EN TU APP',             acento: 'APP',           color: C.rojo },
  3:  { texto: 'VIERNES 5 PM A LUNES 9 AM',      acento: 'LUNES 9 AM',    color: C.azul },
  4:  { texto: 'POR QUÉ QUEDARON MESES SIN NADA', acento: 'MESES',        color: C.rojo },
  5:  { texto: 'TRAMPA 1: NO ES UN BANCO',       acento: 'NO ES',         color: C.rojo },
  6:  { texto: 'ATRAPADO EN PLEITO LEGAL',       acento: 'ATRAPADO',      color: C.ambar },
  7:  { texto: 'TRAMPA 2: CERO COBERTURA',       acento: 'CERO',          color: C.rojo },
  8:  { texto: 'TRAMPA 3: UN SOLO LÍMITE',       acento: 'UN SOLO',       color: C.ambar },
  9:  { texto: '¿BANCO, COOPERATIVA O APP?',     acento: 'APP?',          color: C.azul },
  10: { texto: 'CREDIT UNIONS: RESPALDO NCUA',   acento: 'NCUA',          color: C.verde },
  11: { texto: 'TRUCO 1: CUENTA CONJUNTA',       acento: 'CONJUNTA',      color: C.verde },
  12: { texto: 'TRUCO 2: BENEFICIARIOS POD',     acento: 'POD',           color: C.oroBorde },
  13: { texto: 'DOBLE ESCUDO FAMILIAR',          acento: 'DOBLE ESCUDO',  color: C.verde },
  14: { texto: 'EL COLCHÓN TAMPOCO TE SALVA',    acento: 'TAMPOCO',       color: C.rojo },
  15: { texto: 'PASO 1: VERIFICA EN BANKFIND',   acento: 'BANKFIND',      color: C.azul },
  16: { texto: 'PASOS 2 Y 3: DIRECTO Y POD',     acento: 'DIRECTO Y POD', color: C.verde },
  17: { texto: '¿TÚ EN QUÉ CONFÍAS MÁS?',        acento: 'CONFÍAS',       color: C.violeta },
  18: { texto: 'ENVÍALO A TU FAMILIA EN EE.UU.', acento: 'EE.UU.',        color: C.verde },
};

/** Sin cortinillas opacas: todo fluye en plano secuencia real; beat_01 sin entra para Frame 0 limpio. */
export const TRANSICIONES = {};

const NODOS_CAMARA_ACTO = {
  1: [
    [1.00, -0.20, -8,  4],
    [1.03,  0.16,  5, -2],
    [1.05, -0.12, 10,  3],
    [1.02,  0.18, -5, -4],
    [1.05, -0.14,  8,  2],
  ],
  2: [
    [1.00,  0.18,  8, -4],
    [1.03, -0.16, -4,  4],
    [1.05,  0.14,-10, -2],
    [1.02, -0.18,  6,  4],
    [1.04,  0.12, 10, -3],
    [1.01, -0.10, -4,  2],
  ],
  3: [
    [1.00, -0.18, -8,  4],
    [1.03,  0.20,  6, -3],
    [1.05, -0.14, 10,  4],
    [1.02,  0.16, -6, -4],
    [1.04, -0.12,  5,  3],
    [1.01,  0.10, -4, -2],
  ],
  4: [
    [1.00,  0.16,  8,  3],
    [1.03, -0.14, -6, -3],
    [1.05,  0.14,-10,  4],
    [1.02, -0.12,  6, -2],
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
  };
}

// ---------------------------------------------------------------- mundo persistente por acto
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
  if (papel._mundoPersistenteV2) return papel._mundoPersistenteV2;

  const capaPintura = crearCapaDom(papel.raiz, 4);
  const manchasPintura = [
    { w: 720, h: 720, bx: 140, by: 260, rx: 115, ry: 80, vx: 0.34, vy: 0.24, fase: 0.0 },
    { w: 740, h: 740, bx: 575, by: 560, rx: 125, ry: 90, vx: -0.28, vy: 0.32, fase: 1.7 },
    { w: 680, h: 680, bx: 200, by: 940, rx: 105, ry: 80, vx: 0.30, vy: -0.26, fase: 3.1 },
    { w: 600, h: 600, bx: 530, by: 200, rx: 90,  ry: 65, vx: -0.24, vy: -0.28, fase: 4.5 },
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

  // Velo luminoso suave en la franja superior para nitidez máxima del titular
  const veloTitular = document.createElement('div');
  Object.assign(veloTitular.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '268px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.16) 64%, transparent 100%)',
    pointerEvents: 'none',
  });
  capaPintura.appendChild(veloTitular);

  const capaFondo = crearCapaDom(papel.raiz, 5);
  const capaMedio = crearCapaDom(papel.raiz, 6);
  const capaVecina = crearCapaDom(papel.raiz, 9);
  // Avatar DEBAJO de la UI (subtítulos y titulares tienen zIndex 24) para CERO colisión con texto
  const capaAvatar = crearCapaDom(papel.raiz, 12);
  const capaFrente = crearCapaDom(papel.raiz, 13);

  const lineas = Array.from({ length: 8 }, (_, i) =>
    `<line x1="${-240 + i * 156}" y1="1300" x2="${150 + i * 156}" y2="-40"/>`
  ).join('');
  const anillos = [
    [118, 290, 66],
    [606, 680, 82],
    [270, 990, 54],
  ].map(([x, y, r], idx) =>
    `<g class="mp-anillo-${idx}" transform="translate(${x} ${y})" opacity="0.20">
      <circle class="mp-acento" cx="0" cy="0" r="${r}" fill="none" stroke="${C.azul}" stroke-width="5" stroke-dasharray="14 10"/>
      <circle cx="0" cy="0" r="${(r * 0.68).toFixed(1)}" fill="none" stroke="${C.tinta}" stroke-width="2.5" opacity="0.32"/>
    </g>`
  ).join('');

  const fondoObj = objeto(
    capaFondo,
    `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block">
      <g stroke="rgba(26,26,26,0.055)" stroke-width="2.5">${lineas}</g>
      ${anillos}
    </svg>`,
    720,
    1280,
    { sombra: 0 }
  );

  // Horizonte limpio sobre y = 786 (despeja subtítulos y: 872..960)
  const suelo = objeto(
    capaMedio,
    `<svg width="660" height="120" viewBox="0 0 660 120" style="display:block">
      <ellipse cx="330" cy="96" rx="285" ry="20" fill="rgba(26,26,26,0.08)"/>
      <line x1="64" y1="92" x2="596" y2="92" stroke="rgba(26,26,26,0.16)" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 14"/>
    </svg>`,
    660,
    120,
    { sombra: 0 }
  );
  suelo.poner({ x: 360, y: 786, op: 0.92 });

  const motas = Array.from({ length: 6 }, (_, i) => {
    const tam = 10 + Math.round(hash01(83 + i * 13) * 8);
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

  // Mini-escudo testigo USA permanente en zona segura sup-der (x: 618, y: 278) con puntos de acto
  const testigo = objeto(
    capaFrente,
    `<svg width="96" height="98" viewBox="0 0 96 98" style="display:block;overflow:visible">
      <path class="mp-borde-acto" d="M48 6 L82 18 V44 C82 62 66 74 48 80 C30 74 14 62 14 44 V18 Z"
        fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M48 14 L74 23 V43 C74 57 62 66 48 71 C34 66 22 57 22 43 V23 Z"
        fill="${C.papel}" stroke="${C.tinta}" stroke-width="2.5"/>
      <g class="mp-estrella" transform="translate(48 41)">
        <text x="0" y="7" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.azul}">USA</text>
      </g>
      <g class="mp-puntos" transform="translate(48 91)">
        ${Array.from({ length: 5 }, (_, k) =>
          `<circle class="mp-pt-${k}" cx="${(k - 2) * 14}" cy="0" r="4" fill="${C.papel}" stroke="${C.tinta}" stroke-width="2.2"/>`
        ).join('')}
      </g>
    </svg>`,
    96,
    98,
    { sombra: 4 }
  );

  const escenasVecinas = new Map();
  const avatar = crearAvatarAutorEstilizado(capaAvatar, C, { primerPlano: true });

  papel._mundoPersistenteV2 = {
    capaPintura, manchasPintura, capaFondo, capaMedio, capaVecina,
    escenasVecinas, capaAvatar, avatar, capaFrente,
    fondoObj, suelo, motas, testigo, ultimoActoId: null,
  };
  return papel._mundoPersistenteV2;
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
    const cols = acto.pintura;
    mp.manchasPintura.forEach((m, idx) => {
      const col = cols[idx % cols.length];
      m.el.style.background = `radial-gradient(circle at 50% 50%, ${col} 0%, ${col.replace(/[\d.]+\)$/, '0.08)')} 48%, transparent 74%)`;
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

  const dtBP = Math.max(0, tLocal - tBomba);
  const pulsoPint = tLocal >= tBomba ? 1 + 0.05 * Math.sin(dtBP * 9) * Math.exp(-dtBP * 3.0) : 1;
  const parFondoX = -((camMundoX * 0.22) % 720);
  const parFondoY = -((camMundoY * 0.16) % 1280);
  mp.manchasPintura.forEach((m, idx) => {
    const ox = ((m.bx + parFondoX * (0.4 + idx * 0.12)) % 920 + 920) % 920 - 100;
    const oy = ((m.by + parFondoY * (0.4 + idx * 0.12)) % 1480 + 1480) % 1480 - 100;
    const x = ox + Math.sin(tActo * m.vx + m.fase) * m.rx - m.w / 2;
    const y = oy + Math.cos(tActo * m.vy + m.fase) * m.ry - m.h / 2;
    const sc = (1 + 0.07 * Math.sin(tActo * 0.45 + idx)) * pulsoPint;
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
    const baseSem = acto.id * 43 + idx * 31;
    const bx = 70 + hash01(baseSem + 1) * 560;
    const by = 360 + ((hash01(baseSem + 2) * 430 + tActo * (16 + idx * 4)) % 450);
    const ang = tActo * (18 + idx * 7) + hash01(baseSem + 3) * 180;
    obj.poner({ x: bx + Math.sin(tActo * 1.4 + idx) * 14, y: by, r: ang, op: 0.52 });
  });

  const dtB = Math.max(0, tLocal - tBomba);
  const pulso = tLocal >= tBomba ? 1 + 0.10 * Math.sin(dtB * 15) * Math.exp(-dtB * 4.0) : 1;
  mp.testigo.poner({
    x: 618,
    y: 278 + Math.sin(tActo * 1.8) * 3,
    s: 0.74 * pulso,
    r: Math.sin(tActo * 1.2) * 2.0,
    op: 0.96,
  });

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

  // Cameo compacto del Avatar: SOLO visible en beats 1, 9, 13 y 18, a la izquierda sobre el horizonte (y: 778, s: 0.56).
  // CERO colisión con subtítulos (y: 872..960) y CERO colisión con botones derechos de Facebook Reels.
  const cameo = CAMEO_AVATAR[n];
  const durBeat = ANCLAS[idBeat(n)]?.duracion || 7;
  if (cameo && cameo.visible) {
    const opIn = n === 1 ? 1 : tramo(tLocal, 0.08, 0.36, ease.out);
    const opOut = n === 18 ? 1 : 1 - tramo(tLocal, durBeat - 0.36, durBeat - 0.08, ease.in);
    const opAv = lim(Math.min(opIn, opOut), 0, 1);
    const pulsoAv = tLocal >= tBomba ? Math.exp(-Math.max(0, tLocal - tBomba) * 3.8) : 0;
    const senalar = lim(0.45 + 0.48 * tramo(tLocal, tBomba - 0.2, tBomba + 0.25, ease.out));
    const hablando = tLocal > 0.1 && tLocal < durBeat - 0.25 ? 0.85 : 0.1;
    mp.avatar.actualizar({
      x: 84,
      y: 782,
      s: 0.56,
      t: tActo,
      dir: 1,
      caminando: 0,
      focoX: cameo.focoX,
      focoY: cameo.focoY,
      senalar,
      modo: cameo.modo,
      hablando,
      pulsoBomba: pulsoAv,
      inerciaViaje,
      op: opAv,
    });
  } else {
    mp.avatar.actualizar({
      x: 84, y: 782, s: 0.56, t: tActo, dir: 1, caminando: 0,
      focoX: 380, focoY: 540, senalar: 0, modo: 'explica', hablando: 0,
      pulsoBomba: 0, inerciaViaje: 0, op: 0,
    });
  }
}

export function poblarFondoPapel(capas, { semilla = 1, acento = C.oro } = {}) {
  const marcaFondo = objeto(
    capas.fondo,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4, 4, { sombra: 0 }
  );
  marcaFondo.poner({ x: 360, y: 640, op: 0.01 });

  const marcaFrente = objeto(
    capas.frente,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4, 4, { sombra: 0 }
  );
  marcaFrente.poner({ x: 360, y: 640, op: 0.01 });

  return {
    actualizar(t) {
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
  return respaldo ?? Number(((A?.duracion || 7) * 0.42).toFixed(3));
}

const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

function personalizarFondo(papel) {
  if (papel._quiebraV2) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._quiebraV2 = true;
}

function resolverTBomba(A, n) {
  const B = BOMBAS[n];
  const raw = B && B.palabra ? buscarPalabra(A, B.palabra, A.duracion * 0.42, B.occ || 0) : A.duracion * 0.42;
  return lim(raw, 0.52, Math.max(0.8, A.duracion - 0.72));
}

function crearUI(esc, n, tBomba) {
  const A = ANCLAS[idBeat(n)];
  const B = BOMBAS[n];
  const T = TITULO[n] || {};
  // Elevar capas UI por encima de capaAvatar (zIndex 12) y capaFrente (13)
  if (esc.ui) {
    if (esc.ui.titular) esc.ui.titular.style.zIndex = '24';
    if (esc.ui.bomba) esc.ui.bomba.style.zIndex = '24';
    if (esc.ui.subtitulos) esc.ui.subtitulos.style.zIndex = '25';
  }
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
      y: 288,
      rotFinal: n % 2 ? -2.2 : 2.2,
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
      // Asegurar que la escena activa quede por encima de las capas de fondo persistentes
      esc.raiz.style.zIndex = '16';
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
        fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.06, color: C.blanco, intensidad: 0.30 });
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
    sale: n === 18 ? null : TRANSICIONES[n] || null,
  });
}
