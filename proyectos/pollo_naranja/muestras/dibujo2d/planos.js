// Láminas ilustradas del gancho en 2D: bocado cortado por dentro, plato, bocado blando y comparación.
import { actor, txt, centro, rect, elipse, g, sv, golpe, mz } from '@libreria/personajes2d/index.js';

const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const T = '#1a0b05', N = (v) => v.toFixed(1);
const guardado = new Map(), una = (k, f) => { if (!guardado.has(k)) guardado.set(k, f()); return guardado.get(k); };

/** Puntos del contorno de un bocado; `rug` = rugosidad de la costra. */
function contorno(sem, rx, ry, rug, n = 72) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, o = 1 + 0.07 * Math.sin(a * 2 + sem) + 0.05 * Math.sin(a * 3 + sem * 2.3) + rug * (azar(i + sem * 50) - 0.5);
    return [Math.cos(a) * rx * o, Math.min(Math.sin(a) * ry * o, ry * 0.86 + 5 * azar(i))];
  });
}
const curvo = (p) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = p.length, i0 = m(p[L - 1], p[0]); return `M${N(i0[0])} ${N(i0[1])}${p.map((q, i) => { const s = m(q, p[(i + 1) % L]); return `Q${N(q[0])} ${N(q[1])} ${N(s[0])} ${N(s[1])}`; }).join('')}Z`; };
const forma = (p, f, e = '') => `<path d="${curvo(p)}" fill="${f}" ${e}/>`;
const linea = `stroke="${T}" stroke-width="7" stroke-linejoin="round"`;
const DEFS = `<defs>
<radialGradient id="cCostra" cx=".36" cy=".24" r=".85"><stop offset="0" stop-color="#ffb33a"/><stop offset=".5" stop-color="#ee7612"/><stop offset="1" stop-color="#a93404"/></radialGradient>
<radialGradient id="cCarne" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fff8ea"/><stop offset=".7" stop-color="#fde5c0"/><stop offset="1" stop-color="#f2c384"/></radialGradient>
<radialGradient id="cBlando" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#e2a05c"/><stop offset=".6" stop-color="#c47a3a"/><stop offset="1" stop-color="#8a4a20"/></radialGradient>
<radialGradient id="cCarneB" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#e6d8c4"/><stop offset="1" stop-color="#bfa684"/></radialGradient>
<linearGradient id="cSalsa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#d63f05"/></linearGradient>
<radialGradient id="cHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
<radialGradient id="cHaloF" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8fa6b8" stop-opacity=".4"/><stop offset="1" stop-color="#8fa6b8" stop-opacity="0"/></radialGradient>
<pattern id="cTrama" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="6" cy="6" r="2.7" fill="#6d1c00" opacity=".45"/></pattern></defs>`;

const sesamo = (x, y, r, s = 1) => `<ellipse cx="${N(x)}" cy="${N(y)}" rx="${11 * s}" ry="${6 * s}" transform="rotate(${N(r)} ${N(x)} ${N(y)})" fill="#fff1cf" stroke="${T}" stroke-width="2.5"/>`;
const aro = (x, y, r) => `<circle cx="${N(x)}" cy="${N(y)}" r="${r}" fill="none" stroke="${T}" stroke-width="13"/><circle cx="${N(x)}" cy="${N(y)}" r="${r}" fill="none" stroke="#8fd04a" stroke-width="8"/>`;

/** Bocado entero con costra, brillo de salsa y ajonjolí. */
const entero = (sem, rx, ry) => una(`e${sem},${rx}`, () => {
  const p = contorno(sem, rx, ry, 0.13), id = `r${sem}_${rx}`, k = rx / 150;
  let d = forma(p, 'url(#cCostra)', linea) + `<clipPath id="${id}"><path d="${curvo(p)}"/></clipPath><g clip-path="url(#${id})">`;
  d += `<g transform="translate(${26 * k} ${34 * k})"><path d="${curvo(p)} M-900 -900H900V900H-900Z" fill="url(#cTrama)" fill-rule="evenodd"/></g>`;
  for (let i = 0; i < 34; i += 1) {
    const a = azar(i + sem) * 6.28, r = Math.sqrt(azar(i * 3 + sem)) * 0.9, x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r, t = (7 + azar(i * 7) * 13) * k;
    d += `<path d="M${N(x - t)} ${N(y)}Q${N(x)} ${N(y - t * 1.3)} ${N(x + t)} ${N(y)}" fill="none" stroke="${i % 3 ? '#8f2c03' : '#ffd27a'}" stroke-width="${N(4 * k + 1)}" stroke-linecap="round" opacity=".75"/>`;
  }
  d += `<path d="M${N(-rx * 0.66)} ${N(-ry * 0.3)}Q${N(-rx * 0.45)} ${N(-ry * 0.78)} ${N(rx * 0.05)} ${N(-ry * 0.76)}" fill="none" stroke="#fff6df" stroke-width="${N(15 * k)}" stroke-linecap="round" opacity=".92"/><circle cx="${N(rx * 0.24)}" cy="${N(-ry * 0.7)}" r="${N(8 * k)}" fill="#fff6df"/></g>`;
  for (let i = 0; i < 9; i += 1) d += sesamo((azar(i * 5 + sem) - 0.5) * rx * 1.25, (azar(i * 9 + sem) - 0.72) * ry * 1.05, azar(i) * 180, 0.75 + k * 0.3);
  return d + aro(rx * 0.35, -ry * 0.18, 13 * k + 3) + aro(-rx * 0.2, ry * 0.2, 11 * k + 3);
});

/** Corte: costra con burbujas de aire y carne con fibras (o capa mojada y carne apagada). */
const corte = (sem, rx, ry, crujiente) => una(`c${sem},${rx},${crujiente}`, () => {
  const p = contorno(sem, rx, ry, crujiente ? 0.13 : 0.02), m = crujiente ? 0.77 : 0.9, q = contorno(sem, rx * m, ry * m, 0.035), id = `k${sem}_${rx}_${crujiente ? 1 : 0}`;
  let d = forma(p, crujiente ? 'url(#cCostra)' : 'url(#cBlando)', linea);
  if (crujiente) for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * 6.283, r = 0.83 + azar(i * 3) * 0.1, y = Math.sin(a) * ry * r;
    d += `<ellipse cx="${N(Math.cos(a) * rx * r)}" cy="${N(Math.min(y, ry * 0.79))}" rx="${N(4 + azar(i) * 7)}" ry="${N(3 + azar(i + 9) * 5)}" fill="${i % 4 ? '#7d2502' : '#ffd98c'}"/>`;
  }
  d += forma(q, crujiente ? 'url(#cCarne)' : 'url(#cCarneB)', `stroke="${crujiente ? '#c9731c' : '#8f6e4c'}" stroke-width="5"`) + `<clipPath id="${id}"><path d="${curvo(q)}"/></clipPath><g clip-path="url(#${id})" fill="none" stroke-linecap="round">`;
  for (let i = 0; i < 40; i += 1) {
    const x = (azar(i * 3 + 1) - 0.5) * rx * 1.5, y = (azar(i * 7 + 2) - 0.5) * ry * 1.4, l = 24 + azar(i) * 60;
    d += `<path d="M${N(x - l)} ${N(y + l * 0.3)}Q${N(x)} ${N(y - 12)} ${N(x + l)} ${N(y - l * 0.28)}" stroke="${crujiente ? (i % 3 ? '#efc288' : '#ffffff') : '#a58c6c'}" stroke-width="${3 + (i % 3)}" opacity=".8"/>`;
  }
  return d + '</g>';
});

const migas = (t, x, y, n) => {
  if (t <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI * (0.08 + azar(i) * 0.84), v = 300 + azar(i * 3) * 620, px = x + Math.cos(a) * v * Math.min(t, 1), py = Math.min(y + Math.sin(a) * v * t + 900 * t * t, 800 + azar(i * 5) * 45), r = 7 + azar(i * 7) * 13;
    d += `<path d="M0 ${-r}L${N(r * 1.2)} ${N(-r * 0.2)}L${N(r * 0.4)} ${N(r)}L${N(-r)} ${N(r * 0.5)}Z" transform="translate(${N(px)} ${N(py)}) rotate(${N(azar(i) * 360 + (py < 799 ? t * 500 : 0))})" fill="${['#ffc04a', '#ee7612', '#b63c04'][i % 3]}" stroke="${T}" stroke-width="3.5"/>`;
  }
  return d;
};
const fondo = (c1, halo, y = 500) => rect(-60, -60, 840, 1400, c1) + `<ellipse cx="360" cy="${y}" rx="560" ry="520" fill="url(#${halo})"/>`;
const mesa = (y, c, s) => rect(-60, y, 840, 700, c) + rect(-60, y, 840, 10, s);
/** Barras de sonido: altas si cruje, planas si no. */
const sonido = (y, fuerza, t, c) => Array.from({ length: 21 }, (_, i) => { const h = 8 + fuerza * (0.3 + azar(i * 3 + Math.floor(t * 14))) * 105 * (1 - Math.abs(i - 10) / 13); return rect(N(108 + i * 24), N(y - h / 2), 13, N(h), c, 'rx="6"'); }).join('');
const rodaja = (x, y, r, giro) => g(x, y, r / 100, `<circle r="100" fill="#f07b08" ${linea}/><circle r="88" fill="#fff0cf"/>${Array.from({ length: 9 }, (_, i) => `<path d="M9 0L74 -23Q90 0 74 23Z" fill="#ffa21c" stroke="#f07b08" stroke-width="3" stroke-linejoin="round" transform="rotate(${i * 40})"/>`).join('')}`, giro);
const vapor = (t, x, y) => [0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1, X = x + (i - 1) * 95, Y = y - u * 130; return `<path d="M${X} ${N(Y)}q-26 -36 0 -72t0 -72" fill="none" stroke="#fff1dc" stroke-width="13" stroke-linecap="round" opacity="${(0.5 * Math.sin(u * 3.14)).toFixed(2)}"/>`; }).join('');
const pregunta = txt('¿Por qué el tuyo', 360, 130, 62, '#F7F5EF', centro) + txt('no cruje así?', 360, 196, 62, '#D8F23A', centro);

export const PLANOS = { beat_01: [
  { en: 'inicio', svg: (t, v) => {
    const q = t - v.s('cruje'), a = golpe(q, 0, 0.45), s = q > 0 && q < 0.3 ? Math.sin(q * 95) * 9 * (1 - q / 0.3) : 0;
    const mitad = (l) => `<g transform="translate(${N(360 + s + l * 62 * a)} ${N(590 + 26 * a)}) rotate(${N(l * 7 * a)}) scale(${(1 - 0.17 * a).toFixed(3)})"><clipPath id="m${l}"><path d="M0 -400L-14 -170L16 -110L-18 -45L14 20L-14 90L12 400L${l * 600} 400V-400Z"/></clipPath><g clip-path="url(#m${l})">${a > 0.05 ? corte(3, 300, 235, true) : entero(3, 300, 235)}</g></g>`;
    return DEFS + fondo('#2a0f08', 'cHalo', 560) + mesa(780, '#8a4a20', '#c98a4a') + elipse(360, 800, 330, 34, '#1a0b05', 'opacity=".45"')
      + (q > 0 ? sonido(330, 1 - sv(q, 0.9, 1.4) * 0.6, t, '#D8F23A') : '') + actor('crujiente', mitad(-1) + mitad(1)) + migas(q, 360, 520, 34) + pregunta;
  } },
  { en: 'naranja', svg: (t) => {
    const cae = sv(t, 0, 0.2), baja = sv(t, 0.2, 1.3), L = [[205, 660, 5], [515, 660, 6], [360, 690, 7], [285, 540, 8], [440, 545, 9], [362, 425, 10]];
    const chorro = `<path d="M342 -60H380Q386 ${N(150 * cae)} 376 ${N(-60 + 420 * cae)}H348Q338 ${N(150 * cae)} 342 -60Z" fill="url(#cSalsa)" ${linea}/>`;
    const bano = `<path d="M262 392Q290 328 362 326Q440 330 462 396Q466 ${N(396 + 70 * baja)} 446 ${N(396 + 74 * baja)}Q432 ${N(394 + 60 * baja)} 426 410Q412 ${N(410 + 130 * baja)} 390 ${N(410 + 128 * baja)}Q374 ${N(400 + 110 * baja)} 368 412Q350 ${N(412 + 84 * baja)} 330 ${N(410 + 78 * baja)}Q322 402 312 408Q296 ${N(408 + 118 * baja)} 278 ${N(404 + 106 * baja)}Q262 440 262 392Z" fill="url(#cSalsa)" ${linea}/><path d="M298 372Q322 346 366 345" fill="none" stroke="#fff6df" stroke-width="11" stroke-linecap="round"/>`;
    return DEFS + fondo('#2a0f08', 'cHalo', 520) + mesa(770, '#5a2a12', '#8a4a20') + `<path d="M40 730Q360 880 680 730Q650 842 360 846Q70 842 40 730Z" fill="#26343c" ${linea}/>` + elipse(360, 732, 320, 52, '#3b4f5a', linea) + elipse(360, 738, 262, 36, 'url(#cSalsa)')
      + rodaja(112, 640, 82, 12 + t * 5) + rodaja(612, 640, 82, 40 - t * 5) + actor('plato', L.map(([x, y, s]) => g(x, y, 1, entero(s, 125, 98))).join('')) + chorro + (t > 0.18 ? bano : '') + vapor(t, 360, 300);
  } },
  { en: 'tuyo', svg: (t, v) => {
    const q = t - v.s('queda'), h = sv(q, 0, 0.55);
    const gota = (x, d) => { const u = (t * 0.9 + d) % 1; return `<path d="M0 -16Q13 6 0 12Q-13 6 0 -16Z" transform="translate(${x} ${N(620 + u * 165)})" fill="#c98a4c" stroke="${T}" stroke-width="4" opacity="${u < 0.9 ? 1 : 0}"/>`; };
    return DEFS + fondo('#232a30', 'cHaloF', 540) + mesa(780, '#6b655c', '#98907f') + elipse(360, 800, 330, 50, '#dedad0', linea) + elipse(360, 798, mz(200, 285, h), 32, '#c98a4c', `stroke="${T}" stroke-width="4"`)
      + actor('tuyo', `<g transform="translate(360 790) scale(${mz(1, 1.13, h).toFixed(3)} ${mz(1, 0.68, h).toFixed(3)}) translate(0 -178)">${corte(4, 265, 205, false)}</g>`) + gota(150, 0) + gota(575, 0.5) + sonido(330, 0.02, t, '#8A8894') + txt('El tuyo', 360, 190, 62, '#F7F5EF', centro);
  } },
  { en: 'solo', svg: (t, v) => {
    const e = golpe(t, 0, 0.4), x = sv(t, v.s('salsa'), v.s('salsa') + 0.25);
    const olla = `<path d="M-120 -58H120L98 62Q0 84 -98 62Z" fill="#3b4f5a" ${linea}/><ellipse cy="-58" rx="120" ry="27" fill="url(#cSalsa)" ${linea}/><path d="M118 -40H205" stroke="${T}" stroke-width="27" stroke-linecap="round"/><path d="M122 -40H202" stroke="#8a4a20" stroke-width="15" stroke-linecap="round"/>`;
    return DEFS + fondo('#2a0f08', 'cHalo', 640) + rect(360, -60, 420, 1400, '#232a30') + rect(357, 440, 6, 900, '#F7F5EF', 'opacity=".35"') + mesa(780, '#6b3a1a', '#a9672f') + rect(-60, -60, 840, 505, '#0C0C10') + pregunta
      + actor('salsa', g(340, 338, 0.95, olla)) + (x > 0 ? `<path d="M215 262L${N(mz(215, 465, x))} ${N(mz(262, 420, x))}" stroke="#FF4A3D" stroke-width="19" stroke-linecap="round"/>` : '')
      + g(180, 668, 0.55 * e, corte(3, 300, 235, true)) + g(540, 694, 0.55 * e, corte(4, 300, 190, false)) + txt('Crujiente', 180, 500, 44, '#F5BE45', centro) + txt('Blando', 540, 500, 44, '#C9D2D8', centro);
  } },
] };
