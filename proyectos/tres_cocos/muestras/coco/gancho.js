// Gancho de tres_cocos: un martillazo abre un solo coco y de él salen aceite, leche y galletas. Un único plano continuo.
import { actor } from '@libreria/personajes2d/index.js';
import { az, f, lim, suave, sale, en, DEFS_COCO, sombra, COCO, GRIETA, R_COCO, grieta, partido, MITADES, MARTILLO, aceite, leche, chorro, PILA, HEROE, R_HEROE, GALLETA_LADO, CORTE_GALLETA, palma } from './piezas.js';

const GOLPE = 0.2; // s: la cara del martillo toca el coco
const ABRE = 0.44; // s: el coco se parte
const CX = 360, CY = 545;
const PALMAS = [palma(620, 3, '#1B5342', '#2A7159'), palma(560, 9, '#174838', '#25654F'), palma(480, 14, '#123A2E', '#1D5141')];
const campana = (t, a, dur) => { const q = (t - a) / dur; return q < 0 || q > 1 ? 0 : Math.sin(q * Math.PI); };
/** Vuelo desde el coco hasta su sitio, con aplaste al caer. */
function vuela(svg, t, sale0, cae, x, y, giro, sombraRx, alto = 330) {
  if (t < sale0) return '';
  const p = lim((t - sale0) / (cae - sale0)), q = Math.pow(p, 0.8), xx = CX + (x - CX) * q, yy = CY + 90 + (y - CY - 90) * p - Math.sin(Math.PI * p) * alto, e = 0.25 + 0.75 * sale(p, 0, 0.75);
  const d = t - cae, rebote = d > 0 ? Math.exp(-d * 11) * Math.cos(d * 26) * 0.13 : 0;
  return (p >= 1 && sombraRx ? en(sombra(sombraRx), x, y + 2) : '') + en(svg, xx, yy, e * (1 + rebote), giro * (1 - p), 1, e * (1 - rebote));
}
function etiqueta(nombre, txt, x, y, t, t0, color, o = 1) {
  if (t < t0) return '';
  const p = lim((t - t0) / 0.16), e = p < 1 ? 0.5 + 0.62 * p : 1 + 0.12 * Math.exp(-(t - t0 - 0.16) * 14), w = txt.length * 19 + 34;
  return actor(nombre, en(`<rect x="${f(-w / 2)}" y="-29" width="${f(w)}" height="58" rx="12" fill="${color}" stroke="#121216" stroke-width="3"/><text x="0" y="13" text-anchor="middle" font-family="'Bricolage Grotesque','Montserrat',sans-serif" font-weight="800" font-size="35" fill="#121216">${txt}</text>`, x, y, e, 0, Math.min(1, p * 3) * o));
}

function dibujar(t, v) {
  const tA = v.s('aceite'), tL = v.s('leche'), tT = v.s('también'), tR = v.s('ricas'), tG = v.s('galletas');
  // Cámara: pegada al coco, retrocede al abrirlo y luego visita cada producto en su palabra. [segundo, x, y, zoom]
  const tomas = [[0, 360, 500, 1.14], [GOLPE + 0.06, 360, 505, 1.4], [ABRE, 360, 505, 1.36], [ABRE + 0.55, 360, 560, 1.0], [tA - 0.16, 360, 560, 1.02], [tA + 0.14, 168, 616, 1.46], [tL - 0.12, 172, 618, 1.52], [tL + 0.18, 530, 616, 1.46], [tT - 0.02, 530, 618, 1.52], [tT + 0.36, 360, 565, 1.04], [tR - 0.08, 360, 570, 1.07], [tR + 0.3, 350, 622, 1.42], [tG + 0.32, 350, 624, 1.5], [tG + 0.62, 360, 560, 1.03], [v.dur + 0.3, 360, 560, 1.08]];
  let i = 0; while (i < tomas.length - 2 && t >= tomas[i + 1][0]) i += 1;
  const a = tomas[i], b = tomas[i + 1], q = suave(t, a[0], b[0]), mx = (k) => a[k] + (b[k] - a[k]) * q;
  const tiembla = (t0, k) => (t > t0 ? Math.exp(-(t - t0) * 12) * k : 0), g = tiembla(GOLPE, 20) + tiembla(ABRE, 15) + tiembla(tG, 7);
  const z = mx(3), cx = mx(1), cy = mx(2);
  const camara = (svg, par = 1) => `<g transform="translate(${f(360 + Math.sin(t * 91) * g)} ${f(520 + Math.cos(t * 77) * g)}) scale(${(1 + (z - 1) * par).toFixed(4)}) translate(${f(-360 - (cx - 360) * par)} ${f(-520 - (cy - 520) * par)})">${svg}</g>`;

  const encendido = 0.35 + 0.65 * suave(t, ABRE, ABRE + 0.25);
  const vaiven = (k) => Math.sin(t * 1.3 + k) * 1.8 + tiembla(GOLPE, 5);
  const fondo = `<rect x="-900" y="-900" width="2600" height="3200" fill="url(#tcNoche)"/>${en(PALMAS[2], 330, -60, 1, 62 + vaiven(2))}${en(PALMAS[0], -70, 40, 1, 14 + vaiven(0))}${en(PALMAS[1], 790, 10, 1, 148 + vaiven(1), 1, -1)}<ellipse cx="360" cy="500" rx="${f(470 + Math.sin(t * 3) * 12)}" ry="400" fill="url(#tcLuz)" opacity="${(encendido * 0.8).toFixed(2)}"/>`;
  const mesa = `<rect x="-900" y="655" width="2600" height="1500" fill="url(#tcMesa)" data-vc-superficie="mesa"/><path d="M-900 656L1700 656" stroke="#4E9A83" stroke-width="3" opacity=".7"/><ellipse cx="360" cy="800" rx="520" ry="120" fill="url(#tcLuz)" opacity="${(encendido * 0.55).toFixed(2)}"/>`;

  let s = '';
  // 1 · Coco entero, martillazo y grieta.
  if (t < ABRE + 0.2) {
    const salto = t > GOLPE ? Math.exp(-(t - GOLPE) * 14) : 0, ap = suave(t, ABRE, ABRE + 0.2);
    s += en(sombra(210, 36), CX, CY + 212);
    const entero = t < ABRE ? COCO + (t > GOLPE ? grieta(lim((t - GOLPE) / 0.17)) : '') : partido('tcP', COCO, GRIETA, R_COCO, { sep: 8 + 105 * ap, giro: 24 * ap, carne: '#FFFBEF', grosor: 34 });
    s += en(entero, CX, CY + salto * 10, 1 + salto * 0.05, t < GOLPE ? -3 + t * 9 : -1.2, t < ABRE + 0.12 ? 1 : 0, 1 - salto * 0.08);
  }
  // 2 · Las dos mitades quedan atrás, abiertas.
  if (t >= ABRE + 0.12) {
    const p = sale(t, ABRE + 0.05, ABRE + 0.55), o = 1;
    for (const [k, d] of [[0, -1], [1, 1]]) { const x = CX + d * (60 + 66 * p), y = 528 - Math.sin(p * Math.PI) * 50; s += en(sombra(150, 26), x, 697, 1, 0, o * p) + en(MITADES[k], x, y, 0.94 + 0.06 * p, d * (30 - 19 * p), o); }
  }
  // 3 · Los productos salen del coco y se quedan.
  const pulso = (t0) => 1 + 0.07 * campana(t, t0 - 0.02, 0.34);
  const nivel = 0.7 + 0.16 * suave(t, tA + 0.1, tL + 0.1);
  const vierte = t > tA - 0.06 && t < tL + 0.02 ? en(chorro(-900, -20 - 300 * nivel, 11, t, '#FFCF52', '#D48A14'), 0, 0, 1, 0, lim((tL + 0.02 - t) / 0.08)) : '';
  const conChorro = `${vierte}${aceite({ nivel, t, agita: Math.exp(-Math.max(0, t - 1.05) * 3) + 0.5 * campana(t, tA, 0.6) })}`;
  const piezaAceite = actor('dibujo_aceite', vuela(en(conChorro, 0, 0, pulso(tA)), t, 0.52, 1.04, 128, 838, -48, 125));
  const piezaLeche = actor('dibujo_leche', vuela(en(leche({ t, agita: Math.exp(-Math.max(0, t - 1.12) * 3) + 0.7 * campana(t, tL, 0.6), corona: t - tL + 0.05 }), 0, 0, 0.96 * pulso(tL)), t, 0.58, 1.12, 526, 832, 42, 130));
  let galletas = '';
  PILA.forEach((c, k) => { galletas += vuela(c, t, 0.62 + k * 0.05, 1.1 + k * 0.08, 322 + [0, 7, -6, 4][k], 822 - k * 29, 320 * (k % 2 ? 1 : -1), k ? 0 : 165, 420 + k * 75); });
  galletas += vuela(GALLETA_LADO, t, 0.82, 1.42, 412, 800, 400, 0);
  // Galleta protagonista: descansa arriba de la pila, se levanta en «ricas» y se parte en «galletas».
  const sube = suave(t, tR - 0.1, tR + 0.28), rompe = sale(t, tG, tG + 0.3);
  const cuerpo = t < tG ? HEROE : partido('tcG', HEROE, CORTE_GALLETA, R_HEROE * 1.12, { sep: 4 + 30 * rompe, giro: 15 * rompe, carne: '#FBE3AC', grosor: 15, canto: R_HEROE * 0.95 });
  if (t > 0.9) { const p = lim((t - 0.9) / 0.6); galletas += en(cuerpo, 328, 640 - 62 * sube - (1 - p) * 60 - Math.sin(p * Math.PI) * 130 + Math.sin(t * 3) * 3 * sube, (0.3 + 0.7 * sale(p, 0, 0.7)) * (0.93 + 0.13 * sube), (1 - p) * -260 - 7 + 9 * sube); }
  if (t > tG) for (let k = 0; k < 34; k += 1) {
    const d = t - tG - az(k) * 0.12; if (d < 0) continue;
    const x = 328 + (az(k + 9) - 0.5) * 300 * d + (az(k + 5) - 0.5) * 20, y = Math.min(578 + (az(k + 3) - 0.5) * 150 - 130 * az(k + 7) * d + 760 * d * d, 838 + az(k + 11) * 20), r = 3 + az(k + 13) * 7;
    galletas += `<path d="M${f(x - r)} ${f(y)}L${f(x - r * 0.3)} ${f(y - r)}L${f(x + r)} ${f(y - r * 0.4)}L${f(x + r * 0.6)} ${f(y + r * 0.7)}Z" fill="${k % 4 === 0 ? '#FFF4D6' : k % 2 ? '#E2A44C' : '#F6CD80'}"/>`;
  }
  const piezaGalletas = actor('dibujo_galletas', galletas);
  // Al nombrar uno, los demás se oscurecen y él queda delante.
  const foco = [[tA - 0.05, tL - 0.08, piezaAceite, 128], [tL - 0.08, tT + 0.02, piezaLeche, 526], [tR - 0.05, tG + 0.62, piezaGalletas, 328]];
  const activo = foco.find(([x, y]) => t >= x && t < y);
  s += [piezaAceite, piezaLeche, piezaGalletas].filter((x) => !activo || x !== activo[2]).join('');
  if (activo) { const o = Math.min(lim((t - activo[0]) / 0.12), lim((activo[1] - t) / 0.14)); s += `<rect x="-900" y="-900" width="2600" height="3200" fill="#050B0A" opacity="${(0.58 * o).toFixed(3)}"/><ellipse cx="${activo[3]}" cy="640" rx="260" ry="330" fill="url(#tcLuz)" opacity="${(0.9 * o).toFixed(3)}"/>${activo[2]}`; }
  const lejos = (de, a) => 1 - Math.min(suave(t, de, de + 0.15), 1 - suave(t, a, a + 0.2));
  s += etiqueta('aceite', 'Aceite', 119, 742, t, tA, '#F5BE45', lejos(tL - 0.1, tT + 0.1) * lejos(tR - 0.05, tG + 0.5)) + etiqueta('leche', 'Leche', 545, 742, t, tL, '#F7F5EF', lejos(tR - 0.05, tG + 0.5)) + etiqueta('galletas', 'Galletas', 328, 440, t, tG, '#F0A04B');

  // 4 · Agua y astillas del golpe, destello y martillo.
  for (const [t0, n, fuerza, y0] of [[GOLPE, 16, 0.75, 338], [ABRE, 40, 1.15, 520]]) {
    const d = t - t0; if (d < 0 || d > 0.95) continue;
    for (let k = 0; k < n; k += 1) {
      const an = -Math.PI * (0.06 + 0.88 * az(k + n)), vel = (420 + 620 * az(k * 3 + n)) * fuerza, x = CX + Math.cos(an) * vel * d, y = y0 + Math.sin(an) * vel * d + 1150 * d * d, r = 5 + az(k * 5) * 12, o = lim((0.95 - d) * 4), giro = Math.atan2(Math.sin(an) * vel + 2300 * d, Math.cos(an) * vel) * 57.3;
      s += k % 3 ? en(`<ellipse rx="${f(r * 1.5)}" ry="${f(r * 0.8)}" fill="#DDF6F0" fill-opacity=".85"/><ellipse cx="${f(r * 0.4)}" cy="${f(-r * 0.25)}" rx="${f(r * 0.5)}" ry="${f(r * 0.2)}" fill="#FFFFFF"/>`, x, y, 1, giro, o) : en(`<path d="M${f(-r * 1.5)} 0L0 ${f(-r)}L${f(r * 1.7)} ${f(r * 0.2)}L${f(r * 0.2)} ${f(r * 0.9)}Z" fill="#7A4A25" stroke="#FFF8E6" stroke-width="3"/>`, x, y, 1, d * 900 + k * 40, o);
    }
  }
  for (const [t0, x, y, k] of [[GOLPE, CX, 334, 1], [ABRE, CX, 530, 1.9]]) {
    const d = (t - t0) / 0.17; if (d < 0 || d > 1) continue;
    let r = '';
    for (let j = 0; j < 14; j += 1) { const an = (j / 14) * 6.283 + 0.2, r0 = (50 + 150 * d) * k, r1 = r0 + 110 * k * (1 - d) * (0.6 + az(j) * 0.6); r += `M${f(Math.cos(an) * r0)} ${f(Math.sin(an) * r0)}L${f(Math.cos(an) * r1)} ${f(Math.sin(an) * r1)}`; }
    s += en(`<circle r="${f(170 * k)}" fill="url(#tcLuzClara)"/><path d="${r}" stroke="#FFF1C9" stroke-width="${f(11 * k)}" stroke-linecap="round"/>`, x, y, 1, 0, 1 - d);
  }
  if (t < 0.72) {
    const ang = (x) => (x < GOLPE ? 15.5 * (1 - Math.pow((x + 0.1) / (GOLPE + 0.1), 1.7)) : 9 * sale(x, GOLPE, GOLPE + 0.1) + 60 * Math.pow(lim((x - 0.32) / 0.36), 1.6));
    const pon = (x, o) => `<g transform="rotate(${f(ang(x))} 1050 300)" opacity="${o}">${en(MARTILLO, CX, 338)}</g>`;
    if (t < GOLPE) s += pon(t - 0.05, 0.16) + pon(t - 0.025, 0.3);
    s += pon(t, 1);
  }
  return DEFS_COCO + camara(fondo, 0.35) + camara(mesa + s);
}
export const PLANOS = { beat_01: [{ en: 'inicio', quieta: true, svg: dibujar }] };
