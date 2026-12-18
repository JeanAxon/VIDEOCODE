// Utilería del concepto EL BUZÓN — `deudas_fallecido` (papel 2D cinético).
// Concepto: cada deuda es un sobre rojo que llega al buzón familiar; aprendes a
// separar cuáles se pagan de la herencia, cuáles vuelan si no firmaste y cuáles se pegan.
// Paleta propia: azul noche #0F2747, crema sobre #F4E9D2, rojo alerta #E5372B,
// verde solución #1FA463, ámbar #FFB020, tinta #101828.
// Todo determinista (sin Date.now / performance.now / Math.random).
import {
  objeto, crearPegatina, crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  obtenerPapel, sfxEn, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO,
} from '@libreria/papel2d/index.js';
export { crearPegatina };
import { ANCLAS } from './anclasPalabras.js';

export function hexNum(hex) {
  const h = String(hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return parseInt(full, 16) || 0;
}

/** Paleta propia del proyecto EL BUZÓN. */
export const C = {
  azulNoche: '#0F2747',
  cremaSobre: '#F4E9D2',
  papelArchivo: '#E9DFC9',
  azulSuave: '#D7E4F3',
  alertaSuave: '#F8DDD8',
  verdeSuave: '#D5EFE1',
  rojoAlerta: '#E5372B',
  verdeSolucion: '#1FA463',
  ambar: '#FFB020',
  tinta: '#101828',
  blanco: '#FFFFFF',
  grisPapel: '#64748B',
  dorado: '#FFD23F',
};

const TOTAL = 20;
export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: TOTAL }, (_, i) => {
    const n = i + 1;
    if (n <= 3) return [n, C.cremaSobre];
    if (n <= 6) return [n, C.papelArchivo];
    if (n === 9 || n === 10) return [n, C.alertaSuave];
    if (n <= 16) return [n, C.azulSuave];
    if (n <= 19) return [n, C.verdeSuave];
    return [n, C.cremaSobre];
  })
);

/** Palabra bomba por beat (sincronizada con BOMBAS_TEXTO en definir_bombas.mjs). */
export const BOMBAS = {
  1: { texto: '$8.000', fondo: C.rojoAlerta, color: '#FFFFFF', fs: 72 },
  2: { texto: 'COBRADORES', fondo: C.azulNoche, color: '#FFFFFF', fs: 54 },
  3: { texto: 'SOBRES', fondo: C.rojoAlerta, color: '#FFFFFF', fs: 68 },
  4: { texto: 'SUS BIENES', fondo: C.ambar, color: C.tinta, fs: 60 },
  5: { texto: 'PRIMERO', fondo: C.azulNoche, color: '#FFFFFF', fs: 64 },
  6: { texto: 'NO ALCANZA', fondo: C.verdeSolucion, color: '#FFFFFF', fs: 56 },
  7: { texto: 'NO FIRMASTE', fondo: C.verdeSolucion, color: '#FFFFFF', fs: 54 },
  8: { texto: 'NO ES TUYA', fondo: C.verdeSolucion, color: '#FFFFFF', fs: 58 },
  9: { texto: 'AVAL', fondo: C.rojoAlerta, color: '#FFFFFF', fs: 76 },
  10: { texto: 'CONJUNTA', fondo: C.rojoAlerta, color: '#FFFFFF', fs: 62 },
  11: { texto: 'ACEPTAR', fondo: C.ambar, color: C.tinta, fs: 64 },
  12: { texto: 'MÉXICO', fondo: C.verdeSolucion, color: '#FFFFFF', fs: 68 },
  13: { texto: 'RECIBES', fondo: C.azulNoche, color: '#FFFFFF', fs: 64 },
  14: { texto: 'EE. UU.', fondo: C.azulNoche, color: '#FFFFFF', fs: 70 },
  15: { texto: 'POR ESCRITO', fondo: C.verdeSolucion, color: '#FFFFFF', fs: 54 },
  16: { texto: 'REVISAR', fondo: C.ambar, color: C.tinta, fs: 64 },
  17: { texto: 'LISTA', fondo: C.verdeSolucion, color: '#FFFFFF', fs: 72 },
  18: { texto: 'NO FIRMES', fondo: C.rojoAlerta, color: '#FFFFFF', fs: 60 },
  19: { texto: 'NOTARIO', fondo: C.azulNoche, color: '#FFFFFF', fs: 64 },
  20: { texto: 'COMPARTE', fondo: C.ambar, color: C.tinta, fs: 62 },
};

/** Titular: palabra acentuada y color. */
export const TITULO = {
  1: { texto: '¿LA DEUDA ES TUYA?', acento: 'TUYA?', color: C.rojoAlerta },
  2: { acento: 'TRES', color: C.azulNoche },
  3: { acento: 'BUZÓN', color: C.rojoAlerta },
  4: { acento: 'HERENCIA', color: '#B4530A' },
  5: { acento: 'DEUDAS', color: C.rojoAlerta },
  6: { acento: 'ALCANZA?', color: C.verdeSolucion },
  7: { acento: 'FIRMASTE', color: C.verdeSolucion },
  8: { acento: 'AUTOMÁTICO', color: C.verdeSolucion },
  9: { acento: 'FIRMASTE', color: C.rojoAlerta },
  10: { acento: 'CONJUNTAS', color: C.rojoAlerta },
  11: { acento: 'HERENCIA', color: '#B4530A' },
  12: { acento: 'MÉXICO:', color: C.verdeSolucion },
  13: { acento: 'RECIBES', color: C.azulNoche },
  14: { acento: 'EE. UU.:', color: C.azulNoche },
  15: { acento: 'ESCRITO', color: C.verdeSolucion },
  16: { acento: 'PAÍS', color: '#B4530A' },
  17: { acento: 'LISTA', color: C.verdeSolucion },
  18: { acento: 'FIRMES', color: C.rojoAlerta },
  19: { acento: 'CONSULTA', color: C.azulNoche },
  20: { acento: 'LISTA', color: C.verdeSolucion },
};

/** Transiciones frontera n -> n+1 (sin repetir tipo seguido; X5 prohibida). */
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.rojoAlerta, dir: 'der' },
  2: { tipo: 'X2', color: C.azulNoche },
  3: { tipo: 'X3', color: C.ambar },
  4: { tipo: 'X1', color: C.azulNoche, dir: 'izq' },
  5: { tipo: 'X4', color: C.cremaSobre },
  6: { tipo: 'X2', color: C.verdeSolucion },
  7: { tipo: 'X1', color: C.verdeSolucion, dir: 'der' },
  8: { tipo: 'X3', color: C.rojoAlerta },
  9: { tipo: 'X2', color: C.rojoAlerta },
  10: { tipo: 'X1', color: C.ambar, dir: 'izq' },
  11: { tipo: 'X4', color: C.blanco },
  12: { tipo: 'X3', color: C.verdeSolucion },
  13: { tipo: 'X1', color: C.azulNoche, dir: 'der' },
  14: { tipo: 'X2', color: C.azulNoche },
  15: { tipo: 'X3', color: C.ambar },
  16: { tipo: 'X1', color: C.verdeSolucion, dir: 'izq' },
  17: { tipo: 'X4', color: C.blanco },
  18: { tipo: 'X2', color: C.azulNoche },
  19: { tipo: 'X1', color: C.ambar, dir: 'der' },
};

// ---------------------------------------------------------------- glifos SVG
const trazoDoble = (d, color, trazo) =>
  `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="${trazo + 3.5}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${trazo}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const SVG_CHECK = (color = C.verdeSolucion, tam = 32) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 32 32" style="display:block">${trazoDoble('M5 17L13 25L27 7', color, 5)}</svg>`;

export const SVG_X = (color = C.rojoAlerta, tam = 32) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 32 32" style="display:block">${trazoDoble('M7 7L25 25M25 7L7 25', color, 5)}</svg>`;

export const SVG_ESCUDO = (color = C.verdeSolucion, tam = 46) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 48 48" style="display:block">
    <path d="M24 4L40 10V23C40 33 32 41 24 44C16 41 8 33 8 23V10L24 4Z" fill="${color}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M16 24L22 30L33 18" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

export const SVG_LLAMA = (tam = 54) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 54 54" style="display:block">
    <path d="M27 4C35 15 44 22 44 33C44 43 36 50 27 50C18 50 10 43 10 33C10 24 16 17 20 12C20 18 23 21 25 22C24 15 26 9 27 4Z" fill="${C.rojoAlerta}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M27 22C31 27 35 31 35 37C35 42 31 45 27 45C23 45 19 42 19 37C19 31 23 27 27 22Z" fill="${C.ambar}"/>
  </svg>`;

// ---------------------------------------------------------------- decoración de fondo postal
export function crearDecorFondo(padre) {
  const lineas = Array.from({ length: 7 }, (_, i) => `<line x1="${-200 + i * 170}" y1="1320" x2="${180 + i * 170}" y2="-40"/>`).join('');
  const estampilla = `<g transform="translate(530 165) rotate(8)" opacity="0.16">
    <rect x="0" y="0" width="110" height="130" rx="8" fill="none" stroke="${C.azulNoche}" stroke-width="5" stroke-dasharray="10 7"/>
    <circle cx="55" cy="65" r="30" fill="none" stroke="${C.azulNoche}" stroke-width="4"/>
  </g>
  <g transform="translate(54 680) rotate(-10)" opacity="0.13">
    <rect x="0" y="0" width="140" height="92" rx="10" fill="none" stroke="${C.azulNoche}" stroke-width="5"/>
    <path d="M4 6L70 54L136 6" fill="none" stroke="${C.azulNoche}" stroke-width="5"/>
  </g>`;
  return objeto(
    padre,
    `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block"><g stroke="rgba(15,39,71,0.065)" stroke-width="3">${lineas}</g>${estampilla}</svg>`,
    720,
    1280,
    { sombra: 0 }
  );
}

/** Nota lateral vertical pegada al margen izquierdo. */
export function etiquetaVertical(p, { texto, fondo = C.azulNoche, color = '#FFFFFF', x = 78, y = 600, s = 1, op = 1 }) {
  p.poner({ texto, fondo, color, x, y, s, r: -90, op });
}

// ---------------------------------------------------------------- componentes EL BUZÓN

/** Sobre bancario de deuda con carta interior deslizable y sello animable. 520×370. */
export function crearSobreDeuda(padre, { monto = '$8.000', banco = 'TU BANCO', etiqueta = 'AVISO DE COBRO', rojo = true } = {}) {
  const colSobre = rojo ? C.rojoAlerta : C.azulNoche;
  const colSolapa = rojo ? '#C5291F' : '#091A31';
  const html = `<div style="width:520px;height:370px;position:relative;font-family:'Montserrat','Poppins',sans-serif">
    <!-- Carta interior que sube al abrir -->
    <div class="carta" style="position:absolute;left:34px;top:36px;width:452px;height:260px;background:#FFFDF7;border:6px solid ${C.tinta};border-radius:16px;padding:14px 20px;box-sizing:border-box;transform:translateY(0px)">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid ${C.tinta};padding-bottom:6px">
        <div style="font-weight:900;font-size:21px;color:${C.azulNoche};letter-spacing:.04em">${banco}</div>
        <div style="background:${rojo ? C.rojoAlerta : C.verdeSolucion};color:#fff;font-weight:900;font-size:14px;padding:3px 10px;border-radius:8px;letter-spacing:.05em">${etiqueta}</div>
      </div>
      <div style="margin-top:8px;font-size:14px;font-weight:800;letter-spacing:.12em;color:${C.grisPapel}">SALDO PENDIENTE</div>
      <div class="monto" style="font-family:'JetBrains Mono',monospace;font-size:74px;font-weight:800;line-height:0.98;color:${rojo ? C.rojoAlerta : C.azulNoche};margin-top:4px">${monto}</div>
    </div>
    <!-- Cuerpo del sobre -->
    <div style="position:absolute;left:10px;bottom:8px;width:500px;height:205px;background:${colSobre};border:6px solid ${C.tinta};border-radius:18px;overflow:hidden;box-sizing:border-box">
      <svg width="500" height="205" viewBox="0 0 500 205" style="display:block">
        <path d="M0 0L250 122L500 0" fill="none" stroke="${C.tinta}" stroke-width="7"/>
        <path d="M0 205L185 90M500 205L315 90" fill="none" stroke="rgba(16,24,40,0.35)" stroke-width="5"/>
      </svg>
      <div style="position:absolute;left:22px;bottom:14px;background:#FFFDF7;border:4px solid ${C.tinta};border-radius:10px;padding:4px 12px;font-weight:900;font-size:17px;color:${C.tinta};letter-spacing:.05em">PARA: FAMILIA</div>
    </div>
    <!-- Solapa superior -->
    <div class="solapa" style="position:absolute;left:10px;top:157px;width:500px;height:115px;transform-origin:50% 0%;transform:scaleY(1)">
      <svg width="500" height="115" viewBox="0 0 500 115" style="display:block;overflow:visible">
        <path d="M4 4L250 108L496 4Z" fill="${colSolapa}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      </svg>
    </div>
    <!-- Sello superpuesto -->
    <div class="sello" style="position:absolute;left:50%;top:225px;transform:translate(-50%,-50%) rotate(-7deg) scale(1.6);opacity:0;padding:8px 22px;border:6px solid ${C.verdeSolucion};border-radius:14px;background:rgba(255,255,255,0.96);font-weight:900;font-size:32px;color:${C.verdeSolucion};letter-spacing:.06em;white-space:nowrap">NO ES TUYA</div>
  </div>`;
  const obj = objeto(padre, html, 520, 370);
  const carta = obj.el.querySelector('.carta');
  const solapa = obj.el.querySelector('.solapa');
  const sello = obj.el.querySelector('.sello');
  obj.abrir = (q) => {
    const k = lim(q);
    solapa.style.transform = `scaleY(${(1 - 1.75 * k).toFixed(3)})`;
    carta.style.transform = `translateY(${(-108 * k).toFixed(1)}px)`;
  };
  obj.sellar = (q, { texto = 'NO ES TUYA', color = C.verdeSolucion } = {}) => {
    const k = lim(q);
    sello.textContent = texto;
    sello.style.color = color;
    sello.style.borderColor = color;
    sello.style.opacity = k > 0.02 ? '1' : '0';
    sello.style.transform = `translate(-50%,-50%) rotate(-7deg) scale(${mezcla(1.75, 1.0, k).toFixed(3)})`;
  };
  return obj;
}

/** Buzón metálico azul noche con bandera roja y sobres saliendo. 460×440. */
export function crearBuzon(padre, { etiqueta = 'BUZÓN' } = {}) {
  const html = `<div style="width:460px;height:440px;position:relative;font-family:'Montserrat','Poppins',sans-serif">
    <!-- Poste -->
    <div style="position:absolute;left:208px;top:270px;width:44px;height:164px;background:#334155;border:6px solid ${C.tinta};border-radius:8px;box-sizing:border-box"></div>
    <!-- Bandera lateral -->
    <div class="bandera" style="position:absolute;left:342px;top:128px;width:96px;height:110px;transform-origin:12px 92px;transform:rotate(0deg)">
      <div style="position:absolute;left:4px;top:16px;width:16px;height:86px;background:${C.rojoAlerta};border:5px solid ${C.tinta};border-radius:6px"></div>
      <div style="position:absolute;left:14px;top:8px;width:68px;height:42px;background:${C.rojoAlerta};border:5px solid ${C.tinta};border-radius:8px"></div>
    </div>
    <!-- Cuerpo del buzón -->
    <div style="position:absolute;left:56px;top:88px;width:320px;height:198px;background:${C.azulNoche};border:7px solid ${C.tinta};border-radius:100px 100px 18px 18px;box-sizing:border-box;overflow:hidden">
      <div style="position:absolute;left:146px;top:122px;right:14px;height:46px;background:#FFFDF7;border:4px solid ${C.tinta};border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:19px;color:${C.tinta};letter-spacing:.04em">${etiqueta}</div>
    </div>
    <!-- Boca frontal del buzón -->
    <div style="position:absolute;left:56px;top:88px;width:144px;height:198px;background:#1E3A5F;border:7px solid ${C.tinta};border-radius:96px 96px 14px 14px;box-sizing:border-box">
      <div style="position:absolute;left:24px;top:52px;width:82px;height:18px;background:${C.tinta};border-radius:9px"></div>
    </div>
    <!-- Pila de sobres rojos asomando -->
    <div class="sobres" style="position:absolute;left:18px;top:124px;width:130px;height:86px;transform:translateX(0px)">
      <div style="position:absolute;left:0;top:16px;width:110px;height:66px;background:${C.rojoAlerta};border:5px solid ${C.tinta};border-radius:10px;transform:rotate(-11deg)"></div>
      <div style="position:absolute;left:14px;top:6px;width:110px;height:66px;background:#FFFDF7;border:5px solid ${C.tinta};border-radius:10px;transform:rotate(5deg);display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-weight:800;font-size:22px;color:${C.rojoAlerta}">$$$</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 460, 440);
  const bandera = obj.el.querySelector('.bandera');
  const sobres = obj.el.querySelector('.sobres');
  obj.animar = (qBandera, qSobres) => {
    bandera.style.transform = `rotate(${mezcla(78, -6, lim(qBandera)).toFixed(1)}deg)`;
    sobres.style.transform = `translateX(${mezcla(62, -16, lim(qSobres)).toFixed(1)}px)`;
    sobres.style.opacity = lim(qSobres) > 0.02 ? '1' : '0';
  };
  return obj;
}

/** Sobre pequeño decorativo para volar en fondo o ráfagas. 96×66. */
export function crearSobrecito(padre, { color = C.rojoAlerta, texto = '$' } = {}) {
  return objeto(
    padre,
    `<div style="width:96px;height:66px;background:${color};border:4px solid ${C.tinta};border-radius:10px;position:relative;overflow:hidden;box-sizing:border-box;font-family:'JetBrains Mono',monospace">
      <svg width="96" height="66" viewBox="0 0 96 66" style="display:block"><path d="M0 0L48 36L96 0" fill="none" stroke="${C.tinta}" stroke-width="4"/></svg>
      <div style="position:absolute;right:8px;bottom:4px;font-weight:800;font-size:18px;color:#fff">${texto}</div>
    </div>`,
    96,
    66,
    { sombra: 4 }
  );
}

/** Tarjeta de comparación / balanza: HERENCIA vs DEUDAS. 560×390. */
export function crearTarjetaHerencia(padre, { tituloIzq = 'HERENCIA', valorIzq = '$10.000', tituloDer = 'DEUDAS', valorDer = '$8.000', pie = 'LAS DEUDAS SALEN PRIMERO' } = {}) {
  const html = `<div style="width:560px;height:390px;background:#FFFDF7;border:7px solid ${C.tinta};border-radius:24px;position:relative;overflow:hidden;box-sizing:border-box;font-family:'Montserrat','Poppins',sans-serif">
    <div style="height:68px;background:${C.azulNoche};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:24px;letter-spacing:.06em">${pie}</div>
    <div style="display:flex;gap:18px;padding:24px 22px 0">
      <div class="colIzq" style="flex:1;background:${C.verdeSuave};border:5px solid ${C.tinta};border-radius:16px;padding:18px 14px;text-align:center">
        <div style="font-size:17px;font-weight:900;color:${C.azulNoche};letter-spacing:.08em">${tituloIzq}</div>
        <div class="vIzq" style="font-family:'JetBrains Mono',monospace;font-size:44px;font-weight:800;color:${C.verdeSolucion};margin-top:10px">${valorIzq}</div>
      </div>
      <div class="colDer" style="flex:1;background:${C.alertaSuave};border:5px solid ${C.tinta};border-radius:16px;padding:18px 14px;text-align:center">
        <div style="font-size:17px;font-weight:900;color:${C.azulNoche};letter-spacing:.08em">${tituloDer}</div>
        <div class="vDer" style="font-family:'JetBrains Mono',monospace;font-size:44px;font-weight:800;color:${C.rojoAlerta};margin-top:10px">${valorDer}</div>
      </div>
    </div>
    <div class="barra" style="margin:24px 22px 0;height:44px;background:${C.azulNoche};border:5px solid ${C.tinta};border-radius:12px;overflow:hidden;position:relative">
      <div class="relleno" style="height:100%;width:80%;background:${C.rojoAlerta}"></div>
      <div class="etqBarra" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;color:#fff;text-shadow:0 2px 3px rgba(16,24,40,0.85)">SE PAGA DE LA HERENCIA</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 560, 390);
  const relleno = obj.el.querySelector('.relleno');
  const etqBarra = obj.el.querySelector('.etqBarra');
  obj.progresoBarra = (pct, texto, color = C.rojoAlerta) => {
    relleno.style.width = `${Math.round(lim(pct) * 100)}%`;
    relleno.style.background = color;
    if (texto) etqBarra.textContent = texto;
  };
  return obj;
}

/** Documento de contrato con línea de firma y sello de resultado. 520×410. */
export function crearContratoFirma(padre, { titulo = 'CONTRATO DE CRÉDITO', linea1 = 'PRÉSTAMO / TARJETA', linea2 = 'TITULAR: FAMILIAR', firmado = false } = {}) {
  const html = `<div style="width:520px;height:410px;background:#FFFDF7;border:7px solid ${C.tinta};border-radius:22px;position:relative;overflow:hidden;box-sizing:border-box;font-family:'Montserrat','Poppins',sans-serif;padding:22px 26px">
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:5px solid ${C.tinta};padding-bottom:12px">
      <div style="font-weight:900;font-size:23px;color:${C.azulNoche}">${titulo}</div>
      <div class="icono">${firmado ? SVG_X(C.rojoAlerta, 34) : SVG_CHECK(C.verdeSolucion, 34)}</div>
    </div>
    <div style="margin-top:18px;font-weight:800;font-size:20px;color:${C.tinta}">${linea1}</div>
    <div style="margin-top:8px;font-weight:800;font-size:18px;color:${C.grisPapel}">${linea2}</div>
    <div style="margin-top:16px;height:10px;width:92%;background:#E2D7C0;border-radius:5px"></div>
    <div style="margin-top:10px;height:10px;width:74%;background:#E2D7C0;border-radius:5px"></div>
    <div style="position:absolute;left:26px;right:26px;bottom:28px;border-top:4px dashed ${C.tinta};padding-top:10px;display:flex;justify-content:space-between;align-items:flex-end">
      <div>
        <div style="font-size:14px;font-weight:800;letter-spacing:.12em;color:${C.grisPapel}">TU FIRMA</div>
        <div class="firmaTxt" style="font-size:30px;font-weight:900;color:${firmado ? C.rojoAlerta : C.verdeSolucion};margin-top:2px">${firmado ? 'SÍ FIRMASTE (AVAL)' : 'SIN TU FIRMA'}</div>
      </div>
      <div class="badge" style="padding:8px 14px;border:4px solid ${C.tinta};border-radius:12px;background:${firmado ? C.rojoAlerta : C.verdeSolucion};color:#fff;font-weight:900;font-size:18px">${firmado ? 'SÍ TE COBRAN' : 'NO ES TUYA'}</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 520, 410);
  const badge = obj.el.querySelector('.badge');
  obj.marcarBadge = (q) => {
    const k = lim(q);
    badge.style.opacity = k > 0.02 ? '1' : '0';
    badge.style.transform = `scale(${mezcla(1.4, 1, k).toFixed(3)})`;
  };
  return obj;
}

/** Tarjeta de país con bandera estilizada neutra (sin escudos oficiales). 560×380. */
export function crearTarjetaPais(padre, { pais = 'MX', titulo = 'MÉXICO', subtitulo = 'BENEFICIO DE INVENTARIO', detalle = 'Respondes solo hasta el valor de lo que recibes.' } = {}) {
  let bandera = '';
  if (pais === 'MX') {
    bandera = `<svg width="96" height="62" viewBox="0 0 96 62" style="display:block;border:4px solid ${C.tinta};border-radius:10px">
      <rect x="0" y="0" width="32" height="62" fill="#1FA463"/>
      <rect x="32" y="0" width="32" height="62" fill="#FFFFFF"/>
      <rect x="64" y="0" width="32" height="62" fill="#E5372B"/>
    </svg>`;
  } else if (pais === 'US') {
    bandera = `<svg width="96" height="62" viewBox="0 0 96 62" style="display:block;border:4px solid ${C.tinta};border-radius:10px">
      <rect x="0" y="0" width="96" height="62" fill="#FFFFFF"/>
      <rect x="0" y="0" width="96" height="9" fill="#E5372B"/>
      <rect x="0" y="18" width="96" height="9" fill="#E5372B"/>
      <rect x="0" y="36" width="96" height="9" fill="#E5372B"/>
      <rect x="0" y="54" width="96" height="9" fill="#E5372B"/>
      <rect x="0" y="0" width="44" height="34" fill="#0F2747"/>
      <circle cx="12" cy="11" r="3" fill="#FFFFFF"/><circle cx="22" cy="11" r="3" fill="#FFFFFF"/><circle cx="32" cy="11" r="3" fill="#FFFFFF"/>
      <circle cx="17" cy="23" r="3" fill="#FFFFFF"/><circle cx="27" cy="23" r="3" fill="#FFFFFF"/>
    </svg>`;
  } else {
    bandera = `<svg width="96" height="62" viewBox="0 0 96 62" style="display:block;border:4px solid ${C.tinta};border-radius:10px">
      <rect x="0" y="0" width="96" height="62" fill="${C.azulNoche}"/>
      <circle cx="48" cy="31" r="20" fill="${C.ambar}" stroke="#FFFFFF" stroke-width="3"/>
      <path d="M28 31H68M48 11V51" stroke="${C.azulNoche}" stroke-width="3"/>
    </svg>`;
  }
  const colorHeader = pais === 'MX' ? C.verdeSolucion : pais === 'US' ? C.azulNoche : '#B4530A';
  const html = `<div style="width:560px;height:380px;background:#FFFDF7;border:7px solid ${C.tinta};border-radius:24px;overflow:hidden;position:relative;box-sizing:border-box;font-family:'Montserrat','Poppins',sans-serif">
    <div style="height:106px;background:${colorHeader};display:flex;align-items:center;gap:18px;padding:0 24px">
      ${bandera}
      <div>
        <div style="color:#fff;font-weight:900;font-size:36px;line-height:1">${titulo}</div>
        <div style="color:rgba(255,255,255,0.88);font-weight:800;font-size:15px;letter-spacing:.1em;margin-top:4px">REGLA GENERAL</div>
      </div>
    </div>
    <div style="padding:24px 26px">
      <div style="display:inline-block;background:${C.ambar};border:4px solid ${C.tinta};border-radius:12px;padding:6px 14px;font-weight:900;font-size:20px;color:${C.tinta}">${subtitulo}</div>
      <div style="margin-top:18px;font-weight:800;font-size:27px;line-height:1.25;color:${C.tinta}">${detalle}</div>
    </div>
  </div>`;
  return objeto(padre, html, 560, 380);
}

/** Teléfono de llamada de cobrador con escudo protector. 290×470. */
export function crearTelefonoCobrador(padre, { titulo = 'COBRADOR', estado = 'LLAMADA ENTRANTE' } = {}) {
  const html = `<div style="width:290px;height:470px;background:${C.tinta};border:7px solid ${C.tinta};border-radius:36px;padding:12px;box-sizing:border-box;position:relative;font-family:'Montserrat','Poppins',sans-serif">
    <div style="width:100%;height:100%;background:${C.azulNoche};border-radius:24px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding-top:42px">
      <div style="width:74px;height:10px;background:rgba(255,255,255,0.2);border-radius:5px;position:absolute;top:14px"></div>
      <div style="width:88px;height:88px;border-radius:50%;background:${C.rojoAlerta};border:5px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:44px;color:#fff">!</div>
      <div style="margin-top:18px;color:#fff;font-weight:900;font-size:26px;letter-spacing:.04em">${titulo}</div>
      <div style="margin-top:6px;color:#FCA5A5;font-weight:800;font-size:15px;letter-spacing:.1em">${estado}</div>
      <div class="escudo" style="margin-top:34px;background:${C.verdeSolucion};border:4px solid #fff;border-radius:16px;padding:12px 16px;color:#fff;font-weight:900;font-size:19px;text-align:center;opacity:0;transform:scale(0.6)">PIDE TODO<br/>POR ESCRITO</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 290, 470);
  const escudo = obj.el.querySelector('.escudo');
  obj.proteger = (q) => {
    const k = lim(q);
    escudo.style.opacity = k > 0.02 ? '1' : '0';
    escudo.style.transform = `scale(${mezcla(0.6, 1, k).toFixed(3)})`;
  };
  return obj;
}

/** Tarjeta de paso accionable (1, 2, 3). 560×360. */
export function crearTarjetaPaso(padre, { numero = '1', titulo = 'PIDE LA LISTA', detalle = 'Solicita al banco el detalle por escrito y revisa seguros.', color = C.verdeSolucion } = {}) {
  const html = `<div style="width:560px;height:360px;background:#FFFDF7;border:7px solid ${C.tinta};border-radius:24px;overflow:hidden;position:relative;box-sizing:border-box;font-family:'Montserrat','Poppins',sans-serif">
    <div style="height:92px;background:${color};display:flex;align-items:center;gap:16px;padding:0 22px">
      <div style="width:58px;height:58px;border-radius:16px;background:#fff;border:5px solid ${C.tinta};display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-weight:800;font-size:34px;color:${C.tinta}">${numero}</div>
      <div style="color:#fff;font-weight:900;font-size:30px;letter-spacing:.02em">${titulo}</div>
    </div>
    <div style="padding:26px 26px 0;font-weight:800;font-size:28px;line-height:1.28;color:${C.tinta}">${detalle}</div>
    <div class="check" style="position:absolute;right:24px;bottom:22px;opacity:0;transform:scale(0.5)">${SVG_ESCUDO(color, 58)}</div>
  </div>`;
  const obj = objeto(padre, html, 560, 360);
  const check = obj.el.querySelector('.check');
  obj.marcar = (q) => {
    const k = lim(q);
    check.style.opacity = k > 0.02 ? '1' : '0';
    check.style.transform = `scale(${mezcla(0.5, 1, k).toFixed(3)})`;
  };
  return obj;
}

/** Libreta preventiva final "PARA MI FAMILIA". 550×365. */
export function crearListaPreventiva(padre) {
  const filas = ['MIS CUENTAS Y BANCOS', 'MIS DEUDAS Y TARJETAS', 'SEGUROS DE VIDA'];
  const html = `<div style="width:550px;height:365px;border:7px solid ${C.tinta};border-radius:24px;background:${C.ambar};overflow:hidden;position:relative;box-sizing:border-box;font-family:'Montserrat','Poppins',sans-serif">
    <div style="height:76px;background:${C.azulNoche};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
      <div style="color:#fff;font-weight:900;font-size:27px;letter-spacing:.03em">LISTA PARA MI FAMILIA</div>
      ${SVG_ESCUDO(C.verdeSolucion, 42)}
    </div>
    <div style="padding:18px 22px;display:flex;flex-direction:column;gap:14px">
      ${filas
        .map(
          (f) => `<div style="height:64px;border:5px solid ${C.tinta};border-radius:14px;background:#FFFDF7;display:flex;align-items:center;padding:0 16px;gap:14px">
            <div class="caja" style="width:36px;height:36px;border:4px solid ${C.tinta};border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center"></div>
            <div style="font-weight:900;font-size:23px;color:${C.tinta}">${f}</div>
          </div>`
        )
        .join('')}
    </div>
  </div>`;
  const obj = objeto(padre, html, 550, 365);
  const cajas = Array.from(obj.el.querySelectorAll('.caja'));
  obj.marcar = (idx, q) => {
    const c = cajas[idx];
    if (!c) return;
    const ok = lim(q) > 0.5;
    c.innerHTML = ok ? SVG_CHECK(C.verdeSolucion, 24) : '';
    c.style.background = ok ? '#D5EFE1' : '#FFFFFF';
  };
  return obj;
}

/** Aviso informativo legal en zona segura. 540×72. */
export function crearAvisoLegal(padre) {
  const html = `<div style="width:540px;height:72px;border:5px solid ${C.tinta};border-radius:14px;background:#FFFFFF;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Montserrat','Poppins',sans-serif">
    <div style="font-weight:900;font-size:19px;color:${C.azulNoche};letter-spacing:.05em">CONTENIDO INFORMATIVO</div>
    <div style="font-weight:800;font-size:16px;color:${C.grisPapel};letter-spacing:.04em">NO ES ASESORÍA LEGAL</div>
  </div>`;
  return objeto(padre, html, 540, 72, { sombra: 5 });
}

// ---------------------------------------------------------------- fábrica de beats
const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

function personalizarFondo(papel) {
  if (papel._buzon) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._buzon = true;
}

function crearUI(esc, n) {
  const A = ANCLAS[idBeat(n)];
  const B = BOMBAS[n];
  const T = TITULO[n] || {};
  return {
    tBomba: Math.max(0.2, (A.tBomba ?? A.duracion * 0.45) - 0.04),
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
      y: 292,
      rotFinal: n % 2 ? -3 : 3,
      extrusion: true,
    }),
    subtitulos: crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: B.fondo, fg: B.color } }),
  };
}

export function transicionEntre(papel, p, durSeg, n) {
  transicionBeat(papel, p, durSeg, {
    entra: n === 1 ? null : TRANSICIONES[n - 1] || null,
    sale: TRANSICIONES[n] || null,
  });
}

export function crearBeat(n, { construir, render, camara = {} }) {
  const A = ANCLAS[idBeat(n)];
  const S = sfxEn(ANCLAS, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) => (S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo);
  const tBomba = A.tBomba ?? S.bomba_riser_hit?.[0] ?? Number((A.duracion * 0.45).toFixed(3));
  const ctxT = { A, S, sfx, tBomba };
  const base = { zoom: [1.0, 1.045], rot: n % 2 ? [-0.35, 0.35] : [0.35, -0.35], punch: [{ t: tBomba, amp: 0.06 }] };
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
      const extra = typeof camara === 'function' ? camara(tLocal, ctxT) : camara;
      camaraCapas(esc, progreso, A.duracion, { ...base, ...extra, punch: extra.punch || base.punch });
      transicionEntre(papel, progreso, A.duracion, n);
    },
  };
}
