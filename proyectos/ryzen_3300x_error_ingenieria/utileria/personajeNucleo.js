// Muñequito redondo de núcleo (1-4) con ojos, manos y paquete de datos opcional.
import { C } from '@libreria/papel2d/index.js';
import { F_MONO } from './estadoEscena.js';

export function svgPersonajeNucleo({ numero = 1, color = C.naranja, conPaquete = false, tam = 76 } = {}) {
  const paq = conPaquete
    ? `<rect x="54" y="34" width="24" height="24" rx="6" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3.5"/>
       <circle cx="66" cy="46" r="4" fill="${C.tinta}"/>`
    : '';
  return `<svg width="${tam}" height="${Math.round(tam * 1.12)}" viewBox="0 0 84 94" style="display:block;overflow:visible">
    <ellipse cx="40" cy="86" rx="20" ry="6" fill="rgba(20,18,31,0.2)"/>
    <!-- Cuerpo -->
    <rect x="18" y="38" width="44" height="42" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>
    <!-- Manos -->
    <circle cx="14" cy="54" r="7" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="3.5"/>
    <circle cx="66" cy="54" r="7" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="3.5"/>
    <!-- Cabeza -->
    <circle cx="40" cy="24" r="18" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
    <circle cx="34" cy="22" r="3" fill="${C.tinta}"/>
    <circle cx="46" cy="22" r="3" fill="${C.tinta}"/>
    <path d="M34 30 Q40 35 46 30" fill="none" stroke="${C.tinta}" stroke-width="2.6" stroke-linecap="round"/>
    <text x="40" y="66" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="22" font-weight="900">${numero}</text>
    ${paq}
  </svg>`;
}

export function svgPaqueteDatos({ color = C.amarillo, tam = 36 } = {}) {
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 40 40" style="display:block;overflow:visible">
    <rect x="5" y="5" width="30" height="30" rx="8" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <path d="M13 20 H27 M20 13 V27" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`;
}
