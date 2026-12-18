// Utilería articulada del proyecto `la_puerta_de_los_19m` — Collage Editorial + Papel 2D Cinético.
// Historia real de Jan Koum y WhatsApp. Reglas estrictas:
// - Titular: y 64..220 · Bomba: y 245..325 · Héroe libre: y 360..805 · Subtítulos: y 872..960.
// - Sincronización real por palabra (`palabra(txt, respaldo)`) y props articulados.
// - Todo determinista (sin Math.random / Date.now / performance.now / emojis).
import {
  objeto, crearPegatina, crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  obtenerPapel, sfxEn, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from './anclasPalabras.js';

export { objeto, crearPegatina, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO };

export const RUTA_REC = '/proyectos/la_puerta_de_los_19m/recursos';

export function hexNum(hex) {
  const h = String(hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return parseInt(full, 16) || 0;
}

export const C = {
  grisPizarra: '#DDE2E6',
  arena: '#EFE3CE',
  menta: '#D4ECDD',
  ambar: '#F7E3B5',
  crema: '#F4EFE6',
  tinta: '#1A1A1A',
  rojo: '#C9302C',
  verde: '#25D366',
  verdeOsc: '#128C7E',
  oro: '#D49B1A',
  azulFb: '#1877F2',
  azulTw: '#1DA1F2',
  moradoYahoo: '#6001D2',
  amarillo: '#FFE14D',
  blanco: '#FFFFFF',
  papel: '#FAF7F0',
  gris: '#5B6570',
};

const TOTAL = 20;
export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: TOTAL }, (_, i) => {
    const n = i + 1;
    const col = n <= 2 ? C.grisPizarra : n <= 7 ? C.arena : n <= 13 ? C.menta : n <= 18 ? C.ambar : C.crema;
    return [n, col];
  })
);

export const BOMBAS = {
  1: { texto: '19,000 MILLONES', fondo: C.oro, color: C.tinta, fs: 46 },
  2: { texto: 'ESCONDÍA', fondo: C.tinta, color: C.blanco, fs: 56 },
  3: { texto: 'SIN NADA', fondo: C.rojo, color: C.blanco, fs: 56 },
  4: { texto: 'PISOS', fondo: C.oro, color: C.tinta, fs: 62 },
  5: { texto: 'OBSESIÓN', fondo: C.rojo, color: C.blanco, fs: 58 },
  6: { texto: 'DEVORABA', fondo: C.oro, color: C.tinta, fs: 54 },
  7: { texto: 'GOLPE BRUTAL', fondo: C.rojo, color: C.blanco, fs: 48 },
  8: { texto: 'EN LA CARA', fondo: C.rojo, color: C.blanco, fs: 54 },
  9: { texto: 'ESE NO', fondo: C.azulFb, color: C.blanco, fs: 60 },
  10: { texto: 'FUTURO', fondo: C.verde, color: C.tinta, fs: 60 },
  11: { texto: 'RECHAZADO', fondo: C.rojo, color: C.blanco, fs: 54 },
  12: { texto: 'WHATSAPP', fondo: C.verde, color: C.tinta, fs: 60 },
  13: { texto: 'CERO DÓLARES', fondo: C.oro, color: C.tinta, fs: 48 },
  14: { texto: 'IMPARABLES', fondo: C.verde, color: C.tinta, fs: 52 },
  15: { texto: 'COMPRARLO', fondo: C.azulFb, color: C.blanco, fs: 54 },
  16: { texto: 'PUERTA GRIS', fondo: C.tinta, color: C.blanco, fs: 52 },
  17: { texto: 'CUPONES', fondo: C.oro, color: C.tinta, fs: 58 },
  18: { texto: 'EXACTAMENTE', fondo: C.oro, color: C.tinta, fs: 48 },
  19: { texto: 'TU EDIFICIO', fondo: C.verde, color: C.tinta, fs: 52 },
  20: { texto: 'UN NO', fondo: C.oro, color: C.tinta, fs: 58 },
};

export const TITULO = {
  1: { texto: 'DE $0 A $19,000M', acento: '$19,000M', color: C.oro },
  2: { texto: 'LA PUERTA GRIS', acento: 'PUERTA', color: C.tinta },
  3: { texto: 'UCRANIA, 1992', acento: '1992', color: C.rojo },
  4: { texto: 'SOBREVIVIR', acento: 'SOBREVIVIR', color: C.oro },
  5: { texto: 'SIN CAPITAL', acento: 'CAPITAL', color: C.rojo },
  6: { texto: 'LIBROS PRESTADOS', acento: 'PRESTADOS', color: C.oro },
  7: { texto: 'EL GOLPE DE 2009', acento: '2009', color: C.rojo },
  8: { texto: 'TWITTER Y FACEBOOK', acento: 'FACEBOOK', color: C.rojo },
  9: { texto: 'EL ERROR MÁS CARO', acento: 'ERROR', color: C.azulFb },
  10: { texto: 'LA APP STORE', acento: 'APP STORE', color: C.verdeOsc },
  11: { texto: 'EL INCISO', acento: 'INCISO', color: C.azulFb },
  12: { texto: 'FEBRERO 2009', acento: '2009', color: C.verdeOsc },
  13: { texto: 'LA REGLA DE JAN', acento: 'REGLA', color: C.oro },
  14: { texto: '55 PERSONAS', acento: '55', color: C.verdeOsc },
  15: { texto: 'LA LLAMADA', acento: 'LLAMADA', color: C.azulFb },
  16: { texto: 'LA RESPUESTA', acento: 'RESPUESTA', color: C.oro },
  17: { texto: 'SERVICIOS SOCIALES', acento: 'SOCIALES', color: C.oro },
  18: { texto: 'CERRAR EL CÍRCULO', acento: 'CÍRCULO', color: C.oro },
  19: { texto: 'NO ES EL FINAL', acento: 'FINAL', color: C.verdeOsc },
  20: { texto: 'PARA ALGUIEN HOY', acento: 'HOY', color: C.oro },
};

export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.tinta, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.oro },
  4: { tipo: 'X1', color: C.arena, dir: 'izq' },
  5: { tipo: 'X4', color: C.blanco },
  6: { tipo: 'X2', color: C.oro },
  7: { tipo: 'X1', color: C.rojo, dir: 'der' },
  8: { tipo: 'X3', color: C.rojo },
  9: { tipo: 'X4', color: C.blanco },
  10: { tipo: 'X1', color: C.verde, dir: 'izq' },
  11: { tipo: 'X2', color: C.blanco },
  12: { tipo: 'X3', color: C.verde },
  13: { tipo: 'X1', color: C.ambar, dir: 'der' },
  14: { tipo: 'X4', color: C.blanco },
  15: { tipo: 'X2', color: C.oro },
  16: { tipo: 'X1', color: C.tinta, dir: 'izq' },
  17: { tipo: 'X3', color: C.oro },
  18: { tipo: 'X4', color: C.blanco },
  19: { tipo: 'X2', color: C.crema },
};

// ---------------------------------------------------------------- decoración y partículas de fondo
export function crearDecorCollage(padre, { acento = C.tinta } = {}) {
  const lineas = Array.from({ length: 9 }, (_, i) =>
    `<line x1="${-220 + i * 150}" y1="1320" x2="${180 + i * 150}" y2="-40"/>`
  ).join('');
  const html = `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block">
    <g stroke="rgba(26,26,26,0.055)" stroke-width="2.5">${lineas}</g>
    <rect x="34" y="346" width="652" height="480" rx="28" fill="none" stroke="rgba(26,26,26,0.055)" stroke-width="3" stroke-dasharray="14 10"/>
    <circle cx="96" cy="396" r="5" fill="${acento}" opacity="0.16"/>
    <circle cx="624" cy="396" r="5" fill="${acento}" opacity="0.16"/>
    <circle cx="96" cy="776" r="5" fill="${acento}" opacity="0.16"/>
    <circle cx="624" cy="776" r="5" fill="${acento}" opacity="0.16"/>
  </svg>`;
  return objeto(padre, html, 720, 1280, { sombra: 0 });
}

export function crearParticulasEditorial(padre, { color = C.oro, n = 7 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const tam = 14 + (i % 3) * 9;
    const forma = i % 2 === 0
      ? `<rect x="2" y="2" width="${tam - 4}" height="${tam - 4}" rx="4" fill="${color}" stroke="${C.tinta}" stroke-width="2.5"/>`
      : `<circle cx="${tam / 2}" cy="${tam / 2}" r="${tam / 2 - 2}" fill="${color}" stroke="${C.tinta}" stroke-width="2.5"/>`;
    return objeto(padre, `<svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}">${forma}</svg>`, tam, tam, { sombra: 0 });
  });
}

export function animarParticulas(lista, t, yMin = 365, alto = 435) {
  lista.forEach((p, i) => {
    const fase = hash01(i * 37 + 11) * Math.PI * 2;
    const vel = 24 + (i % 4) * 11;
    const x = 68 + ((i * 98 + Math.sin(t * 1.2 + fase) * 24) % 584);
    const y = yMin + ((t * vel + i * 110 + hash01(i * 19) * alto) % alto);
    p.poner({ x, y, r: t * (16 + i * 5) + fase * 18, op: 0.4 + 0.25 * Math.sin(t * 2 + fase) });
  });
}

// ---------------------------------------------------------------- componentes collage y props articulados
export function crearRecorteImagen(padre, {
  archivo, w = 320, h = 360, cinta = true, etiqueta = '', filtro = '', fondoImg = '#FFFFFF',
} = {}) {
  const html = `<div style="width:${w}px;height:${h}px;position:relative;box-sizing:border-box;background:${fondoImg};border:6px solid ${C.blanco};border-radius:16px;outline:4px solid ${C.tinta};overflow:visible;font-family:${FUENTE}">
    ${cinta ? `<div style="position:absolute;top:-15px;left:50%;transform:translateX(-50%) rotate(-2.5deg);width:96px;height:26px;background:rgba(255,225,77,0.86);border:2.5px solid rgba(26,26,26,0.35);border-radius:4px;z-index:3"></div>` : ''}
    <div style="width:100%;height:100%;border-radius:10px;overflow:hidden;position:relative;background:${fondoImg}">
      <img class="img-recorte" src="${RUTA_REC}/${archivo}" style="width:100%;height:100%;object-fit:cover;display:block;${filtro ? `filter:${filtro};` : ''}" />
    </div>
    ${etiqueta ? `<div class="etq-recorte" style="position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);background:${C.tinta};color:${C.blanco};padding:4px 14px;border-radius:10px;border:3px solid ${C.blanco};font-weight:900;font-size:18px;letter-spacing:.05em;white-space:nowrap;z-index:4">${etiqueta}</div>` : ''}
  </div>`;
  const obj = objeto(padre, html, w, h, { sombra: 10 });
  const img = obj.el.querySelector('.img-recorte');
  obj.ponerFiltro = (f) => { if (img) img.style.filter = f; };
  return obj;
}

export function crearStickerSVG(padre, { archivo, w = 220, h = 220 } = {}) {
  const html = `<div style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center">
    <img src="${RUTA_REC}/${archivo}" style="width:100%;height:100%;object-fit:contain;display:block" />
  </div>`;
  return objeto(padre, html, w, h, { sombra: 0 });
}

export function crearSelloRojo(padre, { texto = 'RECHAZADO', color = C.rojo, w = 360, h = 92 } = {}) {
  const html = `<div style="width:${w}px;height:${h}px;box-sizing:border-box;border:7px solid ${color};border-radius:16px;background:rgba(255,255,255,0.95);display:flex;align-items:center;justify-content:center;font-family:${FUENTE};box-shadow:0 7px 0 rgba(26,26,26,0.22)">
    <div style="border:3px dashed ${color};border-radius:10px;padding:6px 20px;font-weight:900;font-size:38px;letter-spacing:.06em;color:${color};line-height:1;white-space:nowrap">${texto}</div>
  </div>`;
  return objeto(padre, html, w, h, { sombra: 0 });
}

export function crearPlacaCifra(padre, {
  etiqueta = 'ACUERDO', cifra = '$19,000M', colorCifra = C.oro, fondo = C.blanco, w = 400, h = 128,
} = {}) {
  const html = `<div style="width:${w}px;height:${h}px;box-sizing:border-box;background:${fondo};border:6px solid ${C.tinta};border-radius:20px;padding:10px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FUENTE}">
    <div style="font-size:16px;font-weight:800;letter-spacing:.12em;color:${fondo === C.tinta ? '#CBD5E1' : C.gris};text-transform:uppercase">${etiqueta}</div>
    <div class="cifra" style="font-family:${FUENTE_MONO};font-size:52px;font-weight:800;color:${colorCifra};line-height:1.06;letter-spacing:-.02em;white-space:nowrap">${cifra}</div>
  </div>`;
  const obj = objeto(padre, html, w, h, { sombra: 8 });
  const elC = obj.el.querySelector('.cifra');
  obj.ponerCifra = (txt) => { if (elC) elC.textContent = txt; };
  return obj;
}

/** Pluma estilográfica articulada (para firmar contratos en beats 01 y 18). */
export function crearPlumaArticulada(padre) {
  const html = `<svg width="110" height="160" viewBox="0 0 110 160" style="display:block;overflow:visible">
    <g transform="rotate(32 55 80)">
      <rect x="44" y="10" width="22" height="100" rx="8" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="3"/>
      <rect x="44" y="88" width="22" height="14" fill="${C.oro}"/>
      <polygon points="46,110 64,110 55,148" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="55" cy="126" r="3" fill="${C.tinta}"/>
    </g>
  </svg>`;
  return objeto(padre, html, 110, 160, { sombra: 6 });
}

/** Contrato articulado con contador animado de monto y trazo de firma sincronizado. */
export function crearContratoFirma(padre, { subtitulo = 'ACUERDO DE COMPRA' } = {}) {
  const html = `<div style="width:450px;height:360px;box-sizing:border-box;background:${C.papel};border:6px solid ${C.tinta};border-radius:22px;padding:20px 24px;position:relative;font-family:${FUENTE}">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid ${C.tinta};padding-bottom:10px">
      <div style="font-weight:900;font-size:19px;letter-spacing:.08em;color:${C.tinta}">${subtitulo}</div>
      <div style="background:${C.oro};color:${C.tinta};font-weight:900;font-size:15px;padding:3px 10px;border-radius:8px;border:3px solid ${C.tinta}">2014</div>
    </div>
    <div class="monto-c" style="margin-top:16px;font-family:${FUENTE_MONO};font-weight:800;font-size:36px;color:${C.verdeOsc};text-align:center;background:#E8F8EE;border:4px solid ${C.tinta};border-radius:14px;padding:10px 6px">$0</div>
    <div style="margin-top:16px;display:flex;flex-direction:column;gap:8px">
      <div style="height:9px;width:92%;background:#D8D2C5;border-radius:5px"></div>
      <div style="height:9px;width:76%;background:#D8D2C5;border-radius:5px"></div>
    </div>
    <div style="position:absolute;left:24px;right:24px;bottom:20px">
      <svg width="390" height="68" viewBox="0 0 390 68" style="display:block;overflow:visible">
        <line x1="0" y1="56" x2="390" y2="56" stroke="${C.tinta}" stroke-width="4"/>
        <path class="trazo-firma" d="M24 48 C52 10 72 8 86 44 C98 18 124 16 142 42 C166 14 190 50 226 30 C254 14 286 44 346 24" fill="none" stroke="${C.azulFb}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="460" stroke-dashoffset="460"/>
      </svg>
      <div style="font-size:14px;font-weight:800;letter-spacing:.12em;color:${C.gris};margin-top:2px">FIRMA — JAN KOUM</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 450, 360, { sombra: 10 });
  const trazo = obj.el.querySelector('.trazo-firma');
  const montoEl = obj.el.querySelector('.monto-c');
  obj.firmar = (p) => { if (trazo) trazo.style.strokeDashoffset = String(460 * (1 - lim(p))); };
  obj.ponerMonto = (txt) => { if (montoEl) montoEl.textContent = txt; };
  return obj;
}

/** Post-it amarillo articulado: revela y subraya cada línea una por una. */
export function crearPostItArticulado(padre, { lineas = ['SIN ANUNCIOS.', 'SIN JUEGOS.', 'SIN TRUCOS.'] } = {}) {
  const html = `<div style="width:430px;height:270px;box-sizing:border-box;background:${C.amarillo};border:6px solid ${C.tinta};border-radius:10px 10px 38px 10px;padding:30px 26px 20px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;top:-15px;left:50%;transform:translateX(-50%);width:30px;height:30px;border-radius:50%;background:${C.rojo};border:4px solid ${C.tinta}"></div>
    <div style="display:flex;flex-direction:column;gap:14px">
      ${lineas.map((l, idx) => `<div class="pi-l-${idx}" style="font-weight:900;font-size:34px;color:${C.tinta};line-height:1.05;border-bottom:4px solid rgba(26,26,26,0.18);padding-bottom:6px;opacity:0;transform:translateX(-24px);display:flex;align-items:center;justify-content:space-between"><span>${l}</span><span style="color:${C.rojo};font-size:28px">X</span></div>`).join('')}
    </div>
  </div>`;
  const obj = objeto(padre, html, 430, 270, { sombra: 10 });
  const filas = lineas.map((_, i) => obj.el.querySelector(`.pi-l-${i}`));
  obj.revelar = (i, p) => {
    const el = filas[i];
    if (!el) return;
    const q = lim(p);
    el.style.opacity = String(q);
    el.style.transform = `translateX(${((1 - q) * -28).toFixed(1)}px)`;
  };
  return obj;
}

/** Talón de cupones de comida (compacto para 0 solapes en beat 17). */
export function crearBoletoCupon(padre, { titulo = 'CUPONES DE COMIDA', sub = 'SERVICIOS SOCIALES · 1992' } = {}) {
  const html = `<div style="width:470px;height:142px;box-sizing:border-box;background:#F6E7C1;border:6px solid ${C.tinta};border-radius:18px;padding:12px 22px;position:relative;font-family:${FUENTE};display:flex;flex-direction:column;justify-content:center;gap:5px">
    <div style="position:absolute;left:-13px;top:50%;transform:translateY(-50%);width:24px;height:24px;border-radius:50%;background:${C.ambar};border:5px solid ${C.tinta}"></div>
    <div style="position:absolute;right:-13px;top:50%;transform:translateY(-50%);width:24px;height:24px;border-radius:50%;background:${C.ambar};border:5px solid ${C.tinta}"></div>
    <div style="font-size:15px;font-weight:800;letter-spacing:.12em;color:${C.gris};text-align:center">${sub}</div>
    <div style="font-size:32px;font-weight:900;color:${C.tinta};text-align:center;letter-spacing:.03em;line-height:1">${titulo}</div>
    <div style="font-family:${FUENTE_MONO};font-size:16px;font-weight:800;color:${C.rojo};text-align:center">FOLIO #001992 — ASISTENCIA BÁSICA</div>
  </div>`;
  return objeto(padre, html, 470, 142, { sombra: 8 });
}

/** Gráfico exponencial articulado (0 → 450M + 55 puntos encendiéndose en oleada). */
export function crearGraficoUsuarios(padre) {
  const puntos55 = Array.from({ length: 55 }, (_, i) => {
    const col = i % 11;
    const fil = Math.floor(i / 11);
    return `<circle class="pt55" data-i="${i}" cx="${16 + col * 21}" cy="${14 + fil * 17}" r="5.5" fill="#CBD5E1"/>`;
  }).join('');
  const html = `<div style="width:540px;height:390px;box-sizing:border-box;background:${C.blanco};border:6px solid ${C.tinta};border-radius:24px;padding:18px 22px;position:relative;font-family:${FUENTE}">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div style="font-weight:900;font-size:19px;color:${C.gris};letter-spacing:.08em">USUARIOS ACTIVOS</div>
      <div class="contador" style="font-family:${FUENTE_MONO};font-weight:800;font-size:38px;color:${C.verdeOsc}">0M</div>
    </div>
    <svg width="484" height="176" viewBox="0 0 484 176" style="display:block;margin-top:6px;overflow:visible">
      <line x1="16" y1="164" x2="468" y2="164" stroke="${C.tinta}" stroke-width="4"/>
      <line x1="16" y1="164" x2="16" y2="12" stroke="${C.tinta}" stroke-width="4"/>
      <path class="curva-crec" d="M22 158 C120 154 220 140 300 96 C366 58 416 26 460 14" fill="none" stroke="${C.verde}" stroke-width="10" stroke-linecap="round" stroke-dasharray="560" stroke-dashoffset="560"/>
      <circle class="punto-top" cx="460" cy="14" r="12" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4" opacity="0"/>
      <text x="26" y="152" font-family="${FUENTE_MONO}" font-weight="800" font-size="14" fill="${C.gris}">2009</text>
      <text x="424" y="152" font-family="${FUENTE_MONO}" font-weight="800" font-size="14" fill="${C.verdeOsc}">2014</text>
    </svg>
    <div style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;background:#EDF7F0;border:4px solid ${C.tinta};border-radius:14px;padding:8px 14px">
      <svg width="246" height="92" viewBox="0 0 246 92" style="display:block">${puntos55}</svg>
      <div style="text-align:right">
        <div class="num55" style="font-family:${FUENTE_MONO};font-weight:900;font-size:46px;color:${C.tinta};line-height:1">0</div>
        <div style="font-weight:900;font-size:17px;color:${C.gris}">PERSONAS</div>
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 540, 390, { sombra: 10 });
  const curva = obj.el.querySelector('.curva-crec');
  const punto = obj.el.querySelector('.punto-top');
  const cont = obj.el.querySelector('.contador');
  const num55 = obj.el.querySelector('.num55');
  const pts = Array.from(obj.el.querySelectorAll('.pt55'));
  obj.progresar = (pCurva, pEquipo) => {
    const q = lim(pCurva);
    if (curva) curva.style.strokeDashoffset = String(560 * (1 - q));
    if (punto) punto.setAttribute('opacity', q > 0.85 ? '1' : '0');
    if (cont) cont.textContent = `${Math.round(q * 450)}M`;
    const nActivos = Math.round(lim(pEquipo) * 55);
    if (num55) num55.textContent = String(nActivos);
    pts.forEach((c, idx) => c.setAttribute('fill', idx < nActivos ? C.verdeOsc : '#CBD5E1'));
  };
  return obj;
}

/** Edificio articulado: crece piso a piso y enciende ventanas en secuencia (Beat 19). */
export function crearEdificioArticulado(padre) {
  const pisos = Array.from({ length: 6 }, (_, f) => {
    const y = 310 - f * 52;
    const vens = [0, 1, 2].map((col) =>
      `<rect class="ven" data-f="${f}" x="${96 + col * 52}" y="${y + 10}" width="32" height="30" rx="5" fill="#475569" stroke="${C.tinta}" stroke-width="3"/>`
    ).join('');
    return `<g class="piso-${f}" opacity="0"><rect x="68" y="${y}" width="204" height="52" rx="6" fill="#2A4D69" stroke="${C.tinta}" stroke-width="6"/>${vens}</g>`;
  }).join('');
  const html = `<svg width="340" height="410" viewBox="0 0 340 410" style="display:block;overflow:visible">
    <rect x="44" y="362" width="252" height="28" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    ${pisos}
    <rect class="puerta-ed" x="136" y="314" width="68" height="48" rx="6" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 340, 410, { sombra: 10 });
  const gPisos = Array.from({ length: 6 }, (_, f) => obj.el.querySelector(`.piso-${f}`));
  const vens = Array.from(obj.el.querySelectorAll('.ven'));
  const pEd = obj.el.querySelector('.puerta-ed');
  obj.construirPisos = (p) => {
    const q = lim(p);
    const nivel = q * 6;
    gPisos.forEach((g, f) => {
      if (!g) return;
      const loc = lim(nivel - f);
      g.setAttribute('opacity', loc > 0.02 ? '1' : '0');
      g.setAttribute('transform', `translate(0 ${((1 - loc) * 32).toFixed(1)})`);
    });
    if (pEd) pEd.setAttribute('opacity', q > 0.15 ? '1' : '0');
    vens.forEach((v, idx) => {
      const f = Number(v.getAttribute('data-f')) || 0;
      const enc = nivel > f + 0.65 + (idx % 3) * 0.12;
      v.setAttribute('fill', enc ? C.amarillo : '#475569');
    });
  };
  return obj;
}
export const crearPostIt = crearPostItArticulado;
export const crearEdificioPropio = crearEdificioArticulado;

// ---------------------------------------------------------------- fábrica de beats + sincronizador de palabras
const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

function normPal(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

function crearBuscadorPalabra(A) {
  const pals = (A && A.palabras) || [];
  return (texto, respaldo = (A?.duracion || 6) * 0.5, occ = 0) => {
    const obj = normPal(texto);
    let vistas = 0;
    for (const p of pals) {
      if (normPal(p.txt) === obj) {
        if (vistas === occ) return p.t0;
        vistas += 1;
      }
    }
    return respaldo;
  };
}

function personalizarFondo(papel) {
  if (papel._puerta19m) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._puerta19m = true;
}

function crearUI(esc, n) {
  const A = ANCLAS[idBeat(n)];
  const B = BOMBAS[n];
  const T = TITULO[n] || {};
  return {
    tBomba: Math.max(0.2, (A.tBomba ?? A.duracion * 0.45) - 0.04),
    titular: crearTitular(esc.ui.titular, { texto: T.texto || A.titular, palabraAcento: T.acento || '', colorAcento: T.color || B.fondo }),
    bomba: crearBomba(esc.ui.bomba, { texto: B.texto, fondo: B.fondo, color: B.color, fs: B.fs, x: 360, y: 282, rotFinal: n % 2 ? -2.2 : 2.2, extrusion: true }),
    subtitulos: crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: B.fondo, fg: B.color } }),
  };
}

export function crearBeat(n, { construir, render, camara = {}, fxImpacto = false }) {
  const A = ANCLAS[idBeat(n)];
  const S = sfxEn(ANCLAS, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) => (S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo);
  const palabra = crearBuscadorPalabra(A);
  const tBomba = A.tBomba ?? S.bomba_riser_hit?.[0] ?? Number((A.duracion * 0.45).toFixed(3));
  const ctxT = { A, S, sfx, palabra, tBomba, duracion: A.duracion };
  const base = { zoom: [1.0, 1.04], rot: n % 2 ? [-0.3, 0.3] : [0.3, -0.3], punch: [{ t: tBomba, amp: 0.055 }] };

  return {
    id: idBeat(n),
    duracion: A.duracion,
    papel2d: true,
    actualizar(ctx, tLocal, progreso) {
      const papel = obtenerPapel(ctx);
      personalizarFondo(papel);
      const esc = papel.escena(n, FONDO_BEAT[n], (cont) => ({ ...(construir(cont) || {}), ui: crearUI(cont, n) }), progreso);
      const o = esc.api;
      render(o, tLocal, ctxT);
      o.ui.titular.poner(tLocal);
      o.ui.bomba.poner(tLocal, o.ui.tBomba, { durBeat: A.duracion });
      o.ui.subtitulos.poner(tLocal);

      const fx = crearFXPantalla(null, { ctx });
      fx.ocultarTodo();
      if (fxImpacto) {
        const pBomba = lim(tBomba / Math.max(0.1, A.duracion));
        fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.055, color: '#FFFFFF', intensidad: 0.28 });
        fx.vigneta(0.16);
      }

      const extra = typeof camara === 'function' ? camara(tLocal, ctxT) : camara;
      camaraCapas(esc, progreso, A.duracion, { ...base, ...extra, punch: extra.punch || base.punch });
      transicionEntre(papel, progreso, A.duracion, n);
    },
  };
}

export function transicionEntre(papel, p, durSeg, n) {
  transicionBeat(papel, p, durSeg, {
    entra: n === 1 ? null : TRANSICIONES[n - 1] || null,
    sale: TRANSICIONES[n] || null,
  });
}
