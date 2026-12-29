// Materiales con nombre: metal, tierra, barro, cemento, roca, ladrillo y arena, con su grano en metros y sus datos físicos.
//   material('cemento', { color, desgaste, grano })  para cualquier malla: no necesita uv y el grano mide lo mismo en un bloque y en una pared
//   quebrar(geometria, { cuanto, semilla })          bordes rotos y bultos en una forma ya hecha
//   FISICA.roca · fisica('roca')                     densidad, rebote, fricción y qué hace al chocar
//   crearRoca, crearTierraSeca, crearBarro…          formas que ya se reconocen por la silueta
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ---------- datos físicos */
/**
 * densidad en kg/m³ (el agua, 1000). Fuentes:
 *  [P] PNNL-15870 Rev. 1, «Compendium of Material Composition Data…», 2011, dominio público: https://digital.library.unt.edu/ark:/67531/metadc835293/
 *  [E] The Engineering ToolBox: https://www.engineeringtoolbox.com/density-solids-d_1265.html y …/dirt-mud-densities-d_1727.html
 * rebote: velocidad al salir entre velocidad al llegar, contra suelo duro. Medido en vidrio, madera y acero (bolas desde 92 cm sobre
 *   concreto, https://hypertextbook.com/facts/2006/restitution.shtml); en los demás es una estimación nuestra (aprox: 'rebote').
 * friccion: al deslizar, en seco. De https://www.engineeringtoolbox.com/friction-coefficients-d_778.html en acero, madera, goma, vidrio
 *   y tela (cada uno consigo mismo, la goma con concreto); en los demás, estimada (aprox: 'friccion').
 * choca: 'rebota' | 'queda' (golpea y casi no salta) | 'aplasta' (se deforma y no vuelve) | 'rompe' (desde rompeA, en m/s; estimado siempre)
 */
export const FISICA = {
  metal_pulido: { densidad: 8000, rebote: .60, friccion: .42, choca: 'rebota', aprox: [] }, // [P] acero 304
  metal_oxidado: { densidad: 7820, rebote: .45, friccion: .60, choca: 'rebota', aprox: ['rebote', 'friccion'] }, // [P] acero al carbono
  lamina: { densidad: 7820, rebote: .40, friccion: .42, choca: 'rebota', aprox: ['rebote'] }, // [P] acero al carbono
  hierro_negro: { densidad: 7150, rebote: .35, friccion: .45, choca: 'queda', aprox: ['rebote', 'friccion'] }, // [P] hierro colado gris
  tierra_seca: { densidad: 1520, rebote: .08, friccion: .65, choca: 'rompe', rompeA: 2, aprox: ['rebote', 'friccion'] }, // [P] tierra, media
  barro: { densidad: 1760, rebote: 0, friccion: .90, choca: 'aplasta', aprox: ['rebote', 'friccion'] }, // [E] arcilla mojada
  barro_cocido: { densidad: 1800, rebote: .25, friccion: .55, choca: 'rompe', rompeA: 2.5, aprox: ['rebote', 'friccion'] }, // [P] como ladrillo cocido
  cemento: { densidad: 2300, rebote: .20, friccion: .65, choca: 'queda', aprox: ['rebote', 'friccion'] }, // [P] concreto Portland
  roca: { densidad: 2690, rebote: .25, friccion: .65, choca: 'queda', aprox: ['rebote', 'friccion'] }, // [P] granito
  piedra_rio: { densidad: 2662, rebote: .30, friccion: .50, choca: 'queda', aprox: ['rebote', 'friccion'] }, // [P] media de cinco rocas
  piedra_tallada: { densidad: 2610, rebote: .20, friccion: .60, choca: 'queda', aprox: ['rebote', 'friccion'] }, // [P] caliza
  ladrillo: { densidad: 1800, rebote: .20, friccion: .60, choca: 'rompe', rompeA: 6, aprox: ['rebote', 'friccion'] }, // [P] ladrillo común
  arena: { densidad: 1700, rebote: 0, friccion: .60, choca: 'aplasta', aprox: ['rebote', 'friccion'] }, // [P]
  madera: { densidad: 720, rebote: .60, friccion: .48, choca: 'rebota', aprox: [] }, // [E] roble; el pino, menos
  vidrio: { densidad: 2400, rebote: .66, friccion: .40, choca: 'rompe', rompeA: 3, aprox: [] }, // [P] vidrio de ventana
  goma: { densidad: 920, rebote: .83, friccion: .70, choca: 'rebota', aprox: [] }, // [P] caucho natural; rebote de una bola de ligas
  corcho: { densidad: 225, rebote: .55, friccion: .55, choca: 'rebota', aprox: ['rebote', 'friccion'] }, // [E]
  tela: { densidad: 1500, rebote: 0, friccion: .30, choca: 'aplasta', aprox: ['rebote'] }, // [E] la fibra de algodón; doblada lleva aire y flota hasta mojarse
};
export const fisica = (nombre) => { const f = FISICA[nombre]; if (!f) throw new Error(`material «${nombre}»: hay ${Object.keys(FISICA).join(', ')}`); return f; };

/* ---------- ruido que se repite sin costura */
const TAU = Math.PI * 2, N = 1024, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const azar = (s = 1) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Ruido de 0 a 1; bx y by: manchas a lo ancho y a lo alto de la loseta. */
function nube(semilla, bx, octavas = 4, by = bx) {
  const r = azar(semilla), s = new Float32Array(N * N); let peso = 0;
  for (let o = 0, k = 1; o < octavas && bx << o <= N && by << o <= N; o++, k *= .5) {
    const cx = bx << o, cy = by << o, v = Float32Array.from({ length: cx * cy }, r), I = new Int32Array(N), J = new Int32Array(N), U = new Float32Array(N); peso += k;
    for (let x = 0; x < N; x++) { const u = x / N * cx, a = u | 0, f = u - a; I[x] = a; J[x] = (a + 1) % cx; U[x] = f * f * (3 - 2 * f); }
    for (let y = 0; y < N; y++) { let w = y / N * cy; const b = w | 0, p = b * cx, q = ((b + 1) % cy) * cx; w -= b; w = w * w * (3 - 2 * w); const f = y * N; for (let x = 0; x < N; x++) { const a = I[x], e = J[x], u = U[x], m = v[p + a] + (v[p + e] - v[p + a]) * u, n = v[q + a] + (v[q + e] - v[q + a]) * u; s[f + x] += k * (m + (n - m) * w); } }
  }
  for (let i = 0; i < s.length; i++) s[i] = cl((s[i] / peso - .5) * 1.7 + .5); return s;
}
/** Granos: n × n celdas. f(i, cerca, orilla, tono, otro): distancia al centro, distancia al borde (en celdas) y dos azares del grano. */
function granos(semilla, n, f) {
  const r = azar(semilla), P = Float32Array.from({ length: n * n * 4 }, r), e = n / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x * e, v = y * e, a = u | 0, b = v | 0; let d1 = 9, d2 = 9, k1 = 0;
    for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const k = (((j + n) % n) * n + (i + n) % n) * 4, dx = i + P[k] - u, dy = j + P[k + 1] - v, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; k1 = k; } else if (d < d2) d2 = d; }
    f(y * N + x, Math.sqrt(d1), Math.sqrt(d2) - Math.sqrt(d1), P[k1 + 2], P[k1 + 3]);
  }
}
/** Hoyitos redondos: cuantos por loseta, radio de a a b en puntos. pon(i, k): k de 0 (borde) a 1 (fondo). */
function hoyos(semilla, cuantos, a, b, pon) { const r = azar(semilla); for (let h = 0; h < cuantos; h++) { const X = r() * N, Y = r() * N, R = a + (b - a) * r() ** 3, e = .7 + r() * .6, m = Math.ceil(R * 1.5); for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const d = Math.hypot(x * e, y / e) / R; if (d < 1) pon((((Y + y | 0) + N) % N) * N + ((X + x | 0) + N) % N, 1 - d * d); } } }

/* ---------- las losetas: h altura en mm, t tono de 0 a 1, b hueco o mancha de 0 a 1 */
const DIBUJO = {
  metal_pulido(h, t, b) { const r = azar(3), m = nube(5, 3, 5); for (let i = 0; i < h.length; i++) t[i] = m[i];
    for (let q = 0; q < 420; q++) { let x = r() * N, y = r() * N; const a = r() * TAU, l = 40 + r() * 260, g = .2 + r() * .8, c = (r() - .5) * .004; for (let s = 0; s < l; s++) { x += Math.cos(a + c * s); y += Math.sin(a + c * s); const k = ((y + N * 4 | 0) % N) * N + (x + N * 4 | 0) % N; h[k] -= .012 * g; b[k] = Math.max(b[k], g * Math.sin(s / l * Math.PI)); } } },
  metal_oxidado(h, t, b) { const m = nube(11, 7, 5), f = nube(12, 40, 4), g = nube(13, 160, 2); granos(14, 70, (i, d, o, c) => { t[i] = cl(.25 + .4 * f[i] + .35 * c * g[i]); h[i] = .5 * f[i] + .25 * g[i] + .35 * c * ss(0, .12, o); }); for (let i = 0; i < h.length; i++) b[i] = m[i]; },
  lamina(h, t, b) { const f = nube(21, 6, 5), w = nube(22, 24, 3); const v = nube(24, 90, 2, 6); granos(23, 22, (i, d, o, c, e) => { const k = ss(0, .10, o); t[i] = cl(.5 + (.62 * (c - .5) + .25 * (e - .5) * (v[i] - .3)) * k + .25 * (w[i] - .5) + .10 * (1 - k)); h[i] = .02 * f[i]; b[i] = f[i]; }); },
  hierro_negro(h, t, b) { const f = nube(31, 90, 3), m = nube(32, 5, 5); granos(33, 110, (i, d, o, c) => { h[i] = .35 * f[i] + .22 * (1 - d) * c; t[i] = cl(.5 * f[i] + .5 * c); b[i] = m[i]; }); },
  tierra_seca(h, t, b) { const m = nube(41, 13, 5), f = nube(42, 128, 3); granos(43, 95, (i, d, o, c, e) => { const g = c > .45 ? Math.sqrt(Math.max(0, 1 - d * d * 1.7)) * (c - .3) : 0; h[i] = .9 * g + .5 * f[i] + 1.4 * m[i]; t[i] = cl(.5 * m[i] + .36 * f[i] + .14 * e * ss(0, .3, g)); b[i] = .3 * (1 - ss(0, .3, g)) * (1 - f[i]); });
    const w = nube(45, 70, 3); granos(44, 30, (i, d, o, c, e) => { const g = c > .86 ? Math.sqrt(Math.max(0, 1 - (d + .22 * (w[i] - .5)) ** 2 * (16 + 30 * e))) : 0; if (g > 0) { h[i] += 3 * g; t[i] = cl(t[i] + (.4 * e - .1) * ss(0, .4, g)); b[i] *= 1 - g; } }); },
  barro(h, t, b) { const a = nube(51, 7, 4), c = nube(52, 30, 4), m = nube(53, 12, 4); for (let i = 0; i < h.length; i++) { const q = a[i] * .75 + c[i] * .25; h[i] = 9 * a[i] + 2.2 * c[i]; t[i] = cl(.7 * q + .3 * m[i]); b[i] = 1 - ss(.32, .62, q); } },
  barro_cocido(h, t, b) { const l = nube(61, 3, 3, 96), f = nube(62, 200, 2), m = nube(63, 12, 5); for (let i = 0; i < h.length; i++) { h[i] = .45 * l[i] + .12 * f[i]; t[i] = cl(.55 * m[i] + .12 * l[i] + .33 * f[i]); } hoyos(64, 500, 1, 5, (i, k) => { h[i] -= .4 * k; b[i] = Math.max(b[i], k * .8); }); },
  cemento(h, t, b) { const m = nube(71, 13, 5), f = nube(72, 180, 2), g = nube(73, 26, 4), v = nube(74, 40, 3, 12); for (let i = 0; i < h.length; i++) { h[i] = .32 * f[i] + .7 * g[i]; t[i] = cl(.18 + .26 * m[i] + .2 * f[i] + .2 * v[i]); }
    granos(75, 190, (i, d, o, c, e) => { if (c > .9 && d < .5) t[i] = cl(t[i] + (e > .5 ? .1 : -.14) * ss(.5, .3, d)); }); hoyos(76, 420, 1.5, 8, (i, k) => { h[i] -= 2.4 * Math.sqrt(k); b[i] = Math.max(b[i], Math.sqrt(k)); }); },
  roca(h, t, b) { const m = nube(81, 11, 5), f = nube(82, 60, 4); granos(83, 215, (i, d, o, c, e) => { const g = c < .13 ? .08 : c > .80 ? .74 + .2 * e : .38 + .16 * e, k = ss(0, .22, o); t[i] = cl(.45 + (g - .45) * k + .34 * (f[i] - .5) + .3 * (m[i] - .5)); h[i] = 3.2 * m[i] + 1.1 * f[i] + .22 * c; });
    const w = nube(84, 9, 4); granos(85, 5, (i, d, o) => { b[i] = 1 - ss(0, .022, Math.abs(o + .16 * (w[i] - .5) + .05) ); h[i] -= 2.4 * b[i]; }); },
  piedra_rio(h, t, b) { const m = nube(91, 3, 5), f = nube(92, 120, 3), v = nube(93, 5, 5); granos(94, 200, (i, d, o, c) => { t[i] = cl(.55 * m[i] + .3 * f[i] + (c > .93 ? .3 : c < .06 ? -.3 : 0) + .1); h[i] = .25 * f[i] + .6 * v[i]; b[i] = Math.pow(1 - Math.abs(2 * v[i] - 1), 34); }); },
  piedra_tallada(h, t, b) { const m = nube(101, 12, 5), f = nube(102, 90, 3), c = nube(103, 60, 2, 9); for (let i = 0; i < h.length; i++) { h[i] = 1.5 * c[i] + .7 * f[i] + 1.2 * m[i]; t[i] = cl(.6 * m[i] + .25 * f[i] + .15 * c[i]); } hoyos(104, 700, 1.5, 9, (i, k) => { h[i] -= 1.6 * k; b[i] = Math.max(b[i], k); }); },
  ladrillo(h, t, b) { const m = nube(111, 12, 4), f = nube(112, 160, 3), l = nube(113, 4, 4, 40); granos(114, 120, (i, d, o, c) => { h[i] = .8 * f[i] + .7 * l[i] + (c > .9 ? .5 * (1 - d) : 0); t[i] = cl(.45 * m[i] + .35 * f[i] + (c > .94 ? .3 : c < .06 ? -.28 : 0) * ss(0, .25, o) + .1); }); hoyos(115, 230, 1.2, 9, (i, k) => { h[i] -= 1.5 * Math.sqrt(k); b[i] = Math.max(b[i], Math.sqrt(k)); }); },
  arena(h, t, b) { const m = nube(121, 6, 5); granos(122, 190, (i, d, o, c, e) => { h[i] = .55 * Math.sqrt(Math.max(0, 1 - d * d * 1.3)) * (.6 + .4 * e) + 1.6 * m[i]; t[i] = c < .09 ? .02 : c > .82 ? 1 : .22 + .55 * c; b[i] = .85 * (1 - ss(0, .28, o)); }); },
};
/**
 * lado: metros que mide la loseta · colores: [oscuro, medio, claro] · pinta: color c, aspereza r y metal k a partir de
 * a (tono), b (hueco), m (tono a gran escala), n (hueco a gran escala), uD (desgaste) y P (posición en metros)
 */
const FICHAS = {
  metal_pulido: { lado: .35, desgaste: .1, colores: ['#c4c9ce', '#dfe3e7', '#f2f4f6'], metal: 1, pinta: 'c = mix(uB, uC, m); r = .09 + .10 * smoothstep(.45, .9, m) * (.4 + uD) + .35 * b * uD; k = 1.;' },
  metal_oxidado: { lado: .45, desgaste: .6, colores: ['#2a150d', '#63321d', '#935329'], metal: 1, pinta: `float hoja = texture2D(uTex, vec2((P.x + P.z) * 5., P.y * .35) / uLado).b, cu = n * .5 + b * .32 + hoja * .18 + (a - .5) * .14, ox = smoothstep(.72 - uD * .46, .80 - uD * .46, cu), fuera = smoothstep(.66 - uD * .46, .73 - uD * .46, cu);
  vec3 her = mix(uA, mix(uB, uC, smoothstep(.45, .95, a)), smoothstep(.05, .85, a + (m - .5) * .6)); c = mix(vec3(.30, .31, .32) * (.8 + .4 * m), uC * .5, fuera * .7); c = mix(c, her, ox); r = mix(.34 + .25 * a, .95, ox); k = 1. - max(ox, fuera * .5); pend *= mix(.12, 1., ox);` },
  lamina: { lado: .45, desgaste: .3, colores: ['#aab2b8', '#bfc7cc', '#d6dce0'], metal: 1, pinta: 'c = mix(uA, uC, a); c = mix(c, vec3(.62, .64, .64), smoothstep(.62, .95, n) * uD); r = .26 + .20 * (1. - a) + .22 * smoothstep(.5, .9, n) * uD; k = 1. - .5 * smoothstep(.65, .95, n) * uD;' },
  hierro_negro: { lado: .3, desgaste: .3, colores: ['#17181a', '#2b2c2f', '#46474a'], metal: 1, pinta: 'c = mix(uA, uC, a * .7 + m * .3); float ox = smoothstep(1.05 - uD * .7, 1.25 - uD * .7, b * .6 + n * .5 + a * .15); c = mix(c, vec3(.17, .055, .02), ox * .8); r = mix(.46 + .2 * a, .9, ox); k = mix(.75, .1, ox);' },
  tierra_seca: { lado: .5, desgaste: .4, colores: ['#6a4d33', '#a08058', '#c8aa80'], pinta: 'c = a < .5 ? mix(uA, uB, a * 2.) : mix(uB, uC, a * 2. - 1.); c *= (.82 + .36 * m) * (1. - .55 * b); r = 1.;' },
  barro: { lado: .6, desgaste: .6, colores: ['#21160e', '#45301f', '#6a4f36'], pinta: 'c = mix(uA, mix(uB, uC, m), a) * (1. - .35 * b); r = mix(.62, .16, clamp(b * 1.2 + (n - .4) * .5, 0., 1.) * (.3 + uD));' },
  barro_cocido: { lado: .4, desgaste: .3, colores: ['#94502f', '#b4663f', '#cc8a62'], pinta: 'c = a < .5 ? mix(uA, uB, a * 2.) : mix(uB, uC, a * 2. - 1.); c = mix(c, vec3(.78, .66, .54), smoothstep(.55, .95, m) * uD * .8) * (1. - .4 * b); r = .86;' },
  cemento: { lado: .6, desgaste: .4, colores: ['#7d7c78', '#a3a19b', '#c4c2bb'], pinta: 'c = a < .5 ? mix(uA, uB, a * 2.) : mix(uB, uC, a * 2. - 1.); c *= 1. - .22 * smoothstep(.5, .9, m) * (.4 + uD); c *= 1. - .62 * b; r = .93;' },
  roca: { lado: .5, desgaste: .4, colores: ['#2f2e31', '#7d7973', '#c4beb2'], pinta: 'c = a < .4 ? mix(uA, uB, a * 2.5) : mix(uB, uC, (a - .4) * 1.667); c *= (.72 + .5 * m) * (1. - .7 * b); c = mix(c, vec3(.20, .19, .10), smoothstep(.62, .95, n + m * .2) * uD * .35); r = .82 - .2 * step(.8, a);' },
  piedra_rio: { lado: .5, desgaste: .3, colores: ['#55575a', '#86878a', '#b3b1ab'], pinta: 'c = a < .5 ? mix(uA, uB, a * 2.) : mix(uB, uC, a * 2. - 1.); c = mix(c, vec3(.74, .72, .67), b * .26) * (.8 + .4 * m); r = .62;' },
  piedra_tallada: { lado: .5, desgaste: .4, colores: ['#8f7f63', '#c3b393', '#e2d6bb'], pinta: 'c = a < .5 ? mix(uA, uB, a * 2.) : mix(uB, uC, a * 2. - 1.); c *= 1. - .3 * smoothstep(.45, .9, m) * (.4 + uD); c *= 1. - .5 * b; r = .9;' },
  ladrillo: { lado: .3, desgaste: .4, colores: ['#6b3424', '#9c5038', '#bf7b5c'], pinta: 'c = a < .5 ? mix(uA, uB, a * 2.) : mix(uB, uC, a * 2. - 1.); c = mix(c, vec3(.74, .66, .58), smoothstep(.6, 1., m) * uD * .55); c *= 1. - .55 * b; r = .95;' },
  arena: { lado: .26, desgaste: 0, colores: ['#6e4f30', '#cda566', '#f0d9a6'], pinta: 'c = a < .3 ? mix(uA, uB, a * 3.333) : mix(uB, uC, (a - .3) * 1.4286); c *= (.88 + .24 * m) * (1. - .45 * b); r = 1. - .25 * step(.97, a);' },
};
export const MATERIALES = Object.keys(FICHAS);

const PEND = 2, hechas = {};
function loseta(nombre) {
  if (hechas[nombre]) return hechas[nombre];
  const h = new Float32Array(N * N), t = new Float32Array(N * N), b = new Float32Array(N * N), d = new Uint8Array(N * N * 4), paso = FICHAS[nombre].lado * 1000 / N * 2 * PEND; DIBUJO[nombre](h, t, b);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, f = y * N; // inclinación real: milímetros que sube por milímetro que avanza
    d[i * 4] = 127.5 + 127.5 * cl((h[f + (x + 1) % N] - h[f + (x + N - 1) % N]) / paso, -1, 1); d[i * 4 + 1] = 127.5 + 127.5 * cl((h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) / paso, -1, 1); d[i * 4 + 2] = 255 * cl(b[i]); d[i * 4 + 3] = 255 * cl(t[i]); }
  const x = new T.DataTexture(d, N, N); x.wrapS = x.wrapT = T.RepeatWrapping; x.magFilter = T.LinearFilter; x.minFilter = T.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 8; x.needsUpdate = true; return (hechas[nombre] = x);
}
/** Lo que refleja el metal: un taller con ventanas altas, horizonte oscuro y suelo cálido. Sube y baja con la luz del plano. */
let taller = null;
function reflejo() {
  if (taller) return taller; const w = 512, h = 256, d = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, a = x / w, i = (y * w + x) * 4; let c = v > .5 ? [.55, .62, .70].map((q) => q * (.35 + 1.3 * ss(.5, 1, v))) : [.66, .64, .61].map((q) => q * (.55 + .75 * ss(.5, .1, v)));
    if (v < .46) { const z = .5 / (.5 - v), q = Math.cos(a * TAU) * z, p = Math.sin(a * TAU) * z; c = c.map((n) => n * (.70 + .30 * ss(-.8, .8, Math.sin(q * 1.1 + .8) * Math.cos(p * .8)))); } { const o = ss(.13, .0, Math.abs(v - .48)); c = c.map((q) => q + (.28 - q) * o * .7); } const f = (a * 3) % 1, k = ss(.10, .34, f) * ss(.72, .48, f) * ss(.55, .66, v) * ss(.90, .74, v); if (k > 0) c = c.map((q, j) => q + ([3.2, 3.1, 2.9][j] - q) * k * (a * 3 < 1 ? 1 : .6)); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 1; }
  taller = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType); taller.mapping = T.EquirectangularReflectionMapping; taller.minFilter = taller.magFilter = T.LinearFilter; taller.wrapS = T.RepeatWrapping; taller.needsUpdate = true; return taller;
}
/**
 * Material con nombre (los de MATERIALES). color: tono principal, los demás lo siguen · desgaste: 0 nuevo a 1 (óxido, manchas; en el
 * barro, agua) · grano: 1 es el tamaño real, 2 el doble · relieve: 1 el real · semilla: otro trozo del mismo material.
 */
export function material(nombre, { color = null, desgaste, grano = 1, relieve = 1, semilla = 0, ...o } = {}) {
  const F = FICHAS[nombre]; if (!F) throw new Error(`material «${nombre}»: hay ${MATERIALES.join(', ')}`);
  const [A, B, C] = F.colores.map((c) => new T.Color(c)); if (color) { const q = new T.Color(color), k = ['r', 'g', 'b'].map((x) => q[x] / Math.max(B[x], .004)); for (const c of [A, B, C]) { c.r = Math.min(1, c.r * k[0]); c.g = Math.min(1, c.g * k[1]); c.b = Math.min(1, c.b * k[2]); } }
  const r = azar(semilla * 977 + 5), u = { uTex: { value: loseta(nombre) }, uA: { value: A }, uB: { value: B }, uC: { value: C }, uD: { value: desgaste ?? F.desgaste }, uLado: { value: F.lado * grano }, uRel: { value: relieve }, uSem: { value: semilla ? new T.Vector3(r(), r(), r()) : new T.Vector3() } };
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: F.metal ? 1 : 0, ...o }); m.userData.material = nombre; m.userData.fisica = FISICA[nombre];
  if (F.metal) { m.envMap = reflejo(); m.onBeforeRender = (R, S) => { m.envMapIntensity = .15 + S.environmentIntensity * 2.6; }; }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `varying vec3 vMet, vNob;\n${s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec3 e = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vec4 q = vec4(position, 1.); vec3 n = normal;
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
  #endif
  vMet = q.xyz * e; vNob = n / e; }`)}`;
    s.fragmentShader = `varying vec3 vMet, vNob; uniform mat3 normalMatrix; uniform sampler2D uTex; uniform vec3 uA, uB, uC, uSem; uniform float uD, uLado, uRel;
vec4 cara3(vec3 q, vec3 dx, vec3 dy, vec3 w, inout vec3 g) { vec4 s = vec4(0.), t;
  if (w.x > 0.) { t = textureGrad(uTex, q.zy, dx.zy, dy.zy); s += w.x * t; g.zy += w.x * (t.rg * 2. - 1.); }
  if (w.y > 0.) { t = textureGrad(uTex, q.xz, dx.xz, dy.xz); s += w.y * t; g.xz += w.y * (t.rg * 2. - 1.); }
  if (w.z > 0.) { t = textureGrad(uTex, q.xy, dx.xy, dy.xy); s += w.z * t; g.xy += w.z * (t.rg * 2. - 1.); } return s; }
vec4 lejos3(vec3 q, vec3 w) { return textureLod(uTex, q.zy, 3.5) * w.x + textureLod(uTex, q.xz, 3.5) * w.y + textureLod(uTex, q.xy, 3.5) * w.z; }
${s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  vec3 P = vMet, nO = normalize(vNob), pend = vec3(0.); float r = 1., k = 0.;
  { vec3 w = max(abs(nO) - .28, 0.); w = w * w * w; w /= w.x + w.y + w.z; vec3 q = P / uLado + uSem, dx = dFdx(P) / uLado, dy = dFdy(P) / uLado;
  vec4 s = cara3(q, dx, dy, w, pend), z = lejos3(q * .173 + .37, w); pend *= ${PEND.toFixed(1)} * uRel; float a = s.a, b = s.b, m = z.a, n = z.b; vec3 c;
  ${F.pinta}
  diffuseColor.rgb *= c; }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * r;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * k;')
    .replace('#include <normal_fragment_maps>', `{ vec3 g = pend - nO * dot(pend, nO), nV = normalize(normalMatrix * normalize(nO - g)); normal = faceDirection < 0. ? -nV : nV; }`)}`;
  };
  m.customProgramCacheKey = () => `material ${nombre}`; return m;
}

/* ---------- la forma: bordes rotos, bultos, grietas */
const cruce = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Ruido suave en el espacio, de -1 a 1. */
const bulto3 = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), s = (q) => q * q * (3 - 2 * q), u = s(x - a), v = s(y - b), w = s(z - c), l = (p, q, k) => p + (q - p) * k; return 2 * l(l(l(cruce(a, b, c), cruce(a + 1, b, c), u), l(cruce(a, b + 1, c), cruce(a + 1, b + 1, c), u), v), l(l(cruce(a, b, c + 1), cruce(a + 1, b, c + 1), u), l(cruce(a, b + 1, c + 1), cruce(a + 1, b + 1, c + 1), u), v), w) - 1; };
const montes = (x, y, z, o = 4) => { let s = 0, k = .5; for (let i = 0; i < o; i++, k *= .5, x *= 2.03, y *= 2.03, z *= 2.03) s += k * bulto3(x + i * 7.1, y, z); return s; };
const pieza = (g, m, p, padre, sombra = true) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); o.castShadow = o.receiveShadow = sombra; padre?.add(o); return o; };
/**
 * Irregulariza una forma ya hecha, sin abrirla por las costuras: bultos y mordidas de `cuanto` metros, del tamaño `cada`.
 * Necesita puntos suficientes (caja o torno con segmentos). Lo que está en y = 0 se queda apoyado.
 */
export function quebrar(geo, { cuanto = .012, cada = .12, mordidas = .5, semilla = 1 } = {}) {
  geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal, S = new Map(), llave = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 2e4)).join(), s = semilla * 13.7;
  for (let i = 0; i < p.count; i++) { const k = llave(i), a = S.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); S.set(k, a); }
  const D = Array.from({ length: p.count }, (_, i) => { const a = S.get(llave(i)), l = Math.hypot(...a) || 1, x = p.getX(i) / cada + s, y = p.getY(i) / cada, z = p.getZ(i) / cada; const d = montes(x, y, z) - mordidas * 1.6 * Math.max(0, bulto3(x * 1.7 + 9, y * 1.7, z * 1.7) - .35); return a.map((q) => q / l * d * cuanto); });
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) + D[i][0], y < 1e-5 ? y : Math.max(0, y + D[i][1]), p.getZ(i) + D[i][2]); }
  for (const k of ['uv', 'normal', 'uv1']) geo.deleteAttribute(k); const g = mergeVertices(geo, 1e-5); g.computeVertexNormals(); return g;
}
/** Superficie redonda de borde limpio: orilla(ángulo) da el radio y alto(x, z) la altura, en metros. */
function terreno(orilla, alto, anillos = 110, vueltas = 380) {
  const p = [0, alto(0, 0), 0], x = []; for (let j = 1; j <= anillos; j++) for (let i = 0; i < vueltas; i++) { const a = i / vueltas * TAU, r = orilla(a) * j / anillos, X = Math.cos(a) * r, Z = Math.sin(a) * r; p.push(X, j === anillos ? 0 : alto(X, Z), Z); }
  const k = (j, i) => 1 + (j - 1) * vueltas + i % vueltas; for (let i = 0; i < vueltas; i++) { x.push(0, k(1, i + 1), k(1, i)); for (let j = 1; j < anillos; j++) x.push(k(j, i), k(j, i + 1), k(j + 1, i), k(j, i + 1), k(j + 1, i + 1), k(j + 1, i)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return g;
}

function formaRoca({ tam = .3, tipo = 'roca', semilla = 1, detalle = 34 } = {}) {
  const r = azar(semilla * 31 + 7), rio = tipo === 'piedra_rio', e = rio ? [1, .52 + r() * .16, .72 + r() * .16] : [1, .68 + r() * .2, .8 + r() * .2], R = tam / 2;
  const planos = Array.from({ length: rio ? 3 : 15 }, () => { const n = new T.Vector3(r() - .5, r() - .5, r() - .5).normalize(); return [n, rio ? .82 + r() * .12 : .62 + r() * .26]; });
  const g = mergeVertices((() => { const q = new T.IcosahedronGeometry(1, detalle); q.deleteAttribute('uv'); q.deleteAttribute('normal'); return q; })(), 1e-5), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); let l = 1; for (const [n, d] of planos) { const c = v.dot(n); if (c > .05) l = Math.min(l, d / c); }
    l = rio ? l * .5 + .5 : l; const s = semilla * 5.3, b = rio ? .05 * montes(v.x * 1.3 + s, v.y * 1.3, v.z * 1.3, 2) : .10 * montes(v.x * 2.2 + s, v.y * 2.2, v.z * 2.2, 5) - .07 * Math.max(0, bulto3(v.x * 4 + s, v.y * 4, v.z * 4) - .3);
    v.multiplyScalar((l + b) * R); p.setXYZ(i, v.x * e[0], v.y * e[1], v.z * e[2]);
  }
  let y = 9; for (let i = 0; i < p.count; i++) y = Math.min(y, p.getY(i)); const corte = y + tam * (rio ? .03 : .15); for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), corte) - corte);
  g.computeVertexNormals(); return g;
}
/** Roca de cantos partidos, apoyada. tipo: 'roca' o 'piedra_rio' (lisa y aplastada). tam: metros a lo ancho. familia: roca */
export function crearRoca({ tam = .4, tipo = 'roca', semilla = 1, ...o } = {}) { const g = new T.Group(); pieza(formaRoca({ tam, tipo, semilla }), material(tipo, { semilla, ...o }), null, g); return g; }
/** Piedras de río juntas en el suelo, de varios tamaños y tonos. familia: roca */
export function crearPiedrasRio({ cuantas = 9, ancho = .9, semilla = 3 } = {}) {
  const g = new T.Group(), r = azar(semilla), T3 = ['#86878a', '#9a8f80', '#6f7479', '#a5a39b'], ya = [];
  for (let i = 0; i < cuantas; i++) { const a = i * 2.4, tam = ancho * (.24 - .12 * i / cuantas + r() * .05); let d = 0; while (ya.some(([x, z, t]) => Math.hypot(Math.cos(a) * d - x, Math.sin(a) * d - z) < (tam + t) * .57)) d += .01; ya.push([Math.cos(a) * d, Math.sin(a) * d, tam]); const o = pieza(formaRoca({ tam, tipo: 'piedra_rio', semilla: semilla + i, detalle: 18 }), material('piedra_rio', { color: T3[i % 4], semilla: i + 1 }), [Math.cos(a) * d, 0, Math.sin(a) * d], g); o.rotation.y = r() * TAU; }
  return g;
}
/** Suelo de tierra seca y agrietada: placas que se levantan por los bordes, metidas en tierra suelta. familia: tierra */
export function crearTierraSeca({ ancho = 1.3, fondo = 1, placa = .095, semilla = 2, ...o } = {}) {
  const r = azar(semilla), nx = Math.ceil(ancho / placa) + 2, nz = Math.ceil(fondo / placa) + 2, S = [], g = new T.Group(), partes = [], X2 = ancho * .5, Z2 = fondo * .5;
  const borde = (a) => { const c = Math.cos(a), t = Math.sin(a); return 1 / Math.hypot(c / X2, t / Z2) * (.93 + .16 * montes(c * 2 + semilla, 0, t * 2, 3)); }, dentro = (x, z) => Math.hypot(x, z) / borde(Math.atan2(z, x));
  const G = Array.from({ length: Math.ceil(ancho * fondo / (placa * placa * 5)) }, () => [(r() - .5) * ancho, (r() - .5) * fondo]), grupo = (x, z) => { let m = 9, k = 0; G.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - z); if (d < m) { m = d; k = i; } }); return k; }; // grietas anchas entre grupos, finas dentro
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = (i - (nx - 1) / 2 + (r() - .5) * .95) * placa, z = (j - (nz - 1) / 2 + (r() - .5) * .95) * placa; S.push([x, z, grupo(x, z)]); }
  for (const [cx, cz, cg] of S) { if (dentro(cx, cz) > .84) continue;
    let q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [cx + x * placa * 1.6, cz + z * placa * 1.6]);
    for (const [ox, oz, og] of S) { const dx = ox - cx, dz = oz - cz, l = Math.hypot(dx, dz); if (!l || l > placa * 4) continue; const lado = ([x, z]) => ((x - cx) * dx + (z - cz) * dz) / l - l / 2 + (cg === og ? .0006 : .0026 + .0016 * cruce(cx + ox, 1, cz + oz)), s = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length], u = lado(a), v = lado(b); if (u <= 0) s.push(a); if (u * v < 0) { const k = u / (u - v); s.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); q = s; if (q.length < 3) break; }
    if (q.length < 3) continue;
    let area = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; area += a[0] * b[1] - a[1] * b[0]; }); if (Math.abs(area) < placa * placa * .06) continue;
    const mx = q.reduce((s, a) => s + a[0], 0) / q.length, mz = q.reduce((s, a) => s + a[1], 0) / q.length, K = 80, linea = [], largo = q.map((a, i) => Math.hypot(q[(i + 1) % q.length][0] - a[0], q[(i + 1) % q.length][1] - a[1])), tot = largo.reduce((x, y) => x + y);
    for (let i = 0; i < K; i++) { let d = i / K * tot, e = 0; while (d > largo[e] && e < largo.length - 1) d -= largo[e++]; const a = q[e], b = q[(e + 1) % q.length], k = d / largo[e]; linea.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    for (let v = 0; v < 1; v++) linea.splice(0, K, ...linea.map((a, i) => { const p = linea[(i + K - 1) % K], n = linea[(i + 1) % K]; return [(a[0] * 2 + p[0] + n[0]) / 4, (a[1] * 2 + p[1] + n[1]) / 4]; })); // esquinas gastadas
    for (const p of linea) { const [x, z] = p; p[0] += .020 * montes(x * 16, 0, z * 16, 4); p[1] += .020 * montes(x * 16, 9, z * 16, 4); } // la misma ondulación a los dos lados: la grieta serpentea
    const alza = .001 + r() * .004, base = r() * .001, pos = [], idx = [], A = [[.99, -.014], [1, .0140], [.996, .0156], [.98, .0162], [.88, .0155], [.7, .0142], [.4, .0135], [.2, .013]];
    for (const [k, y] of A) for (const [x, z] of linea) { const X = mx + (x - mx) * k, Z = mz + (z - mz) * k; pos.push(X, y < 0 ? y : y + base + alza * k ** 5 + .003 * montes(X * 14, 3, Z * 14, 3), Z); }
    pos.push(mx, .013 + base, mz); const c = A.length * K; for (let a = 0; a < A.length - 1; a++) for (let i = 0; i < K; i++) { const n = (i + 1) % K; idx.push(a * K + i, (a + 1) * K + i, a * K + n, a * K + n, (a + 1) * K + i, (a + 1) * K + n); } for (let i = 0; i < K; i++) idx.push(c - K + i, c, c - K + (i + 1) % K);
    if (area > 0 !== true) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); h.setIndex(idx); h.computeVertexNormals(); partes.push(h);
  }
  const suelta = (x, z) => { const d = dentro(x, z), k = ss(.70, .84, d); return (.004 + k * (.026 + .010 * montes(x * 13, 0, z * 13, 4))) * ss(1, .93, d); };
  pieza(mergeGeometries(partes), material('tierra_seca', { color: '#a4855d', relieve: .45, semilla, ...o }), [0, .012, 0], g); pieza(terreno(borde, suelta, 100, 320), material('tierra_seca', { color: '#94744e', semilla: semilla + 1, ...o }), null, g); return g;
}
/** Montón de tierra suelta con terrones y piedritas. familia: tierra */
export function crearMontonTierra({ ancho = 1, alto = .34, semilla = 4, ...o } = {}) {
  const R = ancho / 2, s = semilla * 3.1, borde = (a) => R * (.86 + .14 * montes(Math.cos(a) * 1.6 + s, 0, Math.sin(a) * 1.6, 3) + .03 * montes(Math.cos(a) * 9 + s, 5, Math.sin(a) * 9, 3)), orilla = (x, z) => borde(Math.atan2(z, x));
  const cima = (x, z) => { const d = Math.hypot(x, z) / orilla(x, z); return d >= 1 ? 0 : Math.max(0, alto * (1 - d) ** 1.05 * (1 + .1 * montes(x * 5 + s, 1, z * 5)) + .05 * montes(x * 11 + s, 2, z * 11, 4) * ss(1, .75, d)); };
  const g = new T.Group(), m = material('tierra_seca', { color: '#7d5a38', semilla, ...o }), r = azar(semilla); pieza(terreno(borde, cima), m, null, g);
  const formas = [1, 2, 3].map((k) => formaRoca({ tam: 1, semilla: k + 40, detalle: 4 })), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  for (const f of formas) { const n = 48, t = new T.InstancedMesh(f, m, n); for (let i = 0; i < n; i++) { const a = r() * TAU, d = borde(a) * (.12 + .8 * Math.sqrt(r())), x = Math.cos(a) * d, z = Math.sin(a) * d, tam = .012 + .055 * r() ** 3; M.compose(new T.Vector3(x, Math.max(0, (cima(x, z) + Math.min(cima(x - tam * .4, z), cima(x + tam * .4, z), cima(x, z - tam * .4), cima(x, z + tam * .4))) / 2) - tam * .06, z), q.setFromEuler(e.set((r() - .5) * .6, r() * TAU, (r() - .5) * .6)), new T.Vector3(tam, tam, tam)); t.setMatrixAt(i, M); } t.castShadow = t.receiveShadow = true; t.computeBoundingSphere(); g.add(t); }
  return g;
}
/** Barro mojado: lodo revuelto, una huella de zapato con dibujo y charquitos. familia: barro */
export function crearBarro({ ancho = 1.1, fondo = .9, huella = true, semilla = 1, ...o } = {}) {
  const s = semilla * 4.7, borde = (a) => { const c = Math.cos(a), t = Math.sin(a); return .5 / Math.hypot(c / ancho, t / fondo) * (.87 + .2 * montes(c * 1.8 + s, 0, t * 1.8, 3) + .05 * montes(c * 8 + s, 2, t * 8, 3)); }, dentro = (x, z) => Math.hypot(x, z) / borde(Math.atan2(z, x));
  const pie = (x, z) => { const a = .4, X = x * Math.cos(a) + z * Math.sin(a), Z = z * Math.cos(a) - x * Math.sin(a), k = (Z + .15) / .3, w = .041 + .014 * Math.exp(-(((k - .26) / .2) ** 2)) - .012 * Math.exp(-(((k - .62) / .13) ** 2)); return [((Math.abs(X + .010 * Math.cos(k * 3.1)) / w) ** 3 + (Math.abs(Z) / .15) ** 3) ** (1 / 3), Z, k]; };
  const alto = (x, z) => { const d = dentro(x, z), k = Math.sqrt(ss(1, .72, d)); let y = k * (.036 + .034 * montes(x * 5 + s, 0, z * 5, 3) + .022 * montes(x * 15 + s, 4, z * 15, 3) + .008 * montes(x * 40, 2, z * 40, 2));
    if (huella) { const [p, Z, q] = pie(x, z), c = ss(2.4, 1.5, p); y = y * (1 - c) + c * (.046 + .3 * (y - .04)); y += .016 * ss(1.9, 1.25, p) * ss(1, 1.15, p); const h = ss(1.1, .97, p), taco = q > .56 && q < .70 ? .012 : 0; y = y * (1 - h) + h * (.010 + taco + .009 * ss(-.2, .3, Math.sin(Z * 230))); } return Math.max(.0005, y); };
  const g = new T.Group(); pieza(terreno(borde, alto, 130, 380), material('barro', { semilla, ...o }), null, g);
  const a = new T.MeshStandardMaterial({ color: '#2a1d12', roughness: .03, transparent: true, opacity: .8, envMap: reflejo() }); a.onBeforeRender = (R, S) => { a.envMapIntensity = .1 + S.environmentIntensity * 1.4; }; pieza(terreno((x) => borde(x) * .8, () => .013, 2, 90).deleteAttribute('normal'), a, null, g); g.children[1].geometry.computeVertexNormals(); g.children[1].castShadow = false; return g;
}
/** Arena: montón con su pendiente natural y un derrumbe, ondas de viento al pie y granos sueltos en la orilla. familia: arena */
export function crearArena({ ancho = 1.2, semilla = 1, ...o } = {}) {
  const R = ancho / 2, s = semilla * 2.3, borde = (a) => { const c = Math.cos(a), t = Math.sin(a); return R * (.86 + .16 * montes(c * 1.4 + s, 0, t * 1.4, 2) + .10 * montes(c * 7 + s, 3, t * 7, 4)); }, dentro = (x, z) => Math.hypot(x, z) / borde(Math.atan2(z, x));
  const alto = (x, z) => {
    const a = Math.atan2(z + .12, x), d = Math.hypot(x, z + .12), cae = ss(.5, .12, Math.abs(a - 1.25)), cono = R * .50 - .64 * (Math.sqrt(d * d + .0005) - .022) * (1 + .06 * Math.sin(a * 3 + s)) - .018 * cae * ss(.05, .16, d) + .012 * montes(x * 9 + s, 4, z * 9, 4) * ss(.02, .15, d);
    const q = (z * 1.0 + x * .25) * 13 + 1.1 * montes(x * 3 + s, 1, z * 3, 3), u = q - Math.floor(q), onda = .015 * (u < .68 ? ss(0, 1, u / .68) : 1 - ss(0, 1, (u - .68) / .32)), k = ss(1, .55, dentro(x, z)), falda = k * .018 + onda * ss(1, .72, dentro(x, z)) * ss(-.004, -.05, cono - .02), h = .012, m = cl(.5 + (cono - falda) / (2 * h));
    return Math.max(0, falda + (cono - falda) * m + h * m * (1 - m)); };
  const g = new T.Group(), m = material('arena', { semilla, ...o }), r = azar(semilla + 9); pieza(terreno(borde, alto, 170, 420), m, null, g);
  const n = 1500, t = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), m, n), M = new T.Matrix4(), q = new T.Quaternion(); for (let i = 0; i < n; i++) { const a = r() * TAU, d = borde(a) * (.97 + .22 * r() ** 2.6), e = .0011 + .0016 * r(); t.setMatrixAt(i, M.compose(new T.Vector3(Math.cos(a) * d, e * .6, Math.sin(a) * d), q, new T.Vector3(e, e * .8, e))); } t.castShadow = t.receiveShadow = true; t.computeBoundingSphere(); g.add(t); return g;
}
const formaLadrillo = (a, h, f, semilla = 1) => { const q = new RoundedBoxGeometry(a, h, f, 2, .004), b = new T.BoxGeometry(a, h, f, 26, 8, 13), p = b.attributes.position; q.dispose(); for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + h / 2); return quebrar(b, { cuanto: .0028, cada: .03, mordidas: 2, semilla }); };
/** Un ladrillo de barro cocido, con cantos gastados. familia: ladrillo */
export function crearLadrillo({ ancho = .24, alto = .065, fondo = .115, semilla = 1, ...o } = {}) { const g = new T.Group(); pieza(formaLadrillo(ancho, alto, fondo, semilla), material('ladrillo', { semilla, ...o }), null, g); return g; }
/** Pared de ladrillos de verdad, uno a uno, con mezcla hundida. Cada ladrillo tiene su tono. familia: ladrillo */
export function crearMuroLadrillo({ ancho = 1.6, alto = 1.2, fondo = .115, junta = .012, semilla = 1, ...o } = {}) {
  const g = new T.Group(), a = .24, h = .065, r = azar(semilla), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), l = [], filas = Math.round(alto / (h + junta));
  for (let j = 0; j < filas; j++) for (let x = -ancho / 2 - (j % 2) * (a + junta) / 2; x < ancho / 2 - .02; x += a + junta) { const i = Math.max(x, -ancho / 2), d = Math.min(x + a, ancho / 2); if (d - i > .03) l.push([(i + d) / 2, j * (h + junta), d - i]); }
  const t = new T.InstancedMesh(formaLadrillo(a, h, fondo, semilla), material('ladrillo', { semilla, ...o }), l.length); l.forEach(([x, y, w], i) => { const vuelta = r() < .5; M.compose(new T.Vector3(x, y, (r() - .5) * .006), q.setFromEuler(e.set(0, vuelta ? Math.PI : 0, 0)), new T.Vector3(w / a, 1, 1)); t.setMatrixAt(i, M); const k = .72 + r() * .5; t.setColorAt(i, new T.Color(k * (1 + (r() - .5) * .1), k * (.94 + r() * .14), k * (.92 + r() * .16))); }); t.castShadow = t.receiveShadow = true; t.computeBoundingSphere(); g.add(t);
  const A = filas * (h + junta) - junta - .008; pieza(new T.BoxGeometry(ancho - .012, A, fondo - .014), material('cemento', { color: '#b5aea0', relieve: 1.6 }), [0, A / 2, 0], g); return g;
}
/** Bloque hueco de cemento, el de construcción. familia: cemento */
export function crearBloqueCemento({ ancho = .4, alto = .2, fondo = .2, semilla = 1, ...o } = {}) {
  const f = new T.Shape(), a = ancho / 2, b = fondo / 2, r = .006; f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.lineTo(a, -b + r); f.lineTo(a, b - r); f.lineTo(a - r, b); f.lineTo(-a + r, b); f.lineTo(-a, b - r); f.lineTo(-a, -b + r); f.closePath();
  for (const s of [-1, 1]) { const w = a * .78 / 2, c = s * a * .475, d = b - .034, k = .02, h = new T.Path(); h.moveTo(c - w + k, -d); h.lineTo(c - w, -d + k); h.lineTo(c - w, d - k); h.lineTo(c - w + k, d); h.lineTo(c + w - k, d); h.lineTo(c + w, d - k); h.lineTo(c + w, -d + k); h.lineTo(c + w - k, -d); h.closePath(); f.holes.push(h); }
  const g = new T.Group(); pieza(new T.ExtrudeGeometry(f, { depth: alto - .008, bevelEnabled: true, bevelSize: .003, bevelThickness: .004, bevelSegments: 2 }).translate(0, 0, .004).rotateX(-Math.PI / 2), material('cemento', { relieve: 1.5, semilla, ...o }), null, g); return g;
}
const vuelta = (pts, m, g, seg = 96) => { const c = new T.SplineCurve(pts.map((p) => new T.Vector2(...p))); return pieza(new T.LatheGeometry(c.getPoints(pts.length * 9).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), seg), m, null, g); };
/** Jarra de metal pulido que refleja el lugar. familia: jarra */
export function crearJarraMetal({ alto = .26, material: nombre = 'metal_pulido', ...o } = {}) {
  const g = new T.Group(), m = material(nombre, { side: T.DoubleSide, ...o }), k = alto / .26; vuelta([[0, .003], [.05, .002], [.062, .006], [.085, .05], [.088, .095], [.066, .15], [.046, .19], [.047, .22], [.062, .258], [.064, .26], [.060, .258], [.044, .22], [.043, .19], [.06, .15], [.08, .095], [.06, .03], [0, .015]], m, g);
  { const q = g.children[0].geometry; q.deleteAttribute('uv'); q.deleteAttribute('normal'); const u = mergeVertices(q, 1e-5), p = u.attributes.position; // pico, al lado contrario del asa
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (!r) continue; const k = Math.exp(-((Math.atan2(z, -x) / .34) ** 2)) * ss(.212, .262, p.getY(i)); p.setXYZ(i, x * (1 + k * .024 / r), p.getY(i) + k * .006, z * (1 + k * .024 / r)); }
    u.computeVertexNormals(); g.children[0].geometry = u; }
  for (const [x, y, t] of [[.047, .2405, -.1], [.0815, .1205, -.4]]) { const o = pieza(new T.SphereGeometry(.013, 32, 20), m, [x, y, 0], g); o.scale.set(.42, 1.25, 1); o.rotation.z = -t; }
  const c = new T.CatmullRomCurve3([[.050, .240], [.075, .246], [.105, .244], [.128, .222], [.134, .19], [.126, .156], [.108, .132], [.078, .120]].map(([x, y]) => new T.Vector3(x, y, 0))); pieza(new T.TubeGeometry(c, 60, .0075, 16), m, null, g); g.scale.setScalar(k); return g;
}
/** Lámina ondulada de techo, vieja y oxidada, de pie. desgaste 0 a 1. familia: lamina */
export function crearLaminaOndulada({ ancho = .9, alto = 1.1, desgaste = .6, material: nombre = 'metal_oxidado', ...o } = {}) {
  const q = new T.PlaneGeometry(ancho, alto, 180, 6), p = q.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, .011 * Math.cos(p.getX(i) / .076 * TAU)); p.setY(i, p.getY(i) + alto / 2); } q.computeVertexNormals();
  const g = new T.Group(); pieza(q, material(nombre, { desgaste, side: T.DoubleSide, ...o }), null, g); return g;
}
/** Cubeta de lámina con aros y asa. familia: cubeta */
export function crearCubeta({ alto = .28, material: nombre = 'lamina', ...o } = {}) {
  const g = new T.Group(), m = material(nombre, { side: T.DoubleSide, ...o }), a = (r, y, t) => pieza(new T.TorusGeometry(r, t, 12, 90).rotateX(Math.PI / 2), m, [0, y, 0], g);
  pieza(new T.LatheGeometry([[0, .012], [.098, .012], [.1, 0], [.104, 0], [.142, .278]].map((p) => new T.Vector2(...p)), 96), m, null, g); a(.143, .28, .005); a(.118, .1, .0028); a(.131, .2, .0028);
  const as = new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI; return new T.Vector3(Math.cos(t) * .148, .255 + Math.sin(t) * .12, .02 + Math.sin(t) * .05); })); pieza(new T.TubeGeometry(as, 70, .0035, 12), material('hierro_negro'), null, g); for (const s of [-1, 1]) pieza(new RoundedBoxGeometry(.012, .035, .03, 3, .003), m, [s * .143, .255, .02], g); g.scale.setScalar(alto / .28); return g;
}
/** Vasija de barro cocido, torneada a mano. familia: vasija */
export function crearVasija({ alto = .34, ...o } = {}) { const g = new T.Group(); vuelta([[0, .002], [.07, 0], [.085, .008], [.13, .09], [.15, .17], [.125, .25], [.075, .29], [.072, .31], [.092, .338], [.088, .342], [.074, .334], [.063, .312], [.066, .288], [.112, .246], [.136, .17], [.11, .07], [0, .02]], material('barro_cocido', { side: T.DoubleSide, ...o }), g); g.scale.setScalar(alto / .34); return g; }
