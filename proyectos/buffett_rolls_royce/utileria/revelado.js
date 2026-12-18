// Utilería compartida del proyecto `buffett_rolls_royce` — Concepto visual EL REVELADO.
// Paleta propia, tabla única TRANSICIONES (sin X5), fondo vivo de 4 capas y props SVG reutilizables.
// Todo 100 % determinista (sin Math.random / Date.now / performance.now).
import { C, objeto, crearPegatina, hash01, mezcla } from '@libreria/papel2d/index.js';

export const PALETA = {
  // Fondos por acto
  sepia: '#F3E2BC',
  rosa: '#F5CFC6',
  oliva: '#DDE8C4',
  azulClaro: '#CFE0F0',
  turquesa: '#CDEBE6',
  // Acentos
  tinta: '#1B1A17',
  rojo: '#C8372D',
  oro: '#D9A21B',
  verde: '#2E8B57',
  azulOscuro: '#264E86',
  amarillo: '#FFE14D',
  crema: '#FFF9EC',
  gris: '#8C949E',
  marron: '#7A5230',
  cafeClaro: '#C49A6C',
};

/**
 * Tabla única TRANSICIONES (21 beats, índice 0..20).
 * Reglas: beat 0 entra=null (portada limpia), salida[n] emparejada con entrada[n+1],
 * sin X5 y sin repetir dos tipos consecutivos.
 */
const PARES_TRANSICION = [
  { tipo: 'X1', color: PALETA.sepia, dir: 'der' },
  { tipo: 'X2', color: PALETA.crema },
  { tipo: 'X3', color: PALETA.rosa, dir: 'arriba' },
  { tipo: 'X4', color: PALETA.crema },
  { tipo: 'X1', color: PALETA.rosa, dir: 'izq' },
  { tipo: 'X6', color: PALETA.tinta, foco: [360, 560] },
  { tipo: 'X2', color: PALETA.crema },
  { tipo: 'X3', color: PALETA.oliva, dir: 'abajo' },
  { tipo: 'X4', color: PALETA.crema },
  { tipo: 'X1', color: PALETA.oliva, dir: 'der' },
  { tipo: 'X2', color: PALETA.crema },
  { tipo: 'X6', color: PALETA.tinta, foco: [360, 560] },
  { tipo: 'X3', color: PALETA.azulClaro, dir: 'izq' },
  { tipo: 'X4', color: PALETA.crema },
  { tipo: 'X1', color: PALETA.turquesa, dir: 'arriba' },
  { tipo: 'X2', color: PALETA.crema },
  { tipo: 'X3', color: PALETA.turquesa, dir: 'der' },
  { tipo: 'X4', color: PALETA.crema },
  { tipo: 'X1', color: PALETA.turquesa, dir: 'izq' },
  { tipo: 'X6', color: PALETA.tinta, foco: [360, 560] },
];

export function transicionBeatRevelado(numBeat1Based) {
  const idx = Math.max(0, numBeat1Based - 1);
  return {
    entra: idx === 0 ? null : PARES_TRANSICION[idx - 1],
    sale: idx < PARES_TRANSICION.length ? PARES_TRANSICION[idx] : { tipo: 'X6', color: PALETA.tinta, foco: [360, 560] },
  };
}

/**
 * Puebla las capas fondo, medio y frente con elementos vivos del cuarto oscuro ("EL REVELADO")
 * para garantizar 4 capas activas y cero congelamiento en cualquier beat.
 */
export function poblarFondoRevelado(capas, {
  semilla = 1,
  etiquetaEscena = '',
  contadorHabito = '',
  oscuro = false,
} = {}) {
  const { fondo, medio, frente } = capas;

  // 1. Fondo: patrón de puntos + marco de cuarto oscuro + motas flotantes continuas
  const trama = document.createElement('div');
  Object.assign(trama.style, {
    position: 'absolute',
    inset: '0px',
    backgroundImage: oscuro
      ? 'radial-gradient(rgba(255,225,77,0.12) 2px, transparent 2.5px)'
      : 'radial-gradient(rgba(27,26,23,0.10) 2px, transparent 2.5px)',
    backgroundSize: '26px 26px',
    pointerEvents: 'none',
  });
  fondo.appendChild(trama);

  const motas = [];
  for (let i = 0; i < 8; i++) {
    const r = 5 + Math.round(hash01(semilla * 31 + i * 7) * 7);
    const col = i % 3 === 0 ? PALETA.oro : (oscuro ? '#FFFFFF' : PALETA.tinta);
    const m = objeto(fondo, `<svg width="${r * 2}" height="${r * 2}" viewBox="0 0 ${r * 2} ${r * 2}"><circle cx="${r}" cy="${r}" r="${r - 1}" fill="${col}" opacity="${oscuro ? 0.25 : 0.14}"/></svg>`, r * 2, r * 2, { sombra: 0 });
    motas.push({
      el: m,
      x0: 60 + hash01(semilla * 13 + i * 5) * 600,
      y0: 120 + hash01(semilla * 17 + i * 11) * 760,
      vx: (hash01(semilla * 23 + i) - 0.5) * 18,
      vy: -10 - hash01(semilla * 29 + i) * 16,
      fase: hash01(semilla * 37 + i) * Math.PI * 2,
    });
  }

  // 2. Medio: esquinas de visor fotográfico (cuarto oscuro) dentro de zona segura
  const visor = objeto(medio, `
    <svg width="640" height="540" viewBox="0 0 640 540" style="overflow:visible">
      <path d="M12 48 V12 H48 M592 12 H628 V48 M12 492 V528 H48 M592 528 H628 V492"
        fill="none" stroke="${oscuro ? PALETA.oro : PALETA.tinta}" stroke-width="4" stroke-linecap="round" opacity="0.28"/>
    </svg>
  `, 640, 540, { sombra: 0 });
  visor.poner({ x: 360, y: 600, op: 0.9 });

  // 3. Frente: etiqueta de escena y/o contador de hábito (1/3, 2/3, 3/3) arriba del área héroe
  let badgeEscena = null;
  if (etiquetaEscena) {
    badgeEscena = crearPegatina(frente, { fs: 20, relleno: '5px 14px 6px', radio: 10, borde: 3 });
    badgeEscena.el.style.letterSpacing = '0.05em';
    badgeEscena.poner({
      texto: etiquetaEscena,
      fondo: PALETA.tinta,
      color: PALETA.crema,
      x: 185,
      y: 382,
      op: 0.94,
    });
  }

  let badgeHabito = null;
  if (contadorHabito) {
    badgeHabito = crearPegatina(frente, { fs: 24, relleno: '5px 14px 6px', radio: 10, borde: 3 });
    badgeHabito.el.style.letterSpacing = '0.05em';
    badgeHabito.poner({
      texto: contadorHabito,
      fondo: PALETA.amarillo,
      color: PALETA.tinta,
      x: 590,
      y: 382,
      op: 0.96,
    });
  }

  // Partícula sutil en frente para dar profundidad parallax
  const brilloFrente = objeto(frente, `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="${PALETA.oro}" opacity="0.55"/></svg>`, 24, 24, { sombra: 0 });

  return {
    actualizar(t) {
      const dxTrama = (t * 8) % 26;
      const dyTrama = (t * 5) % 26;
      trama.style.backgroundPosition = `${dxTrama.toFixed(1)}px ${dyTrama.toFixed(1)}px`;
      for (const m of motas) {
        const y = 120 + (((m.y0 - 120 + m.vy * t) % 760 + 760) % 760);
        const x = m.x0 + Math.sin(t * 1.4 + m.fase) * 14 + m.vx * 0.25 * t;
        m.el.poner({ x, y, s: 0.85 + 0.25 * Math.sin(t * 2 + m.fase) });
      }
      visor.poner({ x: 360 + Math.sin(t * 0.7) * 3, y: 600 + Math.cos(t * 0.6) * 2 });
      brilloFrente.poner({
        x: 618 + Math.sin(t * 1.3 + semilla) * 8,
        y: 820 + Math.cos(t * 1.1 + semilla) * 10,
        r: t * 28,
        s: 0.8 + 0.25 * Math.sin(t * 3 + semilla),
      });
    },
  };
}

/**
 * Icono fijo de cada hábito:
 * - 'trabaja': engranaje con moneda
 * - 'ahorra': alcancía
 * - 'mide': lupa sobre libreta
 */
export function crearIconoHabito(padre, tipo = 'trabaja', { tam = 140 } = {}) {
  let svg = '';
  if (tipo === 'trabaja') {
    svg = `
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r="62" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <path d="M70 24 L78 34 L91 31 L93 44 L106 49 L101 61 L111 70 L101 79 L106 91 L93 96 L91 109 L78 106 L70 116 L62 106 L49 109 L47 96 L34 91 L39 79 L29 70 L39 61 L34 49 L47 44 L49 31 L62 34 Z"
          fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <circle cx="70" cy="70" r="24" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <text x="70" y="79" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="28" fill="#FFFFFF">$</text>
      </svg>`;
  } else if (tipo === 'ahorra') {
    svg = `
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r="62" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <ellipse cx="70" cy="76" rx="38" ry="28" fill="${PALETA.rosa}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <rect x="98" y="68" width="14" height="16" rx="6" fill="${PALETA.rosa}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="48" y="96" width="10" height="14" rx="3" fill="${PALETA.rosa}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="78" y="96" width="10" height="14" rx="3" fill="${PALETA.rosa}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <path d="M56 54 H82" stroke="${PALETA.tinta}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="70" cy="37" r="11" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="88" cy="68" r="3.5" fill="${PALETA.tinta}"/>
      </svg>`;
  } else {
    svg = `
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r="62" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <rect x="34" y="34" width="52" height="68" rx="6" fill="#FFFFFF" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <line x1="44" y1="50" x2="76" y2="50" stroke="${PALETA.azulOscuro}" stroke-width="4" stroke-linecap="round"/>
        <line x1="44" y1="64" x2="74" y2="64" stroke="${PALETA.verde}" stroke-width="4" stroke-linecap="round"/>
        <line x1="44" y1="78" x2="68" y2="78" stroke="${PALETA.rojo}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="84" cy="78" r="20" fill="${PALETA.azulClaro}" fill-opacity="0.7" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <line x1="98" y1="92" x2="114" y2="108" stroke="${PALETA.tinta}" stroke-width="7" stroke-linecap="round"/>
      </svg>`;
  }
  const obj = objeto(padre, svg, 140, 140, { sombra: 6 });
  if (tam !== 140) {
    const s0 = tam / 140;
    const origPoner = obj.poner.bind(obj);
    obj.poner = (opts = {}) => origPoner({ ...opts, s: (opts.s ?? 1) * s0 });
  }
  return obj;
}

/**
 * Coche clásico genérico de 1928 (sin emblemas ni figura de capó).
 */
export function crearCocheClasico(padre, { gris = false, polvo = true } = {}) {
  const cuerpo = gris ? '#A4ABB5' : '#2E4057';
  const techo = gris ? '#848B95' : '#1E2A3A';
  const detalle = gris ? '#C3C8CE' : PALETA.oro;
  const html = `
    <svg width="380" height="210" viewBox="0 0 380 210" style="overflow:visible">
      <ellipse cx="190" cy="186" rx="158" ry="14" fill="rgba(27,26,23,0.18)"/>
      <!-- Carrocería trasera / cabina -->
      <path d="M56 142 L68 58 Q72 44 88 44 H206 Q220 44 224 58 L236 142 Z"
        fill="${techo}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <!-- Ventanas -->
      <rect x="82" y="60" width="56" height="44" rx="6" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <rect x="152" y="60" width="56" height="44" rx="6" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <!-- Capó largo delantero -->
      <path d="M226 86 H328 Q340 86 342 98 L346 142 H226 Z"
        fill="${cuerpo}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <!-- Parrilla delantera genérica (sin logo) -->
      <rect x="330" y="90" width="16" height="50" rx="4" fill="${detalle}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <line x1="244" y1="102" x2="314" y2="102" stroke="${detalle}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="244" y1="114" x2="314" y2="114" stroke="${detalle}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Guardabarros -->
      <path d="M36 154 Q42 114 96 114 Q146 114 152 154 H238 Q244 114 294 114 Q344 114 352 154 Z"
        fill="${cuerpo}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <!-- Faro -->
      <circle cx="348" cy="112" r="11" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <!-- Rueda trasera -->
      <circle cx="96" cy="154" r="34" fill="${PALETA.tinta}"/>
      <circle cx="96" cy="154" r="19" fill="${detalle}" stroke="${PALETA.tinta}" stroke-width="3"/>
      <circle cx="96" cy="154" r="7" fill="${PALETA.tinta}"/>
      <!-- Rueda delantera -->
      <circle cx="294" cy="154" r="34" fill="${PALETA.tinta}"/>
      <circle cx="294" cy="154" r="19" fill="${detalle}" stroke="${PALETA.tinta}" stroke-width="3"/>
      <circle cx="294" cy="154" r="7" fill="${PALETA.tinta}"/>
      ${polvo ? '<circle cx="62" cy="130" r="5" fill="#C49A6C" opacity="0.55"/><circle cx="270" cy="96" r="4" fill="#C49A6C" opacity="0.55"/>' : ''}
    </svg>
  `;
  return objeto(padre, html, 380, 210, { sombra: 6 });
}

/**
 * Casa pequeña genérica (reutilizada exactamente igual en beats 5, 9 y 10).
 */
export function crearCasaNormal(padre) {
  const html = `
    <svg width="260" height="220" viewBox="0 0 260 220" style="overflow:visible">
      <ellipse cx="130" cy="204" rx="108" ry="12" fill="rgba(27,26,23,0.16)"/>
      <!-- Base -->
      <rect x="42" y="96" width="176" height="104" rx="6" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
      <!-- Tejado -->
      <polygon points="22,102 130,26 238,102" fill="${PALETA.marron}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <!-- Chimenea -->
      <rect x="168" y="38" width="24" height="40" rx="3" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <!-- Puerta -->
      <rect x="112" y="132" width="36" height="68" rx="4" fill="${PALETA.cafeClaro}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
      <circle cx="140" cy="168" r="3.5" fill="${PALETA.tinta}"/>
      <!-- Ventanas -->
      <rect x="58" y="122" width="36" height="36" rx="4" fill="${PALETA.azulClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <line x1="76" y1="122" x2="76" y2="158" stroke="${PALETA.tinta}" stroke-width="3"/>
      <line x1="58" y1="140" x2="94" y2="140" stroke="${PALETA.tinta}" stroke-width="3"/>
      <rect x="166" y="122" width="36" height="36" rx="4" fill="${PALETA.azulClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <line x1="184" y1="122" x2="184" y2="158" stroke="${PALETA.tinta}" stroke-width="3"/>
      <line x1="166" y1="140" x2="202" y2="140" stroke="${PALETA.tinta}" stroke-width="3"/>
    </svg>
  `;
  return objeto(padre, html, 260, 220, { sombra: 6 });
}

/**
 * Bolsa de papel genérica (sin marcas, reutilizada en beats 7, 9 y 11).
 */
export function crearBolsaPapel(padre) {
  const html = `
    <svg width="160" height="190" viewBox="0 0 160 190" style="overflow:visible">
      <ellipse cx="80" cy="178" rx="54" ry="9" fill="rgba(27,26,23,0.16)"/>
      <path d="M34 52 L126 52 L134 172 L26 172 Z" fill="${PALETA.cafeClaro}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="34,52 48,30 62,52 78,30 94,52 110,30 126,52" fill="#D4B084" stroke="${PALETA.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <line x1="52" y1="90" x2="108" y2="90" stroke="${PALETA.marron}" stroke-width="4" stroke-linecap="round"/>
      <line x1="58" y1="108" x2="102" y2="108" stroke="${PALETA.marron}" stroke-width="4" stroke-linecap="round"/>
    </svg>
  `;
  return objeto(padre, html, 160, 190, { sombra: 5 });
}

/**
 * Libreta de cuentas con columnas simples (reutilizada en beats 8, 9, 13, 14, 20, 21).
 */
export function crearLibretaCuentas(padre, { conLapiz = true } = {}) {
  const html = `
    <svg width="200" height="240" viewBox="0 0 200 240" style="overflow:visible">
      <rect x="26" y="20" width="144" height="196" rx="10" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
      <rect x="26" y="20" width="24" height="196" rx="6" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
      <text x="108" y="54" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="16" fill="${PALETA.tinta}">CUENTAS</text>
      <line x1="60" y1="68" x2="156" y2="68" stroke="${PALETA.tinta}" stroke-width="3"/>
      <line x1="108" y1="74" x2="108" y2="196" stroke="${PALETA.tinta}" stroke-width="2.5" stroke-dasharray="5 5"/>
      <line x1="64" y1="92" x2="98" y2="92" stroke="${PALETA.verde}" stroke-width="5" stroke-linecap="round"/>
      <line x1="118" y1="92" x2="150" y2="92" stroke="${PALETA.rojo}" stroke-width="5" stroke-linecap="round"/>
      <line x1="64" y1="120" x2="96" y2="120" stroke="${PALETA.verde}" stroke-width="5" stroke-linecap="round"/>
      <line x1="118" y1="120" x2="142" y2="120" stroke="${PALETA.rojo}" stroke-width="5" stroke-linecap="round"/>
      <line x1="64" y1="148" x2="100" y2="148" stroke="${PALETA.verde}" stroke-width="5" stroke-linecap="round"/>
      <line x1="118" y1="148" x2="146" y2="148" stroke="${PALETA.rojo}" stroke-width="5" stroke-linecap="round"/>
      <line x1="64" y1="176" x2="94" y2="176" stroke="${PALETA.verde}" stroke-width="5" stroke-linecap="round"/>
      ${conLapiz ? `
      <g transform="translate(148, 128) rotate(22)">
        <rect x="0" y="0" width="14" height="82" rx="3" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <polygon points="0,82 14,82 7,96" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="3"/>
      </g>` : ''}
    </svg>
  `;
  return objeto(padre, html, 200, 240, { sombra: 6 });
}

/**
 * Siluetas SVG de personajes: espectador (con venda), Buffett (abrigo mapache, sombrero, puro apagado), Danly (gorra chófer).
 */
export function crearSiluetaPersonaje(padre, { tipo = 'espectador' } = {}) {
  let svg = '';
  if (tipo === 'espectador') {
    svg = `
      <svg width="200" height="270" viewBox="0 0 200 270" style="overflow:visible">
        <ellipse cx="100" cy="258" rx="68" ry="10" fill="rgba(27,26,23,0.18)"/>
        <path d="M36 254 C36 164 62 144 100 144 C138 144 164 164 164 254 Z" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <circle cx="100" cy="86" r="46" fill="#E8C39E" stroke="${PALETA.tinta}" stroke-width="5"/>
        <path d="M56 76 C60 40 140 40 144 76 Z" fill="${PALETA.tinta}"/>
        <path d="M84 110 Q100 102 116 110" fill="none" stroke="${PALETA.tinta}" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  } else if (tipo === 'buffett') {
    svg = `
      <svg width="220" height="290" viewBox="0 0 220 290" style="overflow:visible">
        <ellipse cx="110" cy="276" rx="74" ry="10" fill="rgba(27,26,23,0.18)"/>
        <!-- Abrigo amplio de mapache -->
        <path d="M34 270 L52 144 Q110 128 168 144 L186 270 Z" fill="${PALETA.marron}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M62 150 Q110 176 158 150" fill="none" stroke="${PALETA.cafeClaro}" stroke-width="10" stroke-linecap="round"/>
        <!-- Cabeza + sombrero -->
        <circle cx="110" cy="94" r="38" fill="#E8C39E" stroke="${PALETA.tinta}" stroke-width="5"/>
        <ellipse cx="110" cy="64" rx="52" ry="10" fill="${PALETA.tinta}"/>
        <rect x="76" y="28" width="68" height="36" rx="8" fill="${PALETA.tinta}"/>
        <rect x="76" y="54" width="68" height="8" fill="${PALETA.oro}"/>
        <!-- Ojos mirando al dinero -->
        <circle cx="96" cy="92" r="4.5" fill="${PALETA.tinta}"/>
        <circle cx="124" cy="92" r="4.5" fill="${PALETA.tinta}"/>
        <!-- Puro apagado -->
        <rect x="122" y="108" width="32" height="8" rx="3" fill="#6E4726" stroke="${PALETA.tinta}" stroke-width="3" transform="rotate(10 122 108)"/>
      </svg>`;
  } else {
    // danly chófer
    svg = `
      <svg width="200" height="280" viewBox="0 0 200 280" style="overflow:visible">
        <ellipse cx="100" cy="268" rx="64" ry="10" fill="rgba(27,26,23,0.18)"/>
        <path d="M40 264 L54 146 Q100 134 146 146 L160 264 Z" fill="#2B3440" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="88,146 112,146 100,194" fill="#FFFFFF" stroke="${PALETA.tinta}" stroke-width="3"/>
        <circle cx="100" cy="94" r="36" fill="#E8C39E" stroke="${PALETA.tinta}" stroke-width="5"/>
        <!-- Gorra de chófer -->
        <path d="M62 72 Q100 44 138 72 Z" fill="#2B3440" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <rect x="64" y="68" width="76" height="10" rx="4" fill="${PALETA.tinta}"/>
        <circle cx="88" cy="94" r="4" fill="${PALETA.tinta}"/>
        <circle cx="112" cy="94" r="4" fill="${PALETA.tinta}"/>
      </svg>`;
  }
  return objeto(padre, svg, tipo === 'buffett' ? 220 : 200, tipo === 'buffett' ? 290 : 280, { sombra: 6 });
}

/**
 * Venda rectangular oscura para los ojos (beat 01).
 */
export function crearVenda(padre) {
  return objeto(padre, `
    <svg width="130" height="36" viewBox="0 0 130 36">
      <rect x="3" y="3" width="124" height="30" rx="8" fill="${PALETA.tinta}" stroke="#FFFFFF" stroke-width="3"/>
      <line x1="18" y1="18" x2="112" y2="18" stroke="${PALETA.rojo}" stroke-width="4" stroke-dasharray="10 6"/>
    </svg>
  `, 130, 36, { sombra: 4 });
}

/**
 * Sello rectangular o circular SVG limpio.
 */
export function crearSelloTexto(padre, { texto = 'CIEGO', color = PALETA.rojo, ancho = 240, alto = 76 } = {}) {
  return objeto(padre, `
    <svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">
      <rect x="5" y="5" width="${ancho - 10}" height="${alto - 10}" rx="14" fill="rgba(255,249,236,0.94)" stroke="${color}" stroke-width="6"/>
      <text x="${ancho / 2}" y="${alto * 0.65}" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="${Math.round(alto * 0.48)}" fill="${color}">${texto}</text>
    </svg>
  `, ancho, alto, { sombra: 4 });
}

/**
 * Billete SVG simple con '$'.
 */
export function crearBilleteSimple(padre, { color = PALETA.verde } = {}) {
  return objeto(padre, `
    <svg width="110" height="58" viewBox="0 0 110 58">
      <rect x="3" y="3" width="104" height="52" rx="8" fill="${color}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <rect x="11" y="11" width="88" height="36" rx="4" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="6 4"/>
      <circle cx="55" cy="29" r="13" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3"/>
      <text x="55" y="35" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="20" fill="${PALETA.tinta}">$</text>
    </svg>
  `, 110, 58, { sombra: 3 });
}

/**
 * Moneda SVG simple con '$'.
 */
export function crearMonedaSimple(padre) {
  return objeto(padre, `
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r="22" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <circle cx="26" cy="26" r="15" fill="none" stroke="#FFF9EC" stroke-width="2.5"/>
      <text x="26" y="33" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="20" fill="${PALETA.tinta}">$</text>
    </svg>
  `, 52, 52, { sombra: 3 });
}

/**
 * Círculo rojo marcador para el giro del beat 9.
 */
export function crearCirculoRojo(padre, radio = 76) {
  const d = radio * 2 + 16;
  return objeto(padre, `
    <svg width="${d}" height="${d}" viewBox="0 0 ${d} ${d}">
      <circle cx="${d / 2}" cy="${d / 2}" r="${radio}" fill="none" stroke="${PALETA.rojo}" stroke-width="7" stroke-dasharray="14 6"/>
    </svg>
  `, d, d, { sombra: 0 });
}

/**
 * Placa/etiqueta legible (cifras ≥ 54 px si es cifra principal, alto contraste y letter-spacing).
 */
export function crearPlacaCifra(padre, {
  texto = '$350',
  fondo = PALETA.amarillo,
  color = PALETA.tinta,
  fs = 58,
  relleno = '8px 22px 10px',
} = {}) {
  const fondoFinal = fondo === PALETA.oro && color === PALETA.tinta ? PALETA.amarillo : fondo;
  const p = crearPegatina(padre, { fs, relleno, radio: 16, borde: 5 });
  p.el.style.letterSpacing = '0.05em';
  p._cfg = { texto, fondo: fondoFinal, color };
  return {
    el: p,
    poner(opts = {}) {
      const fOpt = opts.fondo === PALETA.oro && (opts.color || color) === PALETA.tinta ? PALETA.amarillo : opts.fondo;
      p.poner({ ...p._cfg, ...opts, ...(fOpt ? { fondo: fOpt } : {}) });
    },
  };
}

/**
 * Persona genérica (vendedor o cliente) para escenas de compra/alquiler.
 */
export function crearPersona(padre, { camisa = PALETA.verde, gorra = false } = {}) {
  return objeto(padre, `
    <svg width="160" height="230" viewBox="0 0 160 230" style="overflow:visible">
      <ellipse cx="80" cy="218" rx="50" ry="8" fill="rgba(27,26,23,0.16)"/>
      <path d="M30 214 C30 140 52 126 80 126 C108 126 130 140 130 214 Z" fill="${camisa}" stroke="${PALETA.tinta}" stroke-width="5"/>
      <circle cx="80" cy="78" r="34" fill="#E8C39E" stroke="${PALETA.tinta}" stroke-width="5"/>
      ${gorra
        ? `<path d="M46 60 Q80 34 114 60 Z" fill="${PALETA.marron}" stroke="${PALETA.tinta}" stroke-width="4"/>
           <rect x="48" y="56" width="68" height="8" rx="4" fill="${PALETA.tinta}"/>`
        : `<path d="M48 68 C52 40 108 40 112 68 Z" fill="${PALETA.tinta}"/>`
      }
      <circle cx="69" cy="78" r="3.5" fill="${PALETA.tinta}"/>
      <circle cx="91" cy="78" r="3.5" fill="${PALETA.tinta}"/>
      <path d="M70 94 Q80 100 90 94" fill="none" stroke="${PALETA.tinta}" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
  `, 160, 230, { sombra: 5 });
}

/**
 * Llave dorada de coche/casa.
 */
export function crearLlave(padre) {
  return objeto(padre, `
    <svg width="86" height="44" viewBox="0 0 86 44">
      <circle cx="20" cy="22" r="14" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <circle cx="20" cy="22" r="5" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="2.5"/>
      <rect x="32" y="17" width="46" height="10" rx="4" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="4"/>
      <rect x="60" y="25" width="7" height="11" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3"/>
      <rect x="70" y="25" width="7" height="8" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3"/>
    </svg>
  `, 86, 44, { sombra: 3 });
}
