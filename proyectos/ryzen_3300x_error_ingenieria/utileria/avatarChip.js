// Avatar chip narrador en estilo Papel 2D Cinético (contorno C.tinta, 6 estados).
// Estados: 'normal', 'aburrido', 'sonrisa', 'serio', 'guiño', 'sorpresa'.
import { C } from '@libreria/papel2d/index.js';
import { NARANJA_3300X } from './estadoEscena.js';

export function svgAvatarChip({ estado = 'normal', color = NARANJA_3300X, tam = 220 } = {}) {
  let pines = '';
  for (let i = 0; i < 4; i += 1) {
    const p = 66 + i * 29;
    pines += `<rect x="${p - 5}" y="20" width="10" height="22" rx="3" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>`;
    pines += `<rect x="${p - 5}" y="178" width="10" height="22" rx="3" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>`;
    pines += `<rect x="20" y="${p - 5}" width="22" height="10" rx="3" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>`;
    pines += `<rect x="178" y="${p - 5}" width="22" height="10" rx="3" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>`;
  }

  let cara = '';
  if (estado === 'aburrido') {
    cara = `
      <path d="M74 106 Q88 100 102 106" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M118 106 Q132 100 146 106" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="110" cy="140" rx="14" ry="18" fill="${C.tinta}"/>`;
  } else if (estado === 'sonrisa') {
    cara = `
      <circle cx="88" cy="102" r="11" fill="${C.tinta}"/><circle cx="84" cy="98" r="3.5" fill="#FFFFFF"/>
      <circle cx="132" cy="102" r="11" fill="${C.tinta}"/><circle cx="128" cy="98" r="3.5" fill="#FFFFFF"/>
      <path d="M74 84 Q88 76 102 84 M118 84 Q132 76 146 84" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
      <path d="M84 128 Q110 156 136 128" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (estado === 'serio') {
    cara = `
      <rect x="76" y="100" width="24" height="10" rx="5" fill="${C.tinta}"/>
      <rect x="120" y="100" width="24" height="10" rx="5" fill="${C.tinta}"/>
      <line x1="74" y1="88" x2="102" y2="92" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="118" y1="92" x2="146" y2="88" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="90" y1="138" x2="130" y2="138" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>`;
  } else if (estado === 'guiño') {
    cara = `
      <circle cx="88" cy="102" r="11" fill="${C.tinta}"/><circle cx="84" cy="98" r="3.5" fill="#FFFFFF"/>
      <path d="M118 104 Q132 92 146 104" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
      <path d="M86 130 Q110 152 134 130" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (estado === 'sorpresa') {
    cara = `
      <circle cx="88" cy="102" r="13" fill="${C.tinta}"/><circle cx="84" cy="97" r="4" fill="#FFFFFF"/>
      <circle cx="132" cy="102" r="13" fill="${C.tinta}"/><circle cx="128" cy="97" r="4" fill="#FFFFFF"/>
      <path d="M74 80 Q88 70 102 80 M118 80 Q132 70 146 80" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="110" cy="140" r="13" fill="${C.tinta}"/>`;
  } else {
    // normal (una ceja arriba, cómplice)
    cara = `
      <circle cx="88" cy="106" r="11" fill="${C.tinta}"/><circle cx="84" cy="102" r="3.5" fill="#FFFFFF"/>
      <circle cx="132" cy="106" r="11" fill="${C.tinta}"/><circle cx="128" cy="102" r="3.5" fill="#FFFFFF"/>
      <path d="M74 90 Q88 86 102 92" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M118 84 Q132 72 146 84" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M90 136 Q112 148 134 132" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>`;
  }

  return `<svg width="${tam}" height="${tam}" viewBox="0 0 220 220" style="display:block;overflow:visible">
    ${pines}
    <rect x="38" y="38" width="144" height="144" rx="28" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="52" y="52" width="116" height="116" rx="18" fill="#FFFDF9" stroke="${C.tinta}" stroke-width="4"/>
    ${cara}
  </svg>`;
}
