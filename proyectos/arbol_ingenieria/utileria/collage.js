// Utileria de COLLAGE DE PAPEL RECORTADO para «Un solo árbol frente a la mejor ingeniería humana».
// Concepto nuevo: diorama de papel con formas planas, sombras duras desplazadas y un personaje
// recortado que recorre el paisaje. Determinista al 100 %.
import { objeto, FUENTE, FUENTE_MONO } from '@libreria/papel2d/index.js';

export const PALETA_COLLAGE = {
  fondo: '#D8C7A5',
  fondoCielo: '#C9D3C6',
  fondoCierre: '#E4D8BE',
  crema: '#F4EBD8',
  tinta: '#22201B',
  verde: '#3F6B4A',
  verdeClaro: '#7FA382',
  verdeOscuro: '#2C4E36',
  azul: '#3B6480',
  azulClaro: '#7E9DB3',
  amarillo: '#D9A73B',
  tomate: '#B84A2F',
  rosa: '#C98A7B',
  kraftOscuro: '#B09A70',
};

const SOMBRA = '#2A2116';

/** Forma de papel: copia desplazada (sombra dura) + forma de color con contorno de tinta. */
const papel = (forma, color, { dx = 7, dy = 9, op = 0.22 } = {}) =>
  `<g transform="translate(${dx},${dy})" opacity="${op}">${forma(SOMBRA)}</g><g stroke="${PALETA_COLLAGE.tinta}" stroke-width="3.2" stroke-linejoin="round">${forma(color)}</g>`;

// ---------------------------------------------------------------------------
// Plano continuo: el mismo árbol cruza los 20 beats; el último vuelve al inicio.
// ---------------------------------------------------------------------------
// Ruta paramétrica cerrada de 20 beats: cada beat tiene un encuadre distinto y el
// beat 20 termina exactamente donde empieza el 1 (bucle del plano secuencia).
export const TOTAL_BEATS = 20;

export function arbolContinuo(indice, progreso) {
  const t = ((((indice % TOTAL_BEATS) + progreso) % TOTAL_BEATS)) / TOTAL_BEATS;
  const a = 2 * Math.PI * t;
  return {
    x: 360 + 168 * Math.sin(a),
    y: 690 + 118 * Math.cos(2 * a),
    s: 0.98 + 0.22 * (0.5 + 0.5 * Math.sin(a + 1.2)),
  };
}

// ---------------------------------------------------------------------------
// Fondo: mesa de papel kraft con fibras, esquinas rasgadas y cinta adhesiva.
// ---------------------------------------------------------------------------
export function crearFondoCollage(padre, { tinte = 'kraft' } = {}) {
  const base = tinte === 'cielo' ? PALETA_COLLAGE.fondoCielo : tinte === 'cierre' ? PALETA_COLLAGE.fondoCierre : PALETA_COLLAGE.fondo;
  const fibras = Array.from({ length: 26 }, (_, i) => {
    const y = (i * 47 + 23) % 1280;
    const x = (i * 89 + 11) % 620;
    const larg = 40 + (i % 5) * 22;
    return `<line x1="${x}" y1="${y}" x2="${x + larg}" y2="${y + (i % 3) - 1}" stroke="rgba(42,33,22,0.10)" stroke-width="1.4"/>`;
  }).join('');
  const rasgado = (arriba) => {
    const puntos = Array.from({ length: 13 }, (_, i) => `${i * 60},${(arriba ? 0 : 1280) + (i % 2 ? (arriba ? 16 : -16) : (arriba ? 4 : -4))}`).join(' ');
    return `<polygon points="${arriba ? '0,0 ' : '0,1280 '}${puntos} ${arriba ? '720,0' : '720,1280'}" fill="${PALETA_COLLAGE.crema}" opacity="0.6"/>`;
  };
  const html = `
    <div style="width:720px;height:1280px;position:relative;overflow:hidden;background:${base};">
      <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(42,33,22,0.10) 1px,transparent 1.4px);background-size:20px 20px;opacity:0.45;"></div>
      <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;">
        <defs>
          <pattern id="trama-rayado" width="9" height="9" patternTransform="rotate(38)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="9" stroke="rgba(42,33,22,0.20)" stroke-width="1.3"/>
          </pattern>
          <pattern id="trama-cruzada" width="11" height="11" patternTransform="rotate(-24)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="11" stroke="rgba(42,33,22,0.10)" stroke-width="1"/>
          </pattern>
          <pattern id="trama-puntos" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.3" fill="rgba(42,33,22,0.22)"/>
            <circle cx="11" cy="10" r="1" fill="rgba(42,33,22,0.18)"/>
          </pattern>
        </defs>
        <rect width="720" height="1280" fill="url(#trama-rayado)"/>
        <rect width="720" height="1280" fill="url(#trama-cruzada)"/>
        <rect width="720" height="1280" fill="url(#trama-puntos)"/>
        ${fibras}${rasgado(true)}${rasgado(false)}
      </svg>
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(42,33,22,0.06) 0%,rgba(42,33,22,0) 30%,rgba(42,33,22,0) 70%,rgba(42,33,22,0.08) 100%);"></div>
    </div>`;
  return objeto(padre, html, 720, 1280, { sombra: 0 });
}

// ---------------------------------------------------------------------------
// Árbol de papel recortado: tronco y copa en capas con sombra dura.
// ---------------------------------------------------------------------------
export function crearArbolCollage(padre, { prefijo = 'ap', acento = null } = {}) {
  const copa = (cx, cy, r, color) =>
    papel((c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`, color, { dx: 6, dy: 8, op: 0.2 });
  const html = `
    <svg viewBox="0 0 520 480" width="520" height="480" style="overflow:visible;">
      <!-- tronco -->
      ${papel((c) => `<path d="M238,470 L238,300 C238,270 226,250 214,232 L246,214 C262,238 268,262 268,296 L268,470 Z" fill="${c}"/>`, '#6B4F33')}
      ${papel((c) => `<path d="M248,300 C230,286 210,276 188,272 M252,330 C270,318 292,312 314,310" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`, '#6B4F33', { dx: 4, dy: 5 })}
      <!-- copa en 3 capas -->
      ${copa(200, 170, 92, PALETA_COLLAGE.verdeClaro)}
      ${copa(292, 150, 84, acento || PALETA_COLLAGE.verde)}
      ${copa(258, 220, 76, PALETA_COLLAGE.verdeOscuro)}
      ${copa(322, 214, 58, PALETA_COLLAGE.verdeClaro)}
      <!-- hojas sueltas -->
      ${Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.9;
        const x = (256 + 150 * Math.cos(a)).toFixed(1);
        const y = (180 + 120 * Math.sin(a)).toFixed(1);
        return papel((c) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" transform="rotate(${(i * 37) % 180} ${x} ${y})" fill="${c}"/>`, i % 2 ? PALETA_COLLAGE.verdeClaro : PALETA_COLLAGE.verde, { dx: 4, dy: 5, op: 0.18 });
      }).join('')}
      <!-- línea de horizonte -->
      <line x1="30" y1="470" x2="490" y2="470" stroke="${PALETA_COLLAGE.tinta}" stroke-width="3" stroke-dasharray="2 10" opacity="0.5"/>
    </svg>`;
  const obj = objeto(padre, html, 520, 480, { sombra: 0 });
  const copas = Array.from(obj.el.querySelectorAll('circle'));
  return {
    ...obj,
    respirar(q = 0) {
      copas.forEach((c, i) => {
        const base = Number(c.getAttribute('data-r') || c.getAttribute('r'));
        if (!c.getAttribute('data-r')) c.setAttribute('data-r', base);
        c.setAttribute('r', (base * (1 + 0.03 * q * (i % 2 ? -1 : 1))).toFixed(1));
      });
    },
    balancear(q = 0.5) {
      copas.forEach((c, i) => { c.style.opacity = String(0.75 + 0.25 * Math.sin(q * 6.28 + i)); });
    },
  };
}

// ---------------------------------------------------------------------------
// Personaje recortado (explorador de papel) con poses simples.
// ---------------------------------------------------------------------------
export function crearPersonajeCollage(padre, { prefijo = 'pj', color = PALETA_COLLAGE.tomate } = {}) {
  const html = `
    <svg viewBox="0 0 160 260" width="160" height="260" style="overflow:visible;">
      <g id="${prefijo}-raiz">
        ${papel((c) => `<rect x="60" y="150" width="18" height="76" rx="8" fill="${c}"/><rect x="86" y="150" width="18" height="76" rx="8" fill="${c}"/>`, PALETA_COLLAGE.tinta, { dx: 5, dy: 6 })}
        ${papel((c) => `<path d="M52,96 L112,96 L120,160 L44,160 Z" fill="${c}"/>`, color, { dx: 5, dy: 6 })}
        ${papel((c) => `<rect x="50" y="88" width="64" height="14" rx="7" fill="${c}"/>`, PALETA_COLLAGE.crema, { dx: 4, dy: 5 })}
        ${papel((c) => `<circle cx="82" cy="58" r="30" fill="${c}"/>`, PALETA_COLLAGE.crema, { dx: 5, dy: 6 })}
        ${papel((c) => `<path d="M50,44 Q80,10 114,44 L110,34 Q80,18 54,34 Z" fill="${c}"/>`, PALETA_COLLAGE.amarillo, { dx: 4, dy: 5 })}
        <circle cx="72" cy="58" r="3.4" fill="${PALETA_COLLAGE.tinta}"/>
        <circle cx="92" cy="58" r="3.4" fill="${PALETA_COLLAGE.tinta}"/>
        <path id="${prefijo}-boca" d="M72,70 Q82,76 92,70" stroke="${PALETA_COLLAGE.tinta}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <g id="${prefijo}-brazo-i">${papel((c) => `<rect x="26" y="104" width="34" height="12" rx="6" fill="${c}"/>`, color, { dx: 4, dy: 5 })}</g>
        <g id="${prefijo}-brazo-d">${papel((c) => `<rect x="104" y="104" width="34" height="12" rx="6" fill="${c}"/>`, color, { dx: 4, dy: 5 })}</g>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 160, 260, { sombra: 0 });
  const raiz = obj.el.querySelector(`#${prefijo}-raiz`);
  const bi = obj.el.querySelector(`#${prefijo}-brazo-i`);
  const bd = obj.el.querySelector(`#${prefijo}-brazo-d`);
  const boca = obj.el.querySelector(`#${prefijo}-boca`);
  return {
    ...obj,
    pose({ op = 1, escala = 1, giroIzq = 0, giroDer = 0, sonrisa = 0, salto = 0 } = {}) {
      raiz.style.opacity = String(op);
      raiz.setAttribute('transform', `translate(0, ${(-salto).toFixed(1)}) rotate(${(salto * 2).toFixed(1)} 82 200) scale(${escala.toFixed(3)}) translate(${(82 * (1 - escala)).toFixed(1)}, ${(200 * (1 - escala)).toFixed(1)})`);
      bi.setAttribute('transform', `rotate(${giroIzq.toFixed(1)} 52 110)`);
      bd.setAttribute('transform', `rotate(${giroDer.toFixed(1)} 112 110)`);
      boca.setAttribute('d', `M72,70 Q82,${(70 + sonrisa * 8).toFixed(1)} 92,70`);
    },
  };
}

// ---------------------------------------------------------------------------
// Número grande recortado (dato héroe tipográfico).
// ---------------------------------------------------------------------------
export function crearNumeroCollage(padre, texto, { color = PALETA_COLLAGE.tomate, tamano = 130 } = {}) {
  const html = `
    <div style="position:relative;display:inline-block;font-family:${FUENTE};font-weight:900;font-size:${tamano}px;line-height:0.9;letter-spacing:-0.02em;color:${color};white-space:nowrap;">
      <span style="position:absolute;left:7px;top:9px;color:rgba(42,33,22,0.22);">${texto}</span>
      <span style="position:relative;">${texto}</span>
    </div>`;
  return objeto(padre, html, 600, tamano + 12, { sombra: 0 });
}

// ---------------------------------------------------------------------------
// Iconos de papel: agua, panel, hongo, aire, pulmón, bucle, cerebro.
// ---------------------------------------------------------------------------
export function crearIconoCollage(padre, tipo) {
  const defs = {
    agua: (c) => `<path d="M90,20 C120,66 140,96 140,122 A50,50 0 1 1 40,122 C40,96 60,66 90,20 Z" fill="${c}"/>
      <path d="M64,118 Q90,100 116,118" fill="none" stroke="${PALETA_COLLAGE.crema}" stroke-width="6" stroke-linecap="round"/>`,
    panel: (c) => `<g fill="${c}">${Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, q) =>
      `<rect x="${46 + q * 32}" y="${26 + r * 32}" width="26" height="26" rx="3" transform="skewY(-8)"/>`).join('')).join('')}</g>`,
    hongo: (c) => `<path d="M20,74 C20,32 62,12 104,12 C146,12 172,34 172,74 Z" fill="${c}"/>
      <rect x="82" y="74" width="30" height="62" rx="10" fill="${PALETA_COLLAGE.crema}"/>
      <circle cx="66" cy="48" r="9" fill="${PALETA_COLLAGE.crema}"/><circle cx="118" cy="38" r="7" fill="${PALETA_COLLAGE.crema}"/>`,
    aire: (c) => `<rect x="16" y="34" width="148" height="86" rx="10" fill="${c}"/>
      <line x1="34" y1="92" x2="146" y2="92" stroke="${PALETA_COLLAGE.crema}" stroke-width="8" stroke-linecap="round"/>
      <line x1="34" y1="70" x2="110" y2="70" stroke="${PALETA_COLLAGE.crema}" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      <path d="M30,138 Q50,126 70,138 T110,138 T150,138" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
    pulmon: (c) => `<path d="M90,20 L90,96" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
      <path d="M84,58 C56,58 34,92 36,132 C38,158 62,164 84,152 Z" fill="${c}"/>
      <path d="M96,58 C124,58 146,92 144,132 C142,158 118,164 96,152 Z" fill="${c}"/>`,
    bucle: (c) => `<path d="M90,20 A70,70 0 1 1 40,52" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
      <polygon points="18,30 52,52 26,82" fill="${c}"/>`,
    cerebro: (c) => `<path d="M56,36 C30,40 22,70 34,88 C20,102 30,128 50,128 C60,146 92,148 104,132 C128,140 148,120 140,100 C156,84 148,58 128,54 C124,36 96,26 82,36 C74,30 64,30 56,36 Z" fill="${c}"/>
      <line x1="28" y1="140" x2="152" y2="16" stroke="${PALETA_COLLAGE.tinta}" stroke-width="9" stroke-linecap="round"/>`,
  };
  const forma = defs[tipo] || defs.bucle;
  const html = `<svg viewBox="0 0 180 160" width="180" height="160" style="overflow:visible;">${papel(forma, tipo === 'agua' ? PALETA_COLLAGE.azul : tipo === 'panel' ? PALETA_COLLAGE.amarillo : tipo === 'hongo' ? PALETA_COLLAGE.verde : tipo === 'aire' ? PALETA_COLLAGE.azulClaro : tipo === 'pulmon' ? PALETA_COLLAGE.rosa : tipo === 'cerebro' ? PALETA_COLLAGE.rosa : PALETA_COLLAGE.tomate)}</svg>`;
  return objeto(padre, html, 180, 160, { sombra: 0 });
}

// ---------------------------------------------------------------------------
// Medidor de sistemas: pestañas de papel que se acumulan.
// ---------------------------------------------------------------------------
export function crearMedidorCollage(padre, { prefijo = 'mc', etiquetas = ['AGUA', 'ENERGÍA', 'RED', 'CLIMA', 'O₂'] } = {}) {
  const tabs = etiquetas.map((e, i) =>
    `<span id="${prefijo}-${i}" style="padding:5px 11px;border:2px solid rgba(34,32,27,0.35);border-radius:3px;color:rgba(34,32,27,0.55);font-family:${FUENTE_MONO};font-size:13px;font-weight:700;letter-spacing:0.1em;background:transparent;">${e}</span>`
  ).join('');
  const obj = objeto(padre, `<div style="display:flex;gap:7px;align-items:center;">${tabs}</div>`, 560, 26, { sombra: 0 });
  const nodos = etiquetas.map((_, i) => obj.el.querySelector(`#${prefijo}-${i}`));
  return {
    ...obj,
    estado({ activos = 0, actual = -1 } = {}) {
      nodos.forEach((n, i) => {
        const activo = i < activos;
        const esActual = i === actual;
        n.style.borderColor = esActual ? PALETA_COLLAGE.tomate : activo ? PALETA_COLLAGE.verde : 'rgba(34,32,27,0.35)';
        n.style.color = esActual ? PALETA_COLLAGE.crema : activo ? PALETA_COLLAGE.verde : 'rgba(34,32,27,0.55)';
        n.style.background = esActual ? PALETA_COLLAGE.tomate : activo ? 'rgba(63,107,74,0.12)' : 'transparent';
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Movimiento continuo: piezas de papel que derivan y círculos de pulso.
// ---------------------------------------------------------------------------
export function crearDerivaCollage(padre, { prefijo = 'dc', n = 12 } = {}) {
  const piezas = Array.from({ length: n }, (_, i) => {
    const x = (60 + ((i * 137) % 600)).toFixed(1);
    const y = (140 + ((i * 211) % 980)).toFixed(1);
    const s = 6 + (i % 4) * 4;
    const col = [PALETA_COLLAGE.verdeClaro, PALETA_COLLAGE.amarillo, PALETA_COLLAGE.rosa, PALETA_COLLAGE.azulClaro][i % 4];
    return `<rect class="${prefijo}-p" x="${x}" y="${y}" width="${s}" height="${s * 0.7}" rx="2" fill="${col}" opacity="0.5" transform="rotate(${(i * 41) % 90} ${x} ${y})"/>`;
  }).join('');
  const obj = objeto(padre, `<svg viewBox="0 0 720 1280" width="720" height="1280"><g id="${prefijo}-g">${piezas}</g></svg>`, 720, 1280, { sombra: 0 });
  const g = obj.el.querySelector(`#${prefijo}-g`);
  return {
    ...obj,
    mover(t) {
      g.setAttribute('transform', `translate(${((t * 9) % 34).toFixed(1)}, ${(-(t * 6) % 28).toFixed(1)})`);
    },
  };
}

/** Regla de campo con marcas finas: densidad de bordes y aire de cuaderno técnico. */
export function crearReglaCollage(padre, { prefijo = 'rg', alto = 500 } = {}) {
  const marcas = Array.from({ length: Math.floor(alto / 10) }, (_, i) => {
    const y = i * 10;
    const mayor = i % 5 === 0;
    const largo = mayor ? 26 : 12;
    return `<line x1="0" y1="${y}" x2="${largo}" y2="${y}" stroke="${PALETA_COLLAGE.tinta}" stroke-width="${mayor ? 3 : 1.8}" opacity="${mayor ? 0.9 : 0.7}"/>` +
      (i % 10 === 0 ? `<text x="32" y="${y + 4}" fill="${PALETA_COLLAGE.tinta}" opacity="0.6" font-family="${FUENTE_MONO}" font-size="11" font-weight="700">${i}</text>` : '');
  }).join('');
  const html = `<svg viewBox="0 0 70 ${alto}" width="70" height="${alto}" style="overflow:visible;">
    <rect x="-4" y="-6" width="${18}" height="${alto + 12}" fill="${PALETA_COLLAGE.crema}" opacity="0.55"/>
    ${marcas}
  </svg>`;
  return objeto(padre, html, 70, alto, { sombra: 0 });
}

export function crearPulsoCollage(padre, { prefijo = 'pc', color = PALETA_COLLAGE.tomate } = {}) {
  const obj = objeto(
    padre,
    `<svg viewBox="0 0 720 1280" width="720" height="1280">
      <circle id="${prefijo}-a" cx="360" cy="600" r="80" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="10 14" opacity="0"/>
    </svg>`,
    720, 1280, { sombra: 0 },
  );
  const a = obj.el.querySelector(`#${prefijo}-a`);
  return {
    ...obj,
    animar(t, fase = 0) {
      const p = (t * 0.32 + fase) % 1;
      a.setAttribute('r', (90 + 240 * p).toFixed(1));
      a.setAttribute('opacity', (0.5 * (1 - p)).toFixed(3));
      a.setAttribute('stroke-dashoffset', (t * 30).toFixed(1));
    },
  };
}
