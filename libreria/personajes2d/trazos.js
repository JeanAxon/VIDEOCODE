// Paleta, degradados y trazos comunes del dibujo 2D con personajes (@libreria/personajes2d/trazos.js). Todo devuelve texto SVG.
export const K = Object.freeze({ tinta: '#0B0D18', noche: '#0E1226', muro: '#1B2140', azul: '#3446E8', azulOsc: '#1E2A9C', cian: '#8FD3FF', ambar: '#F5BE45', ambarOsc: '#C98A1E', naranja: '#F2552C', blanco: '#F7F5EF', verde: '#3FD08A', verdeOsc: '#1F9A60', gris: '#8792B8', metal: '#5B678F', metalOsc: '#39426A', lima: '#D8F23A', papel: '#F4F0E4', renglon: '#20274B' });
const n = (v) => Number(v).toFixed(1);
export const lin = `stroke="${K.tinta}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
export const g = (x, y, s, c, rot = 0, extra = '') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${Number(s).toFixed(4)})" ${extra}>${c}</g>`;
export const rect = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
export const elipse = (x, y, rx, ry, f, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" ${e}/>`;
const seguro = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Rótulo que el espectador debe leer. `ancla`: 'start' | 'middle' | 'end'. */
export const txt = (t, x, y, fs, c, e = '') => `<text x="${x}" y="${y}" font-size="${fs}" fill="${c}" font-family="'Bricolage Grotesque','Montserrat',sans-serif" font-weight="800" ${e}>${seguro(t)}</text>`;
/** Letra de decorado (letreros, números de un billete): la auditoría visual no exige que se lea. */
export const txtDecorado = (t, x, y, fs, c, e = '') => txt(t, x, y, fs, c, `data-vc-ambiente="letrero" ${e}`);
export const centro = 'text-anchor="middle"';

const radial = (id, color, a, extra = 'cx=".5" cy=".5" r=".5"') => `<radialGradient id="${id}" ${extra}><stop offset="0" stop-color="${color}" stop-opacity="${a}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const lineal = (id, c0, c1) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;
const desenfoque = (k, m) => `<filter id="p2d${k}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%"><feGaussianBlur stdDeviation="${k}"/></filter>`;
/** Definiciones que usan las piezas y las tomas: una sola vez dentro del <svg>. */
export const DEFS_ESCENA = `<defs>${radial('p2Pantalla', '#8FD3FF', 0.55)}${radial('p2Calido', '#FFD98A', 0.6)}${radial('p2Alarma', '#F2552C', 0.55)}${radial('p2Farol', '#FFD98A', 0.5, 'cx=".5" cy="0" r="1"')}`
  + '<radialGradient id="p2Vineta" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#0B1020" stop-opacity="0"/><stop offset="1" stop-color="#0B1020" stop-opacity=".18"/></radialGradient>'
  // Franja de subtítulos: va a todo el alto para que la auditoría la trate como luz, no como un objeto que tapa.
  + '<linearGradient id="p2Pie" x1="0" y1="0" x2="0" y2="1"><stop offset=".74" stop-color="#0B1020" stop-opacity="0"/><stop offset=".82" stop-color="#0B1020" stop-opacity=".48"/><stop offset="1" stop-color="#0B1020" stop-opacity=".58"/></linearGradient>'
  + '<linearGradient id="gCara" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4FA8F5" stop-opacity=".42"/><stop offset=".55" stop-color="#4FA8F5" stop-opacity="0"/></linearGradient>'
  + '<linearGradient id="p2Ranura" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#04050B"/><stop offset="1" stop-color="#04050B" stop-opacity="0"/></linearGradient>'
  + lineal('p2Panel', '#24349B', '#121A52') + lineal('p2Metal', '#7885B4', '#3D4670') + desenfoque(2, 5) + desenfoque(6, 20) + desenfoque(14, 30)
  + '<filter id="p2Negro" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .02  0 0 0 0 .025  0 0 0 0 .07  0 0 0 1 0"/><feGaussianBlur stdDeviation="4"/></filter></defs>';
