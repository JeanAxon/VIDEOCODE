// Fábrica y mundo visual Papel 2D Cinético — `transferencia_equivocada_v2`
// Estándar v4: Pintura fluida azul-verde (PALETAS_PINTURA_AZUL_VERDE), Plano Secuencia real, Avatar en primer plano.
import {
  objeto, crearPegatina, crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearAnillo, obtenerPapel, sfxEn, ease, tramo, mezcla, mezclaColor, lim, hash01, FUENTE, FUENTE_MONO,
  crearAvatarAutorEstilizado, crearPlanoSecuencia2D, PALETAS_PINTURA_AZUL_VERDE, crearFondoPinturaFluida,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from './anclasPalabras.js';
import { PAL } from './componentesBuzon.js';

export {
  objeto, crearPegatina, crearAnillo, sfxEn, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO, ANCLAS, PAL,
};

export const C = PAL;

export function hexNum(hex) {
  const h = String(hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return parseInt(full, 16) || 0;
}

/** 6 actos en gama pastel azul-verde llamativa (`PALETAS_PINTURA_AZUL_VERDE`). */
export const ACTOS = [
  { id: 1, inicio: 1, fin: 4, ...PALETAS_PINTURA_AZUL_VERDE[0] },
  { id: 2, inicio: 5, fin: 8, ...PALETAS_PINTURA_AZUL_VERDE[1] },
  { id: 3, inicio: 9, fin: 12, ...PALETAS_PINTURA_AZUL_VERDE[2] },
  { id: 4, inicio: 13, fin: 16, ...PALETAS_PINTURA_AZUL_VERDE[3] },
  { id: 5, inicio: 17, fin: 19, ...PALETAS_PINTURA_AZUL_VERDE[4] },
  { id: 6, inicio: 20, fin: 21, ...PALETAS_PINTURA_AZUL_VERDE[5] },
];

/** Coreografía estable por acto del Avatar en primer plano (máx 5 cambios de costado). */
const COREOGRAFIA_AVATAR = {
  1:  { lado: 'izq', focoX: 390, focoY: 540, modo: 'explica', s: 1.04 },
  2:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'duda',    s: 1.04 },
  3:  { lado: 'izq', focoX: 410, focoY: 530, modo: 'explica', s: 1.04 },
  4:  { lado: 'izq', focoX: 410, focoY: 530, modo: 'alerta',  s: 1.04 },
  5:  { lado: 'der', focoX: 330, focoY: 540, modo: 'alerta',  s: 1.04 },
  6:  { lado: 'der', focoX: 340, focoY: 550, modo: 'duda',    s: 1.04 },
  7:  { lado: 'der', focoX: 330, focoY: 545, modo: 'alerta',  s: 1.04 },
  8:  { lado: 'der', focoX: 340, focoY: 560, modo: 'duda',    s: 1.04 },
  9:  { lado: 'izq', focoX: 380, focoY: 540, modo: 'explica', s: 1.04 },
  10: { lado: 'izq', focoX: 390, focoY: 540, modo: 'duda',    s: 1.04 },
  11: { lado: 'izq', focoX: 360, focoY: 540, modo: 'saludo',  s: 1.12 },
  12: { lado: 'izq', focoX: 390, focoY: 540, modo: 'alerta',  s: 1.04 },
  13: { lado: 'der', focoX: 340, focoY: 530, modo: 'explica', s: 1.04 },
  14: { lado: 'der', focoX: 340, focoY: 535, modo: 'explica', s: 1.04 },
  15: { lado: 'der', focoX: 350, focoY: 540, modo: 'explica', s: 1.04 },
  16: { lado: 'der', focoX: 340, focoY: 530, modo: 'feliz',   s: 1.06 },
  17: { lado: 'izq', focoX: 380, focoY: 540, modo: 'feliz',   s: 1.04 },
  18: { lado: 'izq', focoX: 390, focoY: 530, modo: 'alerta',  s: 1.04 },
  19: { lado: 'izq', focoX: 380, focoY: 535, modo: 'explica', s: 1.04 },
  20: { lado: 'der', focoX: 340, focoY: 535, modo: 'explica', s: 1.04 },
  21: { lado: 'der', focoX: 350, focoY: 520, modo: 'saludo',  s: 1.12 },
};

const PLANO_SEC = crearPlanoSecuencia2D({ totalBeats: 21, durViajeMitad: 0.36 });
const DUR_VIAJE_MITAD = PLANO_SEC.durViajeMitad;
const POS_MUNDO = PLANO_SEC.posMundo;
const REGISTRO_BEATS = new Map();

export function actoDeBeat(n) {
  return ACTOS.find((a) => n >= a.inicio && n <= a.fin) || ACTOS[0];
}

export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: 21 }, (_, i) => [i + 1, actoDeBeat(i + 1).fondo])
);

const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

export function tiempoEnActo(n, tLocal) {
  const acto = actoDeBeat(n);
  let acum = 0;
  for (let i = acto.inicio; i < n; i += 1) {
    acum += ANCLAS[idBeat(i)]?.duracion || 6;
  }
  return acum + tLocal;
}

/** Bombas por beat (palabra literal en ANCLAS para sincronía precisa). */
export const BOMBAS = {
  1:  { texto: 'RESCATARLO',  fondo: PAL.verde,   color: PAL.blanco, fs: 62, palabra: 'rescatarlo',   occ: 0 },
  2:  { texto: 'ACREDITADA',  fondo: PAL.rojo,    color: PAL.blanco, fs: 60, palabra: 'acreditada',   occ: 0 },
  3:  { texto: 'OTRO BUZÓN',  fondo: PAL.ambar,   color: PAL.tinta,  fs: 62, palabra: 'edificio',     occ: 0 },
  4:  { texto: 'LA LLAVE',    fondo: PAL.oroRealce, color: PAL.tinta, fs: 68, palabra: 'llave',       occ: 0 },
  5:  { texto: 'PROHIBIDO',   fondo: PAL.rojo,    color: PAL.blanco, fs: 64, palabra: 'prohibido',    occ: 0 },
  6:  { texto: 'CIERRA',      fondo: PAL.rojo,    color: PAL.blanco, fs: 72, palabra: 'cierra',       occ: 0 },
  7:  { texto: 'DELITO',      fondo: PAL.rojo,    color: PAL.blanco, fs: 72, palabra: 'delito',       occ: 0 },
  8:  { texto: 'SEMANAS',     fondo: PAL.ambar,   color: PAL.tinta,  fs: 66, palabra: 'semanas',      occ: 0 },
  9:  { texto: 'NUNCA SOLO',  fondo: PAL.violeta, color: PAL.blanco, fs: 60, palabra: 'nunca',        occ: 0 },
  10: { texto: 'ATRAPADO',    fondo: PAL.rojo,    color: PAL.blanco, fs: 64, palabra: 'atrapado',     occ: 0 },
  11: { texto: 'COMPÁRTELO',  fondo: PAL.fbAzul,  color: PAL.blanco, fs: 56, palabra: 'compartela',   occ: 0 },
  12: { texto: 'EL RASTRO',   fondo: PAL.ambar,   color: PAL.tinta,  fs: 64, palabra: 'rastro',       occ: 0 },
  13: { texto: '24 HORAS',    fondo: PAL.verde,   color: PAL.blanco, fs: 68, palabra: 'veinticuatro', occ: 0 },
  14: { texto: 'EVIDENCIA',   fondo: PAL.azul,    color: PAL.blanco, fs: 64, palabra: 'evidencia',    occ: 0 },
  15: { texto: 'FOLIO HOY',   fondo: PAL.azul,    color: PAL.blanco, fs: 64, palabra: 'folio',        occ: 0 },
  16: { texto: 'ESCALA YA',   fondo: PAL.verde,   color: PAL.blanco, fs: 64, palabra: 'escala',       occ: 0 },
  17: { texto: '10 SEGUNDOS', fondo: PAL.verde,   color: PAL.blanco, fs: 58, palabra: 'diez',         occ: 0 },
  18: { texto: 'FRENA',       fondo: PAL.rojo,    color: PAL.blanco, fs: 74, palabra: 'frena',        occ: 0 },
  19: { texto: '$1 PRIMERO',  fondo: PAL.verde,   color: PAL.blanco, fs: 62, palabra: 'dolar',        occ: 0 },
  20: { texto: 'USA QR',      fondo: PAL.verde,   color: PAL.blanco, fs: 70, palabra: 'qr',           occ: 0 },
  21: { texto: '¿DEVUELVES?', fondo: PAL.verde,   color: PAL.blanco, fs: 58, palabra: 'devuelves',    occ: 0 },
};

export const TITULO = {
  1:  { texto: '¿SE PIERDE TU TRANSFERENCIA?', acento: 'TRANSFERENCIA?', color: PAL.verde },
  2:  { texto: 'OPERACIÓN YA ACREDITADA',     acento: 'ACREDITADA',     color: PAL.rojo },
  3:  { texto: 'EL BUZÓN DE OTRO EDIFICIO',   acento: 'BUZÓN',          color: PAL.ambar },
  4:  { texto: 'SOLO ÉL TIENE LA LLAVE',      acento: 'LLAVE',          color: PAL.oro },
  5:  { texto: 'PROHIBIDO METER LA MANO',     acento: 'PROHIBIDO',      color: PAL.rojo },
  6:  { texto: 'EL ERROR QUE CIERRA TODO',    acento: 'CIERRA',         color: PAL.rojo },
  7:  { texto: 'NO ES SUERTE, ES DELITO',     acento: 'DELITO',         color: PAL.rojo },
  8:  { texto: 'TUS RECIBOS NO ESPERAN',      acento: 'NO ESPERAN',     color: PAL.ambar },
  9:  { texto: 'EL PROTOCOLO QUE NO SE ACTIVA', acento: 'PROTOCOLO',    color: PAL.violeta },
  10: { texto: 'CUENTA FANTASMA VS. REAL',    acento: 'REAL',           color: PAL.rojo },
  11: { texto: 'PAUSA: COMPÁRTELO',           acento: 'COMPÁRTELO',     color: PAL.fbAzul },
  12: { texto: 'UN DÍGITO ENFRÍA EL RASTRO',  acento: 'UN DÍGITO',      color: PAL.rojo },
  13: { texto: 'RESCATE EN 24 HORAS',         acento: '24 HORAS',       color: PAL.verde },
  14: { texto: '1. GUARDA LA EVIDENCIA',      acento: 'EVIDENCIA',      color: PAL.azul },
  15: { texto: '2. FOLIO HOY + 3. ESCRITO',   acento: 'FOLIO HOY',      color: PAL.azul },
  16: { texto: '4. ESCALA SEGÚN TU PAÍS',     acento: 'TU PAÍS',        color: PAL.verde },
  17: { texto: 'DIEZ SEGUNDOS QUE TE SALVAN', acento: 'DIEZ SEGUNDOS',  color: PAL.verde },
  18: { texto: 'ESCUDO 1: VERIFICA EL NOMBRE', acento: 'NOMBRE',        color: PAL.rojo },
  19: { texto: 'ESCUDO 2: PRUEBA DEL DÓLAR',  acento: 'PRUEBA',         color: PAL.verde },
  20: { texto: 'ESCUDO 3: CONTACTOS Y QR',    acento: 'QR',             color: PAL.verde },
  21: { texto: 'GUARDA Y DECIDE',             acento: 'DECIDE',         color: PAL.verde },
};

export const TRANSICIONES = {};

const NODOS_CAMARA_ACTO = {
  1: [[1.0, -0.2, -8, 4], [1.03, 0.15, 4, -2], [1.05, -0.1, 10, 3], [1.02, 0.2, -4, -4], [1.05, -0.15, 6, 2]],
  2: [[1.0, 0.2, 8, -4], [1.04, -0.15, -4, 4], [1.06, 0.12, -10, -2], [1.03, -0.2, 6, 4], [1.05, 0.14, 10, -3]],
  3: [[1.0, -0.2, -8, 4], [1.03, 0.2, 6, -3], [1.05, -0.14, 10, 4], [1.02, 0.16, -6, -4], [1.04, -0.1, 4, 2]],
  4: [[1.0, 0.2, 8, 4], [1.04, -0.16, -6, -4], [1.06, 0.18, -10, 4], [1.03, -0.18, 6, -3], [1.05, 0.1, 10, 2]],
  5: [[1.0, -0.18, -8, -3], [1.04, 0.16, 2, 4], [1.05, -0.12, 8, -3], [1.02, 0.1, -4, 2]],
  6: [[1.0, 0.18, 8, -4], [1.03, -0.18, -6, 3], [1.01, 0.0, 0, 0]],
};

function camaraPlanoSecuencia(n) {
  const acto = actoDeBeat(n);
  const idx = n - acto.inicio;
  const nodos = NODOS_CAMARA_ACTO[acto.id] || NODOS_CAMARA_ACTO[1];
  const a = nodos[idx] || nodos[0];
  const b = nodos[idx + 1] || nodos[nodos.length - 1];
  return { zoom: [a[0], b[0]], rot: [a[1], b[1]], pan: [[a[2], a[3]], [b[2], b[3]]] };
}

function normPal(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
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
  return respaldo ?? Number(((A?.duracion || 6) * 0.45).toFixed(3));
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
  if (papel._mundoV2) return papel._mundoV2;

  const pintura = crearFondoPinturaFluida(papel.raiz, { zIndex: 5, veloTitular: true });
  const capaFondo = crearCapaDom(papel.raiz, 6);
  const capaMedio = crearCapaDom(papel.raiz, 7);
  const capaVecina = crearCapaDom(papel.raiz, 10);
  const capaFrente = crearCapaDom(papel.raiz, 14);
  const capaAvatar = crearCapaDom(papel.raiz, 19);

  const lineas = Array.from({ length: 8 }, (_, i) =>
    `<line x1="${-240 + i * 156}" y1="1300" x2="${150 + i * 156}" y2="-40"/>`
  ).join('');
  const anillos = [[118, 290, 68], [606, 680, 86], [270, 990, 56]].map(([x, y, r], idx) =>
    `<g class="mp-anillo-${idx}" transform="translate(${x} ${y})" opacity="0.22">
      <circle class="mp-acento" cx="0" cy="0" r="${r}" fill="none" stroke="${PAL.oro}" stroke-width="5" stroke-dasharray="14 10"/>
      <circle cx="0" cy="0" r="${(r * 0.68).toFixed(1)}" fill="none" stroke="${PAL.tinta}" stroke-width="2.5" opacity="0.35"/>
    </g>`
  ).join('');
  const fondoObj = objeto(
    capaFondo,
    `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block">
      <g stroke="rgba(26,26,26,0.065)" stroke-width="2.5">${lineas}</g>${anillos}
    </svg>`,
    720, 1280, { sombra: 0 }
  );

  const suelo = objeto(
    capaMedio,
    `<svg width="660" height="140" viewBox="0 0 660 140" style="display:block">
      <ellipse cx="330" cy="112" rx="290" ry="22" fill="rgba(26,26,26,0.09)"/>
      <line x1="60" y1="108" x2="600" y2="108" stroke="rgba(26,26,26,0.16)" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 14"/>
    </svg>`,
    660, 140, { sombra: 0 }
  );
  suelo.poner({ x: 356, y: 782, op: 0.92 });

  const motas = Array.from({ length: 6 }, (_, i) => {
    const tam = 10 + Math.round(hash01(89 + i * 13) * 8);
    const obj = objeto(
      capaFrente,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 20 20" style="display:block">
        <rect class="mp-mota-rect" x="3" y="3" width="14" height="14" rx="4" fill="${i % 2 === 0 ? PAL.oro : PAL.papel}" stroke="${PAL.tinta}" stroke-width="2.5"/>
      </svg>`,
      tam, tam, { sombra: 0 }
    );
    return { obj, idx: i, esAcento: i % 2 === 0 };
  });

  // Mini-buzón testigo permanente en zona segura sup-der (x: 618, y: 276)
  const testigo = objeto(
    capaFrente,
    `<svg width="96" height="96" viewBox="0 0 96 96" style="display:block;overflow:visible">
      <rect x="10" y="10" width="76" height="62" rx="14" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="4.5"/>
      <rect class="mp-borde-acto" x="17" y="17" width="62" height="48" rx="9" fill="${PAL.oro}" fill-opacity="0.22" stroke="${PAL.tinta}" stroke-width="3"/>
      <rect x="28" y="30" width="40" height="24" rx="5" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="3"/>
      <path d="M29 32 L48 44 L67 32" fill="none" stroke="${PAL.tinta}" stroke-width="3" stroke-linejoin="round"/>
      <g class="mp-puntos" transform="translate(48 84)">
        ${Array.from({ length: 5 }, (_, k) =>
          `<circle class="mp-pt-${k}" cx="${(k - 2) * 14}" cy="0" r="4.2" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="2.2"/>`
        ).join('')}
      </g>
    </svg>`,
    96, 96, { sombra: 4 }
  );

  const avatar = crearAvatarAutorEstilizado(capaAvatar, PAL, { primerPlano: true });
  papel._mundoV2 = {
    pintura, capaFondo, capaMedio, capaVecina, escenasVecinas: new Map(),
    capaFrente, capaAvatar, avatar, fondoObj, suelo, motas, testigo, ultimoActoId: null,
  };
  return papel._mundoV2;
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
  let zoomFondo = 1;
  let inerciaViaje = 0;
  if (viaje) {
    const [mx0, my0] = POS_MUNDO[viaje.desde] || [0, 0];
    const [mx1, my1] = POS_MUNDO[viaje.hasta] || [0, 0];
    camMundoX = mezcla(mx0, mx1, viaje.u);
    camMundoY = mezcla(my0, my1, viaje.u);
    zoomFondo = viaje.zoomFondo || 1;
    inerciaViaje = Math.sin(viaje.u * Math.PI) * (viaje.vx !== 0 ? Math.sign(viaje.vx) : 0.4);
    const col0 = FONDO_BEAT[viaje.desde];
    const col1 = FONDO_BEAT[viaje.hasta];
    if (col0 && col1 && col0 !== col1 && papel.raiz.firstElementChild) {
      papel.raiz.firstElementChild.style.background = mezclaColor(col0, col1, viaje.u);
    }
  }

  mp.pintura.actualizar({
    t: tActo, tLocal, tBomba, camMundoX, camMundoY, zoomFondo, colores: acto.manchas,
  });

  if (mp.ultimoActoId !== acto.id) {
    mp.ultimoActoId = acto.id;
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

  [[118, 290, 6], [606, 680, -5], [270, 990, 8]].forEach(([x, y, vel], idx) => {
    const g = mp.fondoObj.el.querySelector(`.mp-anillo-${idx}`);
    if (g) g.setAttribute('transform', `translate(${x} ${y}) rotate(${(tActo * vel).toFixed(2)})`);
  });

  mp.motas.forEach(({ obj, idx }) => {
    const baseSem = acto.id * 41 + idx * 29;
    const bx = 72 + hash01(baseSem + 1) * 560;
    const by = 360 + ((hash01(baseSem + 2) * 440 + tActo * (16 + idx * 4)) % 460);
    obj.poner({ x: bx + Math.sin(tActo * 1.4 + idx) * 14, y: by, r: tActo * (18 + idx * 7), op: 0.55 });
  });

  const dtB = Math.max(0, tLocal - tBomba);
  const pulso = tLocal >= tBomba ? 1 + 0.1 * Math.sin(dtB * 16) * Math.exp(-dtB * 4.0) : 1;
  mp.testigo.poner({ x: 618, y: 276 + Math.sin(tActo * 1.8) * 3, s: 0.76 * pulso, r: Math.sin(tActo * 1.2) * 2.2, op: 0.96 });
  for (let k = 0; k < 5; k += 1) {
    const pt = mp.testigo.el.querySelector(`.mp-pt-${k}`);
    if (!pt) continue;
    if (k >= totalActo) pt.style.display = 'none';
    else {
      pt.style.display = 'inline';
      pt.setAttribute('cx', ((k - (totalActo - 1) / 2) * 14).toFixed(1));
      pt.setAttribute('fill', k <= idxActo ? acto.acento : PAL.papel);
      pt.setAttribute('r', k === idxActo ? '5.0' : '3.8');
    }
  }

  if (esc && esc.capas) {
    mp.capaFondo.style.transformOrigin = esc.capas.fondo.style.transformOrigin;
    mp.capaFondo.style.transform = esc.capas.fondo.style.transform;
    mp.capaMedio.style.transformOrigin = esc.capas.medio.style.transformOrigin;
    mp.capaMedio.style.transform = esc.capas.medio.style.transform;
    mp.capaFrente.style.transformOrigin = esc.capas.frente.style.transformOrigin;
    mp.capaFrente.style.transform = esc.capas.frente.style.transform;
    mp.capaAvatar.style.transform = 'none';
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
    const pulsoZoom = viaje.tipo === 'zoomIn' ? 0.07 : viaje.tipo === 'zoomOut' ? -0.05 : 0.03;
    avS = mezcla(c0.s, c1.s, viaje.u) + Math.sin(viaje.u * Math.PI) * pulsoZoom;
    caminando = Math.abs(x1 - x0) > 40 ? Math.sin(viaje.u * Math.PI) * 0.65 : 0;
    if (Math.abs(x1 - x0) < 10 && viaje.vx !== 0) {
      avX -= Math.sin(viaje.u * Math.PI) * Math.sign(viaje.vx) * 20;
    }
  }

  const durBeat = ANCLAS[idBeat(n)]?.duracion || 6;
  const hablando = tLocal > 0.12 && tLocal < durBeat - 0.3 ? 0.85 : 0.1;
  mp.avatar.actualizar({
    x: avX, y: 976, s: avS * 1.08, t: tActo,
    dir: cfg.focoX >= avX ? 1 : -1,
    caminando,
    focoX: cfg.focoX, focoY: cfg.focoY,
    senalar: lim(0.42 + 0.5 * tramo(tLocal, tBomba - 0.25, tBomba + 0.25, ease.out) - caminando * 0.35),
    modo: cfg.modo,
    hablando,
    pulsoBomba: tLocal >= tBomba ? Math.exp(-Math.max(0, tLocal - tBomba) * 3.8) : 0,
    inerciaViaje,
    op: 1,
  });
}

/**
 * Helper de 4 capas por beat (asegura fondo, medio y frente activos sin monotonía).
 */
export function poblarDecorBeat(capas, { color = PAL.azul, x = 360, y = 570, radio = 210, semilla = 11 } = {}) {
  const tam = radio * 2 + 40;
  const marcaFondo = objeto(
    capas.fondo,
    `<svg width="4" height="4" viewBox="0 0 4 4"><circle cx="2" cy="2" r="1.5" fill="${color}" opacity="0.01"/></svg>`,
    4, 4, { sombra: 0 }
  );
  marcaFondo.poner({ x: 360, y: 640, op: 0.01 });

  const halo = objeto(
    capas.medio,
    `<svg viewBox="0 0 ${tam} ${tam}" width="${tam}" height="${tam}" style="display:block">
       <circle cx="${tam / 2}" cy="${tam / 2}" r="${radio}" fill="${color}" opacity="0.14"/>
       <circle cx="${tam / 2}" cy="${tam / 2}" r="${Math.round(radio * 0.82)}" fill="none" stroke="${color}" stroke-width="4.5" stroke-dasharray="18 14" opacity="0.45"/>
     </svg>`,
    tam, tam, { sombra: 0 }
  );

  const brillo = objeto(
    capas.frente,
    `<svg viewBox="0 0 44 44" width="44" height="44" style="display:block">
       <path d="M22 4 L26 18 L40 22 L26 26 L22 40 L18 26 L4 22 L18 18 Z" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="2.5"/>
     </svg>`,
    44, 44, { sombra: 0 }
  );

  return {
    actualizar(t, tb) {
      const pB = Math.exp(-Math.pow((t - (tb || 3)) / 0.35, 2));
      halo.poner({ x, y, s: 0.96 + 0.05 * Math.sin(t * 2.1) + pB * 0.12, r: t * 8, op: 0.85 });
      const bx = x + Math.cos(t * 1.3 + semilla) * (radio * 0.72);
      const by = y + Math.sin(t * 1.6 + semilla) * (radio * 0.45);
      brillo.poner({ x: bx, y: by, s: 0.5 + 0.35 * pB + 0.1 * Math.sin(t * 4), r: t * 40, op: 0.75 });
    },
  };
}

function personalizarFondo(papel) {
  if (papel._v2Fondo) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._v2Fondo = true;
}

function resolverTBomba(A, n) {
  const B = BOMBAS[n];
  const raw = B && B.palabra ? buscarPalabra(A, B.palabra, A.duracion * 0.45, B.occ || 0) : A.duracion * 0.45;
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
      if (fxImpacto && tBomba <= A.duracion * 0.84) {
        const pBomba = lim(tBomba / Math.max(0.1, A.duracion), 0, 0.94);
        fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.06, color: PAL.blanco, intensidad: 0.34 });
        fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.16, color: PAL.tinta });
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
