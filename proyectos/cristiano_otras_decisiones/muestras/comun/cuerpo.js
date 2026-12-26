// Copia local de libreria/personajes2d/persona.js para la muestra: mismo esqueleto y manos, con uniforme de fútbol
// (manga corta, pantalón corto, medias, número 7) y la cabeza propia de cabeza.js. La librería no se toca.
// Viste el esqueleto a partir de una ficha (ver fichas.js y GUIA.md): cada pieza es un volumen proyectado, así el escorzo y el orden delante/detrás salen de la geometría.
import { TINTA_COLOR } from '@libreria/personajes2d/paleta.js';
import { HUESOS, resolver, proyecta, suma, resta, unit, perp, largo, acota } from '@libreria/personajes2d/esqueleto.js';
import { cabezaCR } from './cabeza.js';
export const n = (v) => Number(v).toFixed(1), G = Math.PI / 180, TINTA = 3.4;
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
const BASE = { cabeza: 0.84, tronco: 1, piernas: 1, brazos: 1, hombros: 1, cintura: 1, barriga: 0, grosor: 1, mano: 1, ojos: 1, nariz: 1, encorva: 0, redondez: 0, peinado: 'corto', lentes: false, prenda: 'chaqueta' };
const COLOR = { piel: '#E7AC82', pielOsc: '#B9764F', pielMed: '#DFA279', pielLuz: '#F0BC96', pelo: '#2A1B18', peloLuz: '#5A3B30', ropa: '#F5BE45', ropaOsc: '#C98A1E', puno: '#DB9A24', pantalon: '#3A4890', pantalonOsc: '#27305F', zapato: '#F7F5EF', zapatoOsc: '#C9CDE0', suela: '#F2552C' };
/** Crea un personaje a partir de su ficha. Devuelve { dibuja(pose, opciones), cabeza(gesto), huesos, ficha }. */
/** Formas de boca para pasar de una a otra: w medio ancho, y comisuras, up/lo labios, dientes y lengua 0..1. */
const BOCAS = { calma: { w: 26, y: 59, up: 77, lo: 77, dien: 0, leng: 0 }, seria: { w: 26, y: 71, up: 57, lo: 57, dien: 0, leng: 0 }, abierta: { w: 24, y: 68, up: 34, lo: 132, dien: 0, leng: 1 }, dientes: { w: 31, y: 64, up: 44, lo: 100, dien: 1, leng: 0 }, sonrisa: { w: 38, y: 48, up: 66, lo: 100, dien: 1, leng: 0 }, media: { w: 32, y: 57, up: 76, lo: 77, dien: 0, leng: 0 } };
export function crearPersona(datos = {}) {
const F = { ...BASE, ...datos }, C = { ...COLOR, ...(datos.colores || {}) }, W = F.grosor;
const H = { ...HUESOS, grosor: W, hombroX: HUESOS.hombroX * F.hombros, hombroY: HUESOS.hombroY * F.tronco, cadera: HUESOS.cadera * F.cintura, brazo: HUESOS.brazo * F.brazos, antebrazo: HUESOS.antebrazo * F.brazos, muslo: HUESOS.muslo * F.piernas, pierna: HUESOS.pierna * F.piernas, pie: HUESOS.pie * F.mano, cuelloY: HUESOS.cuelloY * F.tronco };
H.cabezaY = H.cuelloY - 124 * F.cabeza - 20;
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
  const pinta = (pts, i) => tubo(pts, (t) => mz(7.2, 6.2, t) * M, i % 2 ? C.pielMed : C.piel, { desde: 0.34, tinta: 2.6 });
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
  const tp = [b, m3(b, pm, 0.6), pm, pf], rp = (t) => mz(8.4, 6.8, t) * M, dp = { z: (pm[2] + pf[2]) / 2, s: tubo(tp, rp, C.pielLuz, { desde: 0.45, tinta: 2.6 }) };
  const cz = suma(muneca, dir, 16 * M), pal = nud.map((q) => circ([muneca, m3(muneca, q, 0.5), q], (t) => mz(12, 8.5, t) * M)), d = pal.map(union).join('');
  const linea = (pts, w, c, e = '') => P('M ' + pts.map(([x, y]) => proyecta(enPalma(q0, x, y)).slice(0, 2).map((v) => v.toFixed(2)).join(' ')).join(' L '), 'none', `${trazo(c, w)} ${e}`), kp = q0.lado;
  const pliegues = palma[2] > 0.35 && !ob ? linea([[-13 * kp, -4], [-5 * kp, -2], [-1 * kp, 6], [-2 * kp, 15]], 1.5 * M, C.pielOsc, 'opacity=".45"') + linea([[14 * kp, -8], [4 * kp, -7], [-6 * kp, -10]], 1.4 * M, C.pielOsc, 'opacity=".4"') : '';
  const escrito = tinta ? tinta.map((v) => (v.length > 1 ? linea(v, 1.7 * M, '#1E2A9C', 'opacity=".88"') : '')).join('') : '';
  const base = P(d, TINTA_COLOR, trazo(TINTA_COLOR, 5.2)) + P(d, C.piel) + pliegues;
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
const finCorta = (q) => m3(q.hombro, q.codo, 0.6), radCorta = (t) => mz(29, 26, t) * W;
function brazo(q, aparte = false) {
  // Uniforme: brazo desnudo con volumen y manga corta encima; la manga se funde con el hombro.
  if (F.prenda === 'equipo') {
    const piel = tubo(eje(q.hombro, q.codo, suma(q.muneca, q.dir, 4)), (t) => (t < 0.5 ? mz(25, 21, t * 2) : t < 0.62 ? mz(21, 21.5, (t - 0.5) / 0.12) : mz(21.5, 12.5, (t - 0.62) / 0.38)) * W, C.piel, { sombra: C.pielOsc }), man = mano(q);
    const cc = circ([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => m3(q.hombro, finCorta(q), k)), radCorta), NN = cc.length - 1;
    const manga = P(union(cc.map(([x, y, R], k) => [x, y, aparte ? R + TINTA : R - 3 + (TINTA + 3) * rampa(k / NN, 0.1, 0.5)])), TINTA_COLOR) + P(union(cc.map(([x, y, R]) => [x, y, R - 0.5])), C.ropa) + banda(m3(q.hombro, q.codo, 0.76), m3(q.hombro, q.codo, 0.85), 26.5 * W, C.puno);
    return q.muneca[2] > q.codo[2] + 20 ? piel + man + manga : man + piel + manga;
  }
  const pts = eje(q.hombro, q.codo, finManga(q)), c = circ(pts, radManga), N = c.length - 1;
  const pliegue = c.map(([x, y, R], k) => [x, y, aparte ? R + TINTA : R - 3 + (TINTA + 3) * rampa(k / N, 0.12, 0.44)]), luz = c.map(([x, y, R], k) => { const v = rampa(k / N, 0.1, 0.46); return [x + R * 0.17 * v, y - R * 0.1 * v, R * (1 - 0.2 * v)]; });
  const manga = P(union(pliegue), TINTA_COLOR) + P(union(c.map(([x, y, R], k) => [x, y, R - 3 * (1 - rampa(k / N, 0.1, 0.3))])), C.ropaOsc) + P(union(luz), C.ropa);
  const puno = banda(suma(q.codo, resta(q.muneca, q.codo), 0.84), suma(q.codo, resta(q.muneca, q.codo), 0.99), 18.5 * W, C.puno), m = mano(q);
  return q.muneca[2] > q.codo[2] + 20 ? manga + puno + m : m + manga + puno; // la mano tapa el puño si viene hacia cámara
}
function pierna(q) {
  const pts = eje(q.cadera, q.rodilla, suma(q.tobillo, unit(resta(q.rodilla, q.tobillo)), 16 * W)), talon = suma(q.tobillo, resta(q.punta, q.tobillo), -0.3), baja = (p, k) => suma(p, q.planta, k);
  const zap = tubo([baja(talon, 17 * W), baja(q.punta, 18 * W)], () => 8 * W, C.suela) + tubo([baja(talon, 4 * W), baja(m3(q.tobillo, q.punta, 0.45), 3 * W), baja(q.punta, 7 * W)], (t) => mz(19, 15, t) * W, C.zapato, { sombra: C.zapatoOsc });
  if (F.prenda === 'equipo') {
    const carne = tubo(pts, (t) => (t < 0.5 ? mz(33, 23, t * 2) : t < 0.7 ? mz(23, 25, (t - 0.5) / 0.2) : mz(25, 16, (t - 0.7) / 0.3)) * W, C.piel, { sombra: C.pielOsc });
    const media = tubo([m3(q.rodilla, q.tobillo, 0.3), m3(q.rodilla, q.tobillo, 0.5), suma(q.tobillo, unit(resta(q.rodilla, q.tobillo)), 12 * W)], (t) => mz(26, 18, t) * W, C.media, { sombra: C.mediaOsc });
    const corto = tubo([q.cadera, m3(q.cadera, q.rodilla, 0.35), m3(q.cadera, q.rodilla, 0.6)], (t) => mz(36, 38, t) * W, C.pantalon, { sombra: C.pantalonOsc });
    return q.punta[2] > q.tobillo[2] + 14 ? carne + media + zap + corto : zap + carne + media + corto;
  }
  const pan = tubo(pts, (t) => (t < 0.5 ? mz(33, 25, t * 2) : mz(25, 19, t * 2 - 1)) * W * (F.prenda === 'vestido' ? 0.74 : 1), C.pantalon, { sombra: C.pantalonOsc });
  return q.punta[2] > q.tobillo[2] + 14 ? pan + zap : zap + pan;
}

/** Torso: secciones elípticas (ancho × fondo). La cremallera y los bolsillos van pegados a la superficie. */
const SECC = [[14, 53, 34, 0.5], [-40, 54, 35, 1], [-110, 62, 38, 0.7], [-175, 70, 40, 0], [-214, 68, 36, 0], [-238, 46, 29, 0], [-254, 25, 22, 0]].map(([y, a, b, v], i) => { const an = i < 2 ? F.cintura : i === 2 ? (F.cintura + F.hombros) / 2 : F.hombros; return [y * (i ? F.tronco : 1), a * an * mz(1, W, 0.4) + v * F.barriga * 14, b * mz(1, W, 0.6) * mz(1, an, 0.5) + v * F.barriga * 26]; });
function torso(art, delante) {
  // Ancho visto de cada sección elíptica, medido en perpendicular a la columna: vale de pie, inclinado o gateando.
  const g = (art.guinada + art.torsion) * G, o = art.T([0, 0, 0]), ex = resta(art.T([1, 0, 0]), o), ez = resta(art.T([0, 0, 1]), o), [ax, ay] = proyecta(o), [bx, by] = proyecta(art.T([0, H.cuelloY, 0])), lc = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / lc, ny = (bx - ax) / lc;
  const Z = SECC.map(([y, a, b]) => { const [x, v, s] = proyecta(art.T([0, y, 0])); return [x, v, Math.hypot(a * (ex[0] * nx + ex[1] * ny), b * (ez[0] * nx + ez[1] * ny)) * s]; });
  const cont = (k, dx) => curva([...Z.map(([x, y, w]) => [x + nx * w * (dx - k), y + ny * w * (dx - k)]), ...[...Z].reverse().map(([x, y, w]) => [x + nx * w * (dx + k), y + ny * w * (dx + k)])]) + ' Z';
  const sup = (y, az) => { const i = Math.max(0, SECC.findIndex(([v]) => v <= y)), a = SECC[Math.max(0, i - 1)], b = SECC[i], t = a === b ? 0 : (a[0] - y) / (a[0] - b[0]); const v = art.T([mz(a[1], b[1], t) * Math.sin(az * G), y, mz(a[2], b[2], t) * Math.cos(az * G)]); return proyecta(v); };
  const visible = (az) => Math.cos(az * G + g) > 0.12, linea = (pts) => 'M ' + pts.map(([y, az]) => { const [a, b] = sup(y, az); return `${n(a)} ${n(b)}`; }).join(' L ');
  let det = '', collar = '';
  if (visible(0) && F.prenda === 'chaqueta') det += P(linea([-246, -210, -175, -110, -40].map((y) => [y * F.tronco, 0]).concat([[10, 0]])), 'none', trazo(TINTA_COLOR, 4.5));
  [-1, 1].forEach((s) => { if (visible(s * 48) && F.prenda === 'chaqueta') det += P(linea([[-46 * F.tronco, s * 26], [-62 * F.tronco, s * 48]]), 'none', trazo(C.ropaOsc, 6)); });
  if (visible(180)) det += P(linea([[-205, 128], [-196, 155], [-194, 180], [-196, 205], [-205, 232]].map(([y, z]) => [y * F.tronco, z])), 'none', trazo(C.ropaOsc, 5));
  if (F.prenda !== 'vestido') { const [hx, hy, hw] = Z[0], q = (k, e) => [hx + nx * hw * k + ny * e, hy + ny * hw * k - nx * e]; det += P(curva([q(-0.98, 13), q(0, 8), q(0.98, 13)]), 'none', trazo(C.ropaOsc, 5)); }
  if (F.prenda === 'equipo') {
    // Cuello de la camiseta y el 7 pegado a la tela: espalda grande, pecho pequeño.
    const aro = (de, a) => Array.from({ length: 9 }, (_, i) => { const az = de + (a - de) * i / 8; return proyecta(art.T([Math.sin(az * G) * 31 * F.hombros, (-254 + (visible(0) ? 24 : 6) * Math.cos(az * G) ** 2) * F.tronco, Math.cos(az * G) * 25])); });
    const v = visible(0) ? aro(-88, 88) : aro(92, 268); det += visible(0) ? P(curva(v) + ' Z', C.pielMed, trazo(C.pielMed, 6)) : ''; collar = P(curva(v), 'none', trazo(TINTA_COLOR, 14)) + P(curva(v), 'none', trazo(C.puno, 8));
    const nz = visible(0) ? 1 : -1, tam = nz > 0 ? 66 : 128, yy = (nz > 0 ? -142 : -138) * F.tronco, [x0, y0] = proyecta(art.T([0, yy, 40 * nz])), [x1, y1] = proyecta(art.T([10 * nz, yy, 40 * nz])), [x2, y2] = proyecta(art.T([0, yy + 10, 40 * nz]));
    if (C.numero !== 'none') det += `<g transform="matrix(${[(x1 - x0) / 10, (y1 - y0) / 10, (x2 - x0) / 10, (y2 - y0) / 10, x0, y0].map((q) => q.toFixed(4)).join(' ')})">${C.ropa.startsWith('url') ? `<rect x="${-tam * 0.42}" y="${-tam * 0.5}" width="${tam * 0.84}" height="${tam}" rx="8" fill="#14151C"/>` : ''}<text x="0" y="${tam * 0.36}" font-size="${tam}" text-anchor="middle" font-family="'Bricolage Grotesque',sans-serif" font-weight="800" fill="${C.numero}" data-vc-ambiente="letrero">7</text></g>`;
  }
  // Una sola prenda: un contorno común para torso, hombros, axilas y mangas delanteras; los rellenos lo cubren por dentro.
  const lados = art.brazos.map((q) => ({ q, piezas: union3(art, q), del: delante(q) })), junta = lados.flatMap((l) => (l.del ? l.piezas : [l.piezas[0]])).map(union).join('');
  const mangas = lados.filter((l) => l.del).map((l) => union(circ([l.q.hombro, m3(l.q.hombro, finCorta(l.q), 0.5), finCorta(l.q)], radCorta))).join('');
  const raiz = lados.filter((l) => !l.del).map((l) => union(circ([l.q.hombro, m3(l.q.hombro, l.q.codo, 0.16)], () => 27 * W))).join('');
  const borde = trazo(TINTA_COLOR, TINTA * 2);
  return { fondo: P(cont(1, 0), TINTA_COLOR, borde) + P(junta, TINTA_COLOR, borde) + P(mangas, TINTA_COLOR, borde), cuerpo: P(cont(1, 0), C.ropaOsc) + P(junta, C.ropa) + P(raiz, C.ropa) + P(cont(0.86, 0.13), C.ropa) + det, collar };
}

/**
 * Cabeza como volumen: anillos [altura, medio ancho, fondo delantero, fondo trasero]. Todo rasgo se define SOBRE esa
 * superficie (o como pieza con relieve: nariz, orejas, lentes, pelo) y se proyecta punto a punto; nada se aplasta a mano.
 */
// Rostro alargado: pómulos altos, mandíbula marcada y mentón plano.
const ANILLOS = [[-138, 0, 0, 0], [-134, 30, 30, 34], [-124, 50, 50, 58], [-106, 66, 66, 78], [-72, 76, 76, 92], [-22, 78, 80, 94], [14, 76, 80, 84], [46, 74, 80, 58], [72, 70, 78, 26], [90, 60, 73, 4], [106, 45, 66, -8], [118, 31, 58, -14], [124, 0, 44, -20]];
const FOCOC = 1100;
function craneo(gira, cabecea) {
  const cg = Math.cos(gira * G), sg = Math.sin(gira * G), cp = Math.cos(cabecea * G), sp = Math.sin(cabecea * G);
  const rota = ([x, y, z]) => { const v = y * cp + z * sp, w = -y * sp + z * cp; return [x * cg + w * sg, v, -x * sg + w * cg]; };
  const pinta = (p) => { const [x, y, z] = rota(p), k = FOCOC / (FOCOC - z); return [x * k, y * k, k, z]; };
  const perfil = (y) => { const i = Math.max(1, ANILLOS.findIndex((a) => a[0] >= y)), k = y >= 124 ? ANILLOS.length - 1 : i, a = ANILLOS[k - 1], b = ANILLOS[k], t = acota((y - a[0]) / (b[0] - a[0]), [0, 1]), q = (n0) => { const e = ANILLOS[Math.max(0, k - 2)][n0], h = ANILLOS[Math.min(ANILLOS.length - 1, k + 1)][n0], m1 = (b[n0] - e) / 2, m2 = (h - a[n0]) / 2; return (2 * t ** 3 - 3 * t * t + 1) * a[n0] + (t ** 3 - 2 * t * t + t) * m1 + (-2 * t ** 3 + 3 * t * t) * b[n0] + (t ** 3 - t * t) * m2; }; return [q(1), q(2), q(3)]; };
  /** Punto de la superficie: acimut en grados, altura y relieve (1 = piel). */
  const sup = (az, y, k = 1) => { const [w, f, t] = perfil(y), c = Math.cos(az * G); return [Math.sin(az * G) * w * k, y < -62 ? -62 + (y + 62) * k : y, c * (c > 0 ? f : t) * k]; };
  const normal = (az, y) => { const a = sup(az - 3, y), b = sup(az + 3, y), c = sup(az, Math.max(-145, y - 4)), d = sup(az, Math.min(123, y + 4)), u = resta(b, a), v = resta(d, c); return rota(unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]))[2]; };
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
  out.push('</g>');
  // 3. Nariz con relieve: puente, punta, base y aletas
  const N = F.nariz, zN = 85, B0 = [0, -8, zN], T0 = [0, 24, zN + 21 * N], U0 = [0, 34, zN + 4], fr = rota([0, 0, 1])[2];
  if (fr > (F.peinado === 'capucha' ? 0.06 : -0.25)) { // bajo la capucha la nariz no asoma cuando la cara ya no se ve
    const [b, t, u] = [B0, T0, U0].map(pinta), al = [-1, 1].map((l) => pinta([l * 13 * mz(0.7, 1, N), 30, zN + 2 * N])), cerca = al[0][3] > al[1][3] ? al[0] : al[1], lejos = cerca === al[0] ? al[1] : al[0], vuela = acota((Math.abs(t[0] - b[0]) - 5) / 9, [0, 1]), fuera = fr < 0.45, col = fuera ? TINTA_COLOR : C.pielOsc, w = fuera ? 4.6 : 5.2;
    out.push(P(union([[b[0], b[1], 5], [mz(b[0], t[0], 0.6), mz(b[1], t[1], 0.6), 8 * mz(0.6, 1, N)], [t[0] - (t[0] - b[0]) * 0.22, t[1] - 1, 10 * mz(0.6, 1, N)], [u[0], u[1] - 7, 8 * mz(0.6, 1, N)]]), C.piel)
      + (vuela > 0 ? P(`M ${n(b[0])} ${n(b[1])} Q ${n(mz(b[0], t[0], 0.45))} ${n(mz(b[1], t[1], 0.55))} ${n(t[0])} ${n(t[1])}`, 'none', `${trazo(col, w * mz(0.4, 1, vuela))} opacity="${n(vuela * 10) / 10}"`) : '')
      + P(`M ${n(mz(lejos[0], t[0], vuela))} ${n(mz(lejos[1], t[1], vuela))} Q ${n(mz(u[0], t[0] + (t[0] - b[0]) * 0.12, vuela))} ${n(u[1] + 5)} ${n(mz(u[0], u[0], vuela))} ${n(u[1] + 2)} Q ${n(mz(u[0], cerca[0], 0.6))} ${n(u[1] + 3)} ${n(cerca[0])} ${n(cerca[1])}`, 'none', trazo(col, w)));
  }
  if (F.bigote) { const m = (l) => [...quad([0, 44], [l * 22, 34], [l * 42, 60]), ...quad([l * 42, 60], [l * 16, 62], [0, 53])]; [-1, 1].forEach((l) => out.push(forma(0, m(l), C.pelo, trazo(TINTA_COLOR, 4), 1.07))); }
  // 4. Orejas: placas con grosor pegadas al costado
  const oreja = (l) => { const o = ovalo(0, 6, 15, 25).map(([a, y]) => [l * (88 + Math.max(0, -a) * 0.55 + 3), y, a * 0.95 - 4]), v = o.map(pinta), cen = rota([l, 0, 0])[2], z = rota([l * 88, 0, 0])[2], s = P(union(v.map(([x, y]) => [x, y, 3.2])) + ` ${poli(v)} Z`, TINTA_COLOR, trazo(TINTA_COLOR, 5)) + P(`${poli(v)} Z`, C.pielMed, trazo(C.pielMed, 6)) + (cen > 0.15 ? P(poli([[5, -8], [-3, -12], [-7, 0], [-1, 9], [-5, 17]].map(([a, y]) => pinta([l * 95, 6 + y, a - 4]))), 'none', trazo(C.pielOsc, 4)) : ''); return [z, s]; };
  // 5. Pelo: casquete con grosor propio que sobresale del cráneo
  const linea = (az) => { const a = Math.abs(((az + 540) % 360) - 180); if (a < 66) return -60 - 15 * Math.cos((az - 14) * G * 2); if (a < 84) return mz(-54, -4, (a - 66) / 18); if (a < 98) return mz(-4, -26, (a - 84) / 14); return mz(-26, 66, acota((a - 98) / 34, [0, 1])); };
  let pelo = '', bordeP = '';
  if (!pelado) {
    let d = ''; const NA = 72, NY = 18, rej = Array.from({ length: NA + 1 }, (_, i) => { const az = i * 360 / NA, l = linea(az); return Array.from({ length: NY + 1 }, (_, j) => pinta(sup(az, mz(-146, l, (j / NY) ** 1.7), mz(1.05, 1.085, Math.sin(Math.PI * Math.min(1, j / NY * 0.8)))))); });
    for (let i = 0; i < NA; i += 1) for (let j = 0; j < NY; j += 1) { const q = [rej[i][j], rej[i + 1][j], rej[i + 1][j + 1], rej[i][j + 1]], ar = q.reduce((s, p, k) => { const m = q[(k + 1) % 4]; return s + p[0] * m[1] - m[0] * p[1]; }, 0); if (ar > 0.2) d += `${poli(q)} Z `; }
    pelo = P(d, TINTA_COLOR, trazo(TINTA_COLOR, TINTA * 2)) + P(d, C.pelo, trazo(C.pelo, 1.4));
    const mechon = (az, y0, y1, w) => { const v = ver(muestrea([[az, y0], [az + 6, y1]], 10), 1.1); return v.length > 2 ? P(poli(v), 'none', `${trazo(C.peloLuz, w)} opacity=".8"`) : ''; };
    const brillo = ver(quad([-36, -108], [-8, -128], [24, -114]), 1.09); pelo += (brillo.length > 3 ? P(poli(brillo), 'none', trazo(C.peloLuz, 7)) : '') + mechon(150, -108, -10, 6) + mechon(196, -112, 14, 6) + mechon(108, -112, -62, 5) + mechon(-112, -112, -62, 5);
  }
  const lados = [-1, 1].map(oreja);
  if (F.peinado === 'calvo') out.push([-1, 1].map((l) => { const c = [[-32, 104, 15], [-8, 118, 20], [18, 112, 16], [40, 122, 11]].map(([y, a, r]) => { const p = pinta(sup(l * a, y, 1.04)); return [p[0], p[1], r * p[2], p[3]]; }), s = P(union(c), TINTA_COLOR, trazo(TINTA_COLOR, 9)) + P(union(c), C.pelo); if (c[1][3] > -8) return s; atras.push(s); return ''; }).join(''));
  const orejas = F.peinado === 'capucha' ? [] : lados; orejas.filter(([z]) => z <= -14).forEach(([, s]) => atras.push(s));
  out.push(pelo + (F.peinado === 'pelusa' ? (() => { const [x, y] = pinta([0, -146, 10]); return P(`M ${n(x)} ${n(y + 2)} c -4 -28 30 -32 26 -14 c -2 10 -16 6 -12 -6`, 'none', trazo(C.pelo, 7)); })() : ''));
  if (F.peinado === 'capucha') { const { fondo, tela } = capucha(pinta, gira); atras.push(fondo); out.push(tela); }
  // 6. Lentes: montura rígida por delante de la cara, con patillas hasta las orejas
  if (lentes) {
    const zL = 97, rect = (l) => { const v = []; [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([a, b, g0]) => { for (let i = 0; i <= 5; i += 1) { const t = (g0 + i * 18) * G; v.push([l * 37 + a * 13 + Math.cos(t) * 18, -7 + b * 9 + Math.sin(t) * 18]); } }); return v.map(([x, y]) => [x, y, zL - (Math.abs(x) / 68) ** 2 * 26]); };
    const grupo = (l) => { const v = rect(l).map(pinta), [e, f, h] = [[l * 37, -7, zL - 8], [l * 37 + 10, -7, zL - 8 - l * 3], [l * 37, 3, zL - 8]].map(pinta), mat = `matrix(${((f[0] - e[0]) / 10).toFixed(3)} ${((f[1] - e[1]) / 10).toFixed(3)} ${((h[0] - e[0]) / 10).toFixed(3)} ${((h[1] - e[1]) / 10).toFixed(3)} ${n(e[0])} ${n(e[1])})`; return P(`${poli(v)} Z`, reflejo ? '#16206A' : '#8FD3FF', `fill-opacity="${reflejo ? 0.9 : 0.12}" ${trazo(TINTA_COLOR, 5.6)}`) + (reflejo ? `<text transform="${mat}" y="8" font-size="21" fill="#FF7A55" font-family="'Bricolage Grotesque','Archivo',sans-serif" font-weight="800" text-anchor="middle">${reflejo}</text>` : `<g transform="${mat}">${P('M -20 3 L -5 -17', 'none', `${trazo('#fff', 4)} opacity=".5"`)}</g>`); };
    const pata = (l) => P(poli([[l * 67, -14, zL - 26], [l * 84, -12, 50], [l * 94, -8, 4]].map(pinta)), 'none', trazo(TINTA_COLOR, 5.4)), puente = P(poli([[-7, -10, zL], [-3, -16, zL + 2], [3, -16, zL + 2], [7, -10, zL]].map(pinta)), 'none', trazo(TINTA_COLOR, 5.6)), visto = fr > -0.12;
    const cer = orden.at(-1), lej = -cer, piezas = [rota([lej, 0, 0])[2] > -0.35 ? pata(lej) : '', grupo(lej), puente, grupo(cer), rota([cer, 0, 0])[2] > -0.35 ? pata(cer) : ''].join('');
    if (visto) out.push(piezas); else { atras.push(piezas); out.push(rota([cer, 0, 0])[2] > 0.1 ? P(poli([[cer * 88, -11, 34], [cer * 94, -8, 4]].map(pinta)), 'none', trazo(TINTA_COLOR, 5.4)) : ''); }
  }
  orejas.filter(([z]) => z > -14).forEach(([, s]) => out.push(s));
  if (sudor > 0) [[-50, mz(-60, -20, sudor), 0.9], [48, mz(-40, 30, sudor), 1.1], [-42, mz(30, 66, sudor), 0.7]].forEach(([az, y, s]) => { if (normal(az, y) < 0.1) return; const [x, v] = pinta(sup(az, y, 1.07)); out.push(`<g transform="translate(${n(x)} ${n(v)}) scale(${s})">${P('M 0 -14 C 8 -2 9 4 9 8 A 9 9 0 0 1 -9 8 C -9 4 -8 -2 0 -14 Z', '#BFE8FF', 'stroke="#1E2A9C" stroke-width="2"')}</g>`); });
  return atras.join('') + out.join('');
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
/** Pelo con volumen propio (melena, moño, coletas): puntos 3D del cráneo, detrás o delante según su profundidad. */
function melena(gira, cabecea = 0) {
  const suelto = F.peinado === 'largo' || F.peinado === 'coletas'; // el pelo suelto cuelga: casi no sigue el cabeceo
  const { pinta } = craneo(gira, cabecea * (suelto ? 0.2 : 1)), pt = (az, R, y, r) => { const [x, v, k, z] = pinta([Math.sin(az * G) * R, y, Math.cos(az * G) * R]); return [x, v, r * k, Math.cos((az + gira) * G) * R]; }, at = [], de = [];
  const pon = (c, corte = 0) => (c.reduce((s, q) => s + q[3], 0) / c.length > corte ? de : at).push(P(union(c), TINTA_COLOR, trazo(TINTA_COLOR, 10)) + P(union(c), C.pelo) + P(union(c.map(([x, y, r]) => [x + r * 0.2, y - r * 0.15, r * 0.62])), C.peloLuz, 'opacity=".3"'));
  const k = Math.abs(Math.cos(gira * G));
  if (F.peinado === 'largo') pon([pt(180, 22, -40, mz(82, 95, k)), pt(180, 40, 40, mz(60, 94, k)), pt(180, 46, 120, mz(46, 82, k)), pt(180, 42, 168, mz(32, 60, k))]);
  if (F.peinado === 'mono' || F.peinado === 'rizado') pon([pt(180, 66, -128, 40)]);
  if (F.peinado === 'rizado') { const c = []; for (let fi = 0; fi < 3; fi += 1) for (let a = 0; a < 360; a += 30) { if (fi === 2 && Math.abs(((a + 540) % 360) - 180) < 70) continue; c.push(pt(a + fi * 15, [62, 88, 98][fi], [-126, -92, -44][fi], 27)); } const b = c.filter((q) => q[3] < 25); at.push(P(union(b.flatMap((q) => [q])), TINTA_COLOR, 'opacity="0"') + b.map((q) => P(union([q]), TINTA_COLOR, trazo(TINTA_COLOR, 10))).join('') + b.map((q) => P(union([q]), C.pelo)).join('')); }
  if (F.peinado === 'coletas') [-1, 1].forEach((l) => pon([pt(l * 112, 96, -52, 20), pt(l * 112, 124, -10, 30), pt(l * 112, 124, 46, 23), pt(l * 112, 114, 78, 9)], 10));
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
  const [cx, cy, cs] = proyecta(a.cabeza), pelvis = circ(a.piernas.map((p) => suma(p.cadera, [0, -8, 0])), () => 31 * W * mz(1, F.cintura, 0.5));
  // Cuello atlético: columna que se abre un poco hacia los hombros, solo con contorno a los lados; el borde de la camiseta va encima.
  const cuello = (() => {
    const deEspaldas = Math.cos(a.guinada * G) < -0.1, [x0, y0, s0] = proyecta(suma(a.cuello, [0, deEspaldas ? -4 : -2, 0])), [x1, y1, s1] = proyecta(m3(a.cuello, a.cabeza, deEspaldas ? 0.82 : 0.6)), r0 = 34 * W * s0, r1 = 29.5 * W * s1, l = (k) => `${n(x1 + k * r1)} ${n(y1)} C ${n(x1 + k * r1)} ${n(mz(y1, y0, 0.55))} ${n(x0 + k * r1)} ${n(mz(y1, y0, 0.75))} ${n(x0 + k * r0)} ${n(y0)}`;
    const v = (k) => `${n(x0 + k * r0)} ${n(y0)} C ${n(x0 + k * r1)} ${n(mz(y1, y0, 0.75))} ${n(x1 + k * r1)} ${n(mz(y1, y0, 0.55))} ${n(x1 + k * r1)} ${n(y1)}`, ys = mz(y1, y0, 0.62), my = (y) => mz(y1, y0, y);
    return P(`M ${l(-1)} L ${v(1)} Z`, deEspaldas ? C.piel : C.pielMed) + (deEspaldas ? '' : P(`M ${n(x1 - r1)} ${n(y1)} L ${n(x1 - r1)} ${n(ys)} Q ${n(x1)} ${n(my(1.0))} ${n(x1 + r1)} ${n(my(0.5))} L ${n(x1 + r1)} ${n(y1)} Z`, C.pielOsc)) + P(`M ${l(-1)} M ${l(1)}`, 'none', trazo(TINTA_COLOR, 3.8));
  })();
  const cab = `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n((pose.ladeo || 0) + (c.ladea || 0))}) scale(${(cs * F.cabeza * (1 + 0.1 * F.redondez)).toFixed(3)} ${(cs * F.cabeza * (1 - 0.15 * F.redondez)).toFixed(3)})">`, mel = melena(a.cabGuinada, c.cabecea), cara = `${Math.cos(a.cabGuinada * G) > 0.2 ? cab.replace('<g ', `<g data-vc-rostro="${F.nombre || F.base || 'persona'}" `) : cab}${cabezaCR(a.cabGuinada, c, C, F.variante, { craneo, envolvente, suaviza })}</g>`;
  const pelo = mel.atras ? `${cab}${mel.atras}</g>` : '', enBaston = F.accesorio === 'baston' ? a.brazos[1] : null, b0 = enBaston && proyecta(suma(enBaston.muneca, enBaston.dir, 20)), finBaston = b0 ? Math.min(a.suelo - 4, b0[1] + a.suelo + 75) : 0, baston = b0 ? P(`M ${n(b0[0] - 16)} ${n(b0[1] - 10)} Q ${n(b0[0] - 2)} ${n(b0[1] - 26)} ${n(b0[0] + 2)} ${n(b0[1])} L ${n(b0[0] + 6)} ${n(finBaston)}`, 'none', trazo(TINTA_COLOR, 18)) + P(`M ${n(b0[0] - 16)} ${n(b0[1] - 10)} Q ${n(b0[0] - 2)} ${n(b0[1] - 26)} ${n(b0[0] + 2)} ${n(b0[1])} L ${n(b0[0] + 6)} ${n(finBaston)}`, 'none', trazo('#8A5A34', 9)) : '';
  // De espaldas, cuello, cabeza y melena quedan más cerca de la cámara que los brazos.
  const espalda = Math.cos(a.guinada * G) < -0.1, brazos = porZ.filter(delante).map((q) => brazo(q)).join('');
  let s = '';
  if (!soloHuesos) s = pelo + porZ.filter((q) => !delante(q)).map((q) => brazo(q, true)).join('') + P(union(pelvis), TINTA_COLOR, trazo(TINTA_COLOR, 10)) + pies.map(pierna).join('') + P(union(pelvis), C.pantalonOsc) + (F.prenda === 'vestido' ? falda(a) : '') + t.fondo + t.cuerpo + cuello + t.collar + (espalda ? brazos + cara + baston : cara + baston + brazos);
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
