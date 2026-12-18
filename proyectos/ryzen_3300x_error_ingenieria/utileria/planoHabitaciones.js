// Plano cenital de oficina estilo papel recortado: dos salas (SALA A / SALA B) + pasillo central,
// o sala única unificada (UN SOLO CCX) con estante CACHÉ L3 COMPARTIDA y cronómetro de arco.
import { C } from '@libreria/papel2d/index.js';
import { F_MONO, F_SANS } from './estadoEscena.js';

export function svgPlanoDosSalas({ pasilloRojo = false } = {}) {
  const colP = pasilloRojo ? C.rojo : '#94A3B8';
  const fillP = pasilloRojo ? '#FFD1CE' : '#E2E8F0';
  return `<svg width="610" height="390" viewBox="0 0 610 390" style="display:block;overflow:visible">
    <rect x="8" y="16" width="594" height="358" rx="26" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Sala A -->
    <rect x="24" y="42" width="214" height="306" rx="18" fill="#EBF5FF" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="38" y="56" width="108" height="30" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="3"/>
    <text x="92" y="77" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="16" font-weight="800">SALA A</text>

    <!-- Sala B -->
    <rect x="372" y="42" width="214" height="306" rx="18" fill="#EBF5FF" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="464" y="56" width="108" height="30" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="3"/>
    <text x="518" y="77" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="16" font-weight="800">SALA B</text>

    <!-- Pasillo central -->
    <rect x="238" y="138" width="134" height="114" fill="${fillP}" stroke="${colP}" stroke-width="4" stroke-dasharray="10 6"/>
    <line x1="250" y1="195" x2="360" y2="195" stroke="${colP}" stroke-width="3.5" stroke-dasharray="8 8"/>
    <text x="305" y="126" text-anchor="middle" fill="${pasilloRojo ? C.rojo : C.tinta}" font-family="${F_MONO}" font-size="16" font-weight="900">PASILLO</text>

    <!-- Paredes divisorias -->
    <rect x="234" y="42" width="12" height="96" rx="3" fill="${C.tinta}"/>
    <rect x="234" y="252" width="12" height="96" rx="3" fill="${C.tinta}"/>
    <rect x="364" y="42" width="12" height="96" rx="3" fill="${C.tinta}"/>
    <rect x="364" y="252" width="12" height="96" rx="3" fill="${C.tinta}"/>
  </svg>`;
}

export function svgPlanoUnaSala({ conEstante = true } = {}) {
  const estante = conEstante
    ? `<rect x="210" y="148" width="190" height="98" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
       <rect x="226" y="162" width="158" height="14" rx="5" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="2.5"/>
       <rect x="226" y="182" width="158" height="14" rx="5" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="2.5"/>
       <text x="305" y="218" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="15" font-weight="900">CACHÉ L3</text>
       <text x="305" y="236" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="13" font-weight="800">COMPARTIDA</text>
       <line x1="160" y1="152" x2="210" y2="176" stroke="${C.tinta}" stroke-width="3.5" stroke-dasharray="6 5"/>
       <line x1="160" y1="248" x2="210" y2="222" stroke="${C.tinta}" stroke-width="3.5" stroke-dasharray="6 5"/>
       <line x1="450" y1="152" x2="400" y2="176" stroke="${C.tinta}" stroke-width="3.5" stroke-dasharray="6 5"/>
       <line x1="450" y1="248" x2="400" y2="222" stroke="${C.tinta}" stroke-width="3.5" stroke-dasharray="6 5"/>`
    : '';
  return `<svg width="610" height="390" viewBox="0 0 610 390" style="display:block;overflow:visible">
    <rect x="8" y="16" width="594" height="358" rx="26" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="24" y="42" width="562" height="306" rx="18" fill="#DFFBF0" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="200" y="54" width="210" height="32" rx="9" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="305" y="76" text-anchor="middle" fill="${C.tinta}" font-family="${F_MONO}" font-size="17" font-weight="900">UN SOLO CCX</text>
    ${estante}
  </svg>`;
}

export function svgCronometroArco({ texto = 'NANOSEGUNDOS', color = C.rojo, cero = false } = {}) {
  return `<svg width="260" height="86" viewBox="0 0 260 86" style="display:block;overflow:visible">
    <rect x="6" y="10" width="248" height="66" rx="18" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="42" cy="43" r="20" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <path d="M42 31 V43 L50 48" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="150" y="51" text-anchor="middle" fill="${color}" font-family="${F_MONO}" font-size="${cero ? 28 : 20}" font-weight="900">${texto}</text>
  </svg>`;
}

export function svgMonitorFps({ fps = 144, color = C.rojo, flecha = '▼', ilustrativo = true } = {}) {
  return `<svg width="360" height="240" viewBox="0 0 360 240" style="display:block;overflow:visible">
    <rect x="14" y="12" width="332" height="186" rx="20" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="28" y="26" width="304" height="158" rx="12" fill="#181828" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="148" y="198" width="64" height="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="108" y="218" width="144" height="14" rx="7" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="180" y="72" text-anchor="middle" fill="#CBD5E1" font-family="${F_MONO}" font-size="20" font-weight="800">CONTADOR FPS</text>
    <text x="180" y="136" text-anchor="middle" fill="${color}" font-family="${F_SANS}" font-size="60" font-weight="900">${flecha} ${Math.round(fps)}</text>
    ${ilustrativo ? `<text x="180" y="170" text-anchor="middle" fill="#94A3B8" font-family="${F_MONO}" font-size="13" font-weight="800">EJEMPLO ILUSTRATIVO</text>` : ''}
  </svg>`;
}
