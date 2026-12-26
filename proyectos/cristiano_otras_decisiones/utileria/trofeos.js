// Trofeos genéricos en dos versiones: sólidos (PASÓ) y huecos punteados (QUIZÁ). Base en (0,0); el balón suelto, centro en (0,0).
import { K, g, rect, elipse, lin } from '@libreria/personajes2d/index.js';

const ASAS = 'M -70 -300 C -156 -304 -150 -158 -48 -146 M 70 -300 C 156 -304 150 -158 48 -146';
const VASO = 'M -82 -332 H 82 C 84 -214 56 -138 18 -116 V -62 H -18 V -116 C -56 -138 -84 -214 -82 -332 Z';
/** Pie de una sola pieza con el tallo: campana y zócalo redondo de oro claro. Se agarra por el zócalo (y de -40 a 0). */
const PIE_ORO = `<path d="M -17 -106 C -17 -74 -30 -56 -48 -42 H 48 C 30 -56 17 -74 17 -106 Z" fill="url(#coOro)" ${lin} style="stroke-width:7"/><path d="M -8 -100 C -9 -76 -18 -60 -30 -49" fill="none" stroke="#FFF6D2" stroke-width="6" stroke-linecap="round"/>`
  + `<path d="M -54 -42 H 54 L 60 -8 C 40 4 -40 4 -60 -8 Z" fill="#FFE9A8" ${lin} style="stroke-width:7"/><path d="M 14 -38 H 50 L 55 -10 C 44 -5 30 -3 14 -2 Z" fill="#D9942A"/><path d="M -54 -24 C -30 -17 30 -17 54 -24" fill="none" stroke="#A8661A" stroke-width="4"/>`;
/** Copa grande de dos asas, con volumen. `luz` 0..1 añade destello. */
export const copa = (luz = 0) => (luz ? elipse(0, -210, 260, 260, 'url(#coBrillo)', `opacity="${luz.toFixed(2)}"`) : '')
  + `<path d="${ASAS}" fill="none" stroke="${K.tinta}" stroke-width="30" stroke-linecap="round"/><path d="${ASAS}" fill="none" stroke="#D9942A" stroke-width="18"/><path d="${ASAS}" fill="none" stroke="#FFDF85" stroke-width="6" transform="translate(-2 -4)"/>`
  + `<path d="${VASO}" fill="url(#coOro)" ${lin} style="stroke-width:7"/><path d="M 34 -326 H 78 C 78 -220 52 -146 18 -124 C 40 -180 42 -250 34 -326 Z" fill="#A8661A" opacity=".55"/><path d="M -60 -312 C -60 -240 -50 -190 -30 -158" fill="none" stroke="#FFF6D2" stroke-width="13" stroke-linecap="round"/>`
  + elipse(0, -332, 82, 13, '#8A5212', `${lin} style="stroke-width:6"`) + elipse(0, -329, 66, 7, '#5E3509') + rect(-34, -122, 68, 16, '#E9AE3C', `rx="8" ${lin}`)
  + PIE_ORO;

/** Silueta de la misma copa para la versión hueca: vaso, tallo y campana de un trazo; el zócalo va aparte. */
const SILUETA = 'M -50 -44 C -30 -58 -17 -80 -18 -116 C -56 -138 -84 -214 -82 -332 H 82 C 84 -214 56 -138 18 -116 C 17 -80 30 -58 50 -44', ZOCALO = 'M -54 -44 H 54 L 60 -8 C 40 4 -40 4 -60 -8 Z';
const guion = (d, e = 1) => `<path d="${d}" fill="none" stroke="#5B2606" stroke-width="${16 * e}" stroke-dasharray="${20 * e} ${12 * e}" stroke-linejoin="round" opacity=".9"/><path d="${d}" fill="none" stroke="#FFF9E3" stroke-width="${9 * e}" stroke-dasharray="${20 * e} ${12 * e}" stroke-linejoin="round"/>`;
/** Copa hueca: solo contorno punteado y un velo muy leve para despegarla del fondo. */
export const copaHueca = (luz = 0) => elipse(0, -190, 250, 250, 'url(#coBrillo)', `opacity="${(0.25 + 0.6 * luz).toFixed(2)}"`) + `<path d="${SILUETA} ${ZOCALO}" fill="#FFF9E3" opacity=".24"/>` + guion(ASAS) + guion(SILUETA) + guion(ZOCALO);

const pent = (x, y, r, a) => `M ${[0, 1, 2, 3, 4].map((i) => { const b = ((a + i * 72) * Math.PI) / 180; return `${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)}`; }).join(' L ')} Z`;
/* Balón de verdad en 3D: doce pentágonos y veinte hexágonos sobre la esfera, girados y proyectados. Así las costuras siguen la curva y se aprietan hacia el borde. */
const uni = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); }, AU = (1 + Math.sqrt(5)) / 2;
const VERT = [-1, 1].flatMap((s) => [-AU, AU].flatMap((u) => [[0, s, u], [s, u, 0], [u, 0, s]])).map(uni), punto = (a, b) => a * b;
const VECINOS = VERT.map((v, i) => VERT.map((_, j) => j).filter((j) => j !== i && Math.abs(v.reduce((s, x, k) => s + punto(x, VERT[j][k]), 0) - 0.4472) < 0.01));
const esquina = (i, j) => uni(VERT[i].map((x, k) => 2 * x + VERT[j][k]));
function girar(v, [ex, ey, ez], grados) { const a = (grados * Math.PI) / 180, C = Math.cos(a), S = Math.sin(a), d = (v[0] * ex + v[1] * ey + v[2] * ez) * (1 - C); return [v[0] * C + (ey * v[2] - ez * v[1]) * S + ex * d, v[1] * C + (ez * v[0] - ex * v[2]) * S + ey * d, v[2] * C + (ex * v[1] - ey * v[0]) * S + ez * d]; }
const memoBalon = new Map();
/** Balón dorado de radio 100. Rueda `rot` grados alrededor de `eje` (x, y, z); la luz se queda quieta. */
export function balonOro(rot = 0, eje = [0, 0, 1]) {
  const E = uni(eje), clave = `${rot.toFixed(0)}|${E.map((x) => x.toFixed(2))}`; if (memoBalon.has(clave)) return memoBalon.get(clave);
  const pos = (v) => girar(girar(girar(v, [1, 0, 0], 24), [0, 1, 0], -17), E, Math.round(rot));
  const arco = (p, q) => [0, 1, 2, 3, 4].map((k) => pos(uni(p.map((x, i) => x + ((q[i] - x) * k) / 4)))), xy = (p) => `${(p[0] * 100).toFixed(1)} ${(p[1] * 100).toFixed(1)}`;
  let costuras = '', caras = '';
  const linea = (pts) => { const v = pts.filter((p) => p[2] > 0.02); if (v.length > 1) costuras += `M${v.map(xy).join('L')}`; };
  VERT.forEach((v, i) => {
    // Los cinco vértices del pentágono, en orden alrededor de su centro.
    const b = uni([v[1] - v[2], v[2] - v[0], v[0] - v[1]]), d = [v[1] * b[2] - v[2] * b[1], v[2] * b[0] - v[0] * b[2], v[0] * b[1] - v[1] * b[0]], ang = (p) => Math.atan2(p[0] * d[0] + p[1] * d[1] + p[2] * d[2], p[0] * b[0] + p[1] * b[1] + p[2] * b[2]);
    const es = VECINOS[i].map((j) => esquina(i, j)).sort((p, q) => ang(p) - ang(q)), lados = es.map((p, k) => arco(p, es[(k + 1) % 5]));
    const borde = lados.flatMap((l) => l.slice(0, -1)).map((p) => (p[2] >= 0 ? p : uni([p[0], p[1], 0]))); if (pos(v)[2] > -0.3) caras += `M${borde.map(xy).join('L')}Z`;
    lados.forEach(linea); VECINOS[i].filter((j) => j > i).forEach((j) => linea(arco(esquina(i, j), esquina(j, i))));
  });
  const s = `<circle r="100" fill="url(#coEsfera)"/><g clip-path="url(#coCirculo)"><path d="${caras}" fill="#A8641A" opacity=".5"/>`
    // Reflejo del suelo: franja oscura curvada y luz que rebota por abajo.
    + '<path d="M -104 8 C -50 44 50 44 104 8 C 96 62 50 84 0 84 C -50 84 -96 62 -104 8 Z" fill="#6B3A08" opacity=".34"/><path d="M -70 66 C -36 92 36 92 70 66 C 40 106 -40 106 -70 66 Z" fill="#FFD36B" opacity=".6"/>'
    + `<path d="${costuras}" fill="none" stroke="#6B3A08" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="${costuras}" fill="none" stroke="#FFE9A8" stroke-width="2.2" stroke-linecap="round" transform="translate(2.6 3)" opacity=".75"/>`
    + '<circle r="100" fill="url(#coSombraEsfera)"/><circle cx="-36" cy="-42" r="46" fill="url(#coDestello)"/><path d="M -80 -30 C -72 -58 -52 -76 -26 -84 C -46 -68 -62 -52 -70 -28 Z" fill="#FFFDF0" opacity=".9"/></g>'
    + `<circle r="100" fill="none" stroke="${K.tinta}" stroke-width="8"/>`;
  if (memoBalon.size > 400) memoBalon.clear(); memoBalon.set(clave, s); return s;
}
/** Contorno de la peana del Balón de Oro: tres escalones rectos. Lo usan la sólida y la hueca. */
export const PEANA_ORO = 'M -74 0 V -24 H -60 V -66 H -46 V -92 H 46 V -66 H 60 V -24 H 74 V 0 Z';
/** Pedestal del Balón de Oro: bloque plateado liso de tres escalones con una placa dorada. Base en (0,0), 92 de alto; se agarra por los lados. */
export const pedestal = () => `<path d="${PEANA_ORO}" fill="url(#coPlata)" ${lin} style="stroke-width:8"/><path d="M -46 -66 H 46 M -60 -24 H 60" stroke="#59627F" stroke-width="4"/><path d="M -40 -86 H 40 M -54 -60 H 54 M -68 -18 H 68" stroke="#FFFFFF" stroke-width="5" opacity=".85"/>`
  + `<rect x="-36" y="-54" width="72" height="24" rx="3" fill="#F2B235" ${lin} style="stroke-width:5"/><path d="M -26 -42 H 26" stroke="#7A460C" stroke-width="4"/>`;
/** Balón de Oro como trofeo: la esfera descansa en el pedestal. Se agarra por el pedestal (y de -50 a 0). */
export const trofeoBalon = (rot = 12, eje) => pedestal() + '<ellipse cx="0" cy="-84" rx="38" ry="9" fill="#2B2208" opacity=".55"/>' + g(0, -184, 1, balonOro(rot, eje));
export const balonHueco = () => elipse(0, 0, 170, 170, 'url(#coBrillo)', 'opacity=".4"') + '<circle r="100" fill="#FFF9E3" opacity=".24"/>' + guion('M 100 0 A 100 100 0 1 1 -100 0 A 100 100 0 1 1 100 0') + guion(pent(0, 0, 38, -90), 0.7);

export const DEFS_TROFEOS = `<linearGradient id="coPlata" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E98B5"/><stop offset=".3" stop-color="#EEF2FB"/><stop offset=".6" stop-color="#B9C1D6"/><stop offset="1" stop-color="#6A7390"/></linearGradient><linearGradient id="coOro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D08A20"/><stop offset=".28" stop-color="#FFE08A"/><stop offset=".55" stop-color="#F2B235"/><stop offset="1" stop-color="#B4701A"/></linearGradient>
<radialGradient id="coEsfera" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#FFE99E"/><stop offset=".5" stop-color="#F3B437"/><stop offset="1" stop-color="#B26A14"/></radialGradient>
<radialGradient id="coDestello"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".35" stop-color="#FFF6CF" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6CF" stop-opacity="0"/></radialGradient>
<radialGradient id="coSombraEsfera" cx=".36" cy=".3" r=".8"><stop offset=".62" stop-color="#5E3205" stop-opacity="0"/><stop offset="1" stop-color="#5E3205" stop-opacity=".62"/></radialGradient>
<radialGradient id="coBrillo"><stop offset="0" stop-color="#FFF6CF" stop-opacity=".9"/><stop offset=".4" stop-color="#FFE39A" stop-opacity=".35"/><stop offset="1" stop-color="#FFE39A" stop-opacity="0"/></radialGradient><clipPath id="coCirculo"><circle r="100"/></clipPath>`;
