// Viste el esqueleto a partir de una ficha (ver fichas.js y GUIA.md): cada pieza es un volumen proyectado, así el escorzo y el orden delante/detrás salen de la geometría.
import { TINTA_COLOR } from './paleta.js';
import { HUESOS, resolver, proyecta, suma, resta, unit, perp, largo, acota } from './esqueleto.js';
export const n = (v) => Number(v).toFixed(1), G = Math.PI / 180, TINTA = 5;
export const mz = (a, b, p) => a + (b - a) * p;
export const m3 = (a, b, p) => a.map((v, i) => mz(v, b[i], p));
export const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
export const trazo = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

/** Unión de círculos y sus tangentes: silueta limpia aunque el miembro apunte a cámara. c = [[x,y,r]…] */
export function union(c) {
  let d = '';
  c.forEach(([x, y, r], i) => {
    const R = Math.round(r * 100) / 100, D = Math.round(R * 200) / 100; // diámetro exacto: si no, el arco se desplaza y el contorno ondula
    d += `M ${(x - R).toFixed(2)} ${y.toFixed(2)} a ${R} ${R} 0 1 1 ${D} 0 a ${R} ${R} 0 1 1 ${-D} 0 Z `;
    if (!i) return;
    const [u, v, s] = c[i - 1], L = Math.hypot(x - u, y - v); if (L <= Math.abs(r - s) + 0.01) return;
    const an = Math.atan2(y - v, x - u), q = Math.acos((s - r) / L), t = (cx, cy, cr, z) => `${(cx + Math.cos(an + z * q) * cr).toFixed(2)} ${(cy + Math.sin(an + z * q) * cr).toFixed(2)}`;
    d += `M ${t(u, v, s, -1)} L ${t(x, y, r, -1)} L ${t(x, y, r, 1)} L ${t(u, v, s, 1)} Z `;
  });
  return d;
}
export const circ = (pts, rad) => pts.map((p, i) => { const [x, y, s] = proyecta(p); return [x, y, rad(i / (pts.length - 1)) * s]; });
/** Tubo con contorno abierto en la raíz (`desde`), sombra propia y color. */
export function tubo(pts, rad, color, { sombra, desde = 0, tinta = TINTA } = {}) {
  const c = circ(pts, rad), k = Math.floor(desde * (c.length - 1));
  const luz = c.map(([x, y, r]) => [x + r * 0.17, y - r * 0.1, r * 0.8]);
  return P(union(c.slice(k)), TINTA_COLOR, trazo(TINTA_COLOR, tinta * 2)) + P(union(c), sombra || color) + (sombra ? P(union(luz), color) : '');
}
/** Eje suave de dos huesos: el codo/rodilla se redondea en 3D. */
export function eje(a, b, c, redondo = 0.24) {
  const u = m3(b, a, redondo), v = m3(b, c, redondo), r = [];
  for (let i = 0; i < 6; i += 1) r.push(m3(a, u, i / 6));
  for (let i = 0; i < 6; i += 1) r.push(m3(m3(u, b, i / 6), m3(b, v, i / 6), i / 6));
  for (let i = 0; i <= 6; i += 1) r.push(m3(v, c, i / 6));
  return r;
}

export const curva = (v) => { let d = `M ${n(v[0][0])} ${n(v[0][1])}`; for (let i = 0; i < v.length - 1; i += 1) { const a = v[Math.max(0, i - 1)], b = v[i], c = v[i + 1], e = v[Math.min(v.length - 1, i + 2)]; d += ` C ${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; } return d; };

/** Puño: cilindro corto de bordes rectos; de frente se ve como un aro. */
export function banda(a, b, r, color) {
  const [x, y, s] = proyecta(a), [u, v, w] = proyecta(b), an = Math.atan2(v - y, u - x) / G, L = Math.max(11, Math.hypot(u - x, v - y) + 7), R = r * (s + w) / 2;
  return `<g transform="translate(${n((x + u) / 2)} ${n((y + v) / 2)}) rotate(${n(an)})"><rect x="${n(-L / 2)}" y="${n(-R)}" width="${n(L)}" height="${n(2 * R)}" rx="5" fill="${color}" stroke="${TINTA_COLOR}" stroke-width="${TINTA}"/></g>`;
}
let serie = 0; // común a todos los personajes: los recortes de dos cabezas en la misma escena no se pisan
const BASE = { cabeza: 0.84, tronco: 1, piernas: 1, brazos: 1, hombros: 1, cintura: 1, barriga: 0, panza: 0, grosor: 1, mano: 1, ojos: 1, nariz: 1, encorva: 0, redondez: 0, peinado: 'corto', lentes: false, prenda: 'chaqueta' };
const COLOR = { piel: '#E7AC82', pielOsc: '#B9764F', pielMed: '#DFA279', pielLuz: '#F0BC96', pelo: '#2A1B18', peloLuz: '#5A3B30', ropa: '#F5BE45', ropaOsc: '#C98A1E', puno: '#DB9A24', pantalon: '#3A4890', pantalonOsc: '#27305F', zapato: '#F7F5EF', zapatoOsc: '#C9CDE0', suela: '#F2552C' };
/** Crea un personaje a partir de su ficha. Devuelve { dibuja(pose, opciones), cabeza(gesto), huesos, ficha }. */
/** Formas de boca para pasar de una a otra: w medio ancho, y comisuras, up/lo labios, dientes y lengua 0..1. */
const BOCAS = { calma: { w: 26, y: 59, up: 77, lo: 77, dien: 0, leng: 0 }, seria: { w: 26, y: 71, up: 57, lo: 57, dien: 0, leng: 0 }, abierta: { w: 24, y: 68, up: 34, lo: 132, dien: 0, leng: 1 }, dientes: { w: 31, y: 64, up: 44, lo: 100, dien: 1, leng: 0 }, sonrisa: { w: 38, y: 48, up: 66, lo: 100, dien: 1, leng: 0 }, media: { w: 32, y: 57, up: 76, lo: 77, dien: 0, leng: 0 } };
export function crearPersona(datos = {}) {
const F = { ...BASE, ...datos }, C = { ...COLOR, ...(datos.colores || {}) }, W = F.grosor;
const H = { ...HUESOS, grosor: W, hombroX: HUESOS.hombroX * F.hombros, hombroY: HUESOS.hombroY * F.tronco, cadera: HUESOS.cadera * F.cintura, brazo: HUESOS.brazo * F.brazos, antebrazo: HUESOS.antebrazo * F.brazos, muslo: HUESOS.muslo * F.piernas, pierna: HUESOS.pierna * F.piernas, pie: HUESOS.pie * F.mano, cuelloY: HUESOS.cuelloY * F.tronco };
H.cabezaY = H.cuelloY - 100 * (1 - 0.15 * F.redondez) * F.cabeza / 0.84;
/** Mano 3D: palma y cinco dedos articulados. El pulgar queda del lado correcto en cualquier vista. */
/** Punto de la mano: `a` a lo largo de los dedos, `b` hacia el pulgar, `c` saliendo de la palma. */
const enMano = (q, a, b, c) => suma(suma(suma(q.muneca, q.dir, a * F.mano), q.pulgar, b * F.mano), q.palma, c * F.mano);
/** Dedo de dos falanges cuya yema llega a `fin`; el nudillo se dobla hacia `fuera`. */
const dedoA = (q, fin, l1, l2, fuera) => { const v = resta(fin, q), d = Math.min(largo(v), (l1 + l2) * 0.995), e = unit(v), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return [suma(suma(q, e, a), perp(fuera, e), h), suma(q, e, d)]; };
/** Eje del bolígrafo: descansa junto al nudillo del índice y pasa entre las yemas. */
function pluma(q) { const T = enMano(q, 47, 9, 19), K = enMano(q, 25, 25, -9), e = unit(resta(T, K)); return { T, e, punta: suma(T, e, 33 * F.mano), cola: suma(T, e, -70 * F.mano) }; }
/** Punto de la piel visible (palma o dorso): x a la derecha de quien la mira, y hacia la muñeca. */
const enPalma = (q, x, y) => (q.palma[2] < 0 ? enMano(q, 16 - y, q.lado * x, -11 + (x / 24) ** 2 * 5) : enMano(q, 24 - y, -q.lado * x, 11 - (x / 24) ** 2 * 6));
/**
 * Mano con volumen. Con `objeto` { svg, agarre, rot, plano } el objeto queda DENTRO de la mano:
 *  pinza → entre el pulgar y los dedos · puno → rodeado por los dedos · pluma → bolígrafo entre índice, pulgar y medio.
 * El origen del svg es el punto que se agarra. `tinta` dibuja trazos sobre la piel visible; el dorso es el mejor sitio (en la palma estorba el pulgar).
 */
function mano(q0) {
  const { muneca, dir, pulgar, palma, cierre, abre, dedos = 1, senala = 0, objeto, tinta } = q0, M = F.mano;
  const ob = typeof objeto === 'string' ? { svg: objeto, plano: 'camara' } : objeto, ag = ob ? ob.agarre || 'pinza' : '', PL = ag === 'pluma' ? pluma(q0) : null, frente = palma[2] >= 0;
  const nud = [1, 0.35, -0.35, -1].map((k) => suma(suma(muneca, dir, (27 - Math.abs(k) * 2) * M), pulgar, k * 12.5 * M)), larg = [25, 29, 27, 21].map((v) => v * M * dedos), atrasP = palma.map((v) => -v);
  const pinta = (pts, i) => tubo(pts, (t) => mz(7.2, 6.2, t) * M, i % 2 ? C.pielMed : C.piel, { desde: 0.34, tinta: 3.4 });
  const D = nud.map((q, i) => {
    const k = [1, 0.35, -0.35, -1][i];
    if (PL && i < 2) { const fin = i ? suma(suma(PL.T, palma, 7 * M), pulgar, -7 * M) : suma(suma(suma(PL.T, palma, -4 * M), pulgar, -6 * M), dir, 5 * M), [m, f] = dedoA(q, fin, larg[i] * 0.62, larg[i] * 0.6, atrasP); return { z: (m[2] + f[2]) / 2, s: pinta([q, m3(q, m, 0.5), m, f], i) }; }
    const c0 = PL ? 0.72 : ag === 'puno' ? Math.max(cierre, 0.62) : ag === 'pinza' ? Math.min(cierre, 0.3) : cierre, cd = i ? c0 : mz(c0, 0.02, senala), ab = ag === 'pinza' ? Math.min(abre, 0.25) : abre; // `senala` 1 estira solo el índice
    const eleva = (a) => unit(suma(suma(dir.map((v) => v * Math.cos(a)), palma, Math.sin(a)), pulgar, k * ab * 0.55 * Math.cos(a)));
    const a1 = cd * 1.45, a2 = a1 + cd * 1.6, m = suma(q, eleva(a1), larg[i] * 0.52), f = suma(m, eleva(a2), larg[i] * 0.48);
    return { z: (m[2] + f[2]) / 2, s: pinta([q, m3(q, m, 0.5), m, f], i) };
  });
  const b = suma(suma(muneca, dir, 8 * M), pulgar, 9 * M); let pm, pf;
  if (PL) [pm, pf] = dedoA(b, suma(suma(PL.T, pulgar, 7 * M), palma, 3 * M), 24 * M, 22 * M, suma(pulgar, palma, 0.4));
  else if (ag === 'pinza') [pm, pf] = dedoA(b, enMano(q0, 47, 5, 15), 25 * M, 23 * M, suma(pulgar, palma, 0.5));
  else if (ag === 'puno') [pm, pf] = dedoA(b, enMano(q0, 34, 4, 27), 23 * M, 20 * M, suma(pulgar, palma, 0.8));
  else { const pd = unit(suma(suma(dir, pulgar, mz(0.55, 1.15, abre)), palma, 0.35 + cierre * 0.5)); pm = suma(b, pd, 15 * M); pf = suma(pm, unit(suma(suma(dir, palma, cierre * 1.3), pulgar, mz(0.25, 0.6, abre) - cierre)), 14 * M); }
  const tp = [b, m3(b, pm, 0.6), pm, pf], rp = (t) => mz(8.4, 6.8, t) * M, dp = { z: (pm[2] + pf[2]) / 2, s: tubo(tp, rp, C.pielLuz, { desde: 0.45, tinta: 3.4 }) };
  const cz = suma(muneca, dir, 16 * M), pal = nud.map((q) => circ([muneca, m3(muneca, q, 0.5), q], (t) => mz(12, 8.5, t) * M)), d = pal.map(union).join('');
  const linea = (pts, w, c, e = '') => P('M ' + pts.map(([x, y]) => proyecta(enPalma(q0, x, y)).slice(0, 2).map((v) => v.toFixed(2)).join(' ')).join(' L '), 'none', `${trazo(c, w)} ${e}`), kp = q0.lado;
  const pliegues = palma[2] > 0.35 && !ob ? linea([[-13 * kp, -4], [-5 * kp, -2], [-1 * kp, 6], [-2 * kp, 15]], 1.5 * M, C.pielOsc, 'opacity=".45"') + linea([[14 * kp, -8], [4 * kp, -7], [-6 * kp, -10]], 1.4 * M, C.pielOsc, 'opacity=".4"') : '';
  const escrito = tinta ? tinta.map((v) => (v.length > 1 ? linea(v, 1.7 * M, '#1E2A9C', 'opacity=".88"') : '')).join('') : '';
  const base = P(d, TINTA_COLOR, trazo(TINTA_COLOR, 7)) + P(d, C.piel) + pliegues;
  if (!ob) { const piezas = [...D, dp].sort((x, y) => x.z - y.z); return piezas.filter((q) => q.z < cz[2]).map((q) => q.s).join('') + base + escrito + piezas.filter((q) => q.z >= cz[2]).map((q) => q.s).join(''); }
  // Objeto: matriz proyectada del plano de la mano, así se escorza y gira con ella.
  let cosa;
  if (PL) { const [x, y] = proyecta(PL.cola), [u, v, k] = proyecta(PL.punta), L = Math.hypot(u - x, v - y), an = Math.atan2(v - y, u - x) / G; cosa = `<g transform="translate(${n(u)} ${n(v)}) rotate(${n(an)}) scale(${(L / 103).toFixed(3)} ${(k * M).toFixed(3)})">${ob.svg || ''}</g>`; }
  else {
    const A = enMano(q0, ag === 'puno' ? 33 : 47, ag === 'puno' ? 0 : 4, ag === 'puno' ? 13 : 9), [x, y, k] = proyecta(A), c = Math.cos((ob.rot || 0) * G), z = Math.sin((ob.rot || 0) * G);
    if (ob.plano === 'camara') cosa = `<g transform="translate(${n(x)} ${n(y)}) rotate(${ob.rot || 0}) scale(${k.toFixed(3)})">${ob.svg}</g>`;
    else { let ex = pulgar; const ey = dir.map((v) => -v); if (ex[0] * ey[1] - ex[1] * ey[0] < 0) ex = ex.map((v) => -v); const X = ex.map((v, i) => v * c + ey[i] * z), Y = ey.map((v, i) => v * c - ex[i] * z), [ax, ay] = proyecta(suma(A, X, 10)), [bx, by] = proyecta(suma(A, Y, 10)); cosa = `<g transform="matrix(${((ax - x) / 10).toFixed(4)} ${((ay - y) / 10).toFixed(4)} ${((bx - x) / 10).toFixed(4)} ${((by - y) / 10).toFixed(4)} ${n(x)} ${n(y)})">${ob.svg}</g>`; }
  }
  const sombra = (pts, rad) => P(union(circ(pts, rad).slice(1).map(([x, y, k]) => [x + 2.5 * M, y + 4 * M, k * 1.05])), TINTA_COLOR, 'opacity=".28"'), T = D.map((q) => q.s), resto = [...T].slice(1).reverse().join('');
  if (PL) return frente ? base + resto + cosa + T[0] + dp.s : dp.s + resto + base + cosa + T[0];
  if (ag === 'puno') return frente ? base + cosa + resto + T[0] + dp.s : cosa + dp.s + resto + T[0] + base;
  // `capa` separa la mano en dos para objetos grandes: 'atras', luego el objeto, luego 'delante'.
  const tras = frente ? resto + T[0] + base : dp.s, ante = frente ? sombra(tp, rp) + dp.s : resto + T[0] + base;
  return ob.capa === 'atras' ? tras : ob.capa === 'delante' ? ante : tras + cosa + ante;
}
const radManga = (t) => (t < 0.5 ? mz(28, 21.5, t * 2) : mz(21.5, 17, t * 2 - 1)) * W, rampa = (t, a, b) => { const x = acota((t - a) / (b - a), [0, 1]); return x * x * (3 - 2 * x); };
/** Volúmenes de la prenda que unen manga y torso: trapecio (cuello→hombro) y tela de la axila (brazo→costado). */
function union3(art, q) {
  const cuello = art.T([q.lado * 14 * F.hombros, H.hombroY - 22 * F.tronco, 0]), costado = art.T([q.lado * 44 * F.hombros, H.hombroY + 74 * F.tronco, 0]), alto = m3(q.hombro, q.codo, 0.42);
  return [circ([cuello, m3(cuello, q.hombro, 0.5), q.hombro], (t) => mz(17, 28, t) * W), circ([alto, m3(m3(alto, costado, 0.5), q.hombro, 0.22), costado], (t) => mz(20, 24, t) * W)];
}
/** La manga acaba dentro del puño: así la mano sale de él y no asoma tela por debajo. */
const finManga = (q) => suma(q.codo, resta(q.muneca, q.codo), 0.76);
/** Manga: el pliegue y la sombra nacen en la axila y se desvanecen en el hombro; `aparte` = brazo que pasa por detrás. */
function brazo(q, aparte = false) {
  const pts = eje(q.hombro, q.codo, finManga(q)), c = circ(pts, radManga), N = c.length - 1;
  const pliegue = c.map(([x, y, R], k) => [x, y, aparte ? R + TINTA : R - 3 + (TINTA + 3) * rampa(k / N, 0.12, 0.44)]), luz = c.map(([x, y, R], k) => { const v = rampa(k / N, 0.1, 0.46); return [x + R * 0.17 * v, y - R * 0.1 * v, R * (1 - 0.2 * v)]; });
  const manga = P(union(pliegue), TINTA_COLOR) + P(union(c.map(([x, y, R], k) => [x, y, R - 3 * (1 - rampa(k / N, 0.1, 0.3))])), C.ropaOsc) + P(union(luz), C.ropa);
  const puno = banda(suma(q.codo, resta(q.muneca, q.codo), 0.84), suma(q.codo, resta(q.muneca, q.codo), 0.99), 18.5 * W, C.puno), m = mano(q);
  return q.muneca[2] > q.codo[2] + 20 ? manga + puno + m : m + manga + puno; // la mano tapa el puño si viene hacia cámara
}
function pierna(q) {
  const pts = eje(q.cadera, q.rodilla, suma(q.tobillo, unit(resta(q.rodilla, q.tobillo)), 16 * W)), talon = suma(q.tobillo, resta(q.punta, q.tobillo), -0.3), baja = (p, k) => suma(p, q.planta, k);
  const zap = tubo([baja(talon, 17 * W), baja(q.punta, 18 * W)], () => 8 * W, C.suela) + tubo([baja(talon, 4 * W), baja(m3(q.tobillo, q.punta, 0.45), 3 * W), baja(q.punta, 7 * W)], (t) => mz(19, 15, t) * W, C.zapato, { sombra: C.zapatoOsc });
  const pan = tubo(pts, (t) => (t < 0.5 ? mz(33, 25, t * 2) : mz(25, 19, t * 2 - 1)) * W * (F.prenda === 'vestido' ? 0.74 : 1), C.pantalon, { sombra: C.pantalonOsc });
  return q.punta[2] > q.tobillo[2] + 14 ? pan + zap : zap + pan;
}

/** Torso: secciones elípticas (ancho × fondo). La cremallera y los bolsillos van pegados a la superficie. */
const PZ = Math.max(0, Math.min(1, F.panza || 0));
const SECC = (PZ > 0
  ? [[14 + 10 * PZ, 53, 34, 0, 10, 34, 1], [-4, 53, 34, 0, 29, 76, 2], [-34, 54, 35, 1, 34, 86, 3], [-72, 57, 36, 0.85, 30, 74, 3], [-110, 62, 38, 0.7, 17, 46, 2], [-175, 70, 40, 0, 0, 0, 0], [-214, 68, 36, 0, 0, 0, 0], [-238, 46, 29, 0, 0, 0, 0], [-254, 25, 22, 0, 0, 0, 0]]
  : [[14, 53, 34, 0.5, 0, 0, 0], [-40, 54, 35, 1, 0, 0, 0], [-110, 62, 38, 0.7, 0, 0, 0], [-175, 70, 40, 0, 0, 0, 0], [-214, 68, 36, 0, 0, 0, 0], [-238, 46, 29, 0, 0, 0, 0], [-254, 25, 22, 0, 0, 0, 0]]
).map(([y, a, b, v, pa, pf, pb], i) => {
  const corte = PZ > 0 ? 4 : 2, an = i < corte ? F.cintura : i === corte ? (F.cintura + F.hombros) / 2 : F.hombros;
  const bBase = b * mz(1, W, 0.6) * mz(1, an, 0.5) + v * F.barriga * 26, bF = bBase + pf * PZ, bB = bBase + pb * PZ;
  return [y * (i ? F.tronco : 1), a * an * mz(1, W, 0.4) + v * F.barriga * 14 + pa * PZ, (bF + bB) / 2, (bF - bB) / 2];
});
function torso(art, delante) {
  // Ancho visto de cada sección elíptica, medido en perpendicular a la columna: vale de pie, inclinado o gateando.
  const g = (art.guinada + art.torsion) * G, o = art.T([0, 0, 0]), ex = resta(art.T([1, 0, 0]), o), ez = resta(art.T([0, 0, 1]), o), [ax, ay] = proyecta(o), [bx, by] = proyecta(art.T([0, H.cuelloY, 0])), lc = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / lc, ny = (bx - ax) / lc;
  const Z = SECC.map(([y, a, b, dz]) => { const [x, v, s] = proyecta(art.T([0, y, dz])); return [x, v, Math.hypot(a * (ex[0] * nx + ex[1] * ny), b * (ez[0] * nx + ez[1] * ny)) * s]; });
  const cont = (k, dx) => {
    const izq = Z.map(([x, y, w]) => [x + nx * w * (dx - k), y + ny * w * (dx - k)]);
    const der = [...Z].reverse().map(([x, y, w]) => [x + nx * w * (dx + k), y + ny * w * (dx + k)]);
    if (PZ <= 0) return curva([...izq, ...der]) + ' Z';
    const [x0, y0] = izq[0], [x1, y1] = der[der.length - 1], caida = 22 * PZ * k;
    return `${curva([...izq, ...der])} Q ${n((x0 + x1) / 2 - ny * caida)} ${n((y0 + y1) / 2 + nx * caida)} ${n(x0)} ${n(y0)} Z`;
  };
  const sup = (y, az, sc = 1) => { const i = Math.max(0, SECC.findIndex(([v]) => v <= y)), a = SECC[Math.max(0, i - 1)], b = SECC[i], t = a === b ? 0 : (a[0] - y) / (a[0] - b[0]); const v = art.T([mz(a[1], b[1], t) * sc * Math.sin(az * G), y, mz(a[3], b[3], t) + mz(a[2], b[2], t) * sc * Math.cos(az * G)]); return proyecta(v); };
  const visible = (az) => Math.cos(az * G + g) > 0.12, linea = (pts, sc = 1) => 'M ' + pts.map(([y, az]) => { const [a, b] = sup(y, az, sc); return `${n(a)} ${n(b)}`; }).join(' L ');
  let det = '';
  if (PZ > 0.25 && F.prenda !== 'vestido') {
    const azVis = [-88, -66, -44, -22, 0, 22, 44, 66, 88].filter((az) => Math.cos(az * G + g) > -0.05);
    const kP = Math.min(1, (PZ - 0.2) / 0.5), yMax = SECC[0][0] + 18;
    if (azVis.length >= 3) {
      const top = azVis.map((az) => { const u = az / 88; return sup((-10 + 20 * u * u) * F.tronco, az, 0.96).slice(0, 2); });
      const bot = [...azVis].reverse().map((az) => sup(yMax, az, 1.04).slice(0, 2));
      det += P(curva(top.concat(bot)) + ' Z', C.ropaOsc, `opacity="${(0.46 * kP).toFixed(2)}"`);
      det += P(curva(top), 'none', `${trazo(C.ropaOsc, 4)} opacity="${(0.55 * kP).toFixed(2)}"`);
    }
  }
  if (visible(0) && F.prenda === 'chaqueta') det += P(linea((PZ > 0 ? [-246, -210, -175, -110, -72, -34, -4, 14 + 14 * PZ] : [-246, -210, -175, -110, -40]).map((y) => [y * F.tronco, 0]).concat(PZ > 0 ? [] : [[10, 0]])), 'none', trazo(TINTA_COLOR, 4.5));
  [-1, 1].forEach((s) => { if (visible(s * 48) && F.prenda === 'chaqueta') det += P(linea(PZ > 0 ? [[-82 * F.tronco, s * 28], [-98 * F.tronco, s * 52]] : [[-46 * F.tronco, s * 26], [-62 * F.tronco, s * 48]]), 'none', trazo(C.ropaOsc, 6)); });
  if (visible(180)) det += P(linea([[-205, 128], [-196, 155], [-194, 180], [-196, 205], [-205, 232]].map(([y, z]) => [y * F.tronco, z])), 'none', trazo(C.ropaOsc, 5));
  if (F.prenda !== 'vestido') {
    const [hx, hy, hw] = Z[0], q = (k, e) => [hx + nx * hw * k + ny * e, hy + ny * hw * k - nx * e];
    det += PZ > 0
      ? P(`M ${n(q(-1, 10)[0])} ${n(q(-1, 10)[1])} Q ${n(q(0, 10 - 22 * PZ)[0])} ${n(q(0, 10 - 22 * PZ)[1])} ${n(q(1, 10)[0])} ${n(q(1, 10)[1])}`, 'none', trazo(C.ropaOsc, 5))
      : P(curva([q(-0.98, 13), q(0, 8), q(0.98, 13)]), 'none', trazo(C.ropaOsc, 5));
  }
  // Una sola prenda: un contorno común para torso, hombros, axilas y mangas delanteras; los rellenos lo cubren por dentro.
  const lados = art.brazos.map((q) => ({ q, piezas: union3(art, q), del: delante(q) })), junta = lados.flatMap((l) => (l.del ? l.piezas : [l.piezas[0]])).map(union).join('');
  const mangas = lados.filter((l) => l.del).map((l) => union(circ(eje(l.q.hombro, l.q.codo, finManga(l.q)), radManga))).join('');
  const raiz = lados.filter((l) => !l.del).map((l) => union(circ([l.q.hombro, m3(l.q.hombro, l.q.codo, 0.16)], () => 27 * W))).join('');
  const borde = trazo(TINTA_COLOR, TINTA * 2), cTorso = cont(1, 0), idClip = PZ > 0 ? `pT${++serie}` : '';
  const detClip = PZ > 0 ? `<clipPath id="${idClip}"><path d="${cTorso}"/></clipPath><g clip-path="url(#${idClip})">${det}</g>` : det;
  return { fondo: P(cTorso, TINTA_COLOR, borde) + P(junta, TINTA_COLOR, borde) + P(mangas, TINTA_COLOR, borde), cuerpo: P(cTorso, C.ropaOsc) + P(junta, C.ropa) + P(raiz, C.ropa) + P(cont(0.86, 0.13), C.ropa) + detClip };
}

/**
 * Cabeza como volumen: anillos [altura, medio ancho, fondo delantero, fondo trasero]. Todo rasgo se define SOBRE esa
 * superficie (o como pieza con relieve: nariz, orejas, lentes, pelo) y se proyecta punto a punto; nada se aplasta a mano.
 */
const ANILLOS = [[-146, 0, 0, 0], [-143, 27, 27, 29], [-136, 44, 44, 48], [-124, 61, 61, 68], [-100, 79, 78, 88], [-62, 89, 86, 100], [-22, 90, 86, 100], [16, 87, 85, 90], [48, 79, 83, 64], [78, 64, 78, 26], [96, 50, 70, 6], [107, 34, 58, -8], [113, 18, 46, -16], [115, 0, 32, -22]];
const FOCOC = 1100;
function craneo(gira, cabecea) {
  const cg = Math.cos(gira * G), sg = Math.sin(gira * G), cp = Math.cos(cabecea * G), sp = Math.sin(cabecea * G);
  const rota = ([x, y, z]) => { const v = y * cp + z * sp, w = -y * sp + z * cp; return [x * cg + w * sg, v, -x * sg + w * cg]; };
  const pinta = (p) => { const [x, y, z] = rota(p), k = FOCOC / (FOCOC - z); return [x * k, y * k, k, z]; };
  const perfil = (y) => { const i = Math.max(1, ANILLOS.findIndex((a) => a[0] >= y)), k = y >= 115 ? ANILLOS.length - 1 : i, a = ANILLOS[k - 1], b = ANILLOS[k], t = acota((y - a[0]) / (b[0] - a[0]), [0, 1]), q = (n0) => { const e = ANILLOS[Math.max(0, k - 2)][n0], h = ANILLOS[Math.min(ANILLOS.length - 1, k + 1)][n0], m1 = (b[n0] - e) / 2, m2 = (h - a[n0]) / 2; return (2 * t ** 3 - 3 * t * t + 1) * a[n0] + (t ** 3 - 2 * t * t + t) * m1 + (-2 * t ** 3 + 3 * t * t) * b[n0] + (t ** 3 - t * t) * m2; }; return [q(1), q(2), q(3)]; };
  /** Punto de la superficie: acimut en grados, altura y relieve (1 = piel). */
  const sup = (az, y, k = 1) => { const [w, f, t] = perfil(y), c = Math.cos(az * G); return [Math.sin(az * G) * w * k, y < -62 ? -62 + (y + 62) * k : y, c * (c > 0 ? f : t) * k]; };
  const normal = (az, y) => { const a = sup(az - 3, y), b = sup(az + 3, y), c = sup(az, Math.max(-145, y - 4)), d = sup(az, Math.min(114, y + 4)), u = resta(b, a), v = resta(d, c); return rota(unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]))[2]; };
  return { rota, pinta, sup, normal };
}
/** Envolvente convexa: silueta exacta del cráneo desde cualquier ángulo. */
function envolvente(p) {
  const v = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), z = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lado = (l) => { const r = []; l.forEach((q) => { while (r.length > 1 && z(r.at(-2), r.at(-1), q) <= 0) r.pop(); r.push(q); }); r.pop(); return r; };
  return [...lado(v), ...lado([...v].reverse())];
}
/** Redondea un contorno cerrado cortando esquinas. */
const suaviza = (v, veces = 2) => (veces ? suaviza(v.flatMap((p, i) => { const q = v[(i + 1) % v.length]; return [m3(p.slice(0, 2), q, 0.25), m3(p.slice(0, 2), q, 0.75)]; }), veces - 1) : v);
const poli = (v) => `M ${v.map((p) => `${n(p[0])} ${n(p[1])}`).join(' L ')}`;
function cabeza3({ gira = 0, cabecea = 0, mx = 0, my = 0, ojo = 1, ceja = 0, boca = 'calma', sudor = 0, reflejo = '', luz = 0.55, lentes = F.lentes, parpado = 0, pelo3 = null } = {}) {
  const { rota, pinta, sup, normal } = craneo(gira, cabecea), id = `c${(serie = (serie + 1) % 1e6)}`, atras = [], out = [], pelado = F.peinado === 'calvo' || F.peinado === 'pelusa' || F.peinado === 'capucha';
  const pal = peloPaleta(C), peinado = F.peinado || 'corto';
  // u = píxeles a lo ancho medidos sobre la piel desde el acimut az0
  const uv = (az0) => ([u, v]) => [az0 + (u / 86) / G, v], ver = (q, k = 1.005) => q.filter(([a, y]) => normal(a, y) > 0.015).map(([a, y]) => pinta(sup(a, y, k)));
  const muestrea = (pts, paso = 8) => pts.slice(1).flatMap((b, i) => Array.from({ length: paso }, (_, k) => [mz(pts[i][0], b[0], k / paso), mz(pts[i][1], b[1], k / paso)])).concat([pts.at(-1)]);
  const quad = (a, b, c) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]); });
  const raya = (az, pts, w, color, k = 1.01) => { const v = ver(pts.map(uv(az)), k); return v.length > 1 ? P(poli(v), 'none', trazo(color, w)) : ''; };
  const forma = (az, pts, f, st = '', k = 1.005) => { const v = ver(pts.map(uv(az)), k); return v.length > 2 ? P(`${poli(v)} Z`, f, st) : ''; };
  const ovalo = (cx, cy, rx, ry) => Array.from({ length: 28 }, (_, i) => [cx + Math.cos(i / 14 * Math.PI) * rx, cy + Math.sin(i / 14 * Math.PI) * ry]);
  const esc = F.ojos;

  // 1. Cráneo: piel, sombra propia y luz de pantalla
  const nube = []; for (let y = -146; y <= 115; y += y < -120 || y > 88 ? 3 : 9) for (let a = 0; a < 360; a += 10) nube.push(pinta(sup(a, y))); const sil = suaviza(envolvente(nube)), S = `${poli(sil)} Z`;
  out.push(`<clipPath id="${id}"><path d="${S}"/></clipPath>` + P(S, C.pielOsc, trazo(TINTA_COLOR, TINTA * 1.1)) + `<g clip-path="url(#${id})">` + P(`${poli(sil.map(([x, y]) => [x * 0.93 + 13, y * 0.98 - 6]))} Z`, C.piel) + P(S, 'url(#gCara)', `opacity="${luz}"`));
  // 2. Rasgos sobre la piel
  if (F.mejillas) out.push([-1, 1].map((l) => forma(l * 40, ovalo(0, 40, 15, 10), F.mejillas, 'opacity=".6"')).join(''));
  if (F.arrugas) out.push([-1, 1].map((l) => raya(l * 25, quad([-l * 10, 26], [l * 6, 34], [l * 17, 24]), 3.5, C.pielOsc) + raya(l * 22, quad([-l * 2, 38], [l * 12, 50], [l * 5, 70]), 3.5, C.pielOsc)).join('') + raya(0, quad([-26, -84], [0, -92], [26, -84]), 3.5, C.pielOsc) + raya(0, quad([-20, -70], [0, -76], [20, -70]), 3.5, C.pielOsc));
  const orden = Math.sin(gira * G) < 0 ? [-1, 1] : [1, -1];
  orden.forEach((s) => {
    const az = s * 25, ry = 21 * ojo * esc, rx = 20 * esc, bl = ver(ovalo(0, -8, rx, ry).map(uv(az))); if (bl.length < 6) return;
    const px = mx * 8, py = -8 + my * 9 * Math.min(1, ojo), r1 = (ojo > 1.15 ? 8.5 : 11) * esc, r2 = (ojo > 1.15 ? 5 : 6.5) * esc, c = `${id}o${s + 1}`;
    if (F.pestanas) out.push([[0.72, 13, -9], [0.3, 14, -4]].map(([k, u, v]) => raya(az, [[s * rx * Math.sqrt(1 - k * k), -8 - ry * k], [s * (rx * Math.sqrt(1 - k * k) + u), -8 - ry * k + v]], 4.5, TINTA_COLOR, 1.03)).join(''));
    if (ojo < 0.16) { out.push(raya(az, quad([-rx, -8], [0, 1], [rx, -8]), 5, TINTA_COLOR)); return; }
    out.push(`<clipPath id="${c}"><path d="${poli(bl)} Z"/></clipPath>` + P(`${poli(bl)} Z`, C.ojo || '#FFFDF6') + `<g clip-path="url(#${c})">` + forma(az, ovalo(px, py, r1, r1), C.iris || '#4A2A1C') + forma(az, ovalo(px, py, r2, r2), TINTA_COLOR) + forma(az, ovalo(px + 3.5, py - 4.5, 3.2 * esc, 3.2 * esc), '#fff') + (parpado > 0.02 ? forma(az, [[-30, -50], [30, -50], [30, -8 + ry * mz(-1.05, s > 0 ? -0.25 : 0.55, parpado)], [-30, -8 + ry * mz(-1.05, s > 0 ? 0.55 : -0.25, parpado)]], C.piel, trazo(TINTA_COLOR, 4)) : '') + '</g>' + P(`${poli(bl)} Z`, 'none', trazo(TINTA_COLOR, 3.5)) + raya(az, ovalo(0, -8, rx, ry).slice(16, 27), 5.5, TINTA_COLOR));
  });
  const up = -43 - (esc - 1) * 22 - Math.max(0, ojo - 1) * 34, kc = ceja * 13;
  orden.forEach((s) => { const v = ver(quad([-s * 24, up - kc], [0, up - 10 - Math.abs(kc) * 0.2], [s * 25, up + kc]).map(uv(s * 26)), 1.035); if (v.length > 2) out.push(P(union(v.map(([x, y, k], i) => { const t = i / Math.max(1, v.length - 1), u = s > 0 ? t : 1 - t; return [x, y, (F.pestanas ? 3.8 : 5.8) * k * (1.05 - 0.5 * u)]; })), C.ceja || C.pelo)); });
  const lab = C.labio || '#6B2F22', dien = '#FFFDF6';
  const mezcla = (o) => { const [a, b, p] = o.map((v) => (typeof v === 'string' ? BOCAS[v] : v)); return Object.fromEntries(Object.keys(a).map((k) => [k, mz(a[k], b[k], p)])); };
  if (Array.isArray(boca)) { // ['calma', 'abierta', 0..1]: la boca pasa de una forma a otra sin saltos
    const { w, y, up, lo, dien: di, leng } = mezcla(boca), hueco = lo - up, arco = (c, q = 1, y0 = y) => Array.from({ length: 19 }, (_, i) => { const t = (i / 18 - 0.5) * Math.PI; return [w * q * Math.sin(t), y0 + (c - y0) / 2 * Math.cos(t) ** 0.85]; }), vuelta = (v) => [...v].reverse();
    if (hueco < 7) out.push(raya(0, quad([-w, y], [0, up], [w, y]), 6, lab));
    else { const ar = arco(up), ab = vuelta(arco(lo)), y2 = mz(y, (y + lo) / 2, 0.92); out.push(forma(0, [...ar, ...ab], '#4A1418') + (leng > 0.2 ? forma(0, [...arco(y2 - 30, 0.55, y2 - 9), ...vuelta(arco(y2 + 9, 0.55, y2 - 9))], '#D9606A', `opacity="${n(leng)}"`) : '') + forma(0, [...ar, ...vuelta(arco(mz(up, lo, 0.2 + 0.8 * di)))], dien) + (di > 0.6 ? [-0.6, -0.3, 0, 0.3, 0.6].map((k) => { const h = Math.sqrt(1 - k * k) / 2; return raya(0, [[w * k, y + (up - y) * h + 2], [w * k, y + (lo - y) * h - 2]], 2.5, '#9AA0B5'); }).join('') : '') + forma(0, [...ar, ...ab], 'none', trazo(TINTA_COLOR, 4))); }
  } else if (boca === 'abierta') { const c = [...quad([-24, 64], [0, 40], [24, 64]), ...quad([24, 64], [28, 100], [0, 100]), ...quad([0, 100], [-28, 100], [-24, 64])]; out.push(forma(0, c, '#4A1418', trazo(TINTA_COLOR, 4)) + forma(0, [...quad([-14, 92], [0, 78], [14, 92]), ...quad([14, 92], [0, 101], [-14, 92])], '#D9606A') + forma(0, [...quad([-17, 58], [0, 47], [17, 58]), ...quad([14, 63], [0, 55], [-14, 63])], dien)); }
  else if (boca === 'dientes') { const ar = quad([-31, 60], [0, 48], [31, 60]), ab = quad([31, 60], [27, 86], [0, 86]).concat(quad([0, 86], [-27, 86], [-31, 60])); out.push(forma(0, [...ar, ...ab], dien, trazo(TINTA_COLOR, 4)) + raya(0, muestrea([[-29, 70], [29, 70]], 14), 2.5, '#9AA0B5') + [-20, -10, 0, 10, 20].map((u) => raya(0, [[u, 55 + Math.abs(u) * 0.1], [u, 84 - Math.abs(u) * 0.22]], 2.5, '#9AA0B5')).join('')); }
  else out.push((boca === 'seria' ? raya(0, quad([-26, 71], [0, 57], [26, 71]), 6, lab) : raya(0, quad([-26, 60], [0, 77], [27, 58]), 6, lab)) + raya(0, quad([-8, 82], [0, 85], [8, 82]), 3.5, C.pielOsc));
  if (ceja > 0.5) out.push(raya(0, quad([-12, -52], [0, -58], [12, -52]), 4, C.pielOsc)); if (ceja < -0.5) out.push(raya(0, [[-6, -46], [-4, -30]], 4, C.pielOsc) + raya(0, [[7, -46], [5, -30]], 4, C.pielOsc));
  if (!pelado && peinado !== 'rapado') {
    const somb = ver(Array.from({ length: 25 }, (_, i) => { const az = -68 + i * 136 / 24; return [az, lineaPeinado(peinado, az) + 9]; }), 1.006);
    if (somb.length > 3) out.push(P(curva(somb), 'none', `${trazo(TINTA_COLOR, peinado === 'fade' ? 6 : 10)} opacity=".08"`));
  }
  out.push('</g>');
  // 3. Nariz con relieve: puente, punta, base y aletas
  const N = F.nariz, zN = 85, B0 = [0, -8, zN], T0 = [0, 24, zN + 21 * N], U0 = [0, 34, zN + 4], fr = rota([0, 0, 1])[2];
  if (fr > (F.peinado === 'capucha' ? -0.09 : -0.25)) { // bajo la capucha la nariz asoma en perfil (hasta 95°) y desaparece de espaldas
    const [b, t, u] = [B0, T0, U0].map(pinta), al = [-1, 1].map((l) => pinta([l * 13 * mz(0.7, 1, N), 30, zN + 2 * N])), cerca = al[0][3] > al[1][3] ? al[0] : al[1], lejos = cerca === al[0] ? al[1] : al[0], vuela = acota((Math.abs(t[0] - b[0]) - 5) / 9, [0, 1]), fuera = fr < 0.45, col = fuera ? TINTA_COLOR : C.pielOsc, w = fuera ? 4.6 : 5.2;
    out.push(P(union([[b[0], b[1], 5], [mz(b[0], t[0], 0.6), mz(b[1], t[1], 0.6), 8 * mz(0.6, 1, N)], [t[0] - (t[0] - b[0]) * 0.22, t[1] - 1, 10 * mz(0.6, 1, N)], [u[0], u[1] - 7, 8 * mz(0.6, 1, N)]]), C.piel)
      + (vuela > 0 ? P(`M ${n(b[0])} ${n(b[1])} Q ${n(mz(b[0], t[0], 0.45))} ${n(mz(b[1], t[1], 0.55))} ${n(t[0])} ${n(t[1])}`, 'none', `${trazo(col, w * mz(0.4, 1, vuela))} opacity="${n(vuela * 10) / 10}"`) : '')
      + P(`M ${n(mz(lejos[0], t[0], vuela))} ${n(mz(lejos[1], t[1], vuela))} Q ${n(mz(u[0], t[0] + (t[0] - b[0]) * 0.12, vuela))} ${n(u[1] + 5)} ${n(mz(u[0], u[0], vuela))} ${n(u[1] + 2)} Q ${n(mz(u[0], cerca[0], 0.6))} ${n(u[1] + 3)} ${n(cerca[0])} ${n(cerca[1])}`, 'none', trazo(col, w)));
  }
  if (F.bigote) { const m = (l) => [...quad([0, 44], [l * 22, 34], [l * 42, 60]), ...quad([l * 42, 60], [l * 16, 62], [0, 53])]; [-1, 1].forEach((l) => out.push(forma(0, m(l), C.pelo, trazo(TINTA_COLOR, 4), 1.07))); }
  // 4. Orejas: placas con grosor pegadas al costado
  const oreja = (l) => { const o = ovalo(0, 6, 15, 25).map(([a, y]) => [l * (88 + Math.max(0, -a) * 0.55 + 3), y, a * 0.95 - 4]), v = o.map(pinta), cen = rota([l, 0, 0])[2], z = rota([l * 88, 0, 0])[2], s = P(union(v.map(([x, y]) => [x, y, 3.2])) + ` ${poli(v)} Z`, TINTA_COLOR, trazo(TINTA_COLOR, 5)) + P(`${poli(v)} Z`, C.pielMed, trazo(C.pielMed, 6)) + (cen > 0.15 ? P(poli([[5, -8], [-3, -12], [-7, 0], [-1, 9], [-5, 17]].map(([a, y]) => pinta([l * 95, 6 + y, a - 4]))), 'none', trazo(C.pielOsc, 4)) : ''); return [z, s]; };
  // 5. Pelo: casquete editorial con volumen, mechones esculpidos, patillas, nuca cubierta y brillo suave
  const { cuerpo: pelo, cubreOrejas } = !pelado ? dibujarPeloFrente(peinado, { rota, pinta, sup, normal, ver, quad, muestrea, pal }) : { cuerpo: '', cubreOrejas: '' };
  const lados = [-1, 1].map(oreja);
  if (peinado === 'calvo') {
    const c = dibujarCalvoFranja({ pinta, sup, normal, pal });
    atras.push(c.atras); out.push(c.delante);
    const [bx, by] = pinta(sup(-16, -98, 1.01));
    if (normal(-16, -98) > 0.65) out.push(P(`M ${n(bx - 16)} ${n(by + 10)} Q ${n(bx - 4)} ${n(by - 8)} ${n(bx + 18)} ${n(by - 6)}`, 'none', `${trazo('#fff', 7)} opacity=".26"`));
  }
  const orejas = peinado === 'capucha' ? [] : lados; orejas.filter(([z]) => z <= -14).forEach(([, s]) => atras.push(s));
  out.push(pelo + (peinado === 'pelusa' ? (() => { const [x, y] = pinta([0, -146, 10]); return P(`M ${n(x - 2)} ${n(y + 4)} c -8 -30 28 -36 28 -14 c 0 12 -18 10 -14 -4`, 'none', trazo(TINTA_COLOR, 11)) + P(`M ${n(x - 2)} ${n(y + 4)} c -8 -30 28 -36 28 -14 c 0 12 -18 10 -14 -4`, 'none', trazo(pal.base, 6)); })() : ''));
  if (peinado === 'capucha') { const { fondo, tela } = capucha(pinta, gira); atras.push(fondo); out.push(tela); }
  // 6. Lentes: montura rígida por delante de la cara, con patillas hasta las orejas
  if (lentes) {
    const zL = 97, rect = (l) => { const v = []; [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([a, b, g0]) => { for (let i = 0; i <= 5; i += 1) { const t = (g0 + i * 18) * G; v.push([l * 37 + a * 13 + Math.cos(t) * 18, -7 + b * 9 + Math.sin(t) * 18]); } }); return v.map(([x, y]) => [x, y, zL - (Math.abs(x) / 68) ** 2 * 26]); };
    const grupo = (l) => { const v = rect(l).map(pinta), [e, f, h] = [[l * 37, -7, zL - 8], [l * 37 + 10, -7, zL - 8 - l * 3], [l * 37, 3, zL - 8]].map(pinta), mat = `matrix(${((f[0] - e[0]) / 10).toFixed(3)} ${((f[1] - e[1]) / 10).toFixed(3)} ${((h[0] - e[0]) / 10).toFixed(3)} ${((h[1] - e[1]) / 10).toFixed(3)} ${n(e[0])} ${n(e[1])})`; return P(`${poli(v)} Z`, reflejo ? '#16206A' : '#8FD3FF', `fill-opacity="${reflejo ? 0.9 : 0.12}" ${trazo(TINTA_COLOR, 5.6)}`) + (reflejo ? `<text transform="${mat}" y="8" font-size="21" fill="#FF7A55" font-family="'Bricolage Grotesque','Archivo',sans-serif" font-weight="800" text-anchor="middle">${reflejo}</text>` : `<g transform="${mat}">${P('M -20 3 L -5 -17', 'none', `${trazo('#fff', 4)} opacity=".5"`)}</g>`); };
    const pata = (l) => P(poli([[l * 67, -14, zL - 26], [l * 84, -12, 50], [l * 94, -8, 4]].map(pinta)), 'none', trazo(TINTA_COLOR, 5.4)), puente = P(poli([[-7, -10, zL], [-3, -16, zL + 2], [3, -16, zL + 2], [7, -10, zL]].map(pinta)), 'none', trazo(TINTA_COLOR, 5.6)), visto = fr > -0.12;
    const cer = orden.at(-1), lej = -cer, piezas = [rota([lej, 0, 0])[2] > -0.35 ? pata(lej) : '', grupo(lej), puente, grupo(cer), rota([cer, 0, 0])[2] > -0.35 ? pata(cer) : ''].join('');
    if (visto) out.push(piezas); else { atras.push(piezas); out.push(rota([cer, 0, 0])[2] > 0.1 ? P(poli([[cer * 88, -11, 34], [cer * 94, -8, 4]].map(pinta)), 'none', trazo(TINTA_COLOR, 5.4)) : ''); }
  }
  orejas.filter(([z]) => z > -14).forEach(([, s]) => out.push(s));
  if (cubreOrejas) out.push(cubreOrejas);
  if (sudor > 0) [[-50, mz(-60, -20, sudor), 0.9], [48, mz(-40, 30, sudor), 1.1], [-42, mz(30, 66, sudor), 0.7]].forEach(([az, y, s]) => { if (normal(az, y) < 0.1) return; const [x, v] = pinta(sup(az, y, 1.07)); out.push(`<g transform="translate(${n(x)} ${n(v)}) scale(${s})">${P('M 0 -14 C 8 -2 9 4 9 8 A 9 9 0 0 1 -9 8 C -9 4 -8 -2 0 -14 Z', '#BFE8FF', 'stroke="#1E2A9C" stroke-width="2"')}</g>`); });
  return atras.join('') + out.join('');
}
// --- Sistema editorial de peinados (19 estilos, volumen 3D coherente en frente, 3/4, perfil y espalda) ---
const normAz = (az) => ((az + 540) % 360) - 180;
const hexRgb = (h) => { const s = String(h || '').replace('#', ''); if (s.length !== 6) return [42, 27, 24]; return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) || 0); };
const mezclaHex = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return '#' + [0, 1, 2].map((i) => Math.round(mz(A[i], B[i], acota(t, [0, 1]))).toString(16).padStart(2, '0')).join(''); };
function peloPaleta(col) {
  const base = col.pelo || '#2A1B18';
  const luz = col.peloLuz || mezclaHex(base, '#FFFFFF', 0.24);
  return {
    base,
    osc: mezclaHex(base, '#0A0912', 0.34),
    prof: mezclaHex(base, '#05040A', 0.54),
    luz,
    brillo: col.peloBrillo || mezclaHex(luz, '#FFF6EA', 0.42),
    fade: mezclaHex(col.pielMed || '#DFA279', base, 0.5),
    fadeMid: mezclaHex(col.pielMed || '#DFA279', base, 0.76),
    rapado: mezclaHex(col.pielMed || '#DFA279', base, 0.66),
    liga: col.liga || col.ropa || '#E8684A',
  };
}
/** Curva cuadrática suave por puntos medios (cerrada o abierta). */
function curva(pts, cerrada = false) {
  if (!pts || pts.length < 2) return '';
  if (pts.length === 2) return `M ${n(pts[0][0])} ${n(pts[0][1])} L ${n(pts[1][0])} ${n(pts[1][1])}${cerrada ? ' Z' : ''}`;
  if (cerrada) {
    const m0 = [(pts.at(-1)[0] + pts[0][0]) / 2, (pts.at(-1)[1] + pts[0][1]) / 2];
    let d = `M ${n(m0[0])} ${n(m0[1])}`;
    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      d += ` Q ${n(p[0])} ${n(p[1])} ${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`;
    }
    return d + ' Z';
  }
  let d = `M ${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const p = pts[i], q = pts[i + 1];
    d += ` Q ${n(p[0])} ${n(p[1])} ${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`;
  }
  const u = pts.at(-1);
  return d + ` L ${n(u[0])} ${n(u[1])}`;
}
/** Línea de nacimiento base (frente despejada, patillas limpias ante la oreja, arco sobre oreja, nuca cubierta). */
function lineaBase(az, { frente = -78, sien = -56, patilla = 12, orejaTop = -24, nuca = 72, entrada = 0, entradaAz = 48 } = {}) {
  const a = Math.abs(normAz(az));
  if (a < 58) return frente + (sien - frente) * (a / 58) ** 1.75 - entrada * Math.exp(-(((a - entradaAz) / 14) ** 2));
  if (a < 71) return mz(sien, -36, (a - 58) / 13);
  if (a < 81) return mz(-36, patilla, (a - 71) / 10);
  if (a < 86) return mz(patilla, orejaTop, (a - 81) / 5);
  if (a < 103) return orejaTop - 3 * Math.sin(((a - 86) / 17) * Math.PI);
  if (a < 126) return mz(orejaTop, nuca, ((a - 103) / 23) ** 0.85);
  return nuca + 8 * Math.sin(((a - 126) / 54) * Math.PI * 0.5);
}
function lineaPeinado(peinado, az) {
  const azs = normAz(az);
  switch (peinado) {
    case 'copete': return lineaBase(az, { frente: -86, sien: -62, patilla: 16, orejaTop: -23, nuca: 70 });
    case 'raya_lado': return lineaBase(az, { frente: -82 - 6 * Math.exp(-(((azs + 30) / 15) ** 2)), sien: -58, patilla: 14, orejaTop: -24, nuca: 72 });
    case 'despeinado': return lineaBase(az, { frente: -78 + 5 * Math.sin(azs * G * 4.5), sien: -54, patilla: 14, orejaTop: -23, nuca: 74 });
    case 'fade': return lineaBase(az, { frente: -86, sien: -70, patilla: 14, orejaTop: -22, nuca: 68 });
    case 'rapado': return lineaBase(az, { frente: -82, sien: -66, patilla: 10, orejaTop: -22, nuca: 66 });
    case 'calvo_lados': return lineaBase(az, { frente: -86, sien: -44, patilla: 14, orejaTop: -20, nuca: 72, entrada: 34, entradaAz: 42 });
    case 'ondulado': return lineaBase(az, { frente: -80 + 4 * Math.cos((azs + 14) * G * 3), sien: -52, patilla: 22, orejaTop: -18, nuca: 78 });
    case 'rizado': return lineaBase(az, { frente: -82 + 4 * Math.cos(azs * G * 5), sien: -54, patilla: 16, orejaTop: -21, nuca: 74 });
    case 'afro': return lineaBase(az, { frente: -84, sien: -60, patilla: 8, orejaTop: -24, nuca: 72 });
    case 'largo': case 'ondas_largo': return lineaBase(az, { frente: -82 + 4 * Math.exp(-(((azs + 14) / 18) ** 2)), sien: -46, patilla: 22, orejaTop: -8, nuca: 84 });
    case 'bob': return lineaBase(az, { frente: -79, sien: -44, patilla: 26, orejaTop: -6, nuca: 80 });
    case 'coleta': case 'mono': return lineaBase(az, { frente: -84, sien: -60, patilla: 14, orejaTop: -24, nuca: 72 });
    case 'coletas': return lineaBase(az, { frente: -80, sien: -54, patilla: 14, orejaTop: -24, nuca: 72 });
    default: return lineaBase(az, { frente: -81 - 4 * Math.cos((azs - 10) * G * 2.5), sien: -56, patilla: 14, orejaTop: -24, nuca: 72 });
  }
}
/** Cinta 3D ahusada: `pts3` en coords de cráneo [x, y, z], ancho en función de t∈[0,1]. */
function cinta3D(pts3, ancho, pinta, { puntaRedonda = false } = {}) {
  const proy = pts3.map(pinta);
  if (proy.length < 2) return { d: '', zAvg: -999, proy };
  const izq = [], der = [];
  for (let i = 0; i < proy.length; i += 1) {
    const t = i / (proy.length - 1);
    const a = proy[Math.max(0, i - 1)], b = proy[Math.min(proy.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w = ancho(t) * proy[i][2];
    izq.push([proy[i][0] + nx * w, proy[i][1] + ny * w]);
    der.push([proy[i][0] - nx * w, proy[i][1] - ny * w]);
  }
  const cont = puntaRedonda ? [...izq, ...der.reverse()] : [izq[0], ...izq.slice(1, -1), proy.at(-1).slice(0, 2), ...der.slice(1, -1).reverse(), der[0]];
  const zAvg = proy.reduce((s, q) => s + q[3], 0) / proy.length;
  return { d: curva(cont, true), zAvg, proy };
}
/** Construye un mechón sobre la superficie del cráneo con relieve k(t) y visibilidad normal. */
function mechonSup(azPts, wFn, { sup, pinta, normal, minVis = -0.1, puntaRedonda = false }) {
  const pts3 = azPts.map(([az, y, k = 1.09]) => sup(az, y, k));
  const vis = azPts.reduce((s, [az, y]) => s + normal(az, y), 0) / azPts.length;
  if (vis < minVis) return null;
  const r = cinta3D(pts3, wFn, pinta, { puntaRedonda });
  return { ...r, vis };
}
/** Envolvente suave polar en pantalla a partir de una nube 3D (para afro y volumen rizado sin bolitas). */
function envolventePolar(nube3, pinta, { nBins = 56, centro3 = [0, -34, 0], modFn = null, vueltas = 2, rota } = {}) {
  const cen = pinta(centro3), bins = Array.from({ length: nBins }, () => ({ r: 0, az: 0 }));
  for (let i = 0; i < nube3.length; i += 1) {
    const p = pinta(nube3[i]), dx = p[0] - cen[0], dy = p[1] - cen[1], r = Math.hypot(dx, dy);
    const ang = ((Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2)), bi = Math.floor(ang / (Math.PI * 2) * nBins) % nBins;
    if (r > bins[bi].r) { bins[bi].r = r; bins[bi].az = nube3[i][3] || 0; }
  }
  const vals = bins.map((b, i) => b.r || bins[(i + 1) % nBins].r || bins[(i + nBins - 1) % nBins].r);
  const pts = vals.map((r0, i) => {
    const ang = (i + 0.5) / nBins * Math.PI * 2;
    const mod = modFn ? modFn(ang, bins[i].az, rota) : 1;
    const r = ((vals[(i + nBins - 1) % nBins] + r0 * 2 + vals[(i + 1) % nBins]) / 4) * mod;
    return [cen[0] + Math.cos(ang) * r, cen[1] + Math.sin(ang) * r];
  });
  return { d: curva(suaviza(pts, vueltas), true), cen };
}
/** Dibuja el casquete + mechones frontales en dos pasadas (un contorno tinta limpio + rellenos independientes sin huecos). */
function dibujarPeloFrente(peinado, { rota, pinta, sup, normal, ver, quad, muestrea, pal }) {
  const linea = (az) => lineaPeinado(peinado, az);
  const sinContornoExterior = peinado === 'afro' || peinado === 'rizado' || peinado === 'ondulado';
  const vol = (az, v) => {
    const a = Math.abs(normAz(az)), azs = normAz(az), top = Math.sin(Math.PI * Math.min(1, v * 0.88)), corona = (1 - v) ** 0.7;
    switch (peinado) {
      case 'rapado': return mz(1.028, 1.036, top);
      case 'fade': return a < 76 || v < 0.42 ? mz(1.055, 1.135, Math.min(1, top * 0.9 + corona * 0.25)) : mz(1.03, 1.045, top);
      case 'copete': {
        const pico = Math.exp(-(((azs - 4) / 58) ** 2)) * Math.exp(-(((v - 0.55) / 0.44) ** 2));
        return mz(1.05, 1.14, top) + 0.14 * pico + 0.045 * corona * (1 - a / 180);
      }
      case 'raya_lado': {
        const ola = Math.exp(-(((azs - 22) / 56) ** 2)) * (1 - v * 0.35);
        const hunde = Math.exp(-(((azs + 30) / 14) ** 2)) * 0.035;
        return mz(1.055, 1.135, top) + 0.095 * ola - hunde;
      }
      case 'despeinado': return mz(1.075, 1.17, top) + 0.05 * (Math.cos(azs * G * 3.5) * 0.5 + 0.5) * (1 - v * 0.5);
      case 'ondulado': return mz(1.09, 1.19, top) + 0.042 * Math.sin(azs * G * 4 + v * 2.2) * v;
      case 'rizado': return mz(1.12, 1.21, top) + 0.035 * Math.sin(azs * G * 6 + v * 3);
      case 'afro': return mz(1.09, 1.14, top);
      case 'calvo_lados': return mz(1.035, 1.06, top);
      case 'bob': return mz(1.095, 1.165, top) + 0.035 * Math.sin(v * Math.PI * 0.85) * (a > 50 ? 1 : 0.28);
      case 'largo': return mz(1.085, 1.15, top);
      case 'ondas_largo': return mz(1.095, 1.175, top) + 0.03 * Math.sin(azs * G * 3.5);
      case 'coleta': case 'mono': return mz(1.055, 1.098, top);
      case 'coletas': return mz(1.065, 1.115, top);
      default: return mz(1.075, 1.15, top) + 0.035 * Math.exp(-(((azs - 8) / 50) ** 2)) * corona;
    }
  };
  const NA = 88, NY = 18;
  const rej = Array.from({ length: NA + 1 }, (_, i) => {
    const az = i * 360 / NA, l = linea(az);
    return Array.from({ length: NY + 1 }, (_, j) => {
      const v = (j / NY) ** 1.55;
      return pinta(sup(az, mz(-146, l, v), vol(az, v)));
    });
  });
  let d = '';
  for (let i = 0; i < NA; i += 1) for (let j = 0; j < NY; j += 1) {
    const q = [rej[i][j], rej[i + 1][j], rej[i + 1][j + 1], rej[i][j + 1]];
    const ar = q.reduce((s, p, k) => { const m = q[(k + 1) % 4]; return s + p[0] * m[1] - m[0] * p[1]; }, 0);
    if (ar > 0.2) d += `${poli(q)} Z `;
  }
  const colorBase = peinado === 'rapado' ? pal.rapado : pal.base;
  const extras = []; // mechones que se funden con la silueta principal (se rellenan por separado para evitar huecos!)
  const detalles = []; // brillos, sombras internas y líneas de dirección
  const cubreOreja = []; // cortinas laterales que caen por delante de la oreja
  const sheen = (ptsAzY, wMax, k = 1.15, op = 0.56, color = pal.brillo) => {
    const vis = ptsAzY.reduce((s, [az, y]) => s + normal(az, y), 0) / ptsAzY.length;
    if (vis < 0.08) return;
    const r = cinta3D(ptsAzY.map(([az, y, ek]) => sup(az, y, ek || k)), (t) => wMax * Math.sin(t * Math.PI) ** 0.72, pinta, { puntaRedonda: true });
    if (r.d) detalles.push(P(r.d, color, `opacity="${op}"`));
  };
  const trazoSup = (ptsAzY, w, color = pal.prof, k = 1.14, op = 0.65, minVis = 0.12) => {
    const v = ptsAzY.filter(([az, y]) => normal(az, y) > minVis).map(([az, y, ek]) => pinta(sup(az, y, ek || k)));
    if (v.length > 1) detalles.push(P(curva(v), 'none', `${trazo(color, w)} opacity="${op}"`));
  };
  const trazoFrenteBorde = (minAbsAz = 0, maxAbsAz = 78) => {
    // Dibuja contorno fino en la línea frontal sin cruzar el flequillo ni costurar el halo trasero.
    const tramos = minAbsAz > 0 ? [[-maxAbsAz, -minAbsAz], [minAbsAz, maxAbsAz]] : [[-maxAbsAz, maxAbsAz]];
    tramos.forEach(([a0, a1]) => {
      const pts = [];
      for (let i = a0; i <= a1; i += 4) {
        const y = linea(i);
        if (normal(i, y) > 0.08) pts.push(pinta(sup(i, y, vol(i, 1))));
      }
      if (pts.length > 2) detalles.unshift(P(curva(pts), 'none', trazo(TINTA_COLOR, TINTA * 1.45)));
    });
  };
  const sombraNuca = (w = 6, op = 0.22) => {
    const pts = Array.from({ length: 15 }, (_, i) => [116 + i * 128 / 14, 58 + 14 * Math.sin(i / 14 * Math.PI)]);
    trazoSup(pts, w, pal.prof, 1.07, op, 0.1);
  };
  const agregaMechon = (azPts, wFn, { k = 1.12, minVis = -0.1, conBorde = false, puntaRedonda = false } = {}) => {
    const m = mechonSup(azPts.map((p) => (p.length === 3 ? p : [p[0], p[1], k])), wFn, { sup, pinta, normal, minVis, puntaRedonda });
    if (!m) return;
    extras.push(m.d);
    if (conBorde) detalles.push(P(m.d, 'none', `${trazo(TINTA_COLOR, 2.8)} opacity="0.28"`));
  };
  const bandaFade = (yTop = -44, op = 0.92) => {
    const hazBanda = (yA, color, alpha) => {
      const NAf = 64, NYf = 6, rejF = Array.from({ length: NAf + 1 }, (_, i) => {
        const az = i * 360 / NAf, a = Math.abs(normAz(az)), l = linea(az);
        const y0 = a < 58 ? l : a < 76 ? mz(l, yA, (a - 58) / 18) : a < 105 ? yA : mz(yA, yA + 18, acota((a - 105) / 38, [0, 1]));
        return Array.from({ length: NYf + 1 }, (_, j) => pinta(sup(az, mz(y0, l, j / NYf), mz(1.036, 1.048, j / NYf))));
      });
      let df = '';
      for (let i = 0; i < NAf; i += 1) for (let j = 0; j < NYf; j += 1) {
        const a = Math.abs(normAz(i * 360 / NAf)); if (a < 58) continue;
        const q = [rejF[i][j], rejF[i + 1][j], rejF[i + 1][j + 1], rejF[i][j + 1]];
        const ar = q.reduce((s, p, k) => { const m = q[(k + 1) % 4]; return s + p[0] * m[1] - m[0] * p[1]; }, 0);
        if (ar > 0.2) df += `${poli(q)} Z `;
      }
      if (df) detalles.push(P(df, color, `opacity="${alpha}"`));
    };
    hazBanda(yTop - 16, pal.fadeMid, op * 0.85);
    hazBanda(yTop, pal.fade, op);
  };

  switch (peinado) {
    case 'copete': {
      // Fade lateral degradado en 2 pasos + copete ancho y esculpido en 3D.
      bandaFade(-32, 0.92);
      const crestaBase = [
        [[-46, -88, 1.15], [-38, -124, 1.25], [-12, -144, 1.27], [18, -138, 1.18]],
        [[-18, -82, 1.19], [-6, -126, 1.32], [20, -142, 1.28], [48, -126, 1.16]],
        [[18, -78, 1.15], [34, -114, 1.26], [54, -122, 1.2], [64, -100, 1.11]],
      ];
      crestaBase.forEach((p, idx) => agregaMechon(p, (t) => [24, 28, 22][idx] * (0.45 + 0.72 * Math.sin(t * Math.PI * 0.88)), { minVis: -0.35 }));
      // Gran ola frontal ancha, ligeramente ladeada (editorial de frente, 3/4 y perfil!).
      const ola = cinta3D([[4, -84, 86], [10, -126, 98], [16, -150, 72], [10, -160, 20], [2, -148, -46], [0, -126, -88]], (t) => 52 * Math.sin(t * Math.PI * 0.9 + 0.18) + 8 * (1 - t), pinta, { puntaRedonda: true });
      if (ola.d) extras.push(ola.d);
      const brilhoOla = cinta3D([[-26, -118, 92], [-2, -142, 82], [24, -146, 56], [36, -132, 24]], (t) => 9 * Math.sin(t * Math.PI), pinta, { puntaRedonda: true });
      if (brilhoOla.d) detalles.push(P(brilhoOla.d, pal.brillo, 'opacity="0.46"'));
      sheen([[14, -134, 1.29], [38, -122, 1.24], [60, -102, 1.16]], 7.5, 1.24, 0.36);
      trazoSup([[-8, -90, 1.25], [6, -126, 1.33], [18, -142, 1.29]], 3.2, pal.prof, 1.34, 0.42, -0.1);
      trazoSup([[22, -84, 1.2], [34, -116, 1.28], [48, -126, 1.22]], 2.8, pal.prof, 1.29, 0.38, -0.1);
      sombraNuca();
      break;
    }
    case 'raya_lado': {
      // Raya lateral limpia en az ≈ -30° con gran ola asimétrica hacia la derecha.
      agregaMechon([[-28, -100, 1.12], [-4, -90, 1.15], [22, -74, 1.14], [50, -64, 1.11]], (t) => 19 * (1 - 0.55 * t) + 5 * Math.sin(t * Math.PI), { minVis: -0.08 });
      agregaMechon([[-26, -118, 1.14], [8, -108, 1.18], [38, -86, 1.16], [62, -66, 1.12]], (t) => 16 * (1 - 0.45 * t) + 4 * Math.sin(t * Math.PI), { minVis: -0.08 });
      agregaMechon([[-36, -100, 1.1], [-52, -82, 1.1], [-64, -60, 1.08]], (t) => 12 * (1 - 0.5 * t), { minVis: -0.08 });
      trazoSup([[-30, -138, 1.13], [-28, -108, 1.12], [-30, -82, 1.1]], 3.4, pal.prof, 1.13, 0.72, -0.05);
      trazoSup([[-24, -96, 1.16], [14, -82, 1.17], [46, -68, 1.14]], 2.8, pal.prof, 1.17, 0.42);
      sheen([[-18, -118, 1.2], [18, -116, 1.21], [48, -98, 1.16]], 9.5, 1.2, 0.5);
      sheen([[-50, -108, 1.14], [-38, -100, 1.14]], 4.8, 1.14, 0.34);
      trazoSup([[148, -116, 1.12], [162, -52, 1.09], [166, 12, 1.07]], 3.0, pal.luz, 1.12, 0.3, 0.08);
      sombraNuca();
      break;
    }
    case 'despeinado': {
      // Mechones editoriales dinámicos que rompen la silueta superior + flequillo texturizado.
      const flecos = [
        [[-52, -96, 1.12], [-44, -74, 1.13], [-32, -58, 1.11]],
        [[-22, -104, 1.15], [-10, -78, 1.15], [4, -60, 1.12]],
        [[10, -106, 1.15], [24, -80, 1.15], [40, -64, 1.11]],
        [[36, -98, 1.13], [50, -76, 1.13], [62, -58, 1.1]],
      ];
      flecos.forEach((p, i) => agregaMechon(p, (t) => (i % 2 ? 15 : 13) * (1 - 0.85 * t ** 1.25), { minVis: -0.1 }));
      const picos = [
        [[0, -138, 18], [-16, -158, 22], [-34, -166, 20]],
        [[0, -138, 14], [22, -162, 18], [46, -168, 12]],
        [[-18, -134, -14], [-42, -156, -22], [-66, -150, -32]],
        [[18, -132, -18], [44, -150, -28], [68, -142, -40]],
        [[0, -124, -68], [0, -140, -110], [0, -124, -128]],
        [[-18, -96, -84], [-26, -88, -114], [-18, -62, -122]],
        [[18, -96, -84], [26, -88, -114], [18, -62, -122]],
      ];
      picos.forEach((p, i) => {
        const r = cinta3D(p, (t) => (i < 4 ? 19 : 15) * (1 - 0.86 * t ** 1.15), pinta);
        if (r.d) extras.push(r.d);
      });
      sheen([[-34, -116, 1.21], [0, -124, 1.23], [32, -114, 1.19]], 8.5, 1.22, 0.48);
      trazoSup([[-24, -104, 1.17], [-8, -80, 1.16], [4, -62, 1.13]], 2.8, pal.prof, 1.17, 0.42);
      trazoSup([[12, -104, 1.17], [28, -80, 1.16], [40, -64, 1.12]], 2.8, pal.prof, 1.17, 0.42);
      trazoSup([[156, -114, 1.17], [170, -48, 1.12], [166, 20, 1.09]], 3.2, pal.luz, 1.15, 0.3, 0.08);
      sombraNuca();
      break;
    }
    case 'fade': {
      // Rapado lateral degradado en 2 pasos + arriba corto texturizado con esquina marcada.
      bandaFade(-54, 0.94);
      sheen([[-32, -112, 1.16], [0, -122, 1.18], [32, -110, 1.15]], 9, 1.17, 0.48);
      [[-28, -90], [-10, -84], [12, -86], [30, -90]].forEach(([az, y]) => agregaMechon([[az, y - 14, 1.12], [az + 3, y + 6, 1.11]], (t) => 9.5 * (1 - 0.72 * t), { minVis: 0.02 }));
      trazoSup([[-56, -68, 1.08], [-44, -84, 1.11], [-18, -88, 1.11]], 2.6, pal.prof, 1.11, 0.4);
      trazoSup([[18, -88, 1.11], [44, -84, 1.11], [56, -68, 1.08]], 2.6, pal.prof, 1.11, 0.4);
      sombraNuca(5, 0.2);
      break;
    }
    case 'rapado': {
      sheen([[-28, -114, 1.06], [0, -122, 1.07], [28, -112, 1.06]], 11, 1.065, 0.28, pal.luz);
      const pts = [[-40, -98], [-16, -108], [12, -106], [36, -96], [140, -94], [180, -88], [-140, -94]];
      pts.forEach(([az, y]) => trazoSup([[az, y, 1.045], [az + 4, y + 10, 1.045]], 2.4, pal.osc, 1.045, 0.22, 0.15));
      break;
    }
    case 'calvo_lados': {
      // Entradas maduras M-shape pronunciadas + coronilla despejada y peinado lateral sutil.
      sheen([[-28, -116, 1.065], [0, -124, 1.07], [28, -114, 1.065]], 10, 1.07, 0.34, '#fff');
      [-1, 1].forEach((l) => {
        trazoSup([[l * 52, -78, 1.075], [l * 74, -68, 1.075], [l * 96, -54, 1.075]], 3.2, pal.luz, 1.08, 0.42, 0.05);
        trazoSup([[l * 60, -60, 1.075], [l * 84, -46, 1.075], [l * 112, -26, 1.075]], 3.0, pal.prof, 1.08, 0.3, 0.05);
      });
      trazoSup([[144, -96, 1.075], [160, -34, 1.07], [166, 28, 1.06]], 3.0, pal.luz, 1.08, 0.32, 0.08);
      sombraNuca();
      break;
    }
    case 'ondulado': {
      // Ondas medias fluidas con raya natural y flequillo curvo en S (sin línea rígida sobre la frente).
      trazoFrenteBorde(56, 78);
      agregaMechon([[-18, -106, 1.16], [-36, -86, 1.18], [-56, -64, 1.16], [-68, -42, 1.13]], (t) => 20 * (0.65 + 0.5 * Math.sin(t * Math.PI)), { minVis: -0.1, puntaRedonda: true });
      agregaMechon([[-16, -108, 1.17], [10, -88, 1.19], [36, -70, 1.17], [58, -50, 1.14]], (t) => 22 * (0.65 + 0.48 * Math.sin(t * Math.PI)), { minVis: -0.1, puntaRedonda: true });
      agregaMechon([[4, -122, 1.19], [36, -106, 1.21], [62, -76, 1.18], [76, -42, 1.14]], (t) => 18 * (0.55 + 0.5 * Math.sin(t * Math.PI)), { minVis: -0.05, puntaRedonda: true });
      trazoSup([[-18, -138, 1.2], [-18, -108, 1.18], [-20, -86, 1.16]], 3.4, pal.prof, 1.2, 0.62);
      trazoSup([[-14, -98, 1.2], [16, -82, 1.21], [44, -66, 1.18]], 3.0, pal.prof, 1.21, 0.42);
      trazoSup([[-20, -96, 1.19], [-44, -76, 1.18], [-62, -52, 1.15]], 2.8, pal.prof, 1.19, 0.36);
      // Borde inferior sutil de los mechones de onda para que se lean suaves sobre la piel.
      [[[-54, -72], [-34, -76], [-18, -82]], [[-12, -80], [16, -70], [44, -60]]].forEach((pts) => {
        const v = pts.filter(([az, y]) => normal(az, y) > 0.1).map(([az, y]) => pinta(sup(az, y, 1.14)));
        if (v.length > 2) detalles.push(P(curva(v), 'none', trazo(TINTA_COLOR, 4.2)));
      });
      sheen([[-48, -110, 1.22], [-12, -124, 1.23], [28, -116, 1.22], [56, -98, 1.19]], 9, 1.22, 0.52);
      trazoSup([[144, -116, 1.2], [156, -68, 1.18], [148, -16, 1.16], [158, 32, 1.13]], 3.4, pal.luz, 1.2, 0.34, 0.08);
      trazoSup([[206, -114, 1.2], [194, -64, 1.18], [202, -12, 1.16], [192, 34, 1.13]], 3.4, pal.luz, 1.2, 0.32, 0.08);
      sombraNuca();
      break;
    }
    case 'rizado': {
      // Rizos integrados en una silueta orgánica (cero bolitas, cero banda dura sobre el flequillo).
      trazoFrenteBorde(58, 78);
      const flecos = [
        [[-54, -92, 1.16], [-46, -70, 1.17], [-34, -58, 1.15]],
        [[-26, -98, 1.18], [-16, -74, 1.19], [-2, -64, 1.16]],
        [[4, -98, 1.19], [16, -74, 1.19], [28, -62, 1.16]],
        [[30, -94, 1.17], [44, -72, 1.17], [54, -56, 1.15]],
      ];
      flecos.forEach((p) => {
        const m = mechonSup(p, (t) => 14 * Math.sin(t * Math.PI * 0.85 + 0.25), { sup, pinta, normal, minVis: -0.05, puntaRedonda: true });
        if (m) {
          extras.push(m.d);
          // Solo borde suave en la punta inferior que descansa en la frente.
          const tip = pinta(sup(p[2][0], p[2][1] + 5, 1.13));
          if (normal(p[2][0], p[2][1]) > 0.1) detalles.push(P(`M ${n(tip[0] - 10)} ${n(tip[1] - 4)} Q ${n(tip[0])} ${n(tip[1] + 3)} ${n(tip[0] + 10)} ${n(tip[1] - 5)}`, 'none', `${trazo(TINTA_COLOR, 4.0)} opacity="0.82"`));
        }
      });
      const rizos = [
        [-42, -118, 14], [-8, -126, 16], [28, -118, 14],
        [-64, -94, 12], [62, -92, 12],
        [124, -102, 15], [164, -108, 16], [206, -104, 15], [238, -94, 13],
        [142, -50, 14], [182, -54, 16], [220, -48, 13],
        [158, 8, 12], [200, 10, 13],
      ];
      rizos.forEach(([az, y, r], i) => {
        if (normal(az, y) < 0.16) return;
        const [x, py, k] = pinta(sup(az, y, 1.21)), rr = r * k;
        const esLuz = i < 3 || i % 2 === 1;
        const col = esLuz ? (i < 3 ? pal.brillo : pal.luz) : pal.prof;
        const op = i < 3 ? 0.42 : esLuz ? 0.34 : 0.3;
        detalles.push(P(`M ${n(x - rr * 0.68)} ${n(py + rr * 0.16)} C ${n(x - rr * 0.48)} ${n(py - rr * 0.8)} ${n(x + rr * 0.72)} ${n(py - rr * 0.6)} ${n(x + rr * 0.52)} ${n(py + rr * 0.26)}`, 'none', `${trazo(col, 3.3)} opacity="${op}"`));
      });
      sheen([[-34, -120, 1.24], [0, -130, 1.25], [34, -118, 1.23]], 8.5, 1.24, 0.42);
      sombraNuca();
      break;
    }
    case 'afro': {
      // Halo principal en melena.atras; aquí solo borde frontal + textura curva sutil (cero costura interior).
      trazoFrenteBorde();
      const rizosA = [[-40, -110, 14], [0, -124, 16], [40, -110, 14], [-62, -88, 12], [62, -88, 12], [136, -98, 15], [180, -104, 16], [224, -98, 15], [156, -42, 15], [204, -42, 15], [180, 16, 14]];
      rizosA.forEach(([az, y, r], i) => {
        if (normal(az, y) < 0.2) return;
        const [x, py, k] = pinta(sup(az, y, 1.15)), rr = r * k;
        const col = i < 3 ? pal.luz : pal.prof;
        detalles.push(P(`M ${n(x - rr * 0.68)} ${n(py + rr * 0.2)} Q ${n(x)} ${n(py - rr * 0.72)} ${n(x + rr * 0.68)} ${n(py + rr * 0.18)}`, 'none', `${trazo(col, 3.2)} opacity="${i < 3 ? 0.34 : 0.3}"`));
      });
      sheen([[-38, -118, 1.16], [-2, -130, 1.17], [36, -116, 1.15]], 8, 1.16, 0.38);
      break;
    }
    case 'largo':
    case 'ondas_largo': {
      const ondas = peinado === 'ondas_largo';
      agregaMechon([[-16, -106, 1.14], [-40, -82, 1.16], [-64, -52, 1.14]], (t) => 19 * (0.65 + 0.45 * Math.sin(t * Math.PI)), { minVis: -0.1 });
      agregaMechon([[-12, -108, 1.15], [16, -84, 1.17], [46, -60, 1.16], [62, -44, 1.13]], (t) => 20 * (0.62 + 0.45 * Math.sin(t * Math.PI)), { minVis: -0.1 });
      trazoSup([[-14, -142, 1.16], [-14, -106, 1.15], [-14, -76, 1.13]], 3.4, pal.prof, 1.16, 0.68);
      sheen([[-48, -106, 1.18], [-12, -120, 1.19], [28, -114, 1.19], [58, -96, 1.16]], 9.5, 1.19, 0.54);
      // Cortinas laterales más anchas que cubren la oreja y funden con la melena trasera.
      const cort = [];
      [-1, 1].forEach((l) => {
        if (normal(l * 78, 16) < -0.12) return;
        const dxW = ondas ? 7 : 0;
        const pts3 = [
          [l * 68, -94, 52], [l * 88, -42, 24], [l * (94 + dxW), 14, -4],
          [l * (90 - dxW * 0.5), 72, -10], [l * (98 + dxW * 0.7), 128, -14], [l * 88, 174, -18],
        ];
        const r = cinta3D(pts3, (t) => (ondas ? 38 : 36) * (0.76 + 0.28 * Math.sin(t * Math.PI * 0.8)) * (1 - 0.5 * t ** 2.6), pinta);
        if (r.d) cort.push(r.d);
      });
      if (cort.length) {
        cubreOreja.push(cort.map((cd) => P(cd, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 1.9))).join(''));
        cubreOreja.push(cort.map((cd) => P(cd, pal.base, trazo(pal.base, 1.2))).join(''));
        [-1, 1].forEach((l) => {
          if (normal(l * 82, 28) < 0.05) return;
          const v = [[l * 84, -36, 22], [l * (93 + (ondas ? 6 : 0)), 34, -2], [l * 90, 118, -10]].map(pinta);
          cubreOreja.push(P(curva(v), 'none', `${trazo(pal.luz, 3.8)} opacity="0.38"`));
        });
      }
      break;
    }
    case 'bob': {
      // Media melena editorial ceñida que cubre la oreja y curva bajo la mandíbula.
      agregaMechon([[-20, -106, 1.15], [-44, -80, 1.16], [-66, -50, 1.14]], (t) => 19 * (0.68 + 0.4 * Math.sin(t * Math.PI)), { minVis: -0.1 });
      agregaMechon([[-16, -108, 1.16], [16, -82, 1.17], [48, -60, 1.15]], (t) => 20 * (0.68 + 0.4 * Math.sin(t * Math.PI)), { minVis: -0.1 });
      trazoSup([[-18, -142, 1.17], [-18, -106, 1.15], [-18, -76, 1.13]], 3.2, pal.prof, 1.17, 0.65);
      sheen([[-50, -102, 1.2], [-12, -118, 1.22], [30, -112, 1.21], [58, -94, 1.18]], 10, 1.21, 0.54);
      const cort = [];
      [-1, 1].forEach((l) => {
        if (normal(l * 80, 12) < -0.12) return;
        const pts3 = [
          [l * 68, -96, 48], [l * 88, -42, 18], [l * 94, 14, -8], [l * 88, 60, -4], [l * 66, 84, 14],
        ];
        const r = cinta3D(pts3, (t) => 36 * (0.76 + 0.28 * Math.sin(t * Math.PI * 0.9)) * (1 - 0.52 * t ** 2.6), pinta);
        if (r.d) cort.push(r.d);
      });
      if (cort.length) {
        cubreOreja.push(cort.map((cd) => P(cd, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 1.9))).join(''));
        cubreOreja.push(cort.map((cd) => P(cd, pal.base, trazo(pal.base, 1.2))).join(''));
        [-1, 1].forEach((l) => {
          if (normal(l * 84, 18) < 0.08) return;
          const v = [[l * 88, -28, 18], [l * 94, 22, -4], [l * 78, 68, 10]].map(pinta);
          cubreOreja.push(P(curva(v), 'none', `${trazo(pal.luz, 4.0)} opacity="0.4"`));
        });
      }
      break;
    }
    case 'coleta':
    case 'mono': {
      [-1, 1].forEach((l) => {
        agregaMechon([[l * 58, -72, 1.09], [l * 72, -46, 1.09], [l * 76, -12, 1.08]], (t) => 9.5 * (1 - 0.72 * t), { minVis: 0.04 });
        trazoSup([[l * 44, -98, 1.1], [l * 98, -94, 1.1], [l * 158, peinado === 'mono' ? -106 : -48, 1.09]], 3.0, pal.luz, 1.1, 0.34, 0.04);
      });
      agregaMechon([[-20, -96, 1.1], [6, -84, 1.11], [34, -74, 1.1]], (t) => 11 * (1 - 0.78 * t), { minVis: 0.05 });
      sheen([[-40, -112, 1.12], [0, -122, 1.13], [40, -112, 1.12]], 9, 1.125, 0.48);
      sombraNuca();
      break;
    }
    case 'coletas': {
      agregaMechon([[0, -106, 1.12], [-28, -86, 1.13], [-54, -64, 1.11]], (t) => 16 * (0.65 + 0.4 * Math.sin(t * Math.PI)), { minVis: -0.05 });
      agregaMechon([[0, -106, 1.12], [28, -86, 1.13], [54, -64, 1.11]], (t) => 16 * (0.65 + 0.4 * Math.sin(t * Math.PI)), { minVis: -0.05 });
      trazoSup([[0, -142, 1.13], [0, -106, 1.12], [0, -82, 1.11]], 3.2, pal.prof, 1.13, 0.65);
      sheen([[-44, -104, 1.14], [0, -118, 1.15], [44, -104, 1.14]], 8.5, 1.145, 0.52);
      sombraNuca();
      break;
    }
    default: {
      // `corto` renovado: volumen arriba, flequillo lateral ligero, patillas perfiladas y brillo curvo.
      agregaMechon([[-44, -98, 1.13], [-18, -80, 1.15], [10, -68, 1.14]], (t) => 17 * (0.55 + 0.6 * Math.sin(t * Math.PI * 0.85)) * (1 - 0.5 * t ** 2), { minVis: -0.08 });
      agregaMechon([[6, -102, 1.14], [34, -82, 1.15], [56, -64, 1.12]], (t) => 15 * (0.5 + 0.55 * Math.sin(t * Math.PI * 0.85)) * (1 - 0.58 * t ** 2), { minVis: -0.08 });
      trazoSup([[-24, -104, 1.15], [6, -82, 1.16], [28, -70, 1.14]], 2.8, pal.prof, 1.16, 0.44);
      sheen([[-36, -114, 1.18], [0, -126, 1.2], [38, -114, 1.17]], 10, 1.19, 0.56);
      trazoSup([[148, -114, 1.15], [160, -56, 1.12], [162, 14, 1.1]], 3.2, pal.luz, 1.14, 0.32, 0.08);
      trazoSup([[208, -112, 1.15], [198, -56, 1.12], [196, 14, 1.1]], 3.2, pal.luz, 1.14, 0.3, 0.08);
      sombraNuca();
      break;
    }
  }
  // Dos pasadas SIN concatenar en un solo path (evita huecos por fill-rule nonzero cuando un mechón se solapa con el casquete!).
  const inkShell = sinContornoExterior ? '' : P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2));
  const inkExtras = sinContornoExterior ? '' : extras.map((ed) => P(ed, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2))).join('');
  const fillShell = P(d, colorBase, trazo(colorBase, 1.4));
  const fillExtras = extras.map((ed) => P(ed, colorBase, trazo(colorBase, 1.2))).join('');
  return { cuerpo: inkShell + inkExtras + fillShell + fillExtras + detalles.join(''), cubreOrejas: cubreOreja.join('') };
}
/** Herradura clásica de cabello lateral/trasero para `calvo` (sin bolitas sueltas). */
function dibujarCalvoFranja({ pinta, sup, normal, pal }) {
  const NA = 44, NY = 10, rej = Array.from({ length: NA + 1 }, (_, i) => {
    const az = 78 + i * 204 / NA, a = Math.abs(normAz(az));
    const yTop = a < 105 ? mz(6, -24, ((a - 78) / 27) ** 0.85) : mz(-24, -10, Math.sin(((a - 105) / 75) * Math.PI * 0.5));
    const yBot = a < 90 ? mz(26, -8, (a - 78) / 12) : a < 105 ? -10 : mz(-10, 68, acota((a - 105) / 30, [0, 1]) ** 0.85);
    return Array.from({ length: NY + 1 }, (_, j) => pinta(sup(az, mz(yTop, yBot, j / NY), mz(1.045, 1.072, Math.sin(Math.PI * j / NY)))));
  });
  let dAt = '', dDe = '';
  for (let i = 0; i < NA; i += 1) for (let j = 0; j < NY; j += 1) {
    const q = [rej[i][j], rej[i + 1][j], rej[i + 1][j + 1], rej[i][j + 1]];
    const ar = q.reduce((s, p, k) => { const m = q[(k + 1) % 4]; return s + p[0] * m[1] - m[0] * p[1]; }, 0);
    if (ar <= 0.2) continue;
    const z = (q[0][3] + q[1][3] + q[2][3] + q[3][3]) / 4;
    if (z > -12) dDe += `${poli(q)} Z `; else dAt += `${poli(q)} Z `;
  }
  const pintaBand = (d) => (d ? P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 1.9)) + P(d, pal.base, trazo(pal.base, 1.3)) : '');
  const brillo = [122, 180, 238].filter((az) => normal(az, 10) > 0.12).map((az) => {
    const v = [[az, -8], [az + 5, 28]].map(([a, y]) => pinta(sup(a, y, 1.08)));
    return P(curva(v), 'none', `${trazo(pal.luz, 3.2)} opacity="0.38"`);
  }).join('');
  return { atras: pintaBand(dAt), delante: pintaBand(dDe) + brillo };
}
/** Capucha: campana de tela con abertura ovalada; el interior oscuro queda detrás de la cara. */
function capucha(pinta, gira) {
  const pt = (az, y) => { const k = y < -30 ? Math.sqrt(Math.max(0, 1 - ((-30 - y) / 150) ** 2)) : 1 - 0.3 * ((y + 30) / 160) ** 2, c = Math.cos(az * G); return pinta([Math.sin(az * G) * 122 * k, y, c * (c > 0 ? 116 : 136) * k - (y > 60 ? (y - 60) * 0.1 : 0)]); };
  const A = 54, NA = 60, NY = 16; let todo = ''; const cara = [], sombra = [], filo = [];
  for (let i = 0; i < NA; i += 1) for (const tr of [0, 1]) for (let j = 0; j < NY; j += 1) {
    const col = (az0) => { const az = ((az0 + 540) % 360) - 180, h = Math.abs(az) < A ? 98 * Math.sqrt(1 - (az / A) ** 2) : 0, [y0, y1] = tr ? [-10 + h * 0.98, 132] : [-180, -10 - h]; return [j, j + 1].map((q) => pt(az, tr ? mz(y0, y1 + 26 * Math.abs(Math.cos(az * G)) ** 2, q / NY) : mz(y0, y1, (q / NY) ** 1.6))); };
    // Las columnas van de borde a borde de la abertura para que su contorno no tenga dientes.
    const az = (k) => (k <= 20 ? -A * Math.cos(k * Math.PI / 20) : A + (k - 20) * (360 - 2 * A) / 40), [a, d] = col(az(i)), [b, c] = col(az(i + 1) - (i === NA - 1 ? 1e-6 : 0)), q = [a, b, c, d];
    const ar = q.reduce((s, p, k) => { const m = q[(k + 1) % 4]; return s + p[0] * m[1] - m[0] * p[1]; }, 0), t = `${poli(q)} Z `; todo += t; if (ar <= 0.2) continue;
    cara.push(t); const m = (((az(i) + az(i + 1)) / 2 + gira + 540) % 360 + 360) % 360 - 180, giro = m < -90 ? m + 180 : m > 90 ? m - 180 : m; if (giro < -38) sombra.push(t); if (giro > 58 && (tr ? j < 9 : j > 2)) filo.push(t);
  }
  const f = cara.join('');
  return { fondo: P(todo, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(todo, '#0A0B16', trazo('#0A0B16', 1.5)), tela: P(f, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 1.7)) + P(f, C.ropa, trazo(C.ropa, 1.4)) + P(sombra.join(''), C.ropaOsc, trazo(C.ropaOsc, 1.4)) + (F.contraluz ? P(filo.join(''), F.contraluz, `${trazo(F.contraluz, 1)} opacity=".55"`) : '') };
}
/** Pelo trasero y volúmenes esculpidos (melena, ondas, bob, coleta, coletas, moño, afro, rizado). */
function melena(gira, cabecea = 0) {
  const peinado = F.peinado || 'corto', pal = peloPaleta(C);
  const suelto = peinado === 'largo' || peinado === 'ondas_largo' || peinado === 'coletas' || peinado === 'coleta' || peinado === 'bob';
  const { pinta, rota } = craneo(gira, cabecea * (suelto ? 0.25 : 1));
  const at = [], de = [];
  const ponEn = (svg, z, corte = 0) => (z > corte ? de : at).push(svg);
  const kF = Math.abs(Math.cos(gira * G));
  const nubeEsfera = (rx, ry, rz, cy, yMin, yMax) => {
    const out = [];
    for (let y = yMin; y <= yMax; y += 16) {
      const u = acota((y - cy) / ry, [-0.99, 0.99]), r = Math.sqrt(1 - u * u);
      for (let a = 0; a < 360; a += 18) out.push([Math.sin(a * G) * rx * r, y, Math.cos(a * G) * rz * r, a]);
    }
    return out;
  };
  if (peinado === 'afro') {
    const n3 = nubeEsfera(136, 134, 134, -58, -190, 48);
    const { d, cen } = envolventePolar(n3, pinta, {
      nBins: 56, centro3: [0, -56, -8], vueltas: 2, rota,
      modFn: (ang, az0) => 1 + 0.042 * Math.sin((ang * 14) + (az0 * G * 2)),
    });
    const r = 92;
    const svg = P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(d, pal.base)
      + P(`M ${n(cen[0] - r * 0.65)} ${n(cen[1] - r * 0.72)} Q ${n(cen[0] - r * 0.05)} ${n(cen[1] - r * 1.18)} ${n(cen[0] + r * 0.62)} ${n(cen[1] - r * 0.78)}`, 'none', `${trazo(pal.brillo, 11)} opacity="0.34"`)
      + P(`M ${n(cen[0] - r * 0.85)} ${n(cen[1] + r * 0.35)} Q ${n(cen[0])} ${n(cen[1] + r * 1.05)} ${n(cen[0] + r * 0.85)} ${n(cen[1] + r * 0.35)}`, 'none', `${trazo(pal.prof, 14)} opacity="0.36"`);
    at.push(svg);
    if (Math.cos(gira * G) < -0.55) {
      const m = [-46, 0, 46].map((dx) => P(`M ${n(cen[0] + dx - 16)} ${n(cen[1] - 28)} Q ${n(cen[0] + dx)} ${n(cen[1] - 50)} ${n(cen[0] + dx + 16)} ${n(cen[1] - 28)}`, 'none', `${trazo(pal.prof, 4)} opacity="0.45"`)).join('');
      de.push(m);
    }
  } else if (peinado === 'rizado') {
    const n3 = nubeEsfera(116, 112, 118, -56, -166, 48);
    const { d, cen } = envolventePolar(n3, pinta, {
      nBins: 48, centro3: [0, -56, -6], vueltas: 2, rota,
      modFn: (ang, az0) => 1 + 0.068 * Math.sin(ang * 11 + az0 * G * 2.2),
    });
    at.push(P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(d, pal.base) + P(`M ${n(cen[0] - 58)} ${n(cen[1] - 78)} Q ${n(cen[0])} ${n(cen[1] - 118)} ${n(cen[0] + 58)} ${n(cen[1] - 78)}`, 'none', `${trazo(pal.luz, 10)} opacity="0.32"`));
  } else if (peinado === 'ondulado') {
    const n3 = nubeEsfera(106, 98, 106, -42, -138, 68);
    const { d } = envolventePolar(n3, pinta, {
      nBins: 40, centro3: [0, -34, -18], vueltas: 2, rota,
      modFn: (ang) => 1 + 0.04 * Math.sin(ang * 9),
    });
    at.push(P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 1.9)) + P(d, pal.base));
  } else if (peinado === 'largo' || peinado === 'ondas_largo') {
    const ondas = peinado === 'ondas_largo', largo = ondas ? 186 : 178;
    const pts = [[0, -108, -28], [0, -48, -52], [0, 20, -60], [0, 96, -58], [0, largo, -46]];
    const wFn = (t) => mz(96, 114, Math.sin(t * Math.PI * 0.72)) * (ondas ? (1 + 0.08 * Math.sin(t * Math.PI * 4.5)) : 1) * mz(0.76, 1, kF) * (1 - 0.16 * t ** 3);
    const { d, zAvg } = cinta3D(pts, wFn, pinta, { puntaRedonda: true });
    const esBack = Math.cos(gira * G) < -0.2;
    const svg = P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(d, pal.base)
      + (esBack ? [-42, 0, 42].map((x) => {
        const v = [[x, -42, -96], [x + (ondas ? 8 : 0), 34, -96], [x - (ondas ? 6 : 0), 112, -84], [x, largo - 14, -62]].map(pinta);
        return P(curva(v), 'none', `${trazo(pal.prof, 3.8)} opacity="0.38"`);
      }).join('') + P(curva([[-54, -22, -96], [0, -42, -106], [54, -22, -96]].map(pinta)), 'none', `${trazo(pal.brillo, 10)} opacity="0.44"`) : '');
    ponEn(svg, zAvg, 12);
  } else if (peinado === 'bob') {
    const pts = [[0, -112, -24], [0, -48, -52], [0, 20, -56], [0, 82, -38]];
    const wFn = (t) => (t < 0.12 ? mz(62, 92, t / 0.12) : mz(92, 102, Math.sin(t * Math.PI * 0.72))) * mz(0.78, 1, kF) * (1 - 0.22 * t ** 2.6);
    const { d, zAvg } = cinta3D(pts, wFn, pinta, { puntaRedonda: true });
    const svg = P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(d, pal.base)
      + (Math.cos(gira * G) < -0.2 ? P(curva([[-54, -26, -96], [0, -46, -106], [54, -26, -96]].map(pinta)), 'none', `${trazo(pal.brillo, 11)} opacity="0.46"`) : '');
    ponEn(svg, zAvg, 12);
  } else if (peinado === 'coleta') {
    // Liga trasera + cola curva estilizada elevada (se ve desde 3/4, perfil y espalda).
    const base = pinta([0, -44, -102]);
    const r = cinta3D([[0, -44, -102], [0, -34, -142], [0, 10, -168], [0, 68, -160], [0, 116, -140]], (t) => 30 * (0.5 + 0.65 * Math.sin(t * Math.PI * 0.85)) * (1 - 0.78 * t ** 2.3), pinta);
    const br = cinta3D([[0, -40, -112], [0, -24, -150], [0, 18, -168], [0, 56, -162]], (t) => 7 * Math.sin(t * Math.PI), pinta, { puntaRedonda: true });
    const liga = P(curva([[0, -60, -106], [16, -44, -104], [0, -28, -102], [-16, -44, -104]].map(pinta), true), pal.liga, trazo(TINTA_COLOR, 4.8));
    const esBack = Math.cos(gira * G) < -0.45;
    const svg = (esBack ? liga : '') + P(r.d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(r.d, pal.base)
      + (br.d ? P(br.d, pal.brillo, 'opacity="0.46"') : '') + (esBack ? '' : liga);
    ponEn(svg, base[3], 6);
  } else if (peinado === 'mono') {
    // Chongo editorial con liga en la base (no círculo flotante en vista trasera).
    const cen3 = [0, -110, -112], p = pinta(cen3), r = 41 * p[2];
    const dBun = `M ${n(p[0] - r * 1.02)} ${n(p[1])} a ${n(r * 1.02)} ${n(r * 0.94)} 0 1 0 ${n(r * 2.04)} 0 a ${n(r * 1.02)} ${n(r * 0.94)} 0 1 0 ${n(-r * 2.04)} 0 Z`;
    const esBack = Math.cos(gira * G) < -0.35;
    const ligaBack = P(curva([[-34, -84, -92], [0, -70, -96], [34, -84, -92]].map(pinta), false), 'none', trazo(TINTA_COLOR, 14))
      + P(curva([[-34, -84, -92], [0, -70, -96], [34, -84, -92]].map(pinta), false), 'none', trazo(pal.liga, 8));
    const ligaSide = P(curva([[0, -132, -88], [24, -106, -86], [0, -80, -90], [-24, -106, -86]].map(pinta), true), pal.liga, trazo(TINTA_COLOR, 4.8));
    const svg = P(dBun, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(dBun, pal.base)
      + P(`M ${n(p[0] - r * 0.58)} ${n(p[1] - r * 0.25)} Q ${n(p[0])} ${n(p[1] - r * 0.8)} ${n(p[0] + r * 0.6)} ${n(p[1] - r * 0.22)}`, 'none', `${trazo(pal.brillo, 7)} opacity="0.48"`)
      + P(`M ${n(p[0] - r * 0.55)} ${n(p[1] + r * 0.28)} Q ${n(p[0])} ${n(p[1] + r * 0.05)} ${n(p[0] + r * 0.62)} ${n(p[1] + r * 0.22)}`, 'none', `${trazo(pal.prof, 3.6)} opacity="0.52"`)
      + (esBack ? ligaBack : ligaSide);
    ponEn(svg, p[3], -2);
  } else if (peinado === 'coletas') {
    [-1, 1].forEach((l) => {
      const base = pinta([l * 94, -34, -42]);
      const r = cinta3D([[l * 86, -38, -36], [l * 124, -14, -48], [l * 138, 30, -52], [l * 128, 76, -42]], (t) => 27 * (0.58 + 0.52 * Math.sin(t * Math.PI * 0.88)) * (1 - 0.72 * t ** 2.2), pinta);
      const br = cinta3D([[l * 98, -28, -42], [l * 128, -4, -50], [l * 134, 34, -52]], (t) => 6 * Math.sin(t * Math.PI), pinta, { puntaRedonda: true });
      const liga = `<circle cx="${n(base[0])}" cy="${n(base[1])}" r="${n(13 * base[2])}" fill="${pal.liga}" ${trazo(TINTA_COLOR, 4.6)}/>`;
      const svg = P(r.d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 1.9)) + P(r.d, pal.base) + (br.d ? P(br.d, pal.brillo, 'opacity="0.46"') : '') + liga;
      ponEn(svg, base[3], 6);
    });
  }
  return { atras: at.join(''), delante: de.join('') };
}
/** Falda: cono que sigue a las rodillas, así se mueve al caminar. */
function falda(a) {
  const g = a.guinada * G, w = (x, y) => Math.hypot(x * Math.cos(g), y * Math.sin(g)), rod = a.piernas.map((p) => proyecta(p.rodilla)), y1 = Math.max(rod[0][1], rod[1][1]) * 0.92, izq = Math.min(-w(74, 58) * F.cintura, Math.min(rod[0][0], rod[1][0]) - 32 * W), der = Math.max(w(74, 58) * F.cintura, Math.max(rod[0][0], rod[1][0]) + 32 * W), a0 = w(54, 38) * F.cintura;
  const d = (k) => `M ${n(-a0 + k * a0 * 0.5)} -6 C ${n(-a0 * 1.1 + k * a0 * 0.5)} 30 ${n(izq * 0.9 + k * 30)} ${n(y1 * 0.6)} ${n(izq + k * 34)} ${n(y1)} Q ${n((izq + der) / 2)} ${n(y1 + 18)} ${n(der)} ${n(y1)} C ${n(der * 0.9)} ${n(y1 * 0.6)} ${n(a0 * 1.1)} 30 ${n(a0)} -6 Z`;
  return P(d(0), C.ropaOsc, trazo(TINTA_COLOR, 10)) + P(d(0), C.ropaOsc) + P(d(1), C.ropa) + P(`M ${n(izq * 0.3)} ${n(y1 * 0.45)} L ${n(izq * 0.42)} ${n(y1 * 0.96)} M ${n(der * 0.4)} ${n(y1 * 0.5)} L ${n(der * 0.52)} ${n(y1 * 0.95)}`, 'none', trazo(C.ropaOsc, 5));
}

/** Dibuja la pose con los pies en (0,0): nunca flota. `huesos` superpone el esqueleto. */
function dibuja(orden = {}, { huesos = false, soloHuesos = false } = {}) {
  const pose = { ...orden, incl: (orden.incl || 0) + F.encorva }, a = resolver(pose, H), c = pose.cabeza || {}, centro = a.T([0, H.hombroY, 0])[2];
  const delante = (q) => (q.hombro[2] - centro) * 0.7 + (q.muneca[2] + q.codo[2] - 2 * centro) * 0.12 > -32, t = torso(a, delante);
  const porZ = [...a.brazos].sort((x, y) => x.muneca[2] + x.hombro[2] - y.muneca[2] - y.hombro[2]), pies = [...a.piernas].sort((x, y) => x.rodilla[2] + x.tobillo[2] - y.rodilla[2] - y.tobillo[2]);
  const [cx, cy, cs] = proyecta(a.cabeza), offPel = a.cuerpoIncl ? resta(a.C([0, -8, 0]), a.C([0, 0, 0])) : [0, -8, 0], pelvis = circ(a.piernas.map((p) => suma(p.cadera, offPel)), () => 31 * W * mz(1, F.cintura, 0.5));
  const offCuello = a.cuerpoIncl ? resta(a.T([0, 14, 0]), a.T([0, 0, 0])) : [0, 14, 0], cuello = tubo([suma(a.cuello, offCuello), m3(a.cuello, a.cabeza, 0.55)], () => 24 * mz(1, W, 0.7), C.pielOsc);
  const rotCab = (pose.ladeo || 0) + (c.ladea || 0) + (a.cuerpoIncl ? Math.sin(a.guinada * G) * (a.cuerpoIncl + (pose.incl || 0)) * (1 - (c.erguida || 0)) : 0);
  const cab = `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(rotCab)}) scale(${(cs * F.cabeza * (1 + 0.1 * F.redondez)).toFixed(3)} ${(cs * F.cabeza * (1 - 0.15 * F.redondez)).toFixed(3)})">`, mel = melena(a.cabGuinada, c.cabecea), cara = `${Math.cos(a.cabGuinada * G) > 0.2 ? cab.replace('<g ', `<g data-vc-rostro="${F.nombre || F.base || 'persona'}" `) : cab}${cabeza3({ ...c, gira: a.cabGuinada })}${mel.delante}</g>`;
  const pelo = mel.atras ? `${cab}${mel.atras}</g>` : '', enBaston = F.accesorio === 'baston' ? a.brazos[1] : null, b0 = enBaston && proyecta(suma(enBaston.muneca, enBaston.dir, 20)), finBaston = b0 ? Math.min(a.suelo - 4, b0[1] + a.suelo + 75) : 0, baston = b0 ? P(`M ${n(b0[0] - 16)} ${n(b0[1] - 10)} Q ${n(b0[0] - 2)} ${n(b0[1] - 26)} ${n(b0[0] + 2)} ${n(b0[1])} L ${n(b0[0] + 6)} ${n(finBaston)}`, 'none', trazo(TINTA_COLOR, 18)) + P(`M ${n(b0[0] - 16)} ${n(b0[1] - 10)} Q ${n(b0[0] - 2)} ${n(b0[1] - 26)} ${n(b0[0] + 2)} ${n(b0[1])} L ${n(b0[0] + 6)} ${n(finBaston)}`, 'none', trazo('#8A5A34', 9)) : '';
  // De espaldas, cuello, cabeza y melena quedan más cerca de la cámara que los brazos.
  const espalda = Math.cos(a.guinada * G) < -0.1, brazos = porZ.filter(delante).map((q) => brazo(q)).join(''), offCuelloAt = a.cuerpoIncl ? resta(a.T([0, 4, 0]), a.T([0, 0, 0])) : [0, 4, 0], cuelloAtras = tubo([suma(a.cuello, offCuelloAt), m3(a.cuello, a.cabeza, 0.55)], () => 23 * mz(1, W, 0.7), C.pielOsc);
  let s = '';
  if (!soloHuesos) s = pelo + porZ.filter((q) => !delante(q)).map((q) => brazo(q, true)).join('') + P(union(pelvis), TINTA_COLOR, trazo(TINTA_COLOR, 10)) + pies.map(pierna).join('') + P(union(pelvis), C.pantalonOsc) + (F.prenda === 'vestido' ? falda(a) : '') + cuello + t.fondo + t.cuerpo + (espalda ? brazos + cuelloAtras + cara + baston : cara + baston + brazos);
  if (huesos || soloHuesos) {
    const q = (...v) => 'M ' + v.map((p) => proyecta(p).slice(0, 2).map(n).join(' ')).join(' L '), T0 = [0, 0, 0], col = { '-1': '#FF5CA8', 1: '#38E1FF' };
    s = (s ? `<g opacity=".38">${s}</g>` : '') + P(q(T0, a.cuello, a.cabeza) + q(a.brazos[0].hombro, a.cuello, a.brazos[1].hombro) + q(a.piernas[0].cadera, T0, a.piernas[1].cadera), 'none', trazo('#fff', 6))
      + [...a.brazos.map((b) => [b.lado, [b.hombro, b.codo, b.muneca, suma(b.muneca, b.dir, 45)]]), ...a.piernas.map((b) => [b.lado, [b.cadera, b.rodilla, b.tobillo, b.punta]])].map(([l, v]) => P(q(...v), 'none', trazo(col[l], 7)) + v.map((p) => { const [x, y] = proyecta(p); return `<circle cx="${n(x)}" cy="${n(y)}" r="7" fill="#0B0D18" stroke="${col[l]}" stroke-width="4"/>`; }).join('')).join('');
  }
  return `<g data-vc-personaje="${F.nombre || F.base || 'persona'}" transform="translate(0 ${n(-a.suelo)})">${s}</g>`;
}
/** Antebrazo y mano para un plano detalle: { lado, codo, muneca, dir, pulgar, cierre, abre } en 3D. */
function antebrazo(q) {
  const dir = unit(q.dir || resta(q.muneca, q.codo)), pulgar = perp(q.pulgar, dir), palma = [dir[1] * pulgar[2] - dir[2] * pulgar[1], dir[2] * pulgar[0] - dir[0] * pulgar[2], dir[0] * pulgar[1] - dir[1] * pulgar[0]].map((v) => -q.lado * v);
  const h = suma(q.codo, resta(q.codo, q.muneca), 1.2);
  return q.objeto && q.objeto.capa === 'delante' && palma[2] >= 0 ? mano({ ...q, dir, pulgar, palma }) : brazo({ ...q, hombro: h, dir, pulgar, palma }, true);
}
/** Datos de una mano suelta (mismos campos que `antebrazo`): la punta del bolígrafo, el punto de agarre ('agarre'), la yema del índice extendido ('indice') o un punto de la piel (x, y). */
function punto(q, x = null, y = 0) { const dir = unit(q.dir || resta(q.muneca, q.codo)), pulgar = perp(q.pulgar, dir), palma = [dir[1] * pulgar[2] - dir[2] * pulgar[1], dir[2] * pulgar[0] - dir[0] * pulgar[2], dir[0] * pulgar[1] - dir[1] * pulgar[0]].map((v) => -q.lado * v), z = { ...q, dir, pulgar, palma }; return proyecta(x === 'indice' ? enMano(z, 25 + 25 * (q.dedos || 1) + 6, 12.5, 1) : x === 'agarre' ? enMano(z, 47, 4, 9) : x === null ? pluma(z).punta : enPalma(z, x, y)); }
/** Cabeza suelta para primeros planos, con su pelo y sus proporciones. `parte`: 'todo' · 'atras' (melena que va detrás del cuello) · 'delante'. */
function cabeza(gesto = {}, parte = 'todo') {
  const mel = melena(gesto.gira || 0, gesto.cabecea), forma = F.redondez ? ` transform="scale(${(1 + 0.1 * F.redondez).toFixed(3)} ${(1 - 0.15 * F.redondez).toFixed(3)})"` : '';
  const atras = parte === 'delante' ? '' : mel.atras, delante = parte === 'atras' ? '' : `<g data-vc-rostro="${F.nombre || F.base || 'persona'}">${cabeza3(gesto)}${mel.delante}</g>`;
  return `<g data-vc-personaje="${F.nombre || F.base || 'persona'}"${forma}>${atras}${delante}</g>`;
}
return { dibuja, antebrazo, punto, cabeza, huesos: H, ficha: F, colores: C };
}
