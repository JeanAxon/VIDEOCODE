// Componentes ilustrados SVG reutilizables de estudio para cualquier video (@libreria/papel2d/componentes.js).
import { C, FUENTE, FUENTE_MONO, objeto } from './papel2d.js';
import { lim, mezcla } from './fx2d.js';

export function crearSilueta(padre, { color = C.naranja } = {}) {
  const html = `<svg width="136" height="240" viewBox="0 0 136 240" style="display:block;overflow:visible">
    <path d="M18 232 V146 Q18 96 68 96 Q118 96 118 146 V232 Q118 236 112 236 H24 Q18 236 18 232 Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="68" cy="52" r="36" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <path d="M36 138 Q68 152 100 138" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, 136, 240, { sombra: 6 });
}

export function crearBillete(padre, { color = C.verde, simbolo = '$' } = {}) {
  const html = `<svg width="220" height="110" viewBox="0 0 220 110" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="4" y="4" width="212" height="102" rx="12" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="18" y="18" width="184" height="74" rx="8" fill="none" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6" opacity=".55"/>
    <circle cx="110" cy="55" r="27" fill="#fff" stroke="${C.tinta}" stroke-width="5"/>
    <text x="110" y="68" text-anchor="middle" font-size="36" font-weight="900" fill="${C.tinta}">${simbolo}</text>
  </svg>`;
  return objeto(padre, html, 220, 110, { sombra: 5 });
}

export function crearTicket(padre, { num = '1', label = 'TURNO', color = C.rojo, texto = '#FFFFFF', sub = 'TURNO' } = {}) {
  const html = `<svg width="520" height="150" viewBox="0 0 520 150" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M24 4H496A20 20 0 0 1 516 24V62A18 18 0 0 0 516 98V126A20 20 0 0 1 496 146H24A20 20 0 0 1 4 126V98A18 18 0 0 0 4 62V24A20 20 0 0 1 24 4Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <line x1="138" y1="22" x2="138" y2="128" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="10 9" opacity=".5"/>
    <text x="71" y="44" text-anchor="middle" font-size="20" font-weight="800" letter-spacing="2" fill="${texto}" opacity=".9">${sub}</text>
    <text x="71" y="124" text-anchor="middle" font-size="86" font-weight="900" fill="${texto}">${num}</text>
    <text x="160" y="95" font-size="46" font-weight="900" letter-spacing="1" fill="${texto}">${label}</text>
  </svg>`;
  return objeto(padre, html, 520, 150);
}

export function crearCandado(padre, { color = C.rojo } = {}) {
  const html = `<svg width="200" height="250" viewBox="0 0 200 250" style="display:block;overflow:visible">
    <path d="M50 112V72A50 50 0 0 1 150 72V112" fill="none" stroke="${C.tinta}" stroke-width="24" stroke-linecap="round"/>
    <path d="M50 112V72A50 50 0 0 1 150 72V112" fill="none" stroke="#E7E9F2" stroke-width="10" stroke-linecap="round"/>
    <rect x="14" y="104" width="172" height="136" rx="28" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <circle cx="100" cy="162" r="18" fill="${C.tinta}"/><rect x="93" y="166" width="14" height="44" rx="7" fill="${C.tinta}"/>
  </svg>`;
  return objeto(padre, html, 200, 250);
}

export function crearDocumento(padre, { titulo = 'DOC', sub = '', acento = C.verde, conFirmas = 0 } = {}) {
  const firmasSvg = conFirmas > 0
    ? Array.from({ length: conFirmas }).map((_, i) => {
        const y = 178 + i * 38;
        return `<line x1="36" y1="${y + 18}" x2="216" y2="${y + 18}" stroke="#CBD5E1" stroke-width="3"/><path class="firma-${i}" d="M44 ${y + 12} Q76 ${y - 8} 102 ${y + 10} T158 ${y + 6} T206 ${y + 10}" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-dasharray="220" stroke-dashoffset="220"/>`;
      }).join('')
    : `<rect x="34" y="114" width="184" height="14" rx="7" fill="#CBD5E1"/><rect x="34" y="144" width="154" height="14" rx="7" fill="#CBD5E1"/><rect x="34" y="174" width="170" height="14" rx="7" fill="#CBD5E1"/>`;
  const html = `<svg width="260" height="316" viewBox="0 0 260 316" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M20 8 H194 L252 66 V296 A14 14 0 0 1 238 310 H20 A14 14 0 0 1 6 296 V22 A14 14 0 0 1 20 8 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="194,8 252,66 194,66" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="24" y="30" width="156" height="44" rx="10" fill="${acento}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="102" y="59" text-anchor="middle" font-size="20" font-weight="900" fill="${acento === C.violeta || acento === C.rojo ? '#FFFFFF' : C.tinta}">${titulo}</text>
    ${sub ? `<text x="34" y="100" font-size="16" font-weight="800" fill="#475569">${sub}</text>` : ''}
    ${firmasSvg}
  </svg>`;
  const obj = objeto(padre, html, 260, 316, { sombra: 7 });
  obj.ponerFirma = (idx, q) => {
    const f = obj.el.querySelector(`.firma-${idx}`);
    if (f) f.setAttribute('stroke-dashoffset', String((1 - lim(q)) * 220));
  };
  return obj;
}

export function crearBarraLimite(padre, { etiqueta = '100%', color = C.verde, ancho = 180, alto = 320 } = {}) {
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="14" width="${ancho - 28}" height="${alto - 68}" rx="20" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect class="relleno" x="22" y="${alto - 62}" width="${ancho - 44}" height="0" rx="12" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <line x1="2" y1="${Math.round(alto * 0.42)}" x2="${ancho - 2}" y2="${Math.round(alto * 0.42)}" stroke="${C.rojo}" stroke-width="6" stroke-dasharray="10 7"/>
    <rect x="14" y="${alto - 46}" width="${ancho - 28}" height="40" rx="12" fill="${C.tinta}"/>
    <text x="${ancho / 2}" y="${alto - 19}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  const rell = obj.el.querySelector('.relleno');
  const maxH = alto - 84;
  obj.nivel = (q, col = color) => {
    const h = Math.max(0, lim(q) * maxH);
    rell.setAttribute('y', String(alto - 62 - h));
    rell.setAttribute('height', String(h));
    rell.setAttribute('fill', col);
  };
  return obj;
}

export function crearSelloCircular(padre, { texto = 'SELLO', color = C.rojo, ancho = 360 } = {}) {
  const fs = texto.length > 13 ? 28 : texto.length > 9 ? 34 : 42;
  const html = `<svg width="${ancho}" height="126" viewBox="0 0 ${ancho} 126" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="114" rx="22" fill="#FFFFFF" stroke="${color}" stroke-width="9"/>
    <rect x="18" y="18" width="${ancho - 36}" height="90" rx="14" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="10 6"/>
    <text x="${ancho / 2}" y="76" text-anchor="middle" font-size="${fs}" font-weight="900" letter-spacing="1.5" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 126, { sombra: 7 });
}

export function crearCalendario(padre, { mes = 'AÑO', num = '1', colorCab = C.rojo } = {}) {
  const html = `<svg width="240" height="260" viewBox="0 0 240 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="28" width="220" height="220" rx="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <path d="M10 52 A24 24 0 0 1 34 28 H206 A24 24 0 0 1 230 52 V92 H10 Z" fill="${colorCab}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="46" y="10" width="22" height="42" rx="10" fill="${C.tinta}"/><rect x="172" y="10" width="22" height="42" rx="10" fill="${C.tinta}"/>
    <text x="120" y="72" text-anchor="middle" font-size="26" font-weight="900" letter-spacing="2" fill="#FFFFFF">${mes}</text>
    <text x="120" y="196" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="92" font-weight="800" fill="${C.tinta}" class="cal-num">${num}</text>
  </svg>`;
  const obj = objeto(padre, html, 240, 260, { sombra: 7 });
  const elNum = obj.el.querySelector('.cal-num');
  obj.ponerNumero = (v) => { if (elNum) elNum.textContent = String(v); };
  return obj;
}

export function crearRelojArena(padre, { etiqueta = 'TIEMPO', colorArena = C.violeta } = {}) {
  const html = `<svg width="220" height="310" viewBox="0 0 220 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="12" width="180" height="26" rx="12" fill="${C.tinta}"/><rect x="20" y="232" width="180" height="26" rx="12" fill="${C.tinta}"/>
    <path d="M40 38 H180 L122 135 L180 232 H40 L98 135 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <polygon class="arena-sup" points="54,48 166,48 110,128" fill="${colorArena}"/>
    <polygon class="arena-inf" points="110,224 54,224 166,224" fill="${colorArena}"/>
    <line class="chorro" x1="110" y1="135" x2="110" y2="224" stroke="${colorArena}" stroke-width="6" stroke-linecap="round"/>
    <rect x="20" y="266" width="180" height="40" rx="12" fill="${colorArena}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="110" y="294" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 220, 310, { sombra: 7 });
  const sup = obj.el.querySelector('.arena-sup'), inf = obj.el.querySelector('.arena-inf'), ch = obj.el.querySelector('.chorro');
  obj.arena = (q) => {
    const t = lim(q);
    const yTop = mezcla(48, 122, t), wTop = mezcla(56, 4, t);
    sup.setAttribute('points', `${(110 - wTop).toFixed(1)},${yTop.toFixed(1)} ${(110 + wTop).toFixed(1)},${yTop.toFixed(1)} 110,128`);
    const yBot = mezcla(224, 162, t), wBot = mezcla(6, 56, t);
    inf.setAttribute('points', `110,${yBot.toFixed(1)} ${(110 - wBot).toFixed(1)},224 ${(110 + wBot).toFixed(1)},224`);
    ch.setAttribute('opacity', t > 0.03 && t < 0.97 ? '1' : '0');
  };
  return obj;
}

export function crearLupa(padre, { etiqueta = '' } = {}) {
  const html = `<svg width="220" height="220" viewBox="0 0 220 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <line x1="142" y1="142" x2="204" y2="204" stroke="${C.tinta}" stroke-width="26" stroke-linecap="round"/>
    <line x1="142" y1="142" x2="204" y2="204" stroke="${C.naranja}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="94" cy="94" r="74" fill="rgba(169,216,255,0.55)" stroke="${C.tinta}" stroke-width="12"/>
    <path d="M54 68 A48 48 0 0 1 106 42" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>
    ${etiqueta ? `<rect x="26" y="76" width="136" height="36" rx="10" fill="${C.tinta}"/><text x="94" y="102" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">${etiqueta}</text>` : ''}
  </svg>`;
  return objeto(padre, html, 220, 220, { sombra: 6 });
}

export function crearBarraBusqueda(padre, { texto = 'buscar...' } = {}) {
  const html = `<div style="width:580px;height:86px;box-sizing:border-box;background:#FFFFFF;border:7px solid ${C.tinta};border-radius:44px;display:flex;align-items:center;padding:0 26px;gap:16px;font-family:${FUENTE_MONO}">
    <svg width="36" height="36" viewBox="0 0 36 36" style="flex-shrink:0"><circle cx="15" cy="15" r="10" fill="none" stroke="${C.tinta}" stroke-width="5"/><line x1="22" y1="22" x2="32" y2="32" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/></svg>
    <div style="font-size:26px;font-weight:800;color:${C.tinta};white-space:nowrap;display:flex;align-items:center"><span class="txt-busq"></span><span class="cur-busq" style="display:inline-block;width:4px;height:30px;background:${C.violeta};margin-left:4px"></span></div>
  </div>`;
  const obj = objeto(padre, html, 580, 86, { sombra: 7 });
  const elTxt = obj.el.querySelector('.txt-busq'), elCur = obj.el.querySelector('.cur-busq');
  obj.escribir = (tSeg, tIni, tFin) => {
    const q = lim((tSeg - tIni) / Math.max(0.1, tFin - tIni));
    elTxt.textContent = texto.slice(0, Math.floor(q * texto.length));
    elCur.style.opacity = String(tSeg < tFin ? 1 : Math.floor(tSeg * 4) % 2);
  };
  return obj;
}

export function crearPin(padre, { color = C.rojo } = {}) {
  const html = `<svg width="68" height="88" viewBox="0 0 68 88" style="display:block;overflow:visible">
    <path d="M34 82 C34 82 60 52 60 32 A26 26 0 1 0 8 32 C8 52 34 82 34 82 Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="34" cy="32" r="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
  </svg>`;
  return objeto(padre, html, 68, 88, { sombra: 5 });
}
