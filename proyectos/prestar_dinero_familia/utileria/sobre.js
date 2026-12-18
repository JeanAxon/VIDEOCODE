// Paleta, fondos, palabras bomba y utilidades del concepto EL SOBRE QUE SE ROMPE.
// Proyecto prestar_dinero_familia (papel 2D cinético). Todo determinista.
import { C as C_LIB, FUENTE as FUENTE_LIB, objeto } from '@libreria/papel2d/index.js';

/** Paleta oficial del plan maestro (§2.1). */
export const C = {
  papelKraft: '#F5E6CC',
  rosaTension: '#FBD9DA',
  grisUrbano: '#E4EAF2',
  ambarPeligro: '#FDE2B8',
  mentaLimite: '#D1F2E1',
  pergaminoClaro: '#F5EFE4',
  rojo: '#C92A2A',
  verde: '#0F9D58',
  oro: '#F59E0B',
  azul: '#2563EB',
  tinta: '#151821',
  blanco: '#FFFFFF',
  gris: '#8A94A6',
  verdeClaro: '#E6F7EE',
  rojoClaro: '#FBE3E3',
  oroClaro: '#FFF1D6',
  azulClaro: '#E3EDFB',
  // alias para componentes que esperan nombres base
  durazno: '#F5E6CC',
  menta: '#D1F2E1',
};

/** Fondo de cada beat (1..20) según los 6 actos del plan. */
export const FONDO_BEAT = [
  C.papelKraft, C.papelKraft, C.papelKraft,
  C.rosaTension, C.rosaTension, C.rosaTension, C.rosaTension,
  C.grisUrbano, C.grisUrbano, C.grisUrbano, C.grisUrbano,
  C.ambarPeligro, C.ambarPeligro, C.ambarPeligro,
  C.mentaLimite, C.mentaLimite, C.mentaLimite, C.mentaLimite,
  C.pergaminoClaro, C.pergaminoClaro,
];

/** Palabra bomba por beat (coincide con definir_bombas.mjs). */
export const BOMBAS = [
  'DOS COSAS', 'VIERNES', 'CUARTA', 'PENA', 'VISTO', 'CULPA', 'MALO',
  'VACACIONES', 'BANCO', 'ÚLTIMO', 'REGALO', 'TARJETA', 'HISTORIAL',
  'LÍMITES', 'PERDER', 'ESCRITO', 'AVAL', 'POLÍTICA', 'RELACIÓN', 'VERDAD',
];

export const FUENTE = FUENTE_LIB;

/** Convierte '#RRGGBB' en entero 0xRRGGBB (para crearEscenaBase). */
export function hexNum(hex) {
  const limpio = String(hex || '#000000').replace('#', '');
  return parseInt(limpio.length === 3 ? limpio.split('').map((c) => c + c).join('') : limpio, 16);
}

let fuentesCargadas = false;
export async function precargarFuentesProyecto(rutaBase = '/libreria/fuentes') {
  if (fuentesCargadas) return;
  const defs = [
    ['Montserrat', `${rutaBase}/montserrat-900.woff2`, '900'],
    ['Montserrat', `${rutaBase}/montserrat-800.woff2`, '800'],
    ['Inter', `${rutaBase}/inter-700.woff2`, '700'],
    ['Inter', `${rutaBase}/inter-600.woff2`, '600'],
    ['JetBrains Mono', `${rutaBase}/jetbrains-mono-800.woff2`, '800'],
    ['JetBrains Mono', `${rutaBase}/jetbrains-mono-700.woff2`, '700'],
  ];
  await Promise.all(
    defs.map(async ([familia, url, weight]) => {
      try {
        const ff = new FontFace(familia, `url(${url})`, { weight, style: 'normal' });
        await ff.load();
        document.fonts.add(ff);
      } catch (_) {}
    })
  );
  try {
    await document.fonts.load('900 52px "Montserrat"');
    await document.fonts.load('800 42px "JetBrains Mono"');
  } catch (_) {}
  fuentesCargadas = true;
}

/** Fondo decorado: capa base + marco de tinta + trama de puntos determinista. */
export function crearDecorFondo(capa, color, { puntos = true } = {}) {
  const cont = document.createElement('div');
  cont.style.cssText = `position:absolute;inset:0;background:${color};overflow:hidden;`;
  if (puntos) {
    const trama = document.createElement('div');
    trama.style.cssText =
      'position:absolute;inset:0;opacity:.16;' +
      'background-image:radial-gradient(#151821 1.2px, transparent 1.3px);' +
      'background-size:26px 26px;';
    cont.appendChild(trama);
  }
  const marco = document.createElement('div');
  marco.style.cssText =
    'position:absolute;left:18px;top:18px;right:18px;bottom:18px;' +
    `border:5px solid ${C.tinta};border-radius:22px;`;
  cont.appendChild(marco);
  capa.appendChild(cont);
  return cont;
}

/** Etiqueta vertical de tinta con texto rotado -90°. */
export function etiquetaVertical(padre, texto, { x = 70, y = 640, color = C.tinta, fondo = C.blanco, fs = 22 } = {}) {
  const obj = objeto(padre, '', 46, 300, { sombra: 6 });
  obj.el.style.display = 'none';
  obj.el.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
    <span style="transform:rotate(-90deg);white-space:nowrap;font-family:${FUENTE};font-weight:800;font-size:${fs}px;letter-spacing:.16em;color:${color};background:${fondo};border:4px solid ${C.tinta};border-radius:10px;padding:8px 16px;">${texto}</span>
  </div>`;
  obj.poner({ x, y, op: 1 });
  return obj;
}

/** Ease-out cúbico determinista (0..1). */
export function easeOut(p) {
  const x = Math.min(1, Math.max(0, p));
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Anima la entrada y salida de un objeto con sacudida opcional en tBomba.
 * Pensado para beats compactos: posiciona/escala el conjunto como función pura de t.
 */
export function animar(obj, t, opts = {}) {
  const {
    x = 360, y = 640, s = 1, r = 0,
    entrada = 0.4, salida = 0.3, duracion = 7,
    tBomba = null, sacudida = 0, opBase = 1, desde = 0.72,
  } = opts;
  const pIn = Math.min(1, Math.max(0, t / Math.max(0.001, entrada)));
  const eIn = easeOut(pIn);
  let xx = x, yy = y, rr = r, ss = s * (desde + (1 - desde) * eIn);
  if (tBomba !== null && sacudida > 0) {
    const d = t - tBomba;
    if (d >= 0 && d < 0.55) {
      const k = Math.exp(-d * 9) * Math.sin(d * 46);
      rr += k * sacudida;
      xx += k * 3.5;
    }
  }
  const pOut = salida > 0 ? Math.min(1, Math.max(0, (duracion - t) / salida)) : 1;
  const op = opBase * Math.min(1, pIn * 2.2) * pOut;
  obj.poner({ x: xx, y: yy, s: ss, r: rr, op });
  return { op, s: ss, r: rr };
}

/** Anillo de acento (halo de impacto). */
export function crearAnillo(padre, { w = 340, color = C.rojo } = {}) {
  const obj = objeto(
    padre,
    `<div style="width:100%;height:100%;border-radius:50%;border:14px solid ${color};opacity:.9;"></div>`,
    w,
    w,
    { sombra: 0 }
  );
  obj.el.style.display = 'none';
  return obj;
}
