// Piezas de los beats 02 y 05 a 08 (sirven también en 09 a 11): trapo que se anuda y se abre, coco que se vacía, pulpa y masa,
// galleta cruda, palma que aplasta, bol e ingredientes, interior del refrigerador, horno y cuchara de perfil.
import { az, f, lim, en, cerrada, mancha, fibras, norma, tinte, galleta } from './piezas.js';

const mez = (a, b, q) => a + (b - a) * q;
export const DEFS_RECETAS = `<defs>
<radialGradient id="tcCruda" cx="42%" cy="34%" r="70%"><stop offset="0" stop-color="#FFFBEE"/><stop offset=".6" stop-color="#F4E7C6"/><stop offset="1" stop-color="#CDB581"/></radialGradient>
<radialGradient id="tcMasaBola" cx="36%" cy="28%" r="78%"><stop offset="0" stop-color="#FFFDF3"/><stop offset=".55" stop-color="#F1E2BD"/><stop offset="1" stop-color="#B0935C"/></radialGradient>
<radialGradient id="tcVolumen" cx="36%" cy="28%" r="74%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".34"/><stop offset=".42" stop-color="#E9CF96" stop-opacity="0"/><stop offset="1" stop-color="#6E4A17" stop-opacity=".62"/></radialGradient>
<radialGradient id="tcYema" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#FFD95A"/><stop offset=".55" stop-color="#FBA91E"/><stop offset="1" stop-color="#D77408"/></radialGradient>
<linearGradient id="tcMant" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FFF0A3"/><stop offset="1" stop-color="#F2C549"/></linearGradient>
<radialGradient id="tcBol" cx="42%" cy="36%" r="70%"><stop offset="0" stop-color="#4C98A8"/><stop offset=".7" stop-color="#2B6F80"/><stop offset="1" stop-color="#174552"/></radialGradient>
<linearGradient id="tcFrio" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#BFE4F2"/><stop offset=".5" stop-color="#6FAAC6"/><stop offset="1" stop-color="#2C5F80"/></linearGradient>
<linearGradient id="tcPuerta" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#7FB2CB"/><stop offset=".25" stop-color="#A9D2E3"/><stop offset="1" stop-color="#5287A5"/></linearGradient>
<radialGradient id="tcSol"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".4" stop-color="#FFD071" stop-opacity=".85"/><stop offset="1" stop-color="#F6A63C" stop-opacity="0"/></radialGradient>
<linearGradient id="tcHorno" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7A2A0C"/><stop offset=".5" stop-color="#C4571A"/><stop offset="1" stop-color="#F08A2C"/></linearGradient>
<radialGradient id="tcBrasa"><stop offset="0" stop-color="#FFD27A" stop-opacity=".9"/><stop offset="1" stop-color="#FF7A1E" stop-opacity="0"/></radialGradient>
<linearGradient id="tcLamina" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5C666D"/><stop offset="1" stop-color="#A3AEB4"/></linearGradient>
<linearGradient id="tcPiel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E0A67A"/><stop offset="1" stop-color="#B87849"/></linearGradient>
</defs>`;

/* ------------------------------------------------- trapo anudado: el coco (o la pulpa) en (0,0), radio 200 */
const NUDO = [-58, -206];
// Mismos puntos cerrado y abierto: el trapo se abre hacia los lados porque cada punto viaja. u > 0 = hacia fuera.
const CERRADO = [[0, -212], [72, -200], [162, -140], [214, -40], [214, 62], [172, 158], [92, 212], [0, 224], [-26, 176], [-40, 60], [-34, -60], [0, -160]];
const ABIERTO = [[452, 176], [474, 222], [396, 236], [372, 286], [262, 276], [188, 312], [84, 292], [0, 304], [-12, 262], [66, 196], [174, 182], [300, 156]];
/** Puntos de un lado del trapo. q: 1 = anudado, 0 = abierto en la mesa. */
export function puntosTrapo(d, q) {
  return CERRADO.map(([u, y], i) => {
    const xC = [0, 10, 11].includes(i) ? (i === 0 ? NUDO[0] : NUDO[0] * (i === 11 ? 0.8 : 0.35) - d * 14) : d * u, yC = i === 0 ? NUDO[1] : y, [ua, ya] = ABIERTO[i];
    return [mez(d * ua, xC, q), mez(ya, yC, q) - Math.sin(Math.PI * q) * 46 * lim((230 - y) / 400)];
  });
}
/** Punta del trapo que toman los dedos. */
export const puntaTrapo = (d, q) => puntosTrapo(d, q)[0];
export function ladoTrapo(d, q) {
  const P = puntosTrapo(d, q), id = `tcLT${d > 0 ? 'D' : 'I'}`, forma = cerrada(P), [nx, ny] = P[0];
  const pli = (k, c, o) => [2, 3, 4, 5, 6, 8].map((i) => { const [x, y] = P[i], gx = (P[9][0] + P[3][0]) / 2, gy = (P[9][1] + P[3][1]) / 2, w = (i - 4) * 0.12; return `M${f(nx + k)} ${f(ny)}Q${f(mez((nx + x) / 2, x, 0.45) + (gx - x) * Math.abs(w) + k)} ${f(mez((ny + y) / 2, gy, 0.2) - 20 * q)} ${f(x * 0.97 + k)} ${f(y - 6)}`; }).join('');
  const raya = (a, b, baja) => { const p = [mez(P[a][0], P[a + 1][0], 0.55), mez(P[a][1], P[a + 1][1], 0.55)], r = P[b]; return `M${f(p[0])} ${f(p[1])}Q${f((p[0] + r[0]) / 2)} ${f((p[1] + r[1]) / 2 + baja)} ${f(r[0])} ${f(r[1] + baja * 0.55)}`; };
  return `<clipPath id="${id}"><path d="${forma}"/></clipPath><path d="${forma}" fill="url(#tcTela)" stroke="#8F7E5E" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#${id})">${d > 0 ? '<rect x="-500" y="-300" width="1000" height="700" fill="#8A7650" opacity=".14"/>' : ''}<path d="${raya(3, 9, 62)}" stroke="#3E8FA0" stroke-width="13" fill="none"/><path d="${raya(3, 9, 92)}" stroke="#3E8FA0" stroke-width="6" fill="none"/><path d="${pli(0)}" stroke="#A89775" stroke-width="7" fill="none" stroke-linecap="round" opacity="${(0.22 + 0.48 * q).toFixed(2)}"/><path d="${pli(-8)}" stroke="#FFFDF4" stroke-width="5" fill="none" stroke-linecap="round" opacity="${(0.25 + 0.6 * q).toFixed(2)}"/></g>`;
}
/** Nudo con sus dos puntas. `p` 0..1 = apretado; al soltarse, las puntas caen y desaparecen. */
export function nudoTrapo(p) {
  if (p <= 0.02) return '';
  const oreja = (s) => `<path d="M0 0C${s * 26} -34 ${s * 62} -86 ${s * 118} -92C${s * 132} -70 ${s * 112} -26 ${s * 78} -10C${s * 46} 4 ${s * 20} 10 0 0Z" fill="url(#tcTela)" stroke="#8F7E5E" stroke-width="5" stroke-linejoin="round"/><path d="M${s * 14} -10Q${s * 52} -44 ${s * 100} -74" stroke="#A89775" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${s * 76} -76Q${s * 98} -46 ${s * 92} -20" stroke="#3E8FA0" stroke-width="9" fill="none"/>`;
  return en(`${oreja(-1)}${oreja(1)}<path d="M-34 -20Q0 -40 34 -20Q46 6 28 26Q0 38 -28 26Q-46 6 -34 -20Z" fill="url(#tcTela)" stroke="#8F7E5E" stroke-width="5"/><path d="M-20 -20Q-6 4 -14 26M8 -26Q18 0 10 28" stroke="#A89775" stroke-width="6" fill="none" stroke-linecap="round"/>`, NUDO[0], NUDO[1] + 4, p);
}

/* ------------------------------------------------- coco de lado que se vacía: los ojitos quedan en el borde, no parecen una cara */
const RV = 235;
export const COCO_VACIA = (() => {
  const P = norma([-0.8, 0.42, 0.42]), h = fibras(RV, P, 1200, 17, 0.12);
  const ojos = [2.55, 0.45, 4.6].map((a, i) => { const q = h.punto(0.25, a), gr = (Math.atan2(q[1], q[0]) * 180) / Math.PI; return { q, svg: `<g transform="translate(${f(q[0] * RV)} ${f(q[1] * RV)}) rotate(${f(gr)}) scale(${Math.max(0.34, q[2]).toFixed(2)} 1)"><path d="${mancha(33, 30, 0.07, i + 4, 14)}" fill="#C99257"/><path d="${mancha(25, 23, 0.06, i + 8, 14)}" fill="#1B0B04"/></g>` }; });
  const abajo = ojos.reduce((m, o) => (o.q[1] > m.q[1] ? o : m));
  return { svg: `<circle r="${RV}" fill="url(#tcCoco)"/>${h.svg}${ojos.map((o) => o.svg).join('')}`, boca: [abajo.q[0] * RV, abajo.q[1] * RV] };
})();
/** Chorro fino y transparente: sale de (x0, y0) empujado hacia la izquierda y cae por gravedad hasta y1. `largo` 0..1. */
export function chorroAgua(x0, y0, y1, largo, t, empuje = 74) {
  if (largo <= 0.01) return { svg: '', x: x0 };
  const n = 18, I = [], D = [], H = y1 - y0; let fin = x0;
  for (let i = 0; i <= n; i += 1) { const k = (i / n) * largo, y = y0 + H * k, x = x0 - empuje * Math.sqrt(k), a = 12 - 5 * k + Math.sin(k * 20 - t * 34) * 1.3; I.push(`${f(x - a)} ${f(y)}`); D.unshift(`${f(x + a)} ${f(y)}`); fin = x; }
  const brillo = Array.from({ length: n + 1 }, (_, i) => { const k = (i / n) * largo; return `${f(x0 - empuje * Math.sqrt(k) - 3)} ${f(y0 + H * k)}`; }).join('L');
  return { x: fin, svg: `<path d="M${I.join('L')}L${D.join('L')}Z" fill="#CFF1F5" fill-opacity=".5" stroke="#F4FFFF" stroke-opacity=".9" stroke-width="2.5" stroke-linejoin="round"/><path d="M${brillo}" stroke="#FFFFFF" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-dasharray="46 16" stroke-dashoffset="${f(-t * 900)}" opacity=".95"/>` };
}
/** Vaso de vidrio con agua: base en (0,0), alto 210, ancho 190. */
export function vaso(nivel, t = 0, agita = 0) {
  const y = -12 - 165 * nivel, w = 70 + 20 * nivel, forma = 'M-70 0L-95 -210M95 -210L70 0Q0 14 -70 0';
  return `<path d="M-70 0L-95 -210L95 -210L70 0Q0 14 -70 0Z" fill="#D6F3EE" fill-opacity=".12"/>${nivel > 0.01 ? `<path d="M${f(-w)} ${f(y)}L-64 -8Q0 6 64 -8L${f(w)} ${f(y)}Z" fill="#BDEBF0" fill-opacity=".5"/><ellipse cy="${f(y)}" rx="${f(w)}" ry="15" fill="#E4FAFB" fill-opacity=".75" stroke="#FFFFFF" stroke-width="3"/>${agita > 0.02 ? [0, 1, 2].map((k) => { const v = (t * 3 + k / 3) % 1; return `<ellipse cx="0" cy="${f(y)}" rx="${f(w * 0.85 * v + 6)}" ry="${f(13 * v + 1)}" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="${((1 - v) * agita).toFixed(2)}"/>`; }).join('') : ''}` : ''}<ellipse cy="-210" rx="95" ry="17" fill="none" stroke="#F0FFFA" stroke-width="4.5"/><path d="${forma}" fill="none" stroke="#F0FFFA" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-76 -176L-60 -36" stroke="#FFFFFF" stroke-width="9" opacity=".75" stroke-linecap="round"/>`;
}

/* ------------------------------------------------- pulpa y masa */
const HEBRAS = Array.from({ length: 330 }, (_, i) => ({ a: az(i * 3 + 1) * 6.2832, k: Math.sqrt(az(i * 7 + 2)) * 0.95, g: az(i * 5 + 3) * 6.2832, l: 9 + az(i * 11) * 13, c: i % 5 }));
/**
 * Pulpa o masa. Centro en (0,0). `base` 1 = redonda, 0,35 = montón apoyado · `liso` 0 = hebras sueltas, 1 = masa unida · `dorado` 0..1 color de masa
 * · `giro` en radianes (la textura rueda) · `desorden` irregularidad del borde.
 */
export function pulpa(rx, ry, { base = 0.35, liso = 0, dorado = 0, giro = 0, desorden = 0.07, semilla = 1, id = 'P' } = {}) {
  const n = 40, r = (a) => 1 + (az(semilla * 41 + Math.floor(((a / 6.2832) * n + n) % n)) - 0.5) * 2 * desorden, Y = (s) => s * ry * (s > 0 ? base : 1);
  const forma = cerrada(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832, k = r(a); return [Math.cos(a) * rx * k, Y(Math.sin(a)) * k]; }));
  const col = ['#FFFFFF', '#FFFAEA', '#E9D9B4', '#FFFFFF', '#D2BC8C'].map((c) => tinte(c, c === '#D2BC8C' ? '#BE9145' : '#FFF0C2', dorado)), e = (rx + ry) / 330;
  const h = HEBRAS.slice(0, Math.round(330 - 130 * liso)).map((q) => { const a = q.a + giro, x = Math.cos(a) * rx * q.k, y = Y(Math.sin(a) * q.k), l = q.l * e * (1 - 0.35 * liso), g = q.g + giro, dx = Math.cos(g) * l, dy = Math.sin(g) * l * 0.75; return `<path d="M${f(x - dx)} ${f(y - dy)}Q${f(x + dy * 0.5)} ${f(y - dx * 0.4)} ${f(x + dx)} ${f(y + dy)}" stroke="${col[q.c]}" stroke-width="${f((4 + (q.c % 3)) * e)}"/>`; }).join('');
  const sueltas = liso > 0.6 ? '' : HEBRAS.slice(0, 46).map((q, i) => { const a = (i / 46) * 6.2832, k = r(a) * 1.01, x = Math.cos(a) * rx * k, y = Y(Math.sin(a)) * k, l = q.l * e; return `<path d="M${f(x)} ${f(y)}l${f(Math.cos(q.g) * l)} ${f(Math.sin(q.g) * l * 0.7)}" stroke="${col[q.c === 4 ? 1 : q.c]}" stroke-width="${f(5 * e)}"/>`; }).join('');
  return `<clipPath id="tcPu${id}"><path d="${forma}"/></clipPath><g fill="none" stroke-linecap="round">${sueltas}</g><path d="${forma}" fill="${tinte('#EFE3C6', '#EBCB86', dorado)}" stroke="#BBA574" stroke-width="3"/><g clip-path="url(#tcPu${id})"><g fill="none" stroke-linecap="round" transform="translate(2 4)" opacity=".35"><path d="${HEBRAS.slice(0, 90).map((q) => { const a = q.a + giro; return `M${f(Math.cos(a) * rx * q.k)} ${f(Y(Math.sin(a) * q.k))}l${f(Math.cos(q.g) * 12 * e)} ${f(Math.sin(q.g) * 9 * e)}`; }).join('')}" stroke="#8D7443" stroke-width="${f(5 * e)}"/></g><g fill="none" stroke-linecap="round">${h}</g><rect x="${f(-rx * 1.25)}" y="${f(-ry * 1.25)}" width="${f(rx * 2.5)}" height="${f(ry * (1.25 + 1.25 * Math.max(base, 0.4)))}" fill="url(#tcVolumen)"/></g>`;
}
/** Puñado de pulpa que cae. */
export const PUNADO = [3, 5, 8].map((s) => pulpa(58, 40, { base: 0.8, desorden: 0.18, semilla: s, id: `G${s}` }));

/** La misma galleta antes de hornear: cada color dorado pasa a crema según su claridad. */
export function cruda(svg) {
  const pasa = (r, g, b) => tinte('#B08C50', '#FFF7DF', Math.pow((0.3 * r + 0.59 * g + 0.11 * b) / 255, 0.62));
  return svg.replace(/rgb\((\d+),(\d+),(\d+)\)/g, (_, r, g, b) => pasa(+r, +g, +b)).replace(/#([0-9A-F]{6})/g, (_, h) => pasa(...[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)))).replace(/url\(#tcGalleta\)/g, 'url(#tcCruda)');
}
/** Galletas de bandeja: mismas semillas que la pila del gancho. */
export const BANDEJA = [21, 25, 29, 33].map((s) => { const g = galleta(124, 46, 24, s); return { dorada: g, cruda: cruda(g) }; });
export const GRANDE = (() => { const g = galleta(286, 132, 54, 21); return { dorada: g, cruda: cruda(g), rx: 286, ry: 132 }; })();
/** De cruda a dorada: el color entra por el borde. `p` 0..1. */
export function dora(par, p, id, rx = 124, ry = 46) {
  if (p <= 0.01) return par.cruda;
  const a = mez(0.98, 0.5, p), centro = Math.round(150 * lim((p - 0.35) / 0.65));
  return `${par.cruda}<radialGradient id="tcDg${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="scale(${f(rx * 1.02)} ${f(ry * 1.02)})"><stop offset="${f(a * 0.35)}" stop-color="rgb(${centro},${centro},${centro})"/><stop offset="${a.toFixed(3)}" stop-color="rgb(${centro + 40},${centro + 40},${centro + 40})"/><stop offset="${Math.min(1, a + 0.2).toFixed(3)}" stop-color="#FFFFFF"/></radialGradient><mask id="tcDm${id}" maskUnits="userSpaceOnUse" x="${-rx * 1.2}" y="${-ry * 1.4}" width="${rx * 2.4}" height="${ry * 3.4}"><rect x="${-rx * 1.2}" y="${-ry * 1.4}" width="${rx * 2.4}" height="${ry * 3.4}" fill="url(#tcDg${id})"/></mask><g mask="url(#tcDm${id})" opacity="${lim(p * 3).toFixed(2)}">${par.dorada}</g>`;
}

/* ------------------------------------------------- palma abierta que aplasta: la palma toca en (0,0); el brazo sube a la derecha */
export const PALMA = (() => {
  const L = '#4A2213', tubo = (d, w, c) => `<path d="${d}" stroke="${L}" stroke-width="${w + 8}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
  const dedos = [['M-30 -66Q-110 -84 -176 -58', 34], ['M-24 -54Q-122 -70 -206 -40', 37], ['M-14 -40Q-116 -50 -204 -20', 38], ['M4 -26Q-90 -30 -170 -4', 36]];
  const unas = [[-180, -60], [-210, -42], [-208, -21], [-174, -5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y - 6}" rx="13" ry="8" fill="#F3C6A2" stroke="#8A5434" stroke-width="2.5"/>`).join('');
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${tubo('M250 -262L560 -640', 136, '#E9724C')}<path d="M296 -258L590 -620" stroke="#A8452A" stroke-width="26" opacity=".6"/>${tubo('M176 -150L112 -72', 88, '#C98A5E')}${tubo('M216 -216L240 -246', 122, '#F6A27E')}${dedos.map(([d, w]) => tubo(d, w, '#C98A5E')).join('')}</g>
<path d="M-40 -84Q40 -132 128 -118Q176 -96 158 -48Q130 -4 60 -4Q-20 -4 -48 -30Z" fill="url(#tcPiel)"/><path d="M-40 -86Q30 -128 92 -124M160 -50Q130 -2 60 -2" fill="none" stroke="${L}" stroke-width="4.5" stroke-linecap="round"/>
<g fill="none" stroke-linecap="round">${tubo('M104 -36Q48 -2 -34 4', 38, '#D69A6C')}<path d="M100 -44Q50 -14 -20 -6" stroke="#EDBD93" stroke-width="8" opacity=".8"/><path d="M-40 -74Q-108 -88 -160 -68M-34 -60Q-120 -76 -190 -50M-24 -46Q-116 -58 -186 -30" stroke="#E8B588" stroke-width="7" opacity=".75"/><path d="M-36 -62l22 6M-28 -46l24 5M-14 -30l22 4" stroke="#8A5434" stroke-width="4"/></g>${unas}<ellipse cx="-38" cy="-2" rx="13" ry="9" fill="#F3C6A2" stroke="#8A5434" stroke-width="2.5"/>`;
})();

/* ------------------------------------------------- bol visto desde arriba e ingredientes: centro en (0,0) */
export const BOL = { rx: 268, ry: 226 };
export const bolArriba = (() => {
  const { rx, ry } = BOL, puntos = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.2832; return `<circle cx="${f(Math.cos(a) * rx * 0.955)}" cy="${f(Math.sin(a) * ry * 0.95)}" r="5" fill="#F5BE45"/>`; }).join('');
  return `<ellipse cx="16" cy="30" rx="${rx * 1.1}" ry="${ry * 1.1}" fill="url(#tcSombra)"/><ellipse cy="10" rx="${rx}" ry="${ry}" fill="#12333D"/><ellipse rx="${rx}" ry="${ry}" fill="#EFE6D0" stroke="#7E6F50" stroke-width="4"/>${puntos}<ellipse rx="${rx * 0.905}" ry="${ry * 0.9}" fill="url(#tcBol)" stroke="#123742" stroke-width="5"/><path d="M${f(-rx * 0.82)} ${f(-ry * 0.2)}Q${f(-rx * 0.66)} ${f(-ry * 0.72)} ${f(-rx * 0.12)} ${f(-ry * 0.82)}" stroke="#A8DBE4" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>`;
})();
export const huevoCrudo = (s) => `<path d="${mancha(74, 60, 0.13, s, 14)}" fill="#FFFFFF" fill-opacity=".62" stroke="#FFFFFF" stroke-width="4"/><path d="${mancha(56, 44, 0.1, s + 2, 12)}" fill="#FFFFFF" fill-opacity=".45"/><circle cy="-4" r="31" fill="url(#tcYema)" stroke="#C96A06" stroke-width="2.5"/><path d="M-18 -14Q-10 -27 6 -26" stroke="#FFF7D0" stroke-width="7" fill="none" stroke-linecap="round"/>`;
/** Montoncito blanco. `brilla` = azúcar (grano y destellos); si no, maicena (polvo liso). */
export const monton = (r, brilla, t = 0) => `<path d="${mancha(r, r * 0.62, 0.06, brilla ? 71 : 77, 20)}" fill="${brilla ? '#F4F8FA' : '#FFFDF6'}" stroke="${brilla ? '#AFC2CB' : '#D9CFB8'}" stroke-width="3"/><path d="${mancha(r * 0.62, r * 0.34, 0.08, 73, 16, -r * 0.1, -r * 0.14)}" fill="#FFFFFF"/>${brilla ? Array.from({ length: 34 }, (_, i) => { const a = az(i) * 6.28, k = Math.sqrt(az(i + 40)) * 0.9; return `<rect x="${f(Math.cos(a) * r * k - 3)}" y="${f(Math.sin(a) * r * 0.6 * k - 3)}" width="6" height="6" fill="${Math.sin(t * 14 + i * 2) > 0.3 ? '#FFFFFF' : '#DCEAF0'}" stroke="#B9CFD9" stroke-width="1"/>`; }).join('') : ''}`;
export const MANTEQUILLA = '<path d="M-44 -14L10 -36L50 -18L-4 8Z" fill="#FFF6BE" stroke="#C99A2C" stroke-width="3" stroke-linejoin="round"/><path d="M-44 -14L-4 8L-4 40L-44 16Z" fill="url(#tcMant)" stroke="#C99A2C" stroke-width="3" stroke-linejoin="round"/><path d="M50 -18L-4 8L-4 40L50 12Z" fill="#DDA935" stroke="#C99A2C" stroke-width="3" stroke-linejoin="round"/>';
/** Taza de medir de lado, con el labio que vierte en (0,0). `s` = lado hacia el que vierte. */
export const tazaMedida = (s, dentro) => `<g transform="scale(${s} 1)"><path d="M-128 34Q-178 40 -172 84Q-164 118 -118 104" fill="none" stroke="#F0FFFA" stroke-width="13" opacity=".8"/><path d="M0 0L-132 0L-116 132Q-66 146 -16 132Z" fill="#D6F3EE" fill-opacity=".22"/><path d="M-6 58L-126 58L-116 128Q-66 142 -16 128Z" fill="${dentro}" opacity=".95"/><path d="M0 0L-132 0L-116 132Q-66 146 -16 132Z" fill="none" stroke="#F0FFFA" stroke-width="5" stroke-linejoin="round"/><path d="M-44 58L-10 58M-34 30L-8 30M-36 88L-14 88" stroke="#E8622C" stroke-width="5" stroke-linecap="round"/></g>`;
/** Cáscara de huevo rota (vacía) y huevo entero, para el primer término. */
export const CASCARA_HUEVO = '<path d="M-58 -6L-40 -22L-24 -4L-6 -24L12 -5L30 -22L56 -4Q58 54 0 58Q-58 54 -58 -6Z" fill="#F3D9B8" stroke="#9A6F45" stroke-width="3.5" stroke-linejoin="round"/><path d="M-58 -6L-40 -22L-24 -4L-6 -24L12 -5L30 -22L56 -4Q30 14 0 14Q-32 14 -58 -6Z" fill="#FFFBF2" stroke="#9A6F45" stroke-width="3" stroke-linejoin="round"/><path d="M-40 26Q-28 44 -8 48" stroke="#FFF3E0" stroke-width="7" fill="none" stroke-linecap="round"/>';
export const HUEVO = '<ellipse rx="50" ry="62" fill="#EFCDA4" stroke="#9A6F45" stroke-width="3.5"/><ellipse cx="13" cy="16" rx="33" ry="40" fill="#C99A68" opacity=".4"/><path d="M-28 -14Q-24 -42 0 -48" stroke="#FFF3E0" stroke-width="9" fill="none" stroke-linecap="round"/>';

/* ------------------------------------------------- refrigerador visto desde dentro: la balda está en y = 870 */
export const BALDA = 870;
/** `puerta` 0 abierta, 1 cerrada · `sol` 0..1 mañana dorada · `cocina` dibujo que se ve por la puerta · `sobre` lo que está en la balda. */
export function nevera(t, { puerta = 0, sol = 0, cocina = '', sobre = '' }) {
  const x0 = 34, x1 = 686, y0 = 96, xp = mez(x1, x0, puerta), hondo = 74 * Math.sin(Math.PI * Math.min(1, puerta * 0.92 + 0.08)), ab = 1 - puerta;
  let s = `<rect x="-900" y="-900" width="2600" height="3200" fill="url(#tcFrio)"/><clipPath id="tcNv"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="1500"/></clipPath><g clip-path="url(#tcNv)">${cocina}<rect x="0" y="0" width="720" height="1700" fill="#2F7FA8" opacity="${(0.5 * (1 - sol)).toFixed(2)}"/>${sol > 0 ? `<rect x="0" y="0" width="720" height="1700" fill="#FFC45C" opacity="${(0.34 * sol).toFixed(2)}"/><ellipse cx="360" cy="430" rx="${f(520 * ab + 60)}" ry="620" fill="url(#tcSol)" opacity="${(0.95 * sol * ab).toFixed(2)}"/>` : ''}`;
  if (puerta > 0.01) {
    const est = [330, 600, 1010].map((y) => `<path d="M${f(xp + 26 * puerta)} ${y}L${x1} ${y}L${x1} ${y + 70}L${f(xp + 26 * puerta)} ${y + 70 - hondo * 0.2}Z" fill="#D9F0F7" fill-opacity=".45" stroke="#EAF9FD" stroke-width="4"/>`).join('');
    s += `<path d="M${f(xp)} ${f(y0 + hondo)}L${x1} ${y0}L${x1} 1600L${f(xp)} ${f(1500 - hondo)}Z" fill="url(#tcPuerta)" stroke="#DDF1F8" stroke-width="7"/>${est}<path d="M${f(xp)} ${f(y0 + hondo)}L${f(xp)} 1500" stroke="#F2FBFE" stroke-width="13"/>`;
  }
  s += '</g>';
  // Paredes con perspectiva y junta de la puerta.
  s += `<path d="M${x0} ${y0}L-900 -300L-900 1700L${x0} 1600ZM${x1} ${y0}L1620 -300L1620 1700L${x1} 1600Z" fill="#8FC3DA"/><path d="M${x0} ${y0}L-900 -300L1620 -300L${x1} ${y0}Z" fill="#D5EEF6"/><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="1500" fill="none" stroke="#F2FBFE" stroke-width="9"/><ellipse cx="360" cy="${y0 - 4}" rx="150" ry="13" fill="#FFFFFF" opacity="${(0.35 + 0.6 * ab).toFixed(2)}"/>`;
  // Balda de abajo con limones y huevos: llena el tercio inferior sin repetir el bodegón de la mesa.
  s += `<rect x="-900" y="1176" width="2600" height="24" fill="#DDF3F9" opacity=".85"/><rect x="-900" y="1200" width="2600" height="1200" fill="#1E4A66" opacity=".8"/>`;
  for (const [x, y, r, c, o] of [[92, 1112, 64, '#8FBF3F', '#4E7A1C'], [206, 1122, 54, '#A9CF55', '#5E8A24']]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${o}" stroke-width="4"/><path d="M${x - r * 0.55} ${y - r * 0.2}Q${x - r * 0.4} ${y - r * 0.68} ${x + r * 0.05} ${y - r * 0.7}" stroke="#E3F4B0" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s += [432, 532, 632].map((x) => en(HUEVO, x, 1114, 0.92)).join('') + '<path d="M372 1124Q400 1150 432 1124Q482 1156 532 1124Q582 1156 632 1124Q664 1150 694 1124L684 1178L382 1178Z" fill="#7C97A6" stroke="#3E5866" stroke-width="4" stroke-linejoin="round"/>';
  s += `<rect x="-900" y="${BALDA + 14}" width="2600" height="30" fill="#0D2B40" opacity=".35"/><path d="M-900 ${BALDA - 26}L1620 ${BALDA - 26}L1620 ${BALDA + 16}L-900 ${BALDA + 16}Z" fill="#CBEAF4" fill-opacity=".5"/><rect x="-900" y="${BALDA + 10}" width="2600" height="13" fill="#F4FCFE"/>`;
  s += `<rect x="-900" y="-900" width="2600" height="3200" fill="#061A3A" opacity="${(0.42 * Math.pow(puerta, 1.5)).toFixed(3)}"/><ellipse cx="360" cy="600" rx="330" ry="400" fill="url(#tcLuzClara)" opacity="${(0.3 * puerta).toFixed(2)}"/>${sobre}`;
  if (sol > 0) s += `<path d="M150 ${y0}L570 ${y0}L900 1500L-180 1500Z" fill="#FFDD8E" opacity="${(0.13 * sol * ab).toFixed(2)}"/>`;
  s += `<rect x="-900" y="-900" width="2600" height="3200" fill="#061A3A" opacity="${(0.16 * Math.pow(puerta, 1.5)).toFixed(3)}"/>`;
  for (let i = 0; i < 6; i += 1) { const v = (t * 0.12 + az(i)) % 1; s += `<ellipse cx="${f(-60 + v * 840)}" cy="${f(BALDA - 40 + az(i * 3) * 60)}" rx="170" ry="34" fill="url(#tcVapor)" opacity="${(Math.sin(v * Math.PI) * 0.4 * (1 - 0.6 * sol)).toFixed(2)}"/>`; }
  return s;
}

/* ------------------------------------------------- horno por dentro y bandeja */
export function hornoDentro(t, sobre = '') {
  const pulso = 0.85 + 0.15 * Math.sin(t * 9);
  let s = `<rect x="-900" y="-900" width="2600" height="3200" fill="#3A1406"/><path d="M110 230L610 230L610 900L110 900Z" fill="url(#tcHorno)"/><path d="M-300 -60L110 230L110 900L-300 1330Z" fill="#6A270C"/><path d="M1020 -60L610 230L610 900L1020 1330Z" fill="#7C300F"/><path d="M-300 -60L1020 -60L610 230L110 230Z" fill="#4C1A07"/><path d="M-300 1330L110 900L610 900L1020 1330Z" fill="#A9481A"/><ellipse cx="360" cy="560" rx="520" ry="470" fill="url(#tcBrasa)" opacity="${(0.62 * pulso).toFixed(2)}"/>`;
  const barra = (y, a) => `<path d="M${a} ${y}L${720 - a} ${y}" stroke="#FF7A1E" stroke-width="24" stroke-linecap="round" opacity=".45"/><path d="M${a} ${y}L${720 - a} ${y}" stroke="#FFD98C" stroke-width="11" stroke-linecap="round"/>`;
  const rejilla = (y, h, a, b) => `<g stroke="#F2B277" stroke-width="5" opacity=".75" fill="none"><path d="M${a} ${y}L${720 - a} ${y}M${b} ${y + h}L${720 - b} ${y + h}"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${a + ((720 - 2 * a) * i) / 10} ${y}L${b + ((720 - 2 * b) * i) / 10} ${y + h}"/>`).join('')}</g>`;
  s += barra(292, 150) + rejilla(372, 46, 96, 30) + rejilla(640, 210, 84, -80) + rejilla(1010, 90, 40, -60) + barra(1140, 0) + sobre;
  return `${s}<ellipse cx="360" cy="1190" rx="640" ry="220" fill="url(#tcBrasa)" opacity="${(0.75 * pulso).toFixed(2)}"/>`;
}
/** Bandeja en perspectiva: borde de atrás en y = 0, el de delante en y = alto. `a` y `b` = medios anchos. */
export const bandeja = (a, b, alto, calor = 0) => `<path d="M${-a} 0L${a} 0L${b} ${alto}L${-b} ${alto}Z" fill="${calor ? '#8C6A55' : 'url(#tcLamina)'}" stroke="#E3EBEE" stroke-width="6" stroke-linejoin="round"/><path d="M${-a + 26} 14L${a - 26} 14L${b - 34} ${alto - 18}L${-b + 34} ${alto - 18}Z" fill="${calor ? '#A98468' : '#87939A'}" opacity=".7"/><path d="M${-b} ${alto}L${b} ${alto}L${b - 8} ${alto + 26}L${-b + 8} ${alto + 26}Z" fill="${calor ? '#5B3A28' : '#4D575E'}" stroke="#E3EBEE" stroke-width="4" stroke-linejoin="round"/>`;

/* ------------------------------------------------- cuchara de perfil: el fondo de la pala está en (0,0); el mango sube a la derecha. Se toma en MANGO_PERFIL */
export const MANGO_PERFIL = [96, -214];
export const CUCHARA_PERFIL = '<path d="M34 -34L108 -250" stroke="#36424A" stroke-width="20" stroke-linecap="round"/><path d="M34 -34L108 -250" stroke="#C9D5DB" stroke-width="13" stroke-linecap="round"/><path d="M36 -48L104 -244" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><path d="M-54 -34Q-46 0 -4 0Q34 0 42 -36Q-6 -24 -54 -34Z" fill="url(#tcAcero)" stroke="#36424A" stroke-width="4" stroke-linejoin="round"/><path d="M-40 -22Q-26 -6 0 -6" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"/>';
/** Bloque firme de crema (caras planas y filo nítido), apoyado en (0,0). Sigue en el beat 09. */
export const BLOQUE_CREMA = '<path d="M-50 -6L-46 -56L-6 -72L44 -60L46 -10Q0 8 -50 -6Z" fill="#FFF3CF" stroke="#BFA468" stroke-width="3.5" stroke-linejoin="round"/><path d="M-46 -56L-6 -72L44 -60L6 -42Z" fill="#FFFDF2" stroke="#D3BC86" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 -42L44 -60L46 -10Q28 -2 8 0Z" fill="#E2CB94" opacity=".85"/><path d="M-36 -44L-38 -16" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>';

