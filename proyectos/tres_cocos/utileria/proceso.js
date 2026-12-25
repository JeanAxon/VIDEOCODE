// Piezas del proceso (beats 02 a 10): ojitos, clavo, trapo, olla, cuchara, carne, licuadora, cubos, frasco y saco de colar.
import { az, f, lim, en, cerrada, mancha, fibras, tinte, sombra, MITADES, R_MITAD, chorroLeche, anilloLeche } from './piezas.js';

/* ------------------------------------------------- coco muy cerca: los tres ojitos parecen una cara */
export const OJOS = [[-128, -92, 1], [128, -92, 1], [0, 118, 1.18]];
export const R_CARA = 470;
const ojito = (i) => `<path d="${mancha(74, 69, 0.07, i + 4, 18)}" fill="#C99257"/><path d="${mancha(60, 55, 0.06, i + 8, 18)}" fill="#1B0B04"/><path d="${mancha(44, 38, 0.06, i + 12, 16, 5, 10)}" fill="#3A1D0C"/><path d="M-40 -22Q-16 -50 24 -40" stroke="#0A0301" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-30 40Q4 56 38 32" stroke="#E9BE85" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`;
export const COCO_CARA = `<circle r="${R_CARA}" fill="url(#tcCoco)"/>${fibras(R_CARA, [0.02, -0.06, 1], 1500, 7, 0.24).svg}${OJOS.map(([x, y, e], i) => en(ojito(i), x, y, e)).join('')}`;
/** Agujero que deja el clavo. */
export const AGUJERO = '<ellipse rx="19" ry="17" fill="#050201"/><path d="M-19 4A19 17 0 0 0 19 4" stroke="#F0D3A0" stroke-width="5" fill="none"/>';
/** Clavo: la punta está en (0,0) y el cuerpo sube. */
export const CLAVO = '<path d="M0 0L-13 -44L-13 -330L13 -330L13 -44Z" fill="url(#tcCuchara)" stroke="#2A343B" stroke-width="3.5" stroke-linejoin="round"/><path d="M-13 -290L13 -282M-13 -270L13 -262" stroke="#46535C" stroke-width="4"/><ellipse cy="-334" rx="44" ry="13" fill="#6A7780" stroke="#2A343B" stroke-width="3.5"/><ellipse cy="-341" rx="44" ry="13" fill="#DCE5EA" stroke="#2A343B" stroke-width="3.5"/>';
/** Frente del chorro: agua que se abre en dedos desiguales, con reflejos curvos. */
function salpicon(r, t) {
  const borde = (k, s0) => cerrada(Array.from({ length: 45 }, (_, i) => { const a = (i / 45) * 6.2832, dedo = Math.floor(i / 5), d = [0.8, 0.9, 1.02 + 0.34 * az(dedo + s0), 1.02 + 0.34 * az(dedo + s0), 0.9][i % 5]; return [Math.cos(a + 0.05 * Math.sin(t * 9 + i)) * r * k * d, Math.sin(a) * r * k * d * 0.92]; }));
  return `<path d="${borde(1, 3)}" fill="#A9E2EA" fill-opacity=".82" stroke="#F6FFFF" stroke-width="6" stroke-linejoin="round"/><path d="${borde(0.72, 11)}" fill="#DFF8FA" fill-opacity=".75"/><path d="M${f(-r * 0.62)} ${f(-r * 0.1)}Q${f(-r * 0.5)} ${f(-r * 0.6)} ${f(r * 0.02)} ${f(-r * 0.62)}M${f(-r * 0.3)} ${f(r * 0.45)}Q${f(r * 0.3)} ${f(r * 0.55)} ${f(r * 0.5)} ${f(r * 0.05)}" stroke="#FFFFFF" stroke-width="${f(Math.max(4, r * 0.07))}" fill="none" stroke-linecap="round"/><path d="M${f(-r * 0.2)} ${f(-r * 0.2)}Q${f(r * 0.1)} ${f(-r * 0.3)} ${f(r * 0.26)} ${f(-r * 0.1)}" stroke="#5FB4C4" stroke-width="${f(Math.max(3, r * 0.05))}" fill="none" stroke-linecap="round" opacity=".7"/>`;
}
/** Agua de coco que salta desde (x, y) hacia la cámara y cae abajo a la izquierda. `p` 0..1. */
export function aguaACamara(x, y, p, t) {
  if (p <= 0) return '';
  const q = Math.min(1, p * 2.1), n = 16, izq = [], der = [], centro = [];
  for (let i = 0; i <= n; i += 1) { const k = (i / n) * q, cx = x - 290 * k * k - 30 * k, cy = y - 210 * k + 640 * k * k, r = 15 + 215 * Math.pow(k, 1.7) + Math.sin(k * 16 - t * 24) * 12 * k; centro.push([cx, cy, r]); const nx = 0.8, ny = 0.6; izq.push([cx - nx * r, cy - ny * r]); der.unshift([cx + nx * r, cy + ny * r]); }
  const u = (a) => a.map((c) => `${f(c[0])} ${f(c[1])}`).join('L'), fin = centro[n];
  let s = `<path d="M${u(izq)}L${u(der)}Z" fill="url(#tcAgua)" fill-opacity=".9" stroke="#F2FEFF" stroke-width="6" stroke-linejoin="round"/>${en(salpicon(fin[2], t), fin[0], fin[1])}`;
  s += `<path d="M${u(centro.map(([a, b, r]) => [a - r * 0.42, b - r * 0.3]))}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity=".85"/>`;
  for (let i = 0; i < 26; i += 1) { const v = lim(p * 1.25 - az(i) * 0.25), a = az(i * 3 + 1) * 6.28, d = 520 * v * (0.4 + az(i * 5)), r = (5 + az(i * 7) * 20) * (0.4 + v); if (v > 0) s += en(`<ellipse rx="${f(r)}" ry="${f(r * 1.25)}" fill="#C9F0F4" stroke="#FFFFFF" stroke-width="3"/><circle cx="${f(-r * 0.3)}" cy="${f(-r * 0.4)}" r="${f(r * 0.28)}" fill="#FFFFFF"/>`, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9 + 260 * v * v, 1, 0, lim((1.02 - p) * 5)); }
  return s;
}

/* ------------------------------------------------- trapo que envuelve: centro del coco en (0,0), radio 200 */
const LONA = 'M-206 70C-222 -60 -160 -214 0 -218C160 -214 222 -60 206 70C212 128 222 168 240 200Q130 236 0 230Q-130 236 -240 200C-222 168 -212 128 -206 70Z';
/** Altura del borde del trapo por delante. q: 0 = caído en la mesa, 1 = coco tapado. */
export const bordeTrapo = (q) => 226 - 470 * q;
export function trapoAbajo(q) {
  const p = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.2832, k = 1 + 0.13 * Math.cos(a * 5 + 0.4) - 0.16 * q; return `${f(Math.cos(a) * 338 * k)} ${f(196 + Math.sin(a) * 104 * k)}`; }).join('L');
  const r = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.2832 + 0.2; return `M${f(Math.cos(a) * 130)} ${f(196 + Math.sin(a) * 38)}Q${f(Math.cos(a + 0.08) * 220)} ${f(200 + Math.sin(a + 0.08) * 70)} ${f(Math.cos(a) * 316)} ${f(196 + Math.sin(a) * 94)}`; }).join('');
  return `<path d="M${p}Z" transform="translate(6 14)" fill="#06140F" opacity=".45"/><path d="M${p}Z" fill="url(#tcTela)" stroke="#9C8B6B" stroke-width="4" stroke-linejoin="round"/><path d="${r}" stroke="#B9A987" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`;
}
export function trapoDelante(q) {
  if (q <= 0.02) return '';
  const h = bordeTrapo(q), cae = 74 * (1 - q), linea = `M-420 ${f(h - 26)}L-206 ${f(h - 20)}Q-110 ${f(h + cae)} 0 ${f(h + cae * 1.1)}Q110 ${f(h + cae)} 206 ${f(h - 20)}L420 ${f(h - 26)}`;
  const pliegues = [[-178, 40], [-128, -120], [-70, 70], [-22, 110], [52, -60], [112, 60], [150, -100], [186, 80]].map(([x, y0], i) => `M${f(x * (y0 < 0 ? 0.72 : 0.96))} ${y0}Q${f(x * 1.16 + (i % 2 ? 12 : -10))} ${f((y0 + 226) / 2)} ${f(x * 1.1)} 226`).join('');
  return `<clipPath id="tcTr"><path d="${linea}L420 400L-420 400Z"/></clipPath><g clip-path="url(#tcTr)"><path d="${LONA}" fill="url(#tcTela)" stroke="#8F7E5E" stroke-width="5"/><path d="${pliegues}" stroke="#A89775" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><path d="${pliegues}" transform="translate(-9 0)" stroke="#FFFDF4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-216 118Q0 178 216 118M-226 146Q0 206 226 146M-118 -190Q-176 0 -160 232M118 -190Q176 0 160 232" stroke="#3E8FA0" stroke-width="10" fill="none"/><path d="M30 -216Q-30 -90 26 40Q52 130 20 230" stroke="#8F7E5E" stroke-width="6" fill="none"/></g><path d="${linea}" clip-path="url(#tcTrF)" fill="none" stroke="#FFFDF4" stroke-width="9" stroke-linejoin="round"/><clipPath id="tcTrF"><path d="${LONA}"/></clipPath>`;
}

/* ------------------------------------------------- olla por dentro */
/** Dentro de la olla: pared de acero, agua que hierve abajo, rejilla y las seis mitades de tres cocos. */
export function ollaDentro(t) {
  const Y = 742;
  let s = `<rect x="-300" y="-300" width="1320" height="1900" fill="url(#tcOlla)"/><rect x="-300" y="-300" width="1320" height="1900" fill="#0A1614" opacity=".34"/>`;
  s += [120, 235, 350, 480].map((y) => `<path d="M-200 ${y}Q360 ${y + 74} 920 ${y}" stroke="#C6D4D4" stroke-width="3" fill="none" opacity=".22"/>`).join('');
  s += '<ellipse cx="360" cy="30" rx="560" ry="150" fill="#DDEDE6" opacity=".35"/><path d="M-200 30Q360 250 920 30" stroke="#EAF4F2" stroke-width="13" fill="none" opacity=".75"/><path d="M-200 48Q360 268 920 48" stroke="#1E282B" stroke-width="7" fill="none" opacity=".6"/>';
  // Agua debajo de la rejilla: nunca toca el coco.
  s += `<path d="M-200 930Q360 ${f(884 + Math.sin(t * 6) * 5)} 920 930L920 1600L-200 1600Z" fill="url(#tcAgua)"/><path d="M-200 930Q360 ${f(884 + Math.sin(t * 6) * 5)} 920 930" stroke="#F2FEFF" stroke-width="6" fill="none"/>`;
  for (let i = 0; i < 30; i += 1) { const v = (t * (0.8 + az(i) * 0.8) + az(i * 3)) % 1, r = (6 + az(i * 5) * 20) * (0.5 + v * 0.7); s += `<circle cx="${f(20 + az(i * 7) * 680)}" cy="${f(1270 - v * 350)}" r="${f(r)}" fill="#E4FAFB" fill-opacity=".3" stroke="#FFFFFF" stroke-width="3.5" opacity="${lim((1 - v) * 6).toFixed(2)}"/>`; }
  // Rejilla con agujeros por donde sube el vapor.
  s += `<ellipse cx="360" cy="${Y + 22}" rx="420" ry="118" fill="#1B2427"/><ellipse cx="360" cy="${Y}" rx="420" ry="118" fill="url(#tcAcero)" stroke="#DDE6EA" stroke-width="5"/>`;
  for (let a = 0; a < 7; a += 1) for (let b = 0; b < 15; b += 1) { const x = -390 + b * 56 + (a % 2) * 28, y = -96 + a * 32; if ((x / 400) ** 2 + (y / 106) ** 2 < 1) s += `<ellipse cx="${360 + x}" cy="${Y + y}" rx="14" ry="6.5" fill="#1B2427"/>`; }
  for (const [k, x, y, e] of [[0, 178, 640, 0.6], [1, 360, 622, 0.6], [0, 545, 640, 0.6], [1, 112, 752, 0.74], [0, 360, 768, 0.78], [1, 608, 752, 0.74]]) s += en(sombra(R_MITAD * 0.8, 24), x, y + R_MITAD * e * 0.86) + en(MITADES[k], x, y, e, (x - 360) * 0.02);
  return s;
}
/** Aro que se llena (0..1), para el rótulo de los minutos. */
export const aroMinutos = (p) => `<circle r="25" fill="none" stroke="#C9C2B0" stroke-width="9"/><circle r="25" fill="none" stroke="#E8622C" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="${f(lim(p) * 100)} 200" transform="rotate(-90)"/><path d="M0 -12L0 0L9 6" stroke="#121216" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ------------------------------------------------- despegar: cáscara vacía, carne entera y cuchara */
const Rg = 270;
/** Cáscara abierta y vacía, boca hacia la cámara. Centro del borde en (0,0). `parte`: 'todo' | 'delante' (labio de abajo, tapa lo que está dentro). */
export const CASCARA_VACIA = (() => {
  const h = fibras(Rg, [0.1, 0.92, 0.36], 900, 31, 0);
  const vetas = Array.from({ length: 40 }, (_, i) => { const a = 0.2 + (i / 40) * 2.75, k = 0.45 + az(i) * 0.4; return `M${f(Math.cos(a) * Rg * k)} ${f(Math.sin(a) * Rg * 0.6 * k)}L${f(Math.cos(a) * Rg * (k + 0.14))} ${f(Math.sin(a) * Rg * 0.6 * (k + 0.14))}`; }).join('');
  return `<clipPath id="tcCV"><path d="M${-Rg * 1.06} -2A${Rg * 1.06} ${Rg * 1.02} 0 0 0 ${Rg * 1.06} -2Z"/></clipPath><g clip-path="url(#tcCV)"><circle r="${Rg}" fill="url(#tcCoco)"/>${h.svg}</g><path d="${mancha(Rg * 1.005, Rg * 0.62, 0.012, 11, 46)}" fill="#8A5A2E" stroke="#C08A50" stroke-width="5"/><path d="${mancha(Rg * 0.93, Rg * 0.56, 0.01, 12, 40)}" fill="#2A150A"/><path d="${mancha(Rg * 0.74, Rg * 0.4, 0.02, 13, 34, 14, 30)}" fill="#4E2C15" opacity=".8"/><path d="${vetas}" stroke="#7A4A25" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
})();
/** Carne blanca entera: un cuenco macizo que sale de una pieza. Mismo borde que la cáscara, algo menor. */
export const CARNE_ENTERA = (() => {
  const R = Rg * 0.92, manchas = Array.from({ length: 26 }, (_, i) => { const a = 0.15 + az(i * 3) * 2.8, k = 0.5 + az(i * 5) * 0.45; return `<path d="${mancha(10 + az(i) * 26, 5 + az(i + 2) * 9, 0.25, i, 9, Math.cos(a) * R * k, Math.sin(a) * R * 0.92 * k)}" fill="#B98A57" opacity=".5"/>`; }).join('');
  const vetas = Array.from({ length: 34 }, (_, i) => { const a = az(i * 7 + 3) * 6.28, k = 0.79 + az(i * 9) * 0.13; return `M${f(Math.cos(a) * R * k)} ${f(Math.sin(a) * R * 0.61 * k)}l${f((az(i) - 0.5) * 20)} ${f((az(i * 3) - 0.5) * 9)}`; }).join('');
  return `<path d="M${-R} 0A${R} ${R * 0.94} 0 0 0 ${R} 0Z" fill="#E9DCC0" stroke="#A98B5E" stroke-width="4"/>${manchas}<path d="M${f(-R * 0.86)} ${f(R * 0.36)}Q${f(-R * 0.55)} ${f(R * 0.8)} 0 ${f(R * 0.88)}" stroke="#FFFDF6" stroke-width="16" fill="none" opacity=".6" stroke-linecap="round"/><path d="${mancha(R, R * 0.61, 0.01, 41, 44)}" fill="url(#tcPulpa)" stroke="#D8CAAB" stroke-width="4"/><path d="${vetas}" stroke="#D9CDB4" stroke-width="3.4" stroke-linecap="round"/><path d="${mancha(R * 0.72, R * 0.4, 0.014, 42, 34, 0, 6)}" fill="url(#tcHueco)" stroke="#CFC2A8" stroke-width="4"/><path d="M${f(R * 0.18)} ${f(R * 0.35)}Q${f(R * 0.5)} ${f(R * 0.27)} ${f(R * 0.58)} ${f(R * 0.06)}" fill="none" stroke="#FFFFFF" stroke-width="13" opacity=".9" stroke-linecap="round"/><path d="M${f(-R * 0.78)} ${f(-R * 0.25)}Q${f(-R * 0.5)} ${f(-R * 0.5)} ${f(-R * 0.1)} ${f(-R * 0.54)}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>`;
})();
/** Cuchara de metal: la punta está en (0,0) y el mango sube. Se toma del mango en (0, -330). */
export const CUCHARA = '<path d="M0 0C-46 -6 -56 -66 -40 -112C-30 -140 -12 -150 -11 -176L-13 -470Q0 -492 13 -470L11 -176C12 -150 30 -140 40 -112C56 -66 46 -6 0 0Z" fill="url(#tcCuchara)" stroke="#36424A" stroke-width="4" stroke-linejoin="round"/><path d="M0 -14C-32 -22 -38 -70 -26 -104C-14 -128 14 -128 26 -104C38 -70 32 -22 0 -14Z" fill="#7F8C95" opacity=".55"/><path d="M-22 -44Q-28 -78 -16 -102" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-4 -190L-5 -450" stroke="#FFFFFF" stroke-width="5" opacity=".9" stroke-linecap="round"/>';

/* ------------------------------------------------- licuadora por dentro */
/** Mezcla de dos colores que devuelve hexadecimal, para poder mezclar otra vez. */
const tinte6 = (a, b, p) => `#${tinte(a, b, p).match(/\d+/g).map((v) => Number(v).toString(16).padStart(2, '0')).join('')}`;
/** Cubo de carne de coco con un filo de piel café. Tres caras. */
export function cubo(l, semilla) {
  const a = l * 0.92, b = l * 0.5;
  return `<path d="M0 ${f(-l)}L${f(a)} ${f(-l + b)}L0 ${f(-l + 2 * b)}L${f(-a)} ${f(-l + b)}Z" fill="#FFFFFF" stroke="#CFC2A8" stroke-width="3" stroke-linejoin="round"/><path d="M${f(-a)} ${f(-l + b)}L0 ${f(-l + 2 * b)}L0 ${f(l)}L${f(-a)} ${f(l - b)}Z" fill="#F4EBD8" stroke="#CFC2A8" stroke-width="3" stroke-linejoin="round"/><path d="M${f(a)} ${f(-l + b)}L0 ${f(-l + 2 * b)}L0 ${f(l)}L${f(a)} ${f(l - b)}Z" fill="${semilla % 3 ? '#D9CBAE' : '#8A5A2E'}" stroke="#B9A885" stroke-width="3" stroke-linejoin="round"/>`;
}
const CUCHILLAS = '<path d="M-150 -46Q-80 -34 0 6Q-70 6 -156 -22Z" fill="url(#tcAcero)" stroke="#263036" stroke-width="4" stroke-linejoin="round"/><path d="M150 -52Q80 -36 0 6Q70 8 158 -28Z" fill="url(#tcAcero)" stroke="#263036" stroke-width="4" stroke-linejoin="round"/><path d="M-118 34Q-56 26 0 0Q-40 42 -108 56Z" fill="#C3CED5" stroke="#263036" stroke-width="4" stroke-linejoin="round"/><path d="M118 32Q56 26 0 0Q40 42 110 54Z" fill="#8F9CA6" stroke="#263036" stroke-width="4" stroke-linejoin="round"/><circle r="24" cy="2" fill="#DCE5EA" stroke="#263036" stroke-width="5"/>';
/**
 * Dentro del vaso. `cae` = segundos desde que empiezan a caer los cubos · `nivel` 0..1 agua · `gira` 0..1 remolino · `blanco` 0..1 · `chorro` 0..1.
 */
export function licuadoraDentro({ t, cae, nivel, gira, blanco, chorro }) {
  const piso = 838, y = piso - 400 * nivel, liquido = tinte('#8CCFDB', '#FBF7EC', blanco), fondoL = tinte('#3F94A6', '#F5EEDF', blanco);
  let s = `<rect x="-300" y="-300" width="1320" height="1900" fill="#0F2B25"/><ellipse cx="360" cy="420" rx="560" ry="560" fill="url(#tcLuz)" opacity=".55"/><path d="M96 -300L96 860L-300 1700L-300 -300ZM624 -300L624 860L1020 1700L1020 -300Z" fill="#9ED8CB" opacity=".08"/>`;
  s += [170, 292, 414, 536, 658].map((q, i) => `<path d="M40 ${q}L${i % 2 ? 92 : 122} ${q}" stroke="#DFF7F0" stroke-width="7" stroke-linecap="round" opacity=".7"/>`).join('');
  s += `<ellipse cx="360" cy="${piso + 26}" rx="342" ry="104" fill="#16211F"/><ellipse cx="360" cy="${piso}" rx="334" ry="98" fill="url(#tcOlla)" stroke="#D7E3E3" stroke-width="5"/>`;
  s += en(CUCHILLAS, 360, piso - 12, 1.12, 0, 1, 1.12 * (gira > 0.05 ? 0.7 + 0.3 * Math.abs(Math.cos(t * 40)) : 1));
  if (nivel > 0.01) s += `<path d="M26 ${f(y)}L26 ${piso}Q40 ${piso + 108} 360 ${piso + 112}Q680 ${piso + 108} 694 ${piso}L694 ${f(y)}Q360 ${f(y - 30)} 26 ${f(y)}Z" fill="${fondoL}" fill-opacity="${(0.5 + 0.48 * blanco).toFixed(2)}"/><path d="M26 ${f(y)}L26 ${piso}Q30 ${piso + 60} 150 ${piso + 92}L150 ${f(y)}Z" fill="#FFFFFF" opacity=".16"/>`;
  // Vetas del remolino en el cuerpo del líquido y espuma que da vueltas.
  if (gira > 0.03) { for (let i = 0; i < 9; i += 1) { const yy = y + 105 + i * 42, w = 318 - i * 9; s += `<path d="M${f(360 - w)} ${f(yy)}Q360 ${f(yy + 96)} ${f(360 + w)} ${f(yy)}" fill="none" stroke="${tinte(i % 2 ? '#DDF6F8' : '#5BAABB', i % 2 ? '#FFFFFF' : '#CDBE9F', blanco)}" stroke-width="${f(7 + az(i) * 9)}" stroke-linecap="round" pathLength="100" stroke-dasharray="${f(12 + az(i + 4) * 26)} ${f(16 + az(i + 7) * 22)}" stroke-dashoffset="${f(-t * (170 - i * 9) - i * 31)}" opacity="${(gira * 0.8).toFixed(2)}"/>`; } }
  // Cubos: caen, se amontonan, flotan y al girar se deshacen.
  const n = 15, sitio = Array.from({ length: n }, (_, i) => { const fila = i < 6 ? 0 : i < 11 ? 1 : 2, en1 = [6, 5, 4][fila], k = i - [0, 6, 11][fila]; return [360 + (k - (en1 - 1) / 2) * 92 + (az(i) - 0.5) * 18, piso - 30 - fila * 74 + Math.abs(k - (en1 - 1) / 2) * -4]; });
  sitio.forEach(([x, y1], i) => {
    const d = cae - ((i * 7) % n) * 0.022 - az(i + 13) * 0.05; if (d < 0) return;
    const yc = Math.min(y1, -120 + 2600 * d * d + 500 * d), flota = nivel * 60 * az(i + 4), a = t * 11 + (i / n) * 6.28, r = 60 + 200 * az(i * 3), gx = 360 + Math.cos(a) * r, gy = y + 90 + 230 * az(i * 7) + Math.sin(a) * r * 0.26;
    const o = 1 - lim((blanco - 0.25) / 0.5); if (o <= 0) return;
    s += en(cubo(43, i), x + (gx - x) * gira, yc - flota + (gy - yc + flota) * gira, 1 - 0.45 * gira, (az(i) - 0.5) * 50 + (yc < y1 ? d * 400 : 0) + gira * t * 300, o);
  });
  if (nivel > 0.01) {
    s += `<ellipse cx="360" cy="${f(y)}" rx="334" ry="${f(58 + 26 * gira)}" fill="${liquido}" fill-opacity="${(0.72 + 0.28 * blanco).toFixed(2)}" stroke="#F6FFFF" stroke-width="5"/>`;
    if (gira > 0.03) for (let i = 0; i < 7; i += 1) { const k = 0.95 - i * 0.135, rx = 334 * k, ry = 84 * k; s += `<ellipse cx="${f(360 + Math.sin(t * 9 + i) * 5)}" cy="${f(y + i * 7 * gira + 3)}" rx="${f(rx)}" ry="${f(ry)}" fill="${tinte(tinte6('#B5E6EC', '#357F90', i / 6), tinte6('#FFFDF6', '#A8977A', Math.pow(i / 6, 1.5)), blanco)}" opacity="${(gira * 0.97).toFixed(2)}"/><ellipse cx="360" cy="${f(y + i * 7 * gira)}" rx="${f(rx * 0.95)}" ry="${f(ry * 0.93)}" fill="none" stroke="#FFFFFF" stroke-width="${f(8 - i * 0.7)}" stroke-linecap="round" pathLength="100" stroke-dasharray="${18 + i * 3} ${30 - i}" stroke-dashoffset="${f(-t * (150 + i * 30))}" opacity="${(gira * 0.85).toFixed(2)}"/>`; }
  }
  if (chorro > 0.02) { const xc = 470, w = 46 * chorro; s += `<path d="M${xc - w * 1.2} -300C${xc - w} 100 ${xc - w * 0.7} 300 ${xc - w * 0.8} ${f(y)}L${xc + w * 0.8} ${f(y)}C${xc + w * 0.8} 300 ${xc + w} 100 ${xc + w * 1.2} -300Z" fill="url(#tcAgua)" fill-opacity=".85" stroke="#F2FEFF" stroke-width="5"/><path d="M${xc - w * 0.4} -300L${xc - w * 0.3} ${f(y - 10)}" stroke="#FFFFFF" stroke-width="${f(w * 0.3)}" opacity=".85"/>`; for (let i = 0; i < 14; i += 1) { const v = (t * 2.4 + az(i)) % 1, a = -Math.PI * az(i * 3); s += `<circle cx="${f(xc + Math.cos(a) * 150 * v)}" cy="${f(y + Math.sin(a) * 150 * v + 170 * v * v)}" r="${f(4 + az(i * 5) * 11)}" fill="#D9F6F8" stroke="#FFFFFF" stroke-width="2.5" opacity="${(chorro * lim((1 - v) * 4)).toFixed(2)}"/>`; } s += `<ellipse cx="${xc}" cy="${f(y)}" rx="${f(w * 1.9)}" ry="${f(w * 0.45)}" fill="#F2FEFF" opacity=".9"/>`; }
  // Paredes de vidrio y aro de acero en primer término.
  s += '<path d="M12 -300L12 850Q18 960 60 1010L-300 1010L-300 -300ZM708 -300L708 850Q702 960 660 1010L1020 1010L1020 -300Z" fill="#BFE8DA" opacity=".22"/><path d="M18 -300L18 850Q24 950 66 1000M702 -300L702 850Q696 950 654 1000" stroke="#EFFFFA" stroke-width="7" fill="none" opacity=".85"/><path d="M60 -300L60 760" stroke="#FFFFFF" stroke-width="16" opacity=".28" stroke-linecap="round"/><path d="M664 120L664 700" stroke="#FFFFFF" stroke-width="8" opacity=".35" stroke-linecap="round"/>';
  s += '<path d="M-300 1000Q360 1090 1020 1000L1020 1700L-300 1700Z" fill="url(#tcOlla)"/><path d="M-300 1000Q360 1090 1020 1000" stroke="#EAF4F2" stroke-width="9" fill="none"/>' + [1060, 1120, 1180, 1240].map((q) => `<path d="M-300 ${q}Q360 ${q + 84} 1020 ${q}" stroke="#1E282B" stroke-width="12" fill="none" opacity=".55"/><path d="M-300 ${q + 11}Q360 ${q + 95} 1020 ${q + 11}" stroke="#D5E2E2" stroke-width="4" fill="none" opacity=".5"/>`).join('');
  return s;
}

/* ------------------------------------------------- frasco de vidrio: base en (0,0), alto 330, ancho 210 */
export const FRASCO = 'M-84 0Q-105 0 -105 -22L-105 -226Q-105 -262 -78 -274L-78 -322L78 -322L78 -274Q105 -262 105 -226L105 -22Q105 0 84 0Z';
export const FRASCO_DENTRO = 'M-80 -9Q-96 -9 -96 -26L-96 -224Q-96 -254 -69 -268L-69 -322L69 -322L69 -268Q96 -254 96 -224L96 -26Q96 -9 80 -9Z';
/** Estado del frasco al acabar el beat 08 y empezar el 09: crema firme con el hueco de la primera cucharada. */
export const FRASCO_CREMA = { nivel: 0.78, crema: 1, firmeza: 1, hueco: 1 };
/** `aclara` 0..1 el líquido se aclara de abajo arriba mientras sube la crema (1 = ya claro) · `motas` 0..1 crema suelta que sube (sin uso: parecían granos) · `hueco` 0..1 bocado que quitó la cuchara · `nivel` 0..1 del líquido · `crema` 0..1 parte de arriba que ya es crema · `firmeza` 0..1 (borde ondulado o recto) · `cae` 0..1 chorro desde `desde`. */
/** Solo el vidrio de delante, para tapar lo que está metido en el frasco. */
export const VIDRIO_FRASCO = `<path d="${FRASCO}" fill="#BFE8DA" fill-opacity=".1" stroke="#EFFFFA" stroke-opacity=".85" stroke-width="5" stroke-linejoin="round"/><rect x="-85" y="-334" width="170" height="17" rx="8" fill="#CFEFE3" fill-opacity=".5" stroke="#F2FFFA" stroke-width="4"/>`;
export function frascoCapas({ nivel = 0.8, crema = 0, firmeza = 0, t = 0, cae = 0, desde = -600, motas = 0, hueco = 0, aclara = 1 }) {
  const y = -14 - 250 * nivel, alto = (-14 - y) * 0.36 * crema, m = y < -254 ? 72 : 96, onda = (1 - firmeza) * 5;
  return `<clipPath id="tcF"><path d="${FRASCO_DENTRO}"/></clipPath><path d="${FRASCO}" fill="#BFE8DA" fill-opacity=".15"/><g clip-path="url(#tcF)"><rect x="-110" y="${f(y)}" width="220" height="400" fill="url(#tcLeche)"/>${crema > 0 || motas > 0 ? `<rect x="-110" y="${f(y)}" width="220" height="400" fill="#9FC3D2" opacity="${(0.34 * Math.max(crema, motas * 0.5)).toFixed(2)}"/>` : ''}${aclara < 1 ? `<linearGradient id="tcAcl" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-9" y2="${f(y)}"><stop offset="${lim(aclara * 1.45 - 0.45).toFixed(3)}" stop-color="#F6DFA8" stop-opacity="0"/><stop offset="${lim(aclara * 1.45).toFixed(3)}" stop-color="#F6DFA8" stop-opacity="${(0.62 * (1 - aclara * aclara)).toFixed(3)}"/></linearGradient><rect x="-110" y="${f(y)}" width="220" height="400" fill="url(#tcAcl)"/>` : ''}${motas > 0 ? Array.from({ length: 150 }, (_, i) => { const v = (t * (0.22 + az(i) * 0.3) + az(i * 3)) % 1, r = 0.9 + az(i * 5) * 1.5, k = Math.pow(v, 0.7); return `<ellipse cx="${f((az(i * 7) - 0.5) * 182 + Math.sin(t * 1.6 + i) * 3)}" cy="${f(-18 + (y + 22 + alto) * k)}" rx="${f(r)}" ry="${f(r * 1.7)}" fill="${i % 3 ? '#FFF6D8' : '#EBD6A3'}" opacity="${(0.8 * motas * lim(v * 5) * lim((1 - v) * 6)).toFixed(2)}"/>`; }).join('') : ''}${crema > 0 ? `<path d="M-110 ${f(y)}L110 ${f(y)}L110 ${f(y + alto)}Q55 ${f(y + alto + onda)} 0 ${f(y + alto)}Q-55 ${f(y + alto - onda)} -110 ${f(y + alto)}Z" fill="#FFF6DC"/><path d="M-110 ${f(y + alto)}Q-55 ${f(y + alto - onda)} 0 ${f(y + alto)}Q55 ${f(y + alto + onda)} 110 ${f(y + alto)}" stroke="#CDB98C" stroke-width="4" fill="none"/>` : ''}<ellipse cy="${f(y)}" rx="${m}" ry="15" fill="${crema > 0.5 ? '#FFFBEC' : '#FFFFFF'}" stroke="#DDD3C0" stroke-width="3"/>${hueco > 0 ? `<path d="M-50 ${f(y - 3)}L-30 ${f(y - 9)}L34 ${f(y - 8)}L50 ${f(y - 1)}L36 ${f(y + 9)}L-34 ${f(y + 9)}Z" fill="#B9985A" stroke="#D8C088" stroke-width="2.5" stroke-linejoin="round"/><path d="M-30 ${f(y - 9)}L34 ${f(y - 8)}L28 ${f(y + 1)}L-24 ${f(y + 1)}Z" fill="#EBD6A3"/>` : ''}</g>${cae > 0.01 ? en(anilloLeche(42, cae, t), 0, y) + en(chorroLeche(desde, y + 2, 13, t), 0, 0, 1, 0, lim(cae * 5)) : ''}
<path d="${FRASCO}" fill="none" stroke="#EFFFFA" stroke-opacity=".85" stroke-width="5" stroke-linejoin="round"/><path d="M-84 -300Q0 -290 84 -300M-84 -284Q0 -274 84 -284" stroke="#EFFFFA" stroke-width="4" fill="none" opacity=".6"/><rect x="-85" y="-334" width="170" height="17" rx="8" fill="#CFEFE3" fill-opacity=".5" stroke="#F2FFFA" stroke-width="4"/><path d="M-82 -36L-82 -212" stroke="#FFFFFF" stroke-width="12" opacity=".8" stroke-linecap="round"/><path d="M84 -60L84 -180" stroke="#FFFFFF" stroke-width="5" opacity=".55" stroke-linecap="round"/>`;
}

/* ------------------------------------------------- trapo como colador: cuello en (0,0), cuelga hacia abajo */
/** `aprieta` 0..1. El cuello se retuerce y la barriga se encoge. Devuelve { svg, punta } con la y de donde cae la leche. */
export function sacoColar(t, aprieta) {
  const g = Math.sin(t * 9) * 3 * aprieta, a = 156 - 46 * aprieta, h = 300 - 14 * aprieta;
  const forma = `M-24 -150C-34 -60 -28 -20 -30 0C-40 60 ${f(-a - g)} 90 ${f(-a)} ${f(h * 0.62)}C${f(-a + 10)} ${f(h * 0.92)} -50 ${f(h)} 0 ${f(h + 6)}C50 ${f(h)} ${f(a - 10)} ${f(h * 0.92)} ${f(a)} ${f(h * 0.62)}C${f(a + g)} 90 40 60 30 0C28 -20 34 -60 24 -150Z`;
  const giros = Array.from({ length: 6 }, (_, i) => { const y = -140 + ((i * 27 + t * 60 * aprieta) % 162); return `M-30 ${f(y)}Q0 ${f(y + 26)} 30 ${f(y + 6)}`; }).join('');
  const pliegues = [-0.8, -0.45, -0.1, 0.28, 0.62, 0.9].map((k) => `M${f(k * 26)} 6Q${f(k * a * 0.9 + 26 * aprieta)} ${f(h * 0.4)} ${f(k * a * 0.72)} ${f(h * 0.88)}`).join('');
  const gotas = Array.from({ length: 12 }, (_, i) => { const x = (((i * 5) % 12) / 11 - 0.5) * a * 1.45 + (az(i) - 0.5) * 12, y = h * (0.6 + az(i * 3 + 1) * 0.28) - Math.abs(x) * 0.12; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="10" fill="#FFFFFF" stroke="#CBBFA9" stroke-width="2"/>`; }).join('');
  return { punta: h + 4, svg: `<path d="${forma}" fill="url(#tcTela)" stroke="#8F7E5E" stroke-width="5" stroke-linejoin="round"/><clipPath id="tcSC"><path d="${forma}"/></clipPath><g clip-path="url(#tcSC)"><path d="M-220 ${f(h * 0.45)}Q0 ${f(h * 0.62)} 220 ${f(h * 0.45)}L220 400L-220 400Z" fill="#FFFDF3" opacity=".75"/><path d="M-220 ${f(h * 0.3)}Q0 ${f(h * 0.5)} 220 ${f(h * 0.3)}" stroke="#3E8FA0" stroke-width="11" fill="none"/><path d="M-220 ${f(h * 0.38)}Q0 ${f(h * 0.58)} 220 ${f(h * 0.38)}" stroke="#3E8FA0" stroke-width="5" fill="none"/><path d="${pliegues}" stroke="#A89775" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/><path d="${giros}" stroke="#A08F6C" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${f(-a * 0.7)} ${f(h * 0.5)}Q${f(-a * 0.72)} ${f(h * 0.78)} ${f(-a * 0.3)} ${f(h * 0.9)}" stroke="#FFFFFF" stroke-width="14" fill="none" stroke-linecap="round" opacity=".9"/></g>${aprieta > 0.1 ? gotas : ''}` };
}
