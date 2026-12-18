// Íconos y props temáticos en papel recortado para ryzen_3300x_error_ingenieria:
// zapato "¡AUCH!", balanza, escoba, estante de tienda, unicornio dorado, pedestal/marco de museo, burbuja de comentario.
import { C } from '@libreria/papel2d/index.js';
import { F_SANS, F_MONO, NARANJA_3300X, DORADO, GRIS_CHIP } from './estadoEscena.js';

export function svgZapatoAuch() {
  return `<svg width="210" height="150" viewBox="0 0 210 150" style="display:block;overflow:visible">
    <!-- Zapato caricaturesco -->
    <path d="M36 52 H96 V86 Q152 86 178 106 Q192 118 176 130 H30 Q20 130 22 116 L36 52 Z"
      fill="${C.violeta}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="24" y="122" width="158" height="14" rx="6" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
    <!-- Cartel cómico ¡AUCH! -->
    <polygon points="122,12 146,24 176,10 172,38 198,50 170,66 176,90 146,76 122,90 128,64 102,48 128,36"
      fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
    <text x="150" y="57" text-anchor="middle" fill="${C.rojo}" font-family="${F_SANS}" font-size="20" font-weight="900">¡AUCH!</text>
  </svg>`;
}

export function svgBalanzaEmpate() {
  return `<svg width="520" height="220" viewBox="0 0 520 220" style="display:block;overflow:visible">
    <!-- Base triangular -->
    <polygon points="260,124 222,202 298,202" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="190" y="196" width="140" height="16" rx="8" fill="${C.tinta}"/>
    <!-- Viga nivelada -->
    <rect x="64" y="112" width="392" height="18" rx="9" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="260" cy="121" r="14" fill="${C.tinta}"/>
    <!-- Plato izquierdo: 3300X -->
    <rect x="52" y="42" width="146" height="68" rx="14" fill="${NARANJA_3300X}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="125" y="74" text-anchor="middle" fill="${C.tinta}" font-family="${F_SANS}" font-size="22" font-weight="900">3300X</text>
    <text x="125" y="96" text-anchor="middle" fill="#FFFFFF" font-family="${F_MONO}" font-size="14" font-weight="800">4 NÚCLEOS</text>
    <!-- Plato derecho: 6 núcleos más caro -->
    <rect x="322" y="42" width="146" height="68" rx="14" fill="${GRIS_CHIP}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="395" y="74" text-anchor="middle" fill="#FFFFFF" font-family="${F_SANS}" font-size="20" font-weight="900">6 NÚCLEOS</text>
    <text x="395" y="96" text-anchor="middle" fill="${C.amarillo}" font-family="${F_MONO}" font-size="14" font-weight="800">MÁS CARO</text>
  </svg>`;
}

export function svgEscoba() {
  return `<svg width="130" height="130" viewBox="0 0 130 130" style="display:block;overflow:visible">
    <line x1="94" y1="12" x2="48" y2="80" stroke="#A16207" stroke-width="11" stroke-linecap="round"/>
    <line x1="94" y1="12" x2="48" y2="80" stroke="${C.tinta}" stroke-width="16" stroke-linecap="round" opacity="0.25"/>
    <path d="M24 72 L68 96 L52 122 L8 102 Z" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <line x1="22" y1="92" x2="16" y2="106" stroke="${C.tinta}" stroke-width="3.5"/>
    <line x1="36" y1="98" x2="30" y2="112" stroke="${C.tinta}" stroke-width="3.5"/>
    <line x1="50" y1="104" x2="44" y2="118" stroke="${C.tinta}" stroke-width="3.5"/>
  </svg>`;
}

export function svgEstanteTienda({ restantes = 6 } = {}) {
  let cajas = '';
  for (let i = 0; i < 6; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 52 + col * 144;
    const y = 38 + row * 120;
    if (i < restantes) {
      cajas += `
        <rect x="${x}" y="${y}" width="114" height="84" rx="14" fill="${NARANJA_3300X}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="${x + 12}" y="${y + 12}" width="90" height="30" rx="7" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="3"/>
        <text x="${x + 57}" y="${y + 33}" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="17" font-weight="900">3300X</text>
        <text x="${x + 57}" y="${y + 68}" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="15" font-weight="800">$120</text>
      `;
    } else {
      cajas += `<rect x="${x}" y="${y}" width="114" height="84" rx="14" fill="rgba(20,18,31,0.06)" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6" opacity="0.45"/>`;
    }
  }
  return `<svg width="516" height="288" viewBox="0 0 516 288" style="display:block;overflow:visible">
    <rect x="12" y="12" width="492" height="264" rx="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="28" y="130" width="460" height="12" rx="5" fill="${C.tinta}"/>
    <rect x="28" y="250" width="460" height="12" rx="5" fill="${C.tinta}"/>
    ${cajas}
  </svg>`;
}

export function svgUnicornioDorado() {
  return `<svg width="260" height="260" viewBox="0 0 260 260" style="display:block;overflow:visible">
    <circle cx="130" cy="130" r="106" fill="#FFF7D6" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="12 8"/>
    <polygon points="154,68 208,20 170,86" fill="${DORADO}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M88 206 L104 128 Q108 92 138 78 L166 78 L194 112 Q200 124 188 134 L162 138 L152 164 L172 206 Z"
      fill="${DORADO}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M120 82 Q92 98 86 132 Q104 126 112 114" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
    <circle cx="154" cy="106" r="6" fill="${C.tinta}"/>
  </svg>`;
}

export function svgPedestalMuseo() {
  return `<svg width="340" height="170" viewBox="0 0 340 170" style="display:block;overflow:visible">
    <rect x="52" y="12" width="236" height="24" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="76" y="36" width="188" height="104" fill="#F8FAFC" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="34" y="138" width="272" height="24" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="110" y="72" width="120" height="34" rx="7" fill="${DORADO}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="170" y="95" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="17" font-weight="900">MITO 2020</text>
  </svg>`;
}

export function svgMarcoMuseo() {
  return `<svg width="340" height="360" viewBox="0 0 340 360" style="display:block;overflow:visible">
    <rect x="24" y="18" width="292" height="320" rx="22" fill="${DORADO}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="52" y="46" width="236" height="264" rx="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="170" y="220" text-anchor="middle" fill="${C.violeta}" font-family="${F_SANS}" font-size="140" font-weight="900">?</text>
    <rect x="104" y="294" width="132" height="26" rx="6" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="170" y="312" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="13" font-weight="900">LEYENDA CPU</text>
  </svg>`;
}
