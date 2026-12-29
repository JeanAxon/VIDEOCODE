// Decorado propio de la muestra: estadio de noche, césped, túnel, balón, copa y marcador. Sin escudos ni marcas.
import { K, g, rect, elipse, lin, txt, centro } from '@libreria/personajes2d/index.js';

const degr = (id, a, b, c, m) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="420"><stop offset="${m[0]}" stop-color="${a}"/><stop offset="${m[0]}" stop-color="${b}"/><stop offset="${m[1]}" stop-color="${b}"/><stop offset="${m[1]}" stop-color="${c}"/></linearGradient>`;
export const DEFS_MUESTRA = `<defs>${degr('mPierna', '#F7F5EF', '#D99A6C', '#C22B3A', [0.33, 0.58])}${degr('mPiernaOsc', '#C9C6BC', '#A86B43', '#8A1A2B', [0.33, 0.58])}
<filter id="mOro" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 1  0 0 0 0 .74  0 0 0 0 .2  0 0 0 1 0"/><feGaussianBlur stdDeviation="3"/></filter>
<linearGradient id="mCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070A20"/><stop offset="1" stop-color="#2A3A8C"/></linearGradient>
<linearGradient id="mPasto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2FA35C"/><stop offset="1" stop-color="#12502F"/></linearGradient>
<radialGradient id="mFoco"><stop offset="0" stop-color="#FFFBE6" stop-opacity=".95"/><stop offset=".25" stop-color="#FFF1B8" stop-opacity=".45"/><stop offset="1" stop-color="#FFF1B8" stop-opacity="0"/></radialGradient></defs>`;

const azar = (i) => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
const TONOS = ['#4A5AA8', '#6B7BC6', '#C22B3A', '#F5BE45', '#F7F5EF', '#38458C'];
const memo = new Map();
/** Gradas curvas con público y focos. `h` = línea donde empieza el césped. */
export function estadio(h, luz = 1) {
  const clave = `${h}|${luz}`; if (memo.has(clave)) return memo.get(clave);
  let s = rect(-80, -300, 900, h + 320, 'url(#mCielo)');
  for (let f = 0; f < 3; f += 1) {
    const y = h - 330 + f * 110, c = ['#161D4A', '#1D2660', '#253078'][f];
    s += `<path d="M -80 ${y - 50} Q 360 ${y + 50} 800 ${y - 50} V ${h + 10} H -80 Z" fill="${c}" stroke="${K.tinta}" stroke-width="5"/>`;
    for (let k = 0; k < 3; k += 1) for (let i = 0; i < 44; i += 1) {
      const n = f * 900 + k * 90 + i, x = -70 + i * 20 + (k % 2) * 10, u = (x - 360) / 440, yy = y + 24 - 50 * u * u + k * 26;
      s += elipse(x, yy, 7.5, 8.5, TONOS[Math.floor(azar(n) * 6)], `opacity="${(0.45 + 0.4 * azar(n + 5)).toFixed(2)}"`);
    }
  }
  for (const x of [70, 650]) { s += rect(x - 7, h - 560, 14, 230, '#39426A', lin) + rect(x - 62, h - 600, 124, 58, '#39426A', `rx="8" ${lin}`); for (let i = 0; i < 6; i += 1) s += elipse(x - 42 + (i % 3) * 42, h - 585 + Math.floor(i / 3) * 27, 11, 11, '#FFF6CF'); s += elipse(x, h - 570, 230 * luz, 230 * luz, 'url(#mFoco)'); }
  s += rect(-80, h - 26, 900, 36, '#0E1540', `stroke="${K.tinta}" stroke-width="5"`);
  memo.set(clave, s); return s;
}
/** Césped con franjas en perspectiva desde la altura `h`. */
export function cesped(h) {
  let s = rect(-80, h, 900, 1500 - h, 'url(#mPasto)');
  for (let i = -6; i < 6; i += 2) s += `<path d="M ${360 + i * 70} ${h} L ${360 + (i + 1) * 70} ${h} L ${360 + (i + 1) * 260} 1500 L ${360 + i * 260} 1500 Z" fill="#7BE09A" opacity=".13"/>`;
  return s;
}
/** Boca del túnel: marco oscuro a los lados y arriba. */
export const tunel = () => `<path fill-rule="evenodd" d="M -80 -300 H 800 V 1500 H -80 Z M 90 1500 V 330 Q 90 130 290 130 H 430 Q 630 130 630 330 V 1500 Z" fill="#0A0D22"/><path d="M 90 1500 V 330 Q 90 130 290 130 H 430 Q 630 130 630 330 V 1500" fill="none" stroke="#5B678F" stroke-width="12"/>`;
/** Balón de unos 80 px con pentágonos. */
export function balon(rot = 0) {
  const pent = (x, y, r, a) => `<path d="M ${[0, 1, 2, 3, 4].map((i) => { const b = ((a + i * 72) * Math.PI) / 180; return `${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)}`; }).join(' L ')} Z" fill="${K.tinta}"/>`;
  const bordes = [0, 1, 2, 3, 4].map((i) => { const b = ((-90 + i * 72) * Math.PI) / 180, X = Math.cos(b), Y = Math.sin(b); return `<path d="M ${X * 14} ${Y * 14} L ${X * 29} ${Y * 29}" ${lin} style="stroke-width:3"/>` + pent(X * 36, Y * 36, 11, -90 + i * 72 + 180); }).join('');
  return `<clipPath id="mBal"><circle r="38"/></clipPath>` + g(0, 0, 1, elipse(0, 0, 38, 38, K.blanco) + `<g clip-path="url(#mBal)">${pent(0, 0, 15, -90)}${bordes}</g>`, rot) + `<circle r="38" fill="none" ${lin}/>`;
}
/** Copa genérica con asas; base en (0,0). */
export const copa = () => `<path d="M -62 -262 C -130 -262 -124 -150 -44 -140" fill="none" stroke="${K.tinta}" stroke-width="26"/><path d="M 62 -262 C 130 -262 124 -150 44 -140" fill="none" stroke="${K.tinta}" stroke-width="26"/><path d="M -62 -262 C -130 -262 -124 -150 -44 -140 M 62 -262 C 130 -262 124 -150 44 -140" fill="none" stroke="${K.ambar}" stroke-width="15"/>`
  + `<path d="M -76 -290 H 76 C 76 -180 50 -120 16 -104 V -56 H -16 V -104 C -50 -120 -76 -180 -76 -290 Z" fill="${K.ambar}" ${lin}/><path d="M 30 -284 H 70 C 70 -190 48 -130 16 -112 C 34 -160 36 -220 30 -284 Z" fill="${K.ambarOsc}"/><path d="M -52 -272 C -52 -220 -44 -180 -30 -156" fill="none" stroke="#FFF1B8" stroke-width="10" stroke-linecap="round"/>`
  + rect(-46, -58, 92, 24, K.ambarOsc, `rx="6" ${lin}`) + rect(-62, -36, 124, 36, '#2A2F55', `rx="6" ${lin}`);
/** Marcador luminoso centrado en (0,0). */
export const cartel = (n, pie) => rect(-250, -130, 500, 270, '#0B0F2A', `rx="24" stroke="${K.ambar}" stroke-width="9"`) + txt(n, 0, 50, 190, K.ambar, centro) + txt(pie, 0, 112, 40, K.blanco, centro);
