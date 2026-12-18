// Utilería del concepto EL CONGELADOR — `cuenta_congelada` (papel 2D cinético).
// Idea: la cuenta del fallecido se CONGELA → se DESCONGELA con 4 papeles → se EVAPORA
// al Estado si nadie reclama → y se puede PREVENIR (beneficiarios / POD).
// Paleta hielo→calor propia; tarjeta bancaria genérica (sin marcas).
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

/** Paleta propia del proyecto. */
export const C = {
  hielo: '#C9EDF6',
  nieve: '#DCEAF9',
  glaciar: '#BFD9F2',
  duraznoCalido: '#FFDCB8',
  mentaCalida: '#CBF2DC',
  cian: '#2FB6E9', // FRÍO / hielo
  verde: '#12B45C', // DINERO / solución
  rojo: '#F03E2D', // PELIGRO / fraude
  ambar: '#FFA02E', // FAMILIA / calor
  azul: '#1D4E89', // ESTADO / ley
  tinta: '#101828',
  blanco: '#FFFFFF',
  hieloClaro: '#E4F6FD',
  hieloSombra: '#9BD8EC',
  pantalla: '#0E2233',
  cianPantalla: '#7FE3FF',
};

// ---------------------------------------------------------------- tablas por beat
const TOTAL = 21;
export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: TOTAL }, (_, i) => {
    const n = i + 1;
    return [n, n <= 4 ? C.hielo : n <= 8 ? C.nieve : n <= 12 ? C.glaciar : n <= 16 ? C.duraznoCalido : n <= 20 ? C.mentaCalida : C.hielo];
  })
);

/** Fondo por acto (mismo valor que FONDO_BEAT para el tramo; lo usan los beats 13–21). */
export const FONDOS_ACTO = {
  gancho: C.hielo,
  porQue: C.nieve,
  peligro: C.glaciar,
  deshielo: C.duraznoCalido,
  pais: C.mentaCalida,
  cierre: C.hielo,
};

/** Palabra bomba por beat (debe aparecer literalmente en el texto del guion). Igual que BOMBAS_TEXTO en definir_bombas.mjs. */
export const BOMBAS = {
  1: { texto: 'CONGELA', fondo: C.cian, color: C.tinta, fs: 68 },
  2: { texto: 'SALDO', fondo: C.rojo, color: '#FFFFFF', fs: 68 },
  3: { texto: 'CONGELADOR', fondo: C.cian, color: C.tinta, fs: 58 },
  4: { texto: 'HERENCIA', fondo: C.ambar, color: C.tinta, fs: 62 },
  5: { texto: 'BAJO CERO', fondo: C.cian, color: C.tinta, fs: 60 },
  6: { texto: 'DESCONOCIDO', fondo: C.rojo, color: '#FFFFFF', fs: 54 },
  7: { texto: 'FRAUDE', fondo: C.rojo, color: '#FFFFFF', fs: 70 },
  8: { texto: 'CONGELADO', fondo: C.rojo, color: '#FFFFFF', fs: 66 },
  9: { texto: 'SIEMPRE', fondo: C.azul, color: '#FFFFFF', fs: 64 },
  10: { texto: 'AÑOS', fondo: C.azul, color: '#FFFFFF', fs: 70 },
  11: { texto: 'ESTADO', fondo: C.azul, color: '#FFFFFF', fs: 66 },
  12: { texto: 'DESAPARECIENDO', fondo: C.cian, color: C.tinta, fs: 46 },
  13: { texto: 'CUATRO', fondo: C.verde, color: C.tinta, fs: 68 },
  14: { texto: 'PRIMERO', fondo: C.verde, color: C.tinta, fs: 62 },
  15: { texto: 'SEGUNDO', fondo: C.verde, color: C.tinta, fs: 62 },
  16: { texto: 'NOTARIO', fondo: C.verde, color: C.tinta, fs: 62 },
  17: { texto: 'JAMÁS', fondo: C.verde, color: C.tinta, fs: 70 },
  18: { texto: 'BENEFICIARIOS', fondo: C.verde, color: C.tinta, fs: 52 },
  19: { texto: 'POD', fondo: C.ambar, color: C.tinta, fs: 74 },
  20: { texto: 'TU BANCO', fondo: C.ambar, color: C.tinta, fs: 62 },
  21: { texto: 'LISTA', fondo: C.verde, color: C.tinta, fs: 68 },
};

/** Titular: palabra acentuada y su color (por defecto el color de la bomba). `texto` corrige el titularSugerido. */
export const TITULO = {
  1: { acento: 'CONGELA', color: C.azul }, 2: { acento: 'DÓLAR', color: C.rojo }, 3: { acento: 'CONGELADOR', color: C.azul },
  4: { acento: 'SUYO', color: '#B4530A' }, 5: { acento: 'NOTICIA', color: C.azul }, 6: { acento: 'HIELO', color: C.azul },
  7: { acento: 'FRAUDE', color: C.rojo }, 8: { acento: 'NO', color: C.rojo }, 9: { acento: 'NADIE', color: C.azul },
  10: { acento: 'AÑOS', color: C.azul }, 11: { acento: 'ESTADO', color: C.azul }, 12: { acento: 'EVAPORA', color: C.azul },
  13: { acento: 'CUATRO', color: C.verde }, 14: { acento: 'DEFUNCIÓN', color: C.azul }, 15: { acento: 'CUENTAS', color: C.verde },
  16: { acento: 'SOLICITUD', color: C.verde }, 17: { acento: 'NUNCA', color: C.verde }, 18: { acento: 'BENEFICIARIOS', color: C.verde },
  19: { acento: 'POD', color: '#B4530A' }, 20: { acento: 'BUSCA', color: '#B4530A' },
  21: { texto: 'DEJA TU LISTA HOY MISMO', acento: 'LISTA', color: C.verde },
};

/** Transición de la frontera n → n+1 (el beat n la usa de salida y el n+1 de entrada). Sin repetir tipo seguido; X5 prohibida. */
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.cian, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.ambar },
  4: { tipo: 'X1', color: C.hieloClaro, dir: 'izq' },
  5: { tipo: 'X4', color: C.blanco },
  6: { tipo: 'X1', color: C.rojo, dir: 'der' },
  7: { tipo: 'X2', color: C.rojo },
  8: { tipo: 'X3', color: C.azul },
  9: { tipo: 'X1', color: C.glaciar, dir: 'izq' },
  10: { tipo: 'X4', color: C.blanco },
  11: { tipo: 'X2', color: C.azul },
  12: { tipo: 'X1', color: C.duraznoCalido, dir: 'der' },
  13: { tipo: 'X2', color: C.blanco },
  14: { tipo: 'X3', color: C.verde },
  15: { tipo: 'X1', color: C.blanco, dir: 'izq' },
  16: { tipo: 'X4', color: C.blanco },
  17: { tipo: 'X1', color: C.verde, dir: 'der' },
  18: { tipo: 'X2', color: C.blanco },
  19: { tipo: 'X3', color: C.ambar },
  20: { tipo: 'X1', color: C.hieloClaro, dir: 'izq' },
};

// ---------------------------------------------------------------- glifos SVG (sin depender de fuentes del sistema)
function rutaCopo(R) {
  let d = '';
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const f = (k) => (R + ca * R * k).toFixed(1);
    const g = (k) => (R + sa * R * k).toFixed(1);
    d += `M${f(0)} ${g(0)}L${f(0.9)} ${g(0.9)}`;
    for (const lado of [-1, 1]) {
      const b = a + lado * (Math.PI / 3.1);
      d += `M${f(0.52)} ${g(0.52)}L${(R + ca * R * 0.52 + Math.cos(b) * R * 0.26).toFixed(1)} ${(R + sa * R * 0.52 + Math.sin(b) * R * 0.26).toFixed(1)}`;
    }
  }
  return d;
}

const trazoDoble = (d, color, trazo) =>
  `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="${trazo + 3.5}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${trazo}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const SVG_CHECK = (color = C.verde, tam = 30) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">${trazoDoble('M5 16L12 23L26 7', color, 5)}</svg>`;
export const SVG_X = (color = C.rojo, tam = 30) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">${trazoDoble('M7 7L23 23M23 7L7 23', color, 5)}</svg>`;
export const svgCopo = (color = C.blanco, trazo = 3.5, tam = 28) => {
  const R = tam / 2 - trazo;
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}" style="display:block;overflow:visible">${trazoDoble(rutaCopo(R), color, trazo)}</svg>`;
};

// ---------------------------------------------------------------- componentes
export function crearCopo(padre, { tam = 120, color = C.blanco, trazo = 5 } = {}) {
  const R = tam / 2 - trazo * 1.5;
  return objeto(padre, `<svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}" style="display:block;overflow:visible">${trazoDoble(rutaCopo(R), color, trazo)}</svg>`, tam, tam, { sombra: 0 });
}

export function crearCopitos(padre, n = 5) {
  return Array.from({ length: n }, (_, i) => crearCopo(padre, { tam: 24 + (i % 3) * 12, trazo: 3 }));
}

/** Copos pequeños cayendo con deriva determinista por la capa de fondo. */
export function volarCopitos(copitos, t, y0 = 360, alto = 470) {
  copitos.forEach((c, i) => {
    const fase = hash01(i * 41 + 7) * Math.PI * 2;
    const yy = y0 + ((t * (26 + i * 9) + i * 150 + hash01(i * 17) * alto) % alto);
    c.poner({ x: 80 + i * 130 + Math.sin(t * 1.1 + fase) * 22, y: yy, r: t * (8 + i * 4) + fase, op: 0.85 });
  });
}

/** Fondo propio del proyecto: aire frío diagonal + copos grandes tenues (sustituye la decoración del motor). */
export function crearDecorFondo(padre) {
  const lineas = Array.from({ length: 8 }, (_, i) => `<line x1="${-260 + i * 160}" y1="1320" x2="${140 + i * 160}" y2="-40"/>`).join('');
  const copos = [[112, 250, 120], [618, 700, 150], [300, 1030, 92]].map(([x, y, R]) => `<g transform="translate(${x} ${y})"><path d="${rutaCopo(R)}" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('');
  return objeto(padre, `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block"><g stroke="rgba(16,24,40,0.075)" stroke-width="3">${lineas}</g>${copos}</svg>`, 720, 1280, { sombra: 0 });
}

/** Nota lateral vertical (pegatina rotada −90°) pegada al margen. `y` es el centro. */
export function etiquetaVertical(p, { texto, fondo = C.blanco, color = C.tinta, x = 96, y = 600, s = 1, op = 1 }) {
  p.poner({ texto, fondo, color, x, y, s, r: -90, op });
}

/** Tarjeta de cuenta GENÉRICA con escarcha. 600×380. */
export function crearTarjetaFria(padre, { titular = 'TITULAR', saldo = '$12.400', banco = 'TU BANCO' } = {}) {
  const html = `<div style="width:600px;height:380px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:26px;background:#fff;overflow:hidden;position:relative;font-family:${FUENTE}">
    <div class="cuerpo" style="position:absolute;inset:0">
      <div style="position:absolute;left:0;top:0;right:0;height:76px;background:${C.azul};display:flex;align-items:center;justify-content:space-between;padding:0 20px;box-sizing:border-box">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:44px;height:44px;border-radius:12px;background:#fff;border:4px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center">${svgCopo(C.cian, 3, 26)}</div>
          <div class="banco" style="color:#fff;font-weight:900;font-size:24px;letter-spacing:.06em">${banco}</div>
        </div>
        <div style="color:#C7E4F5;font-weight:800;font-size:16px;letter-spacing:.14em">AHORROS</div>
      </div>
      <div style="position:absolute;left:26px;top:100px">
        <div style="font-size:15px;font-weight:800;letter-spacing:.14em;color:#6B7A90">TITULAR</div>
        <div class="nombre" style="font-size:34px;font-weight:900;color:${C.tinta};line-height:1.05">${titular}</div>
      </div>
      <div style="position:absolute;left:26px;top:196px">
        <div style="font-size:15px;font-weight:800;letter-spacing:.14em;color:#6B7A90">SALDO</div>
        <div class="saldo" style="font-size:88px;font-weight:900;line-height:1;color:${C.azul};letter-spacing:-.01em;white-space:nowrap">${saldo}</div>
      </div>
      <div style="position:absolute;right:26px;top:104px;width:56px;height:42px;border-radius:8px;background:${C.ambar};border:4px solid ${C.tinta};box-sizing:border-box"></div>
      <div style="position:absolute;left:26px;bottom:16px;font-size:20px;font-weight:900;letter-spacing:.22em;color:${C.tinta}">&bull;&bull;&bull;&bull; 3907</div>
    </div>
    <div class="hielo" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(120deg,rgba(140,214,240,.55) 0 18px,rgba(210,238,250,.4) 18px 36px)"></div>
  </div>`;
  const obj = objeto(padre, html, 600, 380);
  const elSaldo = obj.el.querySelector('.saldo');
  const elNombre = obj.el.querySelector('.nombre');
  const elHielo = obj.el.querySelector('.hielo');
  const elCuerpo = obj.el.querySelector('.cuerpo');
  obj.ponerSaldo = (texto) => { if (elSaldo) elSaldo.textContent = texto; };
  obj.ponerNombre = (texto) => { if (elNombre) elNombre.textContent = texto; };
  obj.hielar = (v) => {
    if (elHielo) elHielo.style.opacity = String(lim(v));
    if (elCuerpo) elCuerpo.style.filter = `grayscale(${(lim(v) * 0.8).toFixed(3)})`;
  };
  return obj;
}

/** Teléfono con app bancaria y notificación. 340×600. */
export function crearTelefonoNotif(padre, { notif = 'SALDO BLOQUEADO', saldo = '$12.400' } = {}) {
  const html = `<div style="width:340px;height:600px;box-sizing:border-box;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:0;top:0;width:340px;height:600px;border:8px solid ${C.tinta};border-radius:44px;background:${C.pantalla};overflow:hidden"></div>
    <div style="position:absolute;left:12px;top:12px;width:296px;height:576px;border-radius:34px;background:#F4FAFD;overflow:hidden">
      <div style="height:64px;background:${C.azul};display:flex;align-items:center;padding:0 16px;box-sizing:border-box;gap:10px">
        <div style="width:36px;height:36px;border-radius:10px;background:#fff;border:3px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center">${svgCopo(C.cian, 2.5, 22)}</div>
        <div style="color:#fff;font-weight:900;font-size:20px;letter-spacing:.05em">TU BANCO</div>
      </div>
      <div style="padding:22px 18px 0 18px;box-sizing:border-box">
        <div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#6B7A90">SALDO</div>
        <div class="saldo" style="font-size:52px;font-weight:900;color:${C.azul};line-height:1">${saldo}</div>
      </div>
      <div style="margin:20px 18px 0 18px;display:flex;gap:10px">
        <div style="flex:1;height:44px;border:4px solid ${C.tinta};border-radius:12px;background:${C.verde};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;color:${C.tinta}">TRANSFERIR</div>
        <div style="flex:1;height:44px;border:4px solid ${C.tinta};border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;color:${C.tinta}">RETIRAR</div>
      </div>
      <div style="position:absolute;left:0;bottom:0;width:100%;height:46px;background:#E2EEF5;border-top:5px solid ${C.tinta};box-sizing:border-box"></div>
    </div>
    <div class="hielo" style="position:absolute;left:12px;top:12px;width:296px;height:576px;border-radius:34px;opacity:0;background:repeating-linear-gradient(120deg,rgba(140,214,240,.55) 0 16px,rgba(210,238,250,.4) 16px 32px)"></div>
    <div class="notif" style="position:absolute;left:18px;top:214px;width:284px;border:6px solid ${C.tinta};border-radius:18px;background:#FFFFFF;box-sizing:border-box;padding:12px 14px;filter:drop-shadow(6px 6px 0 ${C.tinta});opacity:0">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:34px;height:34px;border-radius:10px;background:${C.cian};border:4px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center">${svgCopo('#FFFFFF', 2.5, 18)}</div>
        <div style="font-weight:800;font-size:14px;letter-spacing:.1em;color:#6B7A90">AHORA · TU BANCO</div>
      </div>
      <div class="ntxt" style="margin-top:6px;font-weight:900;font-size:26px;color:${C.rojo};line-height:1.1">${notif}</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 340, 600);
  const elHielo = obj.el.querySelector('.hielo');
  const elSaldo = obj.el.querySelector('.saldo');
  const elNotif = obj.el.querySelector('.notif');
  const elNtxt = obj.el.querySelector('.ntxt');
  obj.hielar = (v) => { if (elHielo) elHielo.style.opacity = String(lim(v)); };
  obj.ponerSaldo = (texto) => { if (elSaldo) elSaldo.textContent = texto; };
  obj.ponerNotif = (texto) => { if (elNtxt) elNtxt.textContent = texto; };
  obj.notif = (q) => {
    if (!elNotif) return;
    elNotif.style.opacity = String(lim(q));
    elNotif.style.transform = `scale(${mezcla(0.6, 1, lim(q)).toFixed(3)})`;
    elNotif.style.transformOrigin = '50% 0%';
  };
  return obj;
}

/** Cajero automático de papel. 520×620. */
export function crearCajero(padre, { mensaje = 'CONSULTA DE SALDO' } = {}) {
  const teclas = Array.from({ length: 9 }, (_, i) => `<div style="width:60px;height:42px;border:5px solid ${C.tinta};border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px;color:${C.tinta};box-sizing:border-box">${i + 1}</div>`).join('');
  const html = `<div style="width:520px;height:620px;box-sizing:border-box;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:0;top:0;width:520px;height:620px;border:7px solid ${C.tinta};border-radius:30px;background:${C.hieloClaro};overflow:hidden;box-sizing:border-box"></div>
    <div style="position:absolute;left:0;top:0;width:520px;height:120px;border-bottom:7px solid ${C.tinta};background:${C.azul};display:flex;align-items:center;padding:0 24px;box-sizing:border-box;gap:14px">
      <div style="width:44px;height:44px;border-radius:12px;background:#fff;border:4px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center">${svgCopo(C.cian, 3, 26)}</div>
      <div style="color:#fff;font-weight:900;font-size:26px;letter-spacing:.08em">BANCA 24 H</div>
    </div>
    <div class="pantalla" style="position:absolute;left:44px;top:156px;width:432px;height:210px;border:6px solid ${C.tinta};border-radius:18px;background:${C.pantalla};display:flex;align-items:center;justify-content:center;padding:0 16px;box-sizing:border-box">
      <div class="msg" style="font-family:${FUENTE_MONO};font-weight:800;font-size:36px;color:${C.cianPantalla};text-align:center;line-height:1.15">${mensaje}</div>
    </div>
    <div style="position:absolute;left:44px;top:402px;width:200px;height:56px;border:6px solid ${C.tinta};border-radius:12px;background:#fff;box-sizing:border-box"></div>
    <div style="position:absolute;left:20px;top:416px;width:4px;height:28px;border-radius:2px;background:${C.tinta}"></div>
    <div style="position:absolute;right:52px;top:394px;display:grid;grid-template-columns:repeat(3,64px);gap:9px">${teclas}</div>
    <div style="position:absolute;left:44px;bottom:34px;width:432px;height:44px;border:6px solid ${C.tinta};border-radius:12px;background:#fff;box-sizing:border-box"></div>
    <div class="alarma" style="position:absolute;left:0;top:0;width:520px;height:620px;border-radius:30px;opacity:0;background:repeating-linear-gradient(45deg,rgba(240,62,45,.30) 0 22px,rgba(240,62,45,.04) 22px 44px)"></div>
  </div>`;
  const obj = objeto(padre, html, 520, 620);
  const elMsg = obj.el.querySelector('.msg');
  const elAlarma = obj.el.querySelector('.alarma');
  obj.ponerMensaje = (texto, color = C.cianPantalla, fs = 36) => {
    if (!elMsg) return;
    elMsg.innerHTML = texto;
    elMsg.style.color = color;
    elMsg.style.fontSize = `${fs}px`;
  };
  obj.alarma = (v) => { if (elAlarma) elAlarma.style.opacity = String(lim(v)); };
  return obj;
}

/**
 * Congelador-caja del banco con frente de cristal. 560×470.
 * `padreCuerpo` (capa media) lleva la cavidad, el frente y la tapa; `padreCristal` (capa superior)
 * el vidrio. Lo que deba verse DENTRO (bloque de hielo) se crea en la capa del cristal ANTES de llamar a esto.
 */
export function crearCongelador(padreCuerpo, padreCristal, { temp = '-18°' } = {}) {
  const rejas = Array.from({ length: 5 }, () => `<div style="height:26px;border:3px solid ${C.tinta};border-radius:3px;background:#fff;box-sizing:border-box"></div>`).join('');
  const cuerpo = `<div style="width:560px;height:470px;box-sizing:border-box;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:14px;top:120px;width:532px;height:336px;border:7px solid ${C.tinta};border-radius:22px;background:#12324A;box-sizing:border-box"></div>
    <div style="position:absolute;left:26px;top:132px;width:508px;height:312px;border-radius:14px;background:repeating-linear-gradient(115deg,rgba(255,255,255,.08) 0 14px,transparent 14px 30px)"></div>
    <div style="position:absolute;left:40px;bottom:0;width:46px;height:16px;border:5px solid ${C.tinta};border-radius:0 0 8px 8px;background:${C.tinta};box-sizing:border-box"></div>
    <div style="position:absolute;right:40px;bottom:0;width:46px;height:16px;border:5px solid ${C.tinta};border-radius:0 0 8px 8px;background:${C.tinta};box-sizing:border-box"></div>
    <div style="position:absolute;left:14px;top:398px;width:532px;height:62px;border:7px solid ${C.tinta};border-radius:0 0 22px 22px;background:#EAF2F8;box-sizing:border-box"></div>
    <div style="position:absolute;left:34px;top:410px;width:132px;height:40px;border:5px solid ${C.tinta};border-radius:10px;background:${C.pantalla};display:flex;align-items:center;justify-content:center;box-sizing:border-box">
      <div class="temp" style="font-family:${FUENTE_MONO};font-weight:800;font-size:26px;color:${C.cianPantalla}">${temp}</div>
    </div>
    <div style="position:absolute;left:188px;top:412px;width:122px;height:36px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;align-content:center">${rejas}</div>
    <div style="position:absolute;right:30px;top:416px;font-weight:900;font-size:19px;letter-spacing:.08em;color:${C.azul}">SALDOS EN ESPERA</div>
    <div class="tapa" style="position:absolute;left:0;top:0;width:560px;height:120px;border:7px solid ${C.tinta};border-radius:26px 26px 10px 10px;background:${C.cian};box-sizing:border-box;transform-origin:0% 100%">
      <div style="position:absolute;left:26px;top:40px;font-weight:900;font-size:30px;letter-spacing:.06em;color:${C.tinta}">CONGELADOR</div>
      <div style="position:absolute;right:26px;top:36px;width:104px;height:42px;border:5px solid ${C.tinta};border-radius:22px;background:#fff;box-sizing:border-box"></div>
    </div>
  </div>`;
  const cristal = `<div style="width:560px;height:470px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:14px;top:120px;width:532px;height:280px;border:7px solid ${C.tinta};border-radius:22px;box-sizing:border-box;background:rgba(228,246,253,0.30)"></div>
    <div style="position:absolute;left:21px;top:127px;width:518px;height:266px;border-radius:16px;overflow:hidden">
      <div style="position:absolute;left:70px;top:-60px;width:44px;height:440px;background:rgba(255,255,255,.5);transform:rotate(22deg)"></div>
      <div style="position:absolute;left:146px;top:-60px;width:16px;height:440px;background:rgba(255,255,255,.42);transform:rotate(22deg)"></div>
    </div>
  </div>`;
  const obj = objeto(padreCuerpo, cuerpo, 560, 470);
  const vidrio = objeto(padreCristal, cristal, 560, 470, { sombra: 0 });
  const elTapa = obj.el.querySelector('.tapa');
  const elTemp = obj.el.querySelector('.temp');
  const ponerBase = obj.poner.bind(obj);
  obj.poner = (pose = {}) => { ponerBase(pose); vidrio.poner(pose); };
  obj.ponerTemp = (texto) => { if (elTemp) elTemp.textContent = texto; };
  obj.abrirTapa = (q) => { if (elTapa) elTapa.style.transform = `rotate(${(-lim(q) * 46).toFixed(2)}deg)`; };
  return obj;
}

/** Bloque de hielo redondeado con facetas; puede llevar un billete dentro. */
export function crearBloqueHielo(padre, { w = 340, h = 300, conBillete = false } = {}) {
  const bw = Math.min(240, w * 0.7);
  const bh = bw * 0.375;
  const billete = conBillete
    ? `<g transform="translate(${(w / 2 - bw / 2).toFixed(1)} ${(h / 2 - bh / 2 + 4).toFixed(1)}) rotate(-6 ${bw / 2} ${bh / 2})">
        <rect x="0" y="0" width="${bw}" height="${bh}" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="12" y="11" width="${bw - 24}" height="${bh - 22}" rx="8" fill="none" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6" opacity=".5"/>
        <circle cx="${bw / 2}" cy="${bh / 2}" r="${bh * 0.27}" fill="#fff" stroke="${C.tinta}" stroke-width="5"/>
        <text x="${bw / 2}" y="${bh / 2 + bh * 0.15}" text-anchor="middle" font-size="${bh * 0.34}" font-weight="900" fill="${C.tinta}" font-family="${FUENTE}">$</text>
      </g>`
    : '';
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible">
    <rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="46" fill="rgba(228,246,253,0.94)" stroke="${C.tinta}" stroke-width="7"/>
    <path d="M30 ${h - 60} L${w * 0.38} 34 L${w * 0.52} ${h - 78} Z" fill="rgba(255,255,255,0.6)" stroke="${C.tinta}" stroke-width="4"/>
    <path d="M${w * 0.56} ${h - 40} L${w - 40} 60 L${w - 26} ${h - 54} Z" fill="rgba(155,216,236,0.55)" stroke="${C.tinta}" stroke-width="4"/>
    ${billete}
    <path d="M34 66 Q60 30 108 26" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, w, h);
}

export function crearCharco(padre, { w = 300, h = 60 } = {}) {
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible">
    <ellipse cx="${w / 2}" cy="${h / 2 + 4}" rx="${w / 2 - 6}" ry="${h / 2 - 6}" fill="rgba(47,182,233,0.42)" stroke="${C.tinta}" stroke-width="5"/>
    <ellipse cx="${w / 2 - 30}" cy="${h / 2}" rx="${w * 0.16}" ry="${h * 0.14}" fill="rgba(255,255,255,0.8)"/>
  </svg>`;
  return objeto(padre, html, w, h, { sombra: 0 });
}

/** Termómetro vertical con nivel animable. 150×430. */
export function crearTermometro(padre, { etiqueta = '' } = {}) {
  const alto = 430;
  const marcas = [60, 140, 220, 300].map((y) => `<rect x="26" y="${y}" width="14" height="6" rx="3" fill="${C.tinta}"/>`).join('');
  const html = `<svg width="150" height="${alto}" viewBox="0 0 150 ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="42" y="14" width="58" height="330" rx="29" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="71" cy="376" r="46" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect class="tubo" x="50" y="24" width="42" height="312" rx="21" fill="${C.hieloSombra}"/>
    <circle class="bola" cx="71" cy="376" r="34" fill="${C.hieloSombra}"/>
    ${marcas}
    <rect x="104" y="44" width="42" height="34" rx="10" fill="${C.cian}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="125" y="68" text-anchor="middle" font-size="17" font-weight="900" fill="${C.tinta}">0°</text>
    ${etiqueta ? `<rect x="18" y="${alto - 36}" width="114" height="34" rx="10" fill="${C.tinta}"/><text x="75" y="${alto - 11}" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">${etiqueta}</text>` : ''}
  </svg>`;
  const obj = objeto(padre, html, 150, alto, { sombra: 6 });
  const tubo = obj.el.querySelector('.tubo');
  const bola = obj.el.querySelector('.bola');
  obj.nivel = (q, color = C.cian) => {
    const t = lim(q);
    if (tubo) {
      tubo.setAttribute('y', mezcla(336, 24, t).toFixed(1));
      tubo.setAttribute('height', Math.max(0.01, mezcla(0, 312, t)).toFixed(1));
      tubo.setAttribute('fill', color);
    }
    if (bola) bola.setAttribute('fill', color);
  };
  return obj;
}

export function crearPersonaFam(padre, { color = C.ambar, bufanda = true, ojos = true } = {}) {
  const carita = ojos
    ? `<circle cx="55" cy="52" r="5.5" fill="${C.tinta}"/><circle cx="85" cy="52" r="5.5" fill="${C.tinta}"/><path d="M56 72Q70 64 84 72" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>`
    : '';
  const buf = bufanda ? `<rect x="34" y="116" width="72" height="20" rx="10" fill="${C.tinta}"/>` : '';
  const html = `<svg width="140" height="260" viewBox="0 0 140 260" style="display:block;overflow:visible">
    <path d="M22 252V158Q22 102 70 102Q118 102 118 158V252Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="70" cy="54" r="40" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    ${carita}${buf}
  </svg>`;
  return objeto(padre, html, 140, 260, { sombra: 6 });
}

/** Sello ovalado de goma. 430×210. */
export function crearSelloOval(padre, { texto = 'FRAUDE', color = C.rojo } = {}) {
  const fs = texto.length > 12 ? 40 : texto.length > 8 ? 48 : 58;
  const html = `<svg width="430" height="210" viewBox="0 0 430 210" style="display:block;overflow:visible;font-family:${FUENTE}">
    <ellipse cx="215" cy="105" rx="198" ry="92" fill="rgba(255,255,255,0.55)" stroke="${color}" stroke-width="12"/>
    <ellipse cx="215" cy="105" rx="178" ry="74" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="12 8"/>
    <text x="215" y="126" text-anchor="middle" font-size="${fs}" font-weight="900" letter-spacing="2" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 430, 210, { sombra: 0 });
}

/** Dial circular de plazo con arco animable. 300×300. */
export function crearDialPlazo(padre, { texto = '5 AÑOS', color = C.azul } = {}) {
  const html = `<svg width="300" height="300" viewBox="0 0 300 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="150" cy="150" r="140" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8"/>
    <circle cx="150" cy="150" r="106" fill="none" stroke="${C.hieloSombra}" stroke-width="18"/>
    <circle class="arco" cx="150" cy="150" r="106" fill="none" stroke="${color}" stroke-width="18" stroke-linecap="round" transform="rotate(-90 150 150)" stroke-dasharray="666" stroke-dashoffset="666"/>
    <rect x="44" y="116" width="212" height="68" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <text class="txt" x="150" y="163" text-anchor="middle" font-size="${texto.length > 7 ? 30 : 40}" font-weight="900" fill="#FFFFFF">${texto}</text>
  </svg>`;
  const obj = objeto(padre, html, 300, 300);
  const arco = obj.el.querySelector('.arco');
  const txt = obj.el.querySelector('.txt');
  obj.progreso = (q) => { if (arco) arco.setAttribute('stroke-dashoffset', String(666 * (1 - lim(q)))); };
  obj.ponerTexto = (t, fs = 40) => { if (txt) { txt.textContent = t; txt.setAttribute('font-size', String(fs)); } };
  return obj;
}

/** Sede del Estado (tesoro público). 560×520. */
export function crearSedeEstado(padre, { letrero = 'TESORO PÚBLICO' } = {}) {
  const columnas = [52, 251, 450].map((x) => `<rect x="${x}" y="216" width="58" height="230" rx="10" fill="#3D71B0" stroke="${C.tinta}" stroke-width="6"/>`).join('');
  const html = `<svg width="560" height="520" viewBox="0 0 560 520" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="150" width="532" height="356" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="8"/>
    <path d="M110 150 A170 170 0 0 1 450 150 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="8"/>
    <circle cx="280" cy="96" r="22" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="14" y="150" width="532" height="26" fill="${C.tinta}" opacity=".85"/>
    ${columnas}
    <rect x="40" y="446" width="480" height="60" rx="14" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <text x="280" y="486" text-anchor="middle" font-size="30" font-weight="900" letter-spacing="1" fill="${C.tinta}">${letrero}</text>
    <rect x="30" y="120" width="120" height="22" rx="11" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="410" y="106" width="100" height="20" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
  </svg>`;
  return objeto(padre, html, 560, 520);
}

/** Vapor que sube (3 volutas). `poner(t)` con t<0 lo oculta. */
export function crearVapor(padre, { semilla = 1 } = {}) {
  const cont = document.createElement('div');
  Object.assign(cont.style, { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', pointerEvents: 'none', display: 'none' });
  const nodos = [];
  for (let i = 0; i < 3; i += 1) {
    const el = document.createElement('div');
    Object.assign(el.style, { position: 'absolute', transformOrigin: '50% 100%' });
    el.innerHTML = `<svg width="90" height="120" viewBox="0 0 90 120" style="display:block;overflow:visible">
      <path d="M45 112 C18 92 30 66 45 52 C62 38 58 20 45 8" fill="none" stroke="rgba(16,24,40,0.30)" stroke-width="13" stroke-linecap="round"/>
      <path d="M45 112 C18 92 30 66 45 52 C62 38 58 20 45 8" fill="none" stroke="rgba(255,255,255,0.92)" stroke-width="7" stroke-linecap="round"/>
    </svg>`;
    cont.appendChild(el);
    nodos.push(el);
  }
  padre.appendChild(cont);
  return {
    el: cont,
    poner(tSeg, { x = 360, y = 600 } = {}) {
      if (!(tSeg > 0)) { cont.style.display = 'none'; return; }
      cont.style.display = 'block';
      for (let i = 0; i < 3; i += 1) {
        const ciclo = (tSeg * 0.55 + i * 0.33 + hash01(semilla * 13 + i)) % 1;
        const sc = mezcla(0.5, 1.05, ciclo);
        nodos[i].style.opacity = (Math.sin(Math.PI * ciclo) * 0.9).toFixed(3);
        nodos[i].style.transform = `translate(${(x - 45 + (i - 1) * 62 + Math.sin(ciclo * 6.28 + i * 2.1) * 26).toFixed(2)}px,${(y - 120 - ciclo * 190).toFixed(2)}px) scale(${sc.toFixed(3)})`;
      }
    },
  };
}

/** Acta / certificado. 300×380. */
export function crearActaDefuncion(padre, { titulo = 'ACTA DE DEFUNCIÓN' } = {}) {
  const partes = titulo.split(' ');
  const l1 = partes.slice(0, Math.ceil(partes.length / 2)).join(' ');
  const l2 = partes.slice(Math.ceil(partes.length / 2)).join(' ');
  const html = `<svg width="300" height="380" viewBox="0 0 300 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M22 10 H204 L282 88 V352 A16 16 0 0 1 266 368 H22 A16 16 0 0 1 6 352 V26 A16 16 0 0 1 22 10 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <polygon points="204,10 282,88 204,88" fill="${C.hieloClaro}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="22" y="30" width="172" height="60" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="108" y="55" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">${l1}</text>
    <text x="108" y="78" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">${l2 || ''}</text>
    <rect x="30" y="116" width="200" height="12" rx="6" fill="#D4DEEA"/>
    <rect x="30" y="146" width="170" height="12" rx="6" fill="#D4DEEA"/>
    <rect x="30" y="176" width="188" height="12" rx="6" fill="#D4DEEA"/>
    <path d="M40 300 Q80 270 120 296 Q150 312 196 290" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
    <line x1="36" y1="318" x2="230" y2="318" stroke="#CBD5E1" stroke-width="4"/>
    <circle cx="238" cy="272" r="34" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="238" cy="272" r="20" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="7 5"/>
  </svg>`;
  return objeto(padre, html, 300, 380);
}

/** Lista "DESHIELO EN 4 PASOS" con casillas marcables. 600×430. */
export function crearListaDeshielo(padre) {
  const filas = ['CERTIFICADO DE DEFUNCIÓN', 'CUENTAS DEL FALLECIDO', 'HEREDEROS LEGALES', 'SOLICITUD FIRMADA'];
  const html = `<div style="width:600px;height:430px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:24px;background:#FFFFFF;overflow:hidden;font-family:${FUENTE}">
    <div style="height:74px;background:${C.verde};border-bottom:6px solid ${C.tinta};display:flex;align-items:center;padding:0 20px;box-sizing:border-box">
      <div style="font-weight:900;font-size:28px;letter-spacing:.03em;color:${C.tinta}">DESHIELO EN 4 PASOS</div>
    </div>
    ${filas
      .map(
        (f) => `<div style="display:flex;align-items:center;gap:14px;padding:18px 22px;box-sizing:border-box">
        <div class="caja" style="width:44px;height:44px;border:5px solid ${C.tinta};border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;box-sizing:border-box;flex-shrink:0"></div>
        <div class="lbl" style="font-weight:900;font-size:22px;color:${C.tinta};letter-spacing:.02em;white-space:nowrap">${f}</div>
      </div>`
      )
      .join('')}
  </div>`;
  const obj = objeto(padre, html, 600, 430);
  const cajas = Array.from(obj.el.querySelectorAll('.caja'));
  const labels = Array.from(obj.el.querySelectorAll('.lbl'));
  obj.marcar = (idx, q) => {
    const caja = cajas[idx];
    if (!caja) return;
    const hecho = lim(q) > 0.5;
    caja.innerHTML = hecho ? SVG_CHECK(C.verde, 30) : '';
    caja.style.background = hecho ? '#D6F5E2' : '#FFFFFF';
    if (labels[idx]) labels[idx].style.opacity = String(mezcla(1, 0.5, lim(q)));
  };
  return obj;
}

/** Chip blanco "encontrado" con check verde. 250×64. */
export function crearChip(padre, { texto = 'BANCO 1', fs = 30 } = {}) {
  const html = `<div style="width:250px;height:64px;box-sizing:border-box;border:5px solid ${C.tinta};border-radius:32px;background:#FFFFFF;display:flex;align-items:center;gap:12px;padding:0 16px 0 6px;font-family:${FUENTE}">
    <div style="width:48px;height:48px;border-radius:50%;background:${C.verde};border:4px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK('#FFFFFF', 26)}</div>
    <div class="txt" style="font-weight:900;font-size:${fs}px;color:${C.tinta};white-space:nowrap;letter-spacing:.02em">${texto}</div>
  </div>`;
  const obj = objeto(padre, html, 250, 64, { sombra: 6 });
  const elTxt = obj.el.querySelector('.txt');
  obj.ponerTexto = (t) => { if (elTxt) elTxt.textContent = t; };
  return obj;
}

/** Insignia circular de verificación. 60×60. */
export function crearCheckBadge(padre, { color = C.verde } = {}) {
  return objeto(padre, `<div style="width:60px;height:60px;border-radius:50%;background:${color};border:5px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center;filter:drop-shadow(4px 4px 0 ${C.tinta})">${SVG_CHECK('#FFFFFF', 32)}</div>`, 60, 60, { sombra: 0 });
}

/** Cuadro con aspa (prohibido / tachón). `tam`×`tam`. */
export function crearTachon(padre, { tam = 110, fondo = C.tinta, color = C.blanco } = {}) {
  return objeto(padre, `<div style="width:${tam}px;height:${tam}px;border:6px solid ${C.tinta};border-radius:24px;background:${fondo};box-sizing:border-box;display:flex;align-items:center;justify-content:center;filter:drop-shadow(8px 8px 0 ${C.tinta})">${SVG_X(color, tam * 0.64)}</div>`, tam, tam, { sombra: 0 });
}

/** Carnet de identificación genérico. 170×110. */
export function crearCarnet(padre) {
  const html = `<div style="width:170px;height:110px;box-sizing:border-box;border:5px solid ${C.tinta};border-radius:14px;background:#FFFFFF;display:flex;align-items:center;gap:10px;padding:10px;font-family:${FUENTE}">
    <div style="width:56px;height:84px;border-radius:8px;background:${C.hieloSombra};border:4px solid ${C.tinta};box-sizing:border-box;position:relative;overflow:hidden;flex-shrink:0">
      <div style="position:absolute;left:50%;top:12px;width:22px;height:22px;border-radius:50%;background:${C.tinta};transform:translateX(-50%)"></div>
      <div style="position:absolute;left:50%;top:38px;width:40px;height:28px;border-radius:14px 14px 0 0;background:${C.tinta};transform:translateX(-50%)"></div>
    </div>
    <div>
      <div style="font-weight:900;font-size:28px;color:${C.azul};line-height:1">ID</div>
      <div style="margin-top:6px;height:6px;width:70px;border-radius:3px;background:#CBD5E1"></div>
      <div style="margin-top:5px;height:6px;width:54px;border-radius:3px;background:#CBD5E1"></div>
      <div style="margin-top:5px;height:6px;width:62px;border-radius:3px;background:#CBD5E1"></div>
    </div>
  </div>`;
  return objeto(padre, html, 170, 110, { sombra: 6 });
}

/** Llave dorada con etiqueta. 240×420. */
export function crearLlavePOD(padre, { etiqueta = 'POD' } = {}) {
  const html = `<svg width="240" height="420" viewBox="0 0 240 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="120" cy="90" r="70" fill="none" stroke="${C.tinta}" stroke-width="26"/>
    <circle cx="120" cy="90" r="70" fill="none" stroke="${C.ambar}" stroke-width="14"/>
    <rect x="103" y="150" width="34" height="220" rx="14" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="137" y="230" width="52" height="26" rx="10" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="137" y="276" width="40" height="24" rx="10" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="30" y="330" width="180" height="56" rx="16" fill="${C.tinta}"/>
    <text x="120" y="370" text-anchor="middle" font-size="34" font-weight="900" letter-spacing="2" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 240, 420);
}

/** Mapa de puntos (las Américas). 480×340. */
export function crearMapaPuntos(padre) {
  const filas = [
    '0111111111100000', '1111111111110000', '0111111111100000', '0001111110000000', '0000111100000000',
    '0000011000000000', '0000000111100000', '0000001111111000', '0000000111111000', '0000000011110000', '0000000000100000',
  ];
  let dots = '';
  filas.forEach((fila, iy) => {
    [...fila].forEach((c, ix) => {
      if (c === '1') dots += `<circle cx="${34 + ix * 27.5}" cy="${26 + iy * 29}" r="6.5" fill="${C.azul}" opacity=".55"/>`;
    });
  });
  return objeto(padre, `<svg width="480" height="340" viewBox="0 0 480 340" style="display:block;overflow:visible">${dots}</svg>`, 480, 340, { sombra: 0 });
}

/** Libreta "PARA MI FAMILIA" con casillas marcables. 580×440. */
export function crearListaFamilia(padre) {
  const filas = ['MIS BANCOS', 'MIS BENEFICIARIOS', 'MIS PAPELES'];
  const html = `<div style="width:580px;height:440px;box-sizing:border-box;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:0;top:0;width:580px;height:440px;border:7px solid ${C.tinta};border-radius:24px;background:${C.ambar};overflow:hidden;box-sizing:border-box"></div>
    <div style="position:absolute;left:0;top:0;width:580px;height:96px;background:${C.tinta};display:flex;align-items:center;justify-content:space-between;padding:0 24px;box-sizing:border-box">
      <div style="color:#fff;font-weight:900;font-size:30px;letter-spacing:.02em">PARA MI FAMILIA</div>
      <svg width="46" height="42" viewBox="0 0 46 42" style="display:block"><path d="M23 38 C6 24 2 12 12 6 C19 2 23 8 23 8 C23 8 27 2 34 6 C44 12 40 24 23 38 Z" fill="${C.rojo}" stroke="#FFFFFF" stroke-width="4"/></svg>
    </div>
    ${filas
      .map(
        (f, i) => `<div style="position:absolute;left:26px;top:${124 + i * 92}px;width:528px;height:72px;border:5px solid ${C.tinta};border-radius:14px;background:#FFF6E8;display:flex;align-items:center;padding:0 18px;box-sizing:border-box;gap:14px">
        <div class="caja" style="width:40px;height:40px;border:5px solid ${C.tinta};border-radius:9px;background:#fff;flex-shrink:0;display:flex;align-items:center;justify-content:center;box-sizing:border-box"></div>
        <div style="font-weight:900;font-size:26px;color:${C.tinta};letter-spacing:.02em">${f}</div>
      </div>`
      )
      .join('')}
    <div style="position:absolute;left:26px;bottom:12px;font-weight:800;font-size:18px;letter-spacing:.1em;color:${C.tinta};opacity:.7">GUÁRDALA POR ESCRITO</div>
  </div>`;
  const obj = objeto(padre, html, 580, 440);
  const cajas = Array.from(obj.el.querySelectorAll('.caja'));
  obj.marcar = (idx, q) => {
    const caja = cajas[idx];
    if (!caja) return;
    const hecho = lim(q) > 0.5;
    caja.innerHTML = hecho ? SVG_CHECK(C.verde, 26) : '';
    caja.style.background = hecho ? '#D6F5E2' : '#FFFFFF';
  };
  return obj;
}

/** Aviso en dos líneas (uso legal). 560×92. */
export function crearAvisoLineas(padre, { lineas = ['', ''] } = {}) {
  const html = `<div style="width:560px;height:92px;box-sizing:border-box;border:5px solid ${C.tinta};border-radius:16px;background:#FFFFFF;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-family:${FUENTE}">
    ${lineas.map((l) => `<div style="font-weight:800;font-size:21px;letter-spacing:.04em;color:${C.tinta};white-space:nowrap">${l}</div>`).join('')}
  </div>`;
  return objeto(padre, html, 560, 92, { sombra: 6 });
}

// ---------------------------------------------------------------- fábrica de beats
const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

/** Quita la decoración de fondo del motor compartido (círculo, banda, trama) para que el fondo sea el de este proyecto. */
function personalizarFondo(papel) {
  if (papel._congelador) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) el.style.display = 'none';
  }
  papel._congelador = true;
}

function crearUI(esc, n) {
  const A = ANCLAS[idBeat(n)];
  const B = BOMBAS[n];
  const T = TITULO[n] || {};
  return {
    tBomba: Math.max(0.2, (A.tBomba ?? A.duracion * 0.4) - 0.04),
    titular: crearTitular(esc.ui.titular, { texto: T.texto || A.titular, palabraAcento: T.acento || '', colorAcento: T.color || B.fondo }),
    bomba: crearBomba(esc.ui.bomba, { texto: B.texto, fondo: B.fondo, color: B.color, fs: B.fs, x: 360, y: 292, rotFinal: n % 2 ? -3 : 3, extrusion: true }),
    subtitulos: crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: B.fondo, fg: B.color } }),
  };
}

/**
 * Fábrica del esqueleto común: escena con su fondo de acto, UI (titular + bomba + subtítulos),
 * cámara y transición emparejada. `construir(esc)` devuelve los objetos; `render(o, t, ctxT)` los posiciona.
 * ctxT = { A (anclas del beat), S (mapa de SFX), sfx(nombre, respaldo, i), tBomba }.
 */
export function crearBeat(n, { construir, render, camara = {} }) {
  const A = ANCLAS[idBeat(n)];
  const S = sfxEn(ANCLAS, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) => (S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo);
  const tBomba = A.tBomba ?? S.bomba_riser_hit?.[0] ?? Number((A.duracion * 0.4).toFixed(3));
  const ctxT = { A, S, sfx, tBomba };
  const base = { zoom: [1.0, 1.05], rot: n % 2 ? [-0.4, 0.4] : [0.4, -0.4], punch: [{ t: tBomba, amp: 0.06 }] };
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

export function transicionEntre(papel, p, durSeg, n) {
  transicionBeat(papel, p, durSeg, {
    entra: n === 1 ? { tipo: 'X6_INICIAL', foco: [400, 560] } : TRANSICIONES[n - 1] || null,
    sale: TRANSICIONES[n] || null,
  });
}
