// Chip cuadrado estilo papel recortado con contorno C.tinta, pines y núcleos numerados.
// Sin logos oficiales de AMD: solo texto. Naranja = 3300X (4N), Azul (#2F6BFF) = 3700X (8N).
import { C } from '@libreria/papel2d/index.js';
import { F_SANS, F_MONO, NARANJA_3300X } from './estadoEscena.js';

function pines(x, y, w, h, n, largo, color) {
  let out = '';
  const px = w / (n + 1);
  const py = h / (n + 1);
  for (let i = 1; i <= n; i += 1) {
    const cx = x + px * i;
    const cy = y + py * i;
    out += `<rect x="${(cx - 5).toFixed(1)}" y="${(y - largo).toFixed(1)}" width="10" height="${largo + 4}" rx="3" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>`;
    out += `<rect x="${(cx - 5).toFixed(1)}" y="${(y + h - 4).toFixed(1)}" width="10" height="${largo + 4}" rx="3" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>`;
    out += `<rect x="${(x - largo).toFixed(1)}" y="${(cy - 5).toFixed(1)}" width="${largo + 4}" height="10" rx="3" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>`;
    out += `<rect x="${(x + w - 4).toFixed(1)}" y="${(cy - 5).toFixed(1)}" width="${largo + 4}" height="10" rx="3" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>`;
  }
  return out;
}

export function svgChipProcesador({
  nombre = 'RYZEN 3 3300X',
  sub = '4N / 8H',
  nucleos = 4,
  color = NARANJA_3300X,
  tam = 300,
  aura = false,
  silueta = false,
  ojos = false,
  monstruo = false,
  disfraz = false,
} = {}) {
  const cols = nucleos >= 8 ? 4 : nucleos === 6 ? 3 : 2;
  const rows = 2;
  const bx = 70, by = 74, bw = 160, bh = 110, gap = 8;
  const cw = (bw - gap * (cols - 1)) / cols;
  const ch = (bh - gap * (rows - 1)) / rows;

  let celdas = '';
  for (let i = 0; i < nucleos; i += 1) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = bx + c * (cw + gap);
    const y = by + r * (ch + gap);
    celdas += `
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="9"
        fill="${silueta ? '#262436' : '#FFFFFF'}" stroke="${C.tinta}" stroke-width="4"/>
      ${silueta ? '' : `<text x="${(x + cw / 2).toFixed(1)}" y="${(y + ch / 2 + 7).toFixed(1)}" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="${nucleos >= 8 ? 16 : 21}" font-weight="800">${i + 1}</text>`}
    `;
  }

  const auraSvg = aura
    ? `<path d="M150 6 L176 34 L216 14 L218 52 L262 56 L244 96 L282 126 L252 154 L276 196 L236 212 L242 256 L200 250 L184 290 L150 264 L116 290 L100 250 L58 256 L64 212 L24 196 L48 154 L18 126 L56 96 L38 56 L82 52 L84 14 L124 34 Z"
        fill="${color}" opacity="0.32" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>`
    : '';

  const ojosSvg = ojos
    ? `<circle cx="116" cy="112" r="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
       <circle cx="122" cy="112" r="7" fill="${C.tinta}"/>
       <circle cx="184" cy="112" r="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
       <circle cx="190" cy="112" r="7" fill="${C.tinta}"/>
       <path d="M100 92 L134 100 M200 92 L166 100" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>`
    : '';

  const monstruoSvg = monstruo
    ? `<!-- Cuernos y brazos musculosos estilo cartoon recortable -->
       <path d="M68 50 L44 12 L94 42 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
       <path d="M232 50 L256 12 L206 42 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
       <path d="M44 150 Q-6 144 4 102 Q20 82 42 106" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
       <path d="M256 150 Q306 144 296 102 Q280 82 258 106" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>`
    : '';

  const disfrazSvg = disfraz
    ? `<rect x="44" y="44" width="212" height="212" rx="18" fill="#E6C9A2" stroke="${C.tinta}" stroke-width="6"/>
       <line x1="44" y1="150" x2="256" y2="150" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="10 8"/>
       <text x="150" y="138" text-anchor="middle" fill="${C.tinta}" font-family="${F_SANS}" font-size="24" font-weight="900">GAMA BAJA</text>
       <text x="150" y="182" text-anchor="middle" fill="#6B5335" font-family="${F_MONO}" font-size="16" font-weight="800">(CAJA DE CARTÓN)</text>`
    : '';

  return `<svg width="${tam}" height="${tam}" viewBox="0 0 300 300" style="display:block;overflow:visible">
    ${auraSvg}
    ${monstruoSvg}
    ${pines(48, 48, 204, 204, 6, 16, silueta ? '#2B2840' : '#FFFFFF')}
    <rect x="48" y="48" width="204" height="204" rx="28" fill="${silueta ? C.tinta : color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="60" y="60" width="180" height="180" rx="20" fill="${silueta ? '#1C192B' : '#FFFDF9'}" stroke="${C.tinta}" stroke-width="4"/>
    <polygon points="60,82 82,60 60,60" fill="${color}" stroke="${C.tinta}" stroke-width="3"/>
    ${ojos ? ojosSvg : celdas}
    ${silueta ? '' : `
      <text x="150" y="210" text-anchor="middle" fill="${C.tinta}" font-family="${F_SANS}" font-size="17" font-weight="900">${nombre}</text>
      <text x="150" y="230" text-anchor="middle" fill="${color}" font-family="${F_MONO}" font-size="14" font-weight="800">${sub}</text>
    `}
    ${disfrazSvg}
  </svg>`;
}
