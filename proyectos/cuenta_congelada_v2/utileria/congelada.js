// Fábrica visual Papel 2D Cinético en Plano Secuencia — `cuenta_congelada_v2`.
// Concepto rector: "Cuenta bancaria con hielo y llaves · Trama Papel 2D + candados y llaves legales".
import {
  objeto, crearPegatina, crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearAnillo, obtenerPapel, sfxEn, ease, tramo, mezcla, mezclaColor, lim, hash01, FUENTE, FUENTE_MONO,
  crearAvatarAutorEstilizado, PALETAS_PINTURA_AZUL_VERDE, crearFondoPinturaFluida, crearPlanoSecuencia2D,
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

/** Paleta cerrada Papel 2D de estudio para herencia/cuentas congeladas. */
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
  verdeClaro: '#DFF3E6',
  hielo: '#BFE3F2',
  hieloOsc: '#7FB8D4',
  violeta: '#6B4E9B',
  ambar: '#E07B2E',
  gris: '#8C857B',
  blanco: '#FFFFFF',
};

/** 5 actos de 3 beats usando PALETAS_PINTURA_AZUL_VERDE del motor. */
export const ACTOS = [
  { id: 1, inicio: 1,  fin: 3,  ...PALETAS_PINTURA_AZUL_VERDE[0] },
  { id: 2, inicio: 4,  fin: 6,  ...PALETAS_PINTURA_AZUL_VERDE[1] },
  { id: 3, inicio: 7,  fin: 9,  ...PALETAS_PINTURA_AZUL_VERDE[2] },
  { id: 4, inicio: 10, fin: 12, ...PALETAS_PINTURA_AZUL_VERDE[3] },
  { id: 5, inicio: 13, fin: 15, ...PALETAS_PINTURA_AZUL_VERDE[4] },
];

export function actoDeBeat(n) {
  return ACTOS.find((a) => n >= a.inicio && n <= a.fin) || ACTOS[0];
}

export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: 15 }, (_, i) => [i + 1, actoDeBeat(i + 1).fondo])
);

/** Coreografía estable del avatar en primer plano (cambia de lado solo por bloques para no marear). */
const COREOGRAFIA_AVATAR = {
  1:  { lado: 'izq', focoX: 360, focoY: 560, modo: 'alerta',  s: 1.04 },
  2:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  3:  { lado: 'izq', focoX: 360, focoY: 560, modo: 'alerta',  s: 1.04 },
  4:  { lado: 'der', focoX: 340, focoY: 545, modo: 'duda',    s: 1.04 },
  5:  { lado: 'der', focoX: 340, focoY: 540, modo: 'alerta',  s: 1.04 },
  6:  { lado: 'der', focoX: 350, focoY: 550, modo: 'duda',    s: 1.04 },
  7:  { lado: 'izq', focoX: 370, focoY: 545, modo: 'alerta',  s: 1.04 },
  8:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'feliz',   s: 1.06 },
  9:  { lado: 'izq', focoX: 370, focoY: 550, modo: 'duda',    s: 1.04 },
  10: { lado: 'der', focoX: 345, focoY: 540, modo: 'alerta',  s: 1.04 },
  11: { lado: 'der', focoX: 350, focoY: 550, modo: 'feliz',   s: 1.04 },
  12: { lado: 'der', focoX: 355, focoY: 555, modo: 'explica', s: 1.05 },
  13: { lado: 'izq', focoX: 360, focoY: 545, modo: 'duda',    s: 1.06 },
  14: { lado: 'izq', focoX: 360, focoY: 560, modo: 'saludo',  s: 1.12 },
  15: { lado: 'izq', focoX: 360, focoY: 540, modo: 'saludo',  s: 1.12 },
};

const PLANO_SEC = crearPlanoSecuencia2D({ totalBeats: 15, durViajeMitad: 0.36 });
const DUR_VIAJE_MITAD = PLANO_SEC.durViajeMitad;
const POS_MUNDO = PLANO_SEC.posMundo;
const REGISTRO_BEATS = new Map();

export function tiempoEnActo(n, tLocal) {
  const acto = actoDeBeat(n);
  let acum = 0;
  for (let i = acto.inicio; i < n; i += 1) {
    const Ai = ANCLAS[`beat_${String(i).padStart(2, '0')}`];
    acum += Ai?.duracion || 7;
  }
  return acum + tLocal;
}

/** Bombas sincronizadas a palabras reales de ANCLAS (<= 12 caracteres cuando sea posible). */
export const BOMBAS = {
  1:  { texto: 'CONGELADA',   fondo: C.hielo,   color: C.tinta,  fs: 60, palabra: 'congelada',     occ: 0 },
  2:  { texto: 'AVISO REAL',  fondo: C.rojo,    color: C.blanco, fs: 60, palabra: 'defuncion',     occ: 0 },
  3:  { texto: 'SIN PERMISO', fondo: C.rojo,    color: C.blanco, fs: 58, palabra: 'autorizacion',  occ: 0 },
  4:  { texto: 'NO RETIRAS',  fondo: C.rojo,    color: C.blanco, fs: 60, palabra: 'retirar',       occ: 0 },
  5:  { texto: 'JUICIO LARGO',fondo: C.ambar,   color: C.tinta,  fs: 56, palabra: 'juez',          occ: 0 },
  6:  { texto: 'REQUISITOS',  fondo: C.violeta, color: C.blanco, fs: 58, palabra: 'testamentaria', occ: 0 },
  7:  { texto: 'TRAMPA',      fondo: C.rojo,    color: C.blanco, fs: 68, palabra: 'autorizada',    occ: 0 },
  8:  { texto: 'SALIDA',      fondo: C.verde,   color: C.blanco, fs: 68, palabra: 'beneficiario',  occ: 0 },
  9:  { texto: 'TRABADO',     fondo: C.rojo,    color: C.blanco, fs: 64, palabra: 'trabado',       occ: 0 },
  10: { texto: 'CANCELADO',   fondo: C.rojo,    color: C.blanco, fs: 58, palabra: 'morir',         occ: 0 },
  11: { texto: 'LIQUIDEZ',    fondo: C.verde,   color: C.blanco, fs: 64, palabra: 'congelado',     occ: 0 },
  12: { texto: '3 PASOS',     fondo: C.azul,    color: C.blanco, fs: 68, palabra: 'defuncion',     occ: 0 },
  13: { texto: 'TUS LLAVES',  fondo: C.oro,     color: C.tinta,  fs: 60, palabra: 'repartidas',    occ: 0 },
  14: { texto: 'COMPÁRTELO',  fondo: '#1877F2', color: C.blanco, fs: 56, palabra: 'compartelo',    occ: 0 },
  15: { texto: 'ACTÚA HOY',   fondo: C.verde,   color: C.blanco, fs: 60, palabra: 'testamento',    occ: 0 },
};

/** Titulares por beat con acento semántico (todos dentro de y 64..236). */
export const TITULO = {
  1:  { texto: 'CUENTA CONGELADA',        acento: 'CONGELADA',  color: C.azul },
  2:  { texto: 'EL BANCO SABE ANTES',     acento: 'SABE ANTES', color: C.rojo },
  3:  { texto: 'POR QUÉ SE CONGELA',      acento: 'CONGELA',    color: C.azul },
  4:  { texto: '¿Y LOS HEREDEROS?',       acento: 'HEREDEROS?', color: C.violeta },
  5:  { texto: 'SIN TESTAMENTO ES PEOR',  acento: 'PEOR',       color: C.rojo },
  6:  { texto: 'CON TESTAMENTO ESPERAS',  acento: 'ESPERAS',    color: C.ambar },
  7:  { texto: 'CUENTA CONJUNTA TRAMPA',  acento: 'TRAMPA',     color: C.rojo },
  8:  { texto: 'SEGURO DE VIDA: SALIDA',  acento: 'SALIDA',     color: C.verde },
  9:  { texto: 'BENEFICIARIO OLVIDADO',   acento: 'OLVIDADO',   color: C.rojo },
  10: { texto: 'PODER NOTARIAL',          acento: 'NOTARIAL',   color: C.rojo },
  11: { texto: 'FIDEICOMISO O HERENCIA',  acento: 'FIDEICOMISO',color: C.verde },
  12: { texto: 'PASOS INMEDIATOS',        acento: 'INMEDIATOS', color: C.azul },
  13: { texto: '¿QUÉ HARÍAS TÚ?',         acento: 'HARÍAS TÚ?', color: C.violeta },
  14: { texto: 'PAUSA: COMPÁRTELO',       acento: 'COMPÁRTELO', color: '#1877F2' },
  15: { texto: 'REVISA ANTES DE TIEMPO',  acento: 'REVISA',     color: C.verde },
};

export const TRANSICIONES = {};

const NODOS_CAMARA_ACTO = {
  1: [[1.00, -0.22, -8, 4],  [1.03, 0.16, 6, -3], [1.05, -0.14, 10, 3], [1.02, 0.08, -4, -2]],
  2: [[1.00, 0.20, 8, -4],  [1.04, -0.18, -6, 3], [1.05, 0.12, -10, -2], [1.02, -0.10, 4, 2]],
  3: [[1.00, -0.18, -8, 3], [1.03, 0.20, 6, -3], [1.05, -0.14, 10, 4], [1.02, 0.10, -4, -3]],
  4: [[1.00, 0.22, 8, 3],   [1.04, -0.16, -6, -3], [1.05, 0.14, -10, 4], [1.02, -0.08, 6, -2]],
  5: [[1.00, -0.16, -8, -3],[1.03, 0.18, 4, 3], [1.05, -0.12, 8, -3], [1.01, 0.00, 0, 0]],
};

function camaraPlanoSecuencia(n) {
  const acto = actoDeBeat(n);
  const idx = n - acto.inicio;
  const nodos = NODOS_CAMARA_ACTO[acto.id] || NODOS_CAMARA_ACTO[1];
  const a = nodos[idx] || nodos[0];
  const b = nodos[idx + 1] || nodos[nodos.length - 1];
  return { zoom: [a[0], b[0]], rot: [a[1], b[1]], pan: [[a[2], a[3]], [b[2], b[3]]] };
}

function crearCapaDom(padre, zIndex) {
  const d = document.createElement('div');
  Object.assign(d.style, {
    position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px',
    transformOrigin: '360px 560px', pointerEvents: 'none', zIndex: String(zIndex),
  });
  padre.appendChild(d);
  return d;
}

function asegurarMundoPersistente(papel) {
  if (papel._mundoHielo) return papel._mundoHielo;

  const fondoFluido = crearFondoPinturaFluida(papel.raiz, { zIndex: 5, veloTitular: true });
  const capaFondo = crearCapaDom(papel.raiz, 6);
  const capaMedio = crearCapaDom(papel.raiz, 7);
  const capaVecina = crearCapaDom(papel.raiz, 10);
  const capaFrente = crearCapaDom(papel.raiz, 14);
  const capaAvatar = crearCapaDom(papel.raiz, 19);

  // Trama sutil de líneas y anillos editoriales
  const lineas = Array.from({ length: 8 }, (_, i) =>
    `<line x1="${-240 + i * 156}" y1="1300" x2="${150 + i * 156}" y2="-40"/>`
  ).join('');
  const anillos = [[118, 300, 64], [602, 680, 82], [270, 960, 52]].map(([x, y, r], idx) =>
    `<g class="mp-anillo-${idx}" transform="translate(${x} ${y})" opacity="0.20">
      <circle class="mp-acento" cx="0" cy="0" r="${r}" fill="none" stroke="${C.azul}" stroke-width="5" stroke-dasharray="14 10"/>
      <circle cx="0" cy="0" r="${(r * 0.68).toFixed(1)}" fill="none" stroke="${C.tinta}" stroke-width="2.5" opacity="0.35"/>
    </g>`
  ).join('');
  const fondoObj = objeto(
    capaFondo,
    `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block"><g stroke="rgba(26,26,26,0.06)" stroke-width="2.5">${lineas}</g>${anillos}</svg>`,
    720, 1280, { sombra: 0 }
  );

  // Suelo editorial en capaMedio
  const suelo = objeto(
    capaMedio,
    `<svg width="660" height="140" viewBox="0 0 660 140" style="display:block">
      <ellipse cx="330" cy="112" rx="286" ry="22" fill="rgba(26,26,26,0.09)"/>
      <line x1="60" y1="108" x2="600" y2="108" stroke="rgba(26,26,26,0.16)" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 14"/>
    </svg>`,
    660, 140, { sombra: 0 }
  );
  suelo.poner({ x: 356, y: 786, op: 0.92 });

  // Cristales/motas de hielo flotantes continuas en capaFrente
  const motas = Array.from({ length: 6 }, (_, i) => {
    const tam = 14 + Math.round(hash01(51 + i * 13) * 8);
    const obj = objeto(
      capaFrente,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" style="display:block">
        <polygon class="mp-mota" points="12,2 21,12 12,22 3,12" fill="${i % 2 === 0 ? C.hielo : C.papel}" stroke="${C.tinta}" stroke-width="2.4"/>
      </svg>`,
      tam, tam, { sombra: 0 }
    );
    return { obj, idx: i, esHielo: i % 2 === 0 };
  });

  // Testigo permanente del concepto rector: Mini-candado helado + 3 puntos de progreso del acto (sup-der)
  const testigo = objeto(
    capaFrente,
    `<svg width="96" height="96" viewBox="0 0 96 96" style="display:block;overflow:visible">
      <rect x="10" y="10" width="76" height="62" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="mp-borde-acto" x="17" y="17" width="62" height="48" rx="9" fill="${C.hielo}" fill-opacity="0.35" stroke="${C.tinta}" stroke-width="3"/>
      <g class="mp-llave" transform="translate(48 41)">
        <circle cx="-8" cy="0" r="8.5" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
        <circle cx="-8" cy="0" r="3" fill="${C.papel}"/>
        <path d="M1 0 H17 M12 0 V6 M16 0 V5" fill="none" stroke="${C.tinta}" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      <g transform="translate(48 84)">
        ${Array.from({ length: 3 }, (_, k) =>
          `<circle class="mp-pt-${k}" cx="${(k - 1) * 16}" cy="0" r="4.5" fill="${C.papel}" stroke="${C.tinta}" stroke-width="2.2"/>`
        ).join('')}
      </g>
    </svg>`,
    96, 96, { sombra: 4 }
  );

  const avatar = crearAvatarAutorEstilizado(capaAvatar, C, { primerPlano: true });

  papel._mundoHielo = {
    fondoFluido, capaFondo, capaMedio, capaVecina, escenasVecinas: new Map(),
    capaFrente, capaAvatar, avatar, fondoObj, suelo, motas, testigo, ultimoActoId: null,
  };
  return papel._mundoHielo;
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

function actualizarMundoPersistente(papel, { n, tLocal, tBomba, esc, viaje }) {
  const mp = asegurarMundoPersistente(papel);
  const acto = actoDeBeat(n);
  const tActo = tiempoEnActo(n, tLocal);
  const idxActo = n - acto.inicio;

  if (viaje && viaje.modo !== 'quieto') {
    const col0 = FONDO_BEAT[viaje.desde];
    const col1 = FONDO_BEAT[viaje.hasta];
    if (col0 && col1 && col0 !== col1 && papel.raiz.firstElementChild) {
      papel.raiz.firstElementChild.style.background = mezclaColor(col0, col1, viaje.u);
    }
  }

  if (mp.ultimoActoId !== acto.id) {
    mp.ultimoActoId = acto.id;
    mp.fondoObj.el.querySelectorAll('.mp-acento').forEach((el) => el.setAttribute('stroke', acto.acento));
    const borde = mp.testigo.el.querySelector('.mp-borde-acto');
    if (borde) borde.setAttribute('fill', acto.acento);
  }

  const [mxA, myA] = POS_MUNDO[n] || [0, 0];
  mp.fondoFluido.actualizar({
    t: tActo,
    tLocal,
    tBomba,
    camMundoX: viaje ? viaje.camMundoX : mxA,
    camMundoY: viaje ? viaje.camMundoY : myA,
    zoomFondo: viaje ? viaje.zoomFondo : 1,
    colores: acto.manchas,
  });

  [[118, 300, 6], [602, 680, -5], [270, 960, 8]].forEach(([x, y, vel], idx) => {
    const g = mp.fondoObj.el.querySelector(`.mp-anillo-${idx}`);
    if (g) g.setAttribute('transform', `translate(${x} ${y}) rotate(${(tActo * vel).toFixed(2)})`);
  });

  mp.motas.forEach(({ obj, idx }) => {
    const sem = acto.id * 43 + idx * 31;
    const bx = 68 + hash01(sem + 1) * 568;
    const by = 360 + ((hash01(sem + 2) * 440 + tActo * (16 + idx * 4)) % 460);
    const ang = tActo * (20 + idx * 7) + hash01(sem + 3) * 180;
    obj.poner({ x: bx + Math.sin(tActo * 1.4 + idx) * 14, y: by, r: ang, op: 0.55 });
  });

  const dtB = Math.max(0, tLocal - tBomba);
  const pulso = tLocal >= tBomba ? 1 + 0.10 * Math.sin(dtB * 15) * Math.exp(-dtB * 4.0) : 1;
  mp.testigo.poner({
    x: 618,
    y: 276 + Math.sin(tActo * 1.8) * 3,
    s: 0.76 * pulso,
    r: Math.sin(tActo * 1.2) * 2.2,
    op: 0.96,
  });
  const llave = mp.testigo.el.querySelector('.mp-llave');
  if (llave) llave.setAttribute('transform', `translate(48 41) rotate(${(Math.sin(tActo * 2.1) * 14).toFixed(1)})`);

  for (let k = 0; k < 3; k += 1) {
    const pt = mp.testigo.el.querySelector(`.mp-pt-${k}`);
    if (!pt) continue;
    pt.setAttribute('fill', k <= idxActo ? acto.acento : C.papel);
    pt.setAttribute('r', k === idxActo ? '5.2' : '4.0');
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

  const cfg = COREOGRAFIA_AVATAR[n] || COREOGRAFIA_AVATAR[1];
  const xLado = (lado) => (lado === 'der' ? 644 : 76);
  let avX = xLado(cfg.lado);
  let avS = cfg.s;
  let caminando = 0;
  let inerciaViaje = 0;
  if (viaje && viaje.modo !== 'quieto') {
    const c0 = COREOGRAFIA_AVATAR[viaje.desde] || cfg;
    const c1 = COREOGRAFIA_AVATAR[viaje.hasta] || cfg;
    const x0 = xLado(c0.lado);
    const x1 = xLado(c1.lado);
    avX = mezcla(x0, x1, viaje.u);
    const pZ = viaje.tipo === 'zoomIn' ? 0.06 : viaje.tipo === 'zoomOut' ? -0.05 : 0.03;
    avS = mezcla(c0.s, c1.s, viaje.u) + Math.sin(viaje.u * Math.PI) * pZ;
    caminando = Math.abs(x1 - x0) > 40 ? Math.sin(viaje.u * Math.PI) * 0.65 : 0;
    inerciaViaje = Math.sin(viaje.u * Math.PI) * (viaje.vx !== 0 ? Math.sign(viaje.vx) : 0.4);
  }

  const durBeat = ANCLAS[idBeat(n)]?.duracion || 7;
  const pulsoAv = tLocal >= tBomba ? Math.exp(-Math.max(0, tLocal - tBomba) * 3.8) : 0;
  const senalar = lim(0.42 + 0.48 * tramo(tLocal, tBomba - 0.25, tBomba + 0.25, ease.out) - caminando * 0.35);
  const hablando = tLocal > 0.12 && tLocal < durBeat - 0.30 ? 0.85 : 0.1;

  mp.avatar.actualizar({
    x: avX,
    y: 852,
    s: avS * 0.78,
    t: tActo,
    dir: cfg.focoX >= avX ? 1 : -1,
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

export function poblarFondoPapel(capas, { semilla = 1, acento = C.azul } = {}) {
  const marcaFondo = objeto(
    capas.fondo,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4, 4, { sombra: 0 }
  );
  marcaFondo.poner({ x: 360, y: 640, op: 0.01 });

  const marcaMedio = objeto(
    capas.medio,
    `<svg width="4" height="4" viewBox="0 0 4 4" style="display:block"><circle cx="2" cy="2" r="1.5" fill="${acento}" opacity="0.01"/></svg>`,
    4, 4, { sombra: 0 }
  );
  marcaMedio.poner({ x: 360, y: 640, op: 0.01 });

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

function limpiarManchasBase(papel) {
  if (papel._limpioBase) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._limpioBase = true;
}

function resolverTBomba(A, n) {
  const B = BOMBAS[n];
  const raw = B && B.palabra ? buscarPalabra(A, B.palabra, A.duracion * 0.42, B.occ || 0) : A.duracion * 0.42;
  return lim(raw, 0.52, Math.max(0.8, A.duracion - 1.1));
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
    punch: [{ t: tBomba, amp: sacudidaFuerte ? 0.075 : 0.055 }],
    ...(sacudidaFuerte ? { sacudidas: [[tBomba, 0.12, 8]] } : {}),
  };

  return {
    id: idBeat(n),
    duracion: A.duracion,
    papel2d: true,
    actualizar(ctx, tLocal, progreso) {
      const papel = obtenerPapel(ctx);
      limpiarManchasBase(papel);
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
        const pBomba = lim(tBomba / Math.max(0.1, A.duracion), 0, 0.84);
        if (tBomba <= A.duracion * 0.85) {
          fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.06, color: C.blanco, intensidad: 0.30 });
        }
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
      transicionBeat(papel, progreso, A.duracion, { entra: null, sale: null });
    },
  };
}
