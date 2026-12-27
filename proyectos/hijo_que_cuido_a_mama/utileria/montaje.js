// Elenco, casa y silla del video: fichas de @libreria con sus colores, tamaños y recortes. Nada se dibuja aquí desde cero.
import { crear } from '@libreria/personajes2d/index.js';
import { ambiente, camara, casa, OBJETOS } from '@libreria/escenarios2d/index.js';

// ---- Los cuatro hijos (misma piel de familia) ----
const PIEL = { piel: '#D79A6E', pielOsc: '#A46B45', pielMed: '#CB8C61', pielLuz: '#E6B189' };
export const COLOR_HIJO = { andres: '#F08A2C', rosa: '#F2607D', luis: '#3F6FE0', marta: '#35A862' };

export const andres = crear({ base: 'hombre', nombre: 'andres', lentes: false, peinado: 'corto', prenda: 'camiseta', hombros: 0.9, cintura: 0.84, grosor: 0.9, colores: { ...PIEL, pelo: '#1B181C', peloLuz: '#4A4A54', ceja: '#1B181C', ropa: '#F08A2C', ropaOsc: '#B9601A', puno: '#D97820', pantalon: '#39405E', pantalonOsc: '#262B42' } });
export const rosa = crear({ base: 'mujer', nombre: 'rosa', lentes: true, peinado: 'largo', prenda: 'chaqueta', tronco: 1.05, piernas: 1.1, colores: { ...PIEL, pelo: '#1B181C', peloLuz: '#4A4550', ceja: '#1B181C', ropa: '#F2607D', ropaOsc: '#B83A58', puno: '#D94C6A' } });
export const luis = crear({ base: 'hombre', nombre: 'luis', lentes: false, peinado: 'calvo', bigote: true, prenda: 'chaqueta', hombros: 1.12, cintura: 1.2, grosor: 1.12, barriga: 0.6, colores: { ...PIEL, pelo: '#2A2224', peloLuz: '#55494C', ceja: '#2A2224', ropa: '#3F6FE0', ropaOsc: '#274A9E', puno: '#345FC6', pantalon: '#4A4238', pantalonOsc: '#332D26' } });
export const marta = crear({ base: 'mujer', nombre: 'marta', lentes: false, peinado: 'rizado', prenda: 'vestido', tronco: 0.92, piernas: 0.86, redondez: 0.6, cintura: 1.04, colores: { ...PIEL, pelo: '#6E4227', peloLuz: '#A06A43', ceja: '#54311C', ropa: '#35A862', ropaOsc: '#1F7543', puno: '#2B9354', pantalon: PIEL.piel, pantalonOsc: PIEL.pielOsc } });
/** Andrés diez años después (desde «años» del beat 05): el mismo corte en gris oscuro liso; la ficha no permite canas solo en las sienes. */
export const andresCano = crear({ ...andres.ficha, colores: { ...andres.ficha.colores, pelo: '#55545C', peloLuz: '#85848D' } });
export const HIJOS = { andres, rosa, luis, marta };

// ---- Mamá: la misma ficha con y sin bastón (lo usa desde el beat 04) ----
const FICHA_MAMA = { base: 'abuela', nombre: 'mama', lentes: false, peinado: 'mono', prenda: 'vestido', colores: { ...PIEL, pelo: '#EFEEF2', peloLuz: '#FFFFFF', ceja: '#A9A6AE', ropa: '#3CC6BE', ropaOsc: '#1F8F89', puno: '#2FAFA8', pantalon: PIEL.piel, pantalonOsc: PIEL.pielOsc, zapato: '#7A5A48', zapatoOsc: '#523A2D', suela: '#3A281E' } };
export const mama = crear(FICHA_MAMA);
export const mamaBaston = crear({ ...FICHA_MAMA, accesorio: 'baston' });
export const mamaCansada = crear({ ...FICHA_MAMA, accesorio: 'baston', encorva: 22 });
export const esposo = crear({ base: 'abuelo', nombre: 'esposo', accesorio: null });

// ---- Lo que se repite en todas las habitaciones ----
export const CREMA = '#EBD9B4';
export const LAMPARA = { tipo: 'colgante', x: 0, z: 3.9, color: '#E8684A' }; // la misma lámpara en toda la cocina
export const mesaDeMadera = `<rect x="-60" y="-60" width="840" height="1400" fill="#7A4A2C"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="-60" y="${-60 + i * 200}" width="840" height="196" fill="${i % 2 ? '#82502F' : '#75462A'}"/>`).join('')}`;

// ---- La casa de la familia: siempre esta ficha ----
export const CASA = { tipo: 'casa', ancho: 7.6, plantas: 1, color: '#F3DDAE', colorTecho: '#C4552F', puerta: '#2F7F8C', contraventanas: '#3F7F8C', porche: true, inclina: 0.95 };

function casaSuelta(foco, cambios = {}) {
  const s = casa({ ...CASA, ...cambios, x: 0, z: 16 }, ambiente('dia'), camara({ foco, horizonte: 600, alto: 1.6 }), 0), xs = [], ys = [];
  for (const m of s.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) { xs.push(+m[1]); ys.push(+m[2]); }
  return { s, a: Math.min(...xs), b: Math.max(...xs), c: Math.min(...ys), d: Math.max(...ys) };
}

const mezcla = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;

/** Línea de rotura en zigzag de (x0,y0) a (x1,y1). */
function grieta(x0, y0, x1, y1, amp = 11, pasos = 8) {
  const largo = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / largo, ny = (x1 - x0) / largo;
  return Array.from({ length: pasos + 1 }, (_, i) => { const p = i / pasos, k = i === 0 || i === pasos ? 0 : (i % 2 ? amp : -amp); return [x0 + (x1 - x0) * p + nx * k, y0 + (y1 - y0) * p + ny * k]; });
}

const RECUERDA = new Map();
const una = (clave, f) => { if (!RECUERDA.has(clave)) RECUERDA.set(clave, f()); return RECUERDA.get(clave); };
const sueltaDe = (foco, techo, muro) => una(`${foco} ${techo} ${muro}`, () => casaSuelta(foco, { colorTecho: techo, color: muro }));

/** La casa sin romper, centrada en (x, y); mide unos 650 × 370 con foco 1010. */
export function casaEntera({ x = 360, y = 520, foco = 1010 } = {}) {
  const { s, a, b, c, d } = sueltaDe(foco, CASA.colorTecho, CASA.color);
  return `<g transform="translate(${x - (a + b) / 2} ${y - (c + d) / 2})">${s}</g>`;
}

/** Las cuatro tiras: contorno, centro y ancho de cada una, medidos desde el centro de la casa. */
const tiras = (foco) => una(`tiras ${foco}`, () => {
  const { a, b, c, d } = sueltaDe(foco, CASA.colorTecho, CASA.color), m = 40, W = b - a, extra = W * 0.027; // los extremos pierden la esquina del techo: van un poco más anchos
  const X = [0, 1, 2, 3, 4].map((i) => a + (W * i) / 4 + (i === 1 ? extra : i === 3 ? -extra : 0));
  const cortes = X.map((v, i) => (i === 0 ? [[v - m, c - m], [v - m, d + m]] : i === 4 ? [[v + m, c - m], [v + m, d + m]] : grieta(v, c - m, v, d + m)));
  return { mx: (a + b) / 2, my: (c + d) / 2, alto: d - c, trozos: [0, 1, 2, 3].map((i) => ({ p: [...cortes[i], ...[...cortes[i + 1]].reverse()], cx: (X[i] + X[i + 1]) / 2 })) };
});

/** Una tira pintada en las coordenadas de la casa. `k` 0..1: del color de la casa al del hijo, con su borde de papel. */
function tira(i, foco, id, k, colores) {
  const q = tiras(foco).trozos[i], paso = Math.round(k * 8) / 8, s = sueltaDe(foco, mezcla(CASA.colorTecho, colores[i], paso), mezcla(CASA.color, colores[i], 0.42 * paso)).s;
  return `<defs><clipPath id="${id}"><path d="M${q.p.map((v) => v.map((n) => n.toFixed(1)).join(' ')).join('L')}Z"/></clipPath><filter id="${id}_f" color-interpolation-filters="sRGB" x="-15%" y="-15%" width="130%" height="135%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="g"/><feFlood flood-color="#FFF6E2" flood-opacity="${Math.min(1, k * 2).toFixed(2)}"/><feComposite in2="g" operator="in" result="borde"/><feDropShadow in="borde" dx="0" dy="10" stdDeviation="7" flood-color="#1A0E08" flood-opacity="${(0.55 * k).toFixed(2)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#${id}_f)"><g clip-path="url(#${id})">${s}</g></g>`;
}

/**
 * La casa entera recortada en cuatro tiras del mismo tamaño, separadas `hueco` px.
 * `mueve(i)` → { dx, dy, r } desplaza y gira cada tira sobre su centro; `k` 0..1 la tiñe del color de cada hijo.
 */
export function casaPartida({ x = 360, y = 520, foco = 1010, hueco = 22, k = 1, id = 'tira', mueve = () => ({}), colores = Object.values(COLOR_HIJO) } = {}) {
  const T = tiras(foco);
  return `<g transform="translate(${x - T.mx} ${y - T.my})">${T.trozos.map((q, i) => { const { dx = 0, dy = 0, r = 0 } = mueve(i);
    return `<g transform="translate(${((i - 1.5) * hueco + dx).toFixed(2)} ${dy.toFixed(2)}) rotate(${r.toFixed(2)} ${q.cx.toFixed(1)} ${T.my.toFixed(1)})">${tira(i, foco, `${id}_${i}`, k, colores)}</g>`; }).join('')}</g>`;
}

/** La tira de un solo hijo (0 = Andrés), con su centro en (0,0); mide unos 160 × 370. */
export function trozoDe(i = 0, { foco = 1010, id = 'suelta' } = {}) {
  const T = tiras(foco);
  return `<g transform="translate(${-T.trozos[i].cx} ${-T.my})">${tira(i, foco, id, 1, Object.values(COLOR_HIJO))}</g>`;
}

/** Distancia horizontal del centro de la tira `i` al centro de la casa (para soltarla desde su sitio). */
export const lugarTrozo = (i, foco = 1010) => tiras(foco).trozos[i].cx - tiras(foco).mx;

// ---- Silla de frente: la ficha `banca` angostada a una plaza, con una sola tabla ancha de respaldo (la ficha `silla` solo existe de lado) ----
const UNIDAD = 4.71; // unidades de persona por centímetro
export function sillaFrente(color = '#2FA9A4') {
  const X = (v) => (v * 0.4).toFixed(2), Y = (v) => (v < -45 ? -45 + (v + 45) * 1.15 : v).toFixed(2), borde = 'stroke="#0B0D18" stroke-width="1.7" stroke-linejoin="round"';
  const caja = (x, y, w, h, c, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${borde}/>`;
  const d = {
    r: (x, y, w, h, c) => (y === -90 ? caja(-21, -103, 42, 36, c, 7) : y < -50 ? '' : y === -45 ? caja(-25, -50, 50, 11, c, 4) : caja(-25, -40, 50, 7, c, 3)),
    p: (ruta) => `<path d="${ruta.replace(/([MHV])(-?[\d.]+)(?: ?(-?[\d.]+))?/g, (_, o, u, v) => (o === 'V' ? `V${Y(+u)}` : o === 'H' ? `H${X(+u)}` : `M${X(+u)} ${Y(+(v || 0))}`))}" fill="#6B4632" ${borde}/>`,
  };
  return `<g transform="scale(${UNIDAD})">${OBJETOS.banca(d, { color, ancho: 110 })}</g>`;
}
