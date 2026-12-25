// Tanda 1 de tres_cocos: beats 01 a 04. Cada acción cae en su palabra; nada va en segundos sueltos.
import { DEFS, actor, az, f, lim, suave, sale, en, sombra, palabra, campana, tiembla, tramos, camara, fondo, mesa, rotulo, pon, deLado, deArriba, abraza, puntoDe, vapor, destello, astillas } from './base.js';
import { COCO, R_COCO, grieta, mitadLibro, mediaPieza, MITADES, MARTILLO, aceite, leche, chorro, PILA, HEROE, R_HEROE, GALLETA_LADO, CORTE_GALLETA } from './piezas.js';
import { COCO_CARA, OJOS, AGUJERO, CLAVO, trapoAbajo, ollaDentro, aroMinutos, CASCARA_VACIA, CARNE_ENTERA, CUCHARA, licuadoraDentro, frascoCapas, sacoColar } from './proceso.js';
import { DEFS_RECETAS, ladoTrapo, puntaTrapo, nudoTrapo, COCO_VACIA, chorroAgua, vaso } from './recetas.js';

const VELO = (o) => `<rect x="-900" y="-900" width="2600" height="3200" fill="#050B0A" opacity="${o.toFixed(3)}"/>`;

/* ================================================================== 01 · gancho */
const CX = 360, CY = 545;
const G = { golpe: 0.2, abre: palabra('beat_01', 'coco'), hacer: palabra('beat_01', 'hacer'), aceite: palabra('beat_01', 'aceite'), leche: palabra('beat_01', 'leche'), tambien: palabra('beat_01', 'también'), ricas: palabra('beat_01', 'ricas'), galletas: palabra('beat_01', 'galletas') };
export const TIEMPOS_GANCHO = { ...G, abierto: G.abre + 0.56 };
/** Vuelo desde el coco hasta su sitio, con aplaste al caer. */
function vuela(svg, t, sale0, cae, x, y, giro, sombraRx, alto = 330) {
  if (t < sale0) return '';
  const p = lim((t - sale0) / (cae - sale0)), q = Math.pow(p, 0.8), xx = CX + (x - CX) * q, yy = CY + 60 + (y - CY - 60) * p - Math.sin(Math.PI * p) * alto, e = 0.25 + 0.75 * sale(p, 0, 0.75);
  const d = t - cae, rebote = d > 0 ? Math.exp(-d * 11) * Math.cos(d * 26) * 0.13 : 0;
  return (p >= 1 && sombraRx ? en(sombra(sombraRx), x, y + 2) : '') + en(svg, xx, yy, e * (1 + rebote), giro * (1 - p), 1, e * (1 - rebote));
}
/** Martillo en el segundo t: baja, golpea en G.golpe y se aparta. */
const martillo = (t) => {
  const ang = (x) => (x < G.golpe ? 15.5 * (1 - Math.pow(Math.max(0, x + 0.1) / (G.golpe + 0.1), 1.7)) : 9 * sale(x, G.golpe, G.golpe + 0.1) + 60 * Math.pow(lim((x - 0.3) / 0.36), 1.6));
  const uno = (x, o) => `<g transform="rotate(${f(ang(x))} 1050 300)" opacity="${o}">${en(MARTILLO, CX, 338)}</g>`;
  return t > 0.72 ? '' : (t > 0.02 && t < G.golpe ? uno(t - 0.05, 0.16) + uno(t - 0.025, 0.3) : '') + uno(t, 1);
};
/**
 * El coco del gancho en el segundo t: entero → grieta → rendija → mitades abiertas. Es la pieza que el beat 11 recorre al revés
 * (t de TIEMPOS_GANCHO.abierto a 0, con `efectos: false`) para acabar en el primer fotograma.
 */
export function cocoGancho(t) {
  const salto = t > G.golpe ? Math.exp(-(t - G.golpe) * 14) : 0, ap = lim((t - G.abre) / 0.56), q = ap * ap * (3 - 2 * ap), giro0 = t < G.golpe ? -3 + t * 9 : -1.2;
  if (t <= G.abre) return en(sombra(210, 36), CX, CY + 212) + actor('dibujo_coco', en(COCO + (t > G.golpe ? grieta(lim((t - G.golpe) / 0.11)) : ''), CX, CY + salto * 10, 1 + salto * 0.05, giro0, 1, 1 - salto * 0.08));
  const e = 1 - 0.2 * q, fi = 58 * Math.pow(ap, 0.8), x = 7 * lim(ap * 8) + R_COCO * e * Math.sin((fi * Math.PI) / 180) * (1 - 0.17 * q), y = CY - 14 * q - Math.sin(Math.PI * q) * 34;
  let s = en(sombra(210 + 60 * q, 36 - 8 * q), CX, CY + 212 - 52 * q);
  for (const d of [-1, 1]) s += en(mitadLibro(d, fi), CX + d * x, y, e * (1 + salto * 0.05), giro0 * (1 - q) + d * 58 * q, 1, e * (1 - salto * 0.08));
  return actor('dibujo_mitades', s);
}
/** Cuadro completo del gancho. t = 0 es el PRIMER FOTOGRAMA del video y el último del beat 11. */
export function dibujarGancho(t, dur = 4.4333, { efectos = true } = {}) {
  const { golpe, abre, aceite: tA, leche: tL, tambien: tT, ricas: tR, galletas: tG } = G;
  const [cx, cy, z] = tramos(t, [[0, 360, 500, 1.14], [golpe + 0.06, 360, 505, 1.4], [abre, 360, 505, 1.36], [abre + 0.5, 360, 560, 1.0], [tA - 0.14, 360, 560, 1.02], [tA + 0.14, 176, 690, 1.86], [tL - 0.1, 178, 690, 1.94], [tL + 0.16, 520, 640, 1.42], [tT - 0.04, 520, 638, 1.5], [tT + 0.32, 360, 570, 1.03], [tR - 0.1, 352, 570, 1.08], [tR + 0.26, 330, 580, 1.27], [tG + 0.4, 330, 588, 1.32], [dur + 0.1, 336, 588, 1.26]]);
  const C = { x: cx, y: cy, z, t, tiembla: efectos ? tiembla(t, golpe, 20) + tiembla(t, abre, 9) + tiembla(t, tG, 6) : 0 }, luz = 0.35 + 0.65 * suave(t, abre, abre + 0.3);
  let s = cocoGancho(t);
  const pulso = (t0) => 1 + 0.07 * campana(t, t0 - 0.02, 0.34);
  // Aceite: frasquito al 60 % de la altura de la jarra (rinde un tercio de taza).
  const eA = 0.43, nivelA = 0.6 + 0.24 * suave(t, tA, tL), oA = lim((tL + 0.02 - t) / 0.08);
  const vierteA = t > tA - 0.08 && t < tL + 0.02 ? en(chorro(-1700, -20 - 300 * nivelA, 11, t, '#FFCF52', '#D48A14'), 0, 0, 1, 0, oA) : '';
  const pAceite = actor('dibujo_aceite', vuela(en(vierteA + aceite({ nivel: nivelA, t, agita: Math.exp(-Math.max(0, t - 1.05) * 3) + 0.5 * campana(t, tA, 0.6) }), 0, 0, eA * pulso(tA)), t, abre + 0.26, tA - 0.16, 122, 836, -48, 60));
  const pLeche = actor('dibujo_leche', vuela(en(leche({ t, nivel: 0.42 + 0.5 * suave(t, tL - 0.02, tT + 0.02), agita: Math.exp(-Math.max(0, t - 1.12) * 3) + 0.3 * campana(t, tL, 0.6), vierte: Math.min(suave(t, tL - 0.1, tL + 0.04), 1 - suave(t, tT - 0.06, tT + 0.08)) }), 0, 0, 0.96 * pulso(tL)), t, abre + 0.32, tA - 0.1, 526, 832, 42, 130));
  let galletas = '';
  PILA.forEach((c, k) => { galletas += vuela(c, t, abre + 0.36 + k * 0.04, tA - 0.12 + k * 0.05, 326 + [0, 7, -6, 4][k], 822 - k * 29, 320 * (k % 2 ? 1 : -1), k ? 0 : 165, 420 + k * 60); });
  galletas += vuela(GALLETA_LADO, t, abre + 0.5, tA + 0.14, 416, 800, 400, 0);
  // Galleta de arriba: descansa en la pila; las manos la toman en «ricas», la suben y tiran en «galletas».
  const sube = suave(t, tR, tR + 0.3), rompe = sale(t, tG, tG + 0.26), hx = 330, hy = 640 - 96 * sube, eH = 0.93 + 0.13 * sube, incl = -7 * (1 - sube);
  const nace = lim((t - abre - 0.42) / 0.5), llega = suave(t, tT + 0.12, tR - 0.02);
  if (nace > 0) {
    const cuerpo = en(HEROE, hx, hy - (1 - nace) * 60 - Math.sin(nace * Math.PI) * 130, (0.3 + 0.7 * sale(nace, 0, 0.7)) * eH, (1 - nace) * -260 + incl);
    if (llega <= 0) galletas += cuerpo;
    else {
      const E = 2.75, manos = [-1, 1].map((d) => ({ d, q: deLado(d, { codoY: 46, sube: 0.12, cierre: 0.2, abre: 0.22 }), lx: d * (R_HEROE * eH - 12) }));
      const capa = (m, cual, x, y) => pon({ ...m.q, objeto: { svg: '', capa: cual, agarre: 'pinza' } }, x, y, E);
      if (t < tG) { const x = (m) => hx + m.lx + m.d * 420 * (1 - llega), y = hy + 12 + 90 * (1 - llega); galletas += actor('dibujo_manos', manos.map((m) => capa(m, 'atras', x(m), y)).join('') + cuerpo + manos.map((m) => capa(m, 'delante', x(m), y)).join('')); }
      else galletas += actor('dibujo_manos', manos.map((m) => en(capa(m, 'atras', m.lx, 12) + en(mediaPieza(`tcG${m.d > 0 ? 'D' : 'I'}`, m.d, HEROE, CORTE_GALLETA, R_HEROE * 1.12, { carne: '#FBE3AC', grosor: 17, canto: R_HEROE * 0.95 }), 0, 0, eH) + capa(m, 'delante', m.lx, 12), hx + m.d * (3 + 44 * rompe), hy + 8 * rompe, 1, m.d * 13 * rompe)).join(''));
    }
  }
  if (t > tG) for (let k = 0; k < 34; k += 1) {
    const d = t - tG - az(k) * 0.12; if (d < 0) continue;
    const x = hx + (az(k + 9) - 0.5) * 230 * Math.min(d, 0.6) + (az(k + 5) - 0.5) * 24, y = Math.min(hy + (az(k + 3) - 0.5) * 150 - 130 * az(k + 7) * d + 900 * d * d, 842 + az(k + 11) * 26), r = 3 + az(k + 13) * 7;
    galletas += `<path d="M${f(x - r)} ${f(y)}L${f(x - r * 0.3)} ${f(y - r)}L${f(x + r)} ${f(y - r * 0.4)}L${f(x + r * 0.6)} ${f(y + r * 0.7)}Z" fill="${k % 4 === 0 ? '#FFF4D6' : k % 2 ? '#E2A44C' : '#F6CD80'}"/>`;
  }
  const pGalletas = actor('dibujo_galletas', galletas);
  // Al nombrar uno, los demás se oscurecen y él queda delante.
  const activo = [[tA - 0.05, tL - 0.08, pAceite, 122, 0.55], [tL - 0.08, tT + 0.02, pLeche, 526, 0.55], [tR - 0.05, 99, pGalletas, 330, 0.42]].find(([a, b]) => t >= a && t < b);
  s += [pAceite, pLeche, pGalletas].filter((x) => !activo || x !== activo[2]).join('');
  if (activo) { const o = Math.min(lim((t - activo[0]) / 0.12), lim((activo[1] - t) / 0.14)); s += `${VELO(activo[4] * o)}<ellipse cx="${activo[3]}" cy="640" rx="260" ry="330" fill="url(#tcLuz)" opacity="${(0.9 * o).toFixed(3)}"/>${activo[2]}`; }
  const vaA = suave(t, tL, tT + 0.2);
  s += rotulo('aceite', 'Aceite', 242 - 114 * vaA, 716 - 116 * vaA, t, tA, { color: '#F5BE45', hasta: tR - 0.1, letra: 30 }) + rotulo('leche', 'Leche', 634, 478, t, tL, { hasta: tR - 0.1, letra: 34 }) + rotulo('galletas', 'Galletas', 330, 386, t, tG, { color: '#F0A04B', letra: 38 });
  if (efectos) s += astillas(t, golpe, CX, 338, 14, 0.75) + astillas(t, abre, CX, 520, 26, 1.0) + destello(t, golpe, CX, 334);
  s += martillo(t);
  return DEFS + camara(fondo(t, { luz, golpe: tiembla(t, golpe, 5) }), C, 0.35) + camara(mesa(t, { luz }) + s, C);
}

/* ================================================================== 02 · elegir, vaciar, envolver y partir */
const B2 = Object.fromEntries(['tres', 'maduros', 'rinda', 'Sácales', 'agua', 'pártelos', 'martillo'].map((p) => [p, palabra('beat_02', p)]));
function tresCocos(t) {
  const e = 0.72, R = R_COCO * e, llega = B2.tres + 0.42, choque = tiembla(t, llega, 1, 9), coge = suave(t, B2.maduros - 0.2, B2.maduros + 0.02), agita = suave(t, B2.maduros, B2.maduros + 0.12) * (1 - suave(t, B2.rinda - 0.22, B2.rinda - 0.06));
  const acerca = suave(t, B2.rinda - 0.3, B2.rinda + 0.02), C = { x: 360 + 58 * acerca, y: 560 - 10 * acerca, z: 1 + 0.05 * suave(t, 0, 1) + 1.7 * acerca * acerca, t, tiembla: choque * 8 };
  let s = '';
  for (const [x1, y1, s0, retraso] of [[168, 612, -1, 0], [556, 612, 1, 0.07]]) { const p = sale(t, B2.tres - 0.32 + retraso, llega + retraso), x = x1 + s0 * (1 - p) * 260 + s0 * choque * 16; s += en(sombra(R * 0.95, 26), x, y1 + R - 4) + en(COCO, x, y1, e, ((x - x1) / R) * 57.3 + (s0 < 0 ? 24 : -70)); }
  const p = sale(t, B2.tres - 0.3, llega), y0 = 676, yM = y0 - (1 - p) * 60 - 92 * coge * (1 - 0.1 * agita) , xM = 360 + Math.sin(t * 46) * 17 * agita, giro = (1 - p) * 420 + Math.sin(t * 46 + 0.7) * 8 * agita;
  s += en(sombra(R * (0.95 - 0.3 * coge), 26), 360, y0 + R - 4) + en(en(COCO, 0, 0, e * (0.88 + 0.12 * p), giro), xM, yM);
  if (coge > 0) { s += actor('dibujo_manos', pon({ ...deArriba(-1, { cierre: 0.42, abre: 0.75, codoX: 110 }) }, xM - 78 - 240 * (1 - coge), yM - R * 0.76 - 300 * (1 - coge), 3.0)); }
  if (agita > 0.1) s += [-1, 1].map((d) => [0, 1, 2].map((k) => { const r = R + 26 + k * 24 + (t * 90) % 24; return `<path d="M${f(xM + d * r * 0.82)} ${f(yM - r * 0.42)}Q${f(xM + d * r * 1.06)} ${f(yM)} ${f(xM + d * r * 0.82)} ${f(yM + r * 0.42)}" stroke="#BDEBF0" stroke-width="8" fill="none" stroke-linecap="round" opacity="${(agita * (0.95 - k * 0.27)).toFixed(2)}"/>`; }).join('')).join('');
  return DEFS + camara(fondo(t), C, 0.35) + camara(mesa(t) + actor('dibujo_tres_cocos', s), C) + rotulo('rotulo_agua', 'QUE SUENEN A AGUA', 462, 196, t, B2.maduros, { color: '#BDEBF0', hasta: B2.rinda - 0.2 });
}
function ojitos(t, v) {
  const tS = v.s('Sácales'), cae = suave(t, 0, 0.32), C = { x: 360, y: 540, z: 0.9 + 0.1 * cae + 0.06 * suave(t, tS, v.dur), t, tiembla: tiembla(t, tS + 0.1, 9) + tiembla(t, tS + 0.36, 9) };
  const X = 360, Y = 560, pica = (k) => tS + 0.1 + k * 0.26;
  let s = en(sombra(420, 70), X, Y + 462) + en(COCO_CARA, X, Y);
  // El clavo abre dos ojitos: por uno saldrá el agua y por el otro entra aire.
  for (const [k, i] of [[0, 1], [1, 2]]) if (t > pica(k)) s += en(AGUJERO, X + OJOS[i][0], Y + OJOS[i][1] + 6, 1.15);
  const paso = suave(t, pica(0) + 0.08, pica(1) - 0.04), entra = suave(t, tS - 0.24, pica(0) - 0.06), hinca = (k) => { const d = t - pica(k); return d < -0.06 || d > 0.12 ? 0 : 1 - Math.abs(d - 0.02) / 0.1; };
  if (entra > 0) {
    const x = X + OJOS[1][0] + (OJOS[2][0] - OJOS[1][0]) * paso + 330 * (1 - entra), y = Y + OJOS[1][1] + 6 + (OJOS[2][1] - OJOS[1][1]) * paso - 46 * (1 - Math.max(0, hinca(0), hinca(1))) - 60 * Math.sin(paso * Math.PI) - 360 * (1 - entra), r = 24, [mx, my] = puntoDe(x, y, r, 0, -190);
    s += actor('dibujo_clavo', abraza(deLado(1, { codoY: -40, sube: -0.15, cierre: 0.28, abre: 0.2 }), mx, my, 3.1, en(CLAVO, x, y, 1, r)));
  }
  return DEFS + camara(fondo(t, { luz: 0.8 }), C, 0.35) + camara(mesa(t, { y: 930, adorno: false }) + actor('dibujo_ojitos', s), C) + rotulo('rotulo_clavo', ['CLAVO LIMPIO', 'EN LOS OJITOS'], 236, 212, t, tS);
}
/** El coco se inclina y el agua cae, fina y transparente, del ojito perforado al vaso. Los ojitos quedan en el borde: no hay cara. */
function vacia(t, v) {
  const incl = suave(t, 0, 0.16), sale0 = 0.1, largo = lim((t - sale0) / 0.15), X = 420, Y = 400, giro = 30 * (1 - incl), [bx, by] = puntoDe(X, Y, giro, ...COCO_VACIA.boca), base = 846, nivel = 0.1 + 0.62 * suave(t, sale0 + 0.14, v.dur + 0.1);
  const C = { x: 344, y: 540, z: 1.2 - 0.14 * suave(t, 0, 0.2) + 0.05 * suave(t, 0.2, v.dur), t }, eV = 1.12, agua = chorroAgua(bx, by, base - (12 + 165 * nivel) * eV, largo, t), xV = bx - 74;
  const cae = largo >= 1, gotas = cae ? Array.from({ length: 9 }, (_, i) => { const q = (t * 2.6 + az(i)) % 1, a = -Math.PI * (0.2 + 0.6 * az(i * 3)); return `<circle cx="${f(xV + Math.cos(a) * 62 * q)}" cy="${f(base - (12 + 165 * nivel) * eV + Math.sin(a) * 90 * q + 100 * q * q)}" r="${f(2.5 + az(i * 5) * 4.5)}" fill="#E4FAFB" stroke="#FFFFFF" stroke-width="1.5" opacity="${lim((1 - q) * 4).toFixed(2)}"/>`; }).join('') : '';
  const s = en(sombra(130, 24), xV, base) + actor('dibujo_ojitos', en(COCO_VACIA.svg, X, Y, 1, giro) + agua.svg + en(vaso(nivel, t, cae ? 1 : 0), xV, base, eV) + gotas) + actor('dibujo_manos', pon(deArriba(1, { cierre: 0.42, abre: 0.75, codoX: 110 }), X + 92, Y - 200, 3.1));
  return DEFS + DEFS_RECETAS + camara(fondo(t), C, 0.35) + camara(mesa(t, { y: 700, adorno: false }) + en(sombra(150, 20), 470, 1068) + en(CLAVO, 300, 1060, 0.95, 82) + s, C) + rotulo('rotulo_clavo', ['CLAVO LIMPIO', 'EN LOS OJITOS'], 236, 212, t + 1, 0, { hasta: 1 + v.dur - 0.12 });
}
function envuelve(t, v) {
  const tM = v.s('martillo'), hit = tM + 0.08, X = 360, Y = 560, sube = suave(t, 0.02, tM - 0.34), baja = suave(t, hit + 0.06, hit + 0.44), q = Math.max(0, sube - baja), salto = tiembla(t, hit, 1, 13), roto = t > hit + 0.04;
  const nudo = suave(t, tM - 0.38, tM - 0.24) * (1 - suave(t, hit + 0.02, hit + 0.12));
  const [z, cy] = tramos(t, [[0, 1.0, 540], [tM - 0.1, 1.08, 530], [hit + 0.05, 1.2, 545], [hit + 0.5, 1.12, 590], [v.dur, 1.2, 600]]), C = { x: 360, y: cy, z, t, tiembla: salto * 18 };
  let s = en(sombra(250, 40), 0, 214) + en(trapoAbajo(0), 0, 196 * 0.62 * q, 1 - 0.62 * q);
  if (!roto) s += en(sombra(170, 30), 0, 190) + en(COCO, 0, 0, 0.88, -14);
  else for (const d of [-1, 1]) { const p = suave(t, hit + 0.12, hit + 0.52); s += en(sombra(140, 26), d * 128 * p, 196, 1, 0, p) + en(MITADES[d < 0 ? 0 : 1], d * (24 + 114 * p), 62 - Math.sin(p * Math.PI) * 26, 0.9 + 0.08 * p, d * (22 - 12 * p)); }
  // Las dos puntas suben, se anudan arriba y, tras el golpe, caen cada una a su lado.
  s += ladoTrapo(1, q) + ladoTrapo(-1, q) + nudoTrapo(nudo);
  s = actor('dibujo_trapo', en(s, X, Y + salto * 10, 1 + salto * 0.05, 0, 1, 1 - salto * 0.09));
  const van = suave(t, tM - 0.3, tM - 0.08), tira = 74 * suave(t, tM - 0.4, tM - 0.28);
  if (van < 1) s += actor('dibujo_manos', [-1, 1].map((d) => { const [px, py] = puntaTrapo(d, sube); return pon({ ...deLado(d, { codoY: 60, sube: 0.3, cierre: 0.45, abre: 0.15 }), objeto: { svg: '', agarre: 'pinza' } }, X + px + d * (tira + 420 * van), Y + py - tira * 0.8 - 60 * van, 2.7); }).join(''));
  if (t > tM - 0.24 && t < hit + 0.4) { const a = t < hit ? 34 * (1 - Math.pow(lim((t - tM + 0.24) / (hit - tM + 0.24)), 2)) : 8 * sale(t, hit, hit + 0.1) + 60 * Math.pow(lim((t - hit - 0.08) / 0.32), 1.5); s += actor('dibujo_martillo', `<g transform="rotate(${f(a)} 1050 320)">${en(MARTILLO, X + 62, Y - 200)}</g>`); }
  s += destello(t, hit, X + 62, Y - 202) + astillas(t, hit + 0.2, X, Y + 40, 18, 0.8);
  // En primer término quedan el vaso con el agua y el clavo ya usados.
  const usados = en(sombra(80, 14), 596, 1086) + en(vaso(0.72), 596, 1086, 0.78) + en(sombra(130, 14), 220, 1076) + en(CLAVO, 80, 1066, 0.8, 84);
  return DEFS + DEFS_RECETAS + camara(fondo(t), C, 0.35) + camara(mesa(t, { adorno: false }) + usados + s, C) + vapor(t + 3, Math.pow(suave(t, v.dur - 0.42, v.dur + 0.02), 1.3));
}

/* ================================================================== 03 · vapor y despegar */
function olla(t, v) {
  const C = { x: 360, y: 560 + 30 * suave(t, 0, 1.4), z: 1.14 - 0.12 * suave(t, 0, 0.9) + 0.05 * suave(t, 0.9, 1.5), t };
  const fin = v.s('vapor') + 0.24;
  return DEFS + camara(actor('dibujo_olla', ollaDentro(t)), C) + vapor(t + 3.6, Math.max(0.3, 1 - suave(t, 0, 0.5) * 0.7), { base: 960 }) + rotulo('rotulo_minutos', '5 MINUTOS', 360, 236, t, v.s('Cinco') + 0.14, { icono: aroMinutos((t - 0.3) / (fin - 0.3)), letra: 44 });
}
function despega(t, v) {
  const tD = v.s('despega'), tC = v.s('cuchara'), X = 412, Y = 570, abre = suave(t, tD, tD + 0.34), palanca = suave(t, tC - 0.14, tC + 0.08), salta = sale(t, tC + 0.05, tC + 0.5), entra = suave(t, tD - 0.42, tD + 0.02);
  const [cx, cy, z] = tramos(t, [[0, 400, 570, 1.22], [tD - 0.1, 350, 530, 1.1], [tC - 0.1, 326, 526, 1.12], [tC + 0.34, 372, 510, 1.0], [v.dur, 372, 505, 1.04]]), C = { x: cx, y: cy, z, t, tiembla: tiembla(t, tC + 0.05, 9) };
  let s = en(sombra(290, 46), X, Y + 262) + en(CASCARA_VACIA, X, Y);
  // La carne sube por la izquierda: se abre una rendija oscura y luego salta entera.
  const carne = en(CARNE_ENTERA, X + 12 * abre + 14 * palanca + 26 * salta, Y - 6 - 8 * abre - 22 * palanca - 236 * salta - 18 * campana(t, tC + 0.1, 0.4), 1 - 0.03 * abre, 3 * abre + 8 * palanca - 25 * salta);
  const recorte = salta < 0.35 ? `<clipPath id="tcBo"><path d="M-400 -600L1100 -600L1100 ${Y}L${X + 266} ${Y}A266 161 0 0 1 ${X - 266} ${Y}L-400 ${Y}Z"/></clipPath><g clip-path="url(#tcBo)">${carne}</g>` : carne;
  const px = X - 232 + 12 * abre - 150 * (1 - entra) - 60 * salta, py = Y + 26 - 190 * (1 - entra) - 30 * salta, r = -10 - 20 * palanca - 4 * abre + 6 * salta, [mx, my] = puntoDe(px, py, r, 0, -330);
  const cuchara = entra > 0 ? actor('dibujo_cuchara', abraza(deLado(-1, { codoY: -30, sube: -0.2, cierre: 0.3 }), mx, my, 3.0, en(CUCHARA, px, py, 1, r))) : '';
  s = actor('dibujo_cascara', s) + (salta < 0.12 ? cuchara + actor('dibujo_carne', recorte) : actor('dibujo_carne', recorte) + cuchara);
  s += astillas(t, tC + 0.06, X - 120, Y - 20, 14, 0.7).replace(/#7A4A25/g, '#F1E6CC');
  return DEFS + camara(fondo(t, { luz: 1 }), C, 0.35) + camara(mesa(t, { y: 640 }) + s, C) + vapor(t + 6, 0.16 * (1 - suave(t, 0, 0.5)), { base: 820 });
}

/* ================================================================== 04 · licuar y colar */
const TAZA = '<path d="M-20 -20L20 -20L16 18Q15 22 10 22L-10 22Q-15 22 -16 18Z" fill="#8CCFDB" stroke="#121216" stroke-width="4" stroke-linejoin="round"/><path d="M20 -12Q36 -12 32 2Q29 12 17 10" fill="none" stroke="#121216" stroke-width="4"/>';
function licua(t, v) {
  const t4 = v.s('cuatro'), tA = v.s('agua'), paso = 0.18, golpes = [0, 1, 2, 3].map((k) => t4 + k * paso), nivel = golpes.reduce((n, g) => n + 0.25 * sale(t, g, g + 0.17), 0), gira = suave(t, tA, tA + 0.3), blanco = suave(t, tA + 0.12, tA + 0.62);
  const chorroP = Math.max(...golpes.map((g) => campana(t, g - 0.03, 0.2))), C = { x: 360, y: 540, z: 1.0 + 0.06 * suave(t, 0, tA) + 0.12 * suave(t, tA, tA + 0.8), t, tiembla: 3.5 * gira + golpes.reduce((n, g) => n + tiembla(t, g, 5, 20), 0) };
  const tazas = golpes.map((g, k) => (t > g ? en(TAZA, -84 + k * 60, 0, 0.8 + 0.35 * campana(t, g, 0.2)) : '')).join('');
  return DEFS + camara(actor('dibujo_licuadora', licuadoraDentro({ t, cae: t + 0.28, nivel, gira, blanco, chorro: chorroP })), C) + rotulo('rotulo_tazas', '4 TAZAS DE AGUA', 360, 180, t, t4, { color: '#BDEBF0' }) + (t > t4 ? en(tazas, 352, 254) : '');
}
function cuela(t, v) {
  const tT = v.s('trapo'), aprieta = 0.25 * suave(t, 0, 0.3) + 0.75 * suave(t, tT - 0.24, tT + 0.12), cae = 0.35 * suave(t, 0.12, 0.3) + 0.65 * suave(t, tT - 0.1, tT + 0.1), X = 360, Y = 250;
  const C = { x: 360, y: 530, z: 1.1 - 0.08 * suave(t, 0, 0.5) + 0.07 * suave(t, tT, v.dur), t, tiembla: 2.5 * aprieta }, saco = sacoColar(t, aprieta), E = 2.9, tuerce = Math.sin(t * 7) * 7 * aprieta;
  const base = 856, eF = 0.92, frasco = actor('dibujo_frasco', en(sombra(130, 24), X, base) + en(frascoCapas({ nivel: 0.12 + 0.62 * suave(t, 0.2, v.dur), t, cae, desde: (Y + saco.punta - base) / eF }), X, base, eF));
  // Una mano sujeta el cuello y la otra lo retuerce por debajo.
  const alta = deLado(1, { codoY: 10, sube: 0.05, cierre: 0.8, abre: 0.1 }), baja = deLado(-1, { codoY: 40, sube: 0.1, cierre: 0.8, abre: 0.1 });
  const tela = en(saco.svg, X, Y), manos = (capa) => pon({ ...alta, objeto: { svg: '', capa, agarre: 'puno' } }, X + 6 + tuerce, Y - 92, E) + pon({ ...baja, objeto: { svg: '', capa, agarre: 'puno' } }, X - 6 - tuerce, Y - 4, E);
  return DEFS + camara(fondo(t, { luz: 1, y: 420 }), C, 0.35) + camara(mesa(t, { y: 760 }) + frasco + actor('dibujo_manos', manos('atras')) + actor('dibujo_trapo', tela) + actor('dibujo_manos', manos('delante')), C);
}

export const PLANOS_B01_B04 = {
  beat_01: [{ en: 'inicio', quieta: true, svg: (t, v) => dibujarGancho(t, v.dur) }],
  beat_02: [{ en: 'inicio', quieta: true, svg: tresCocos }, { en: 'rinda', quieta: true, svg: ojitos }, { en: 'el', quieta: true, svg: vacia }, { en: 'pártelos', quieta: true, svg: envuelve }],
  beat_03: [{ en: 'inicio', quieta: true, svg: olla }, { en: 'el', quieta: true, svg: despega }],
  beat_04: [{ en: 'inicio', quieta: true, svg: licua }, { en: 'cuela', quieta: true, svg: cuela }],
};
