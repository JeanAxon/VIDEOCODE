// Flores con pétalos de verdad (curvos, con nervios y borde ondulado) que se abren en la gráfica, y praderas de pasto que ondea.
// Una planta entera es 1 dibujo; un campo de cientos también. `abre` (0 capullo, 1 abierta) no recalcula nada en la CPU.
import * as THREE from 'three';
import { crearAzar, crearViento, materialVegetal, plantar, matricesDe, crearCosedora, texturaCalculada, ruido, color, recordar, GLSL_VIENTO } from './comun.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const TAU = Math.PI * 2; const ORO = 2.39996;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
const Y = V(0, 1, 0);

/** Lámina única: mitad izquierda, vetas finas de pétalo; mitad derecha, nervios de hoja. */
const lamina = () => recordar('lamina_flores', () => texturaCalculada(512, 512, (u, v) => {
  if (u < 0.5) { const x = u * 2; const f = ruido(x * 46 + 1.6 * ruido(x * 5, v * 3, 5, 3, 2), v * 3, 46, 3); const g = ruido(x * 90, v * 5, 90, 5, 4); const h = 0.55 * f + 0.45 * g; const l = 0.86 + 0.14 * h; return { h: 0.35 + 0.5 * h, c: [l, l, l] }; }
  const x = Math.abs((u - 0.5) * 4 - 1); const medio = Math.exp(-((x / 0.035) ** 2)); const k = (v - x * 0.42) * 9; const q = Math.abs(k - Math.round(k)); const lat = Math.exp(-((q / (0.075 * (1.15 - x))) ** 2)) * (1 - x * 0.55); const fino = ruido(u * 90, v * 90, 90, 90, 5); const n = Math.max(medio, lat * 0.7); const l = 0.8 + 0.09 * fino + 0.11 * Math.cos(q * TAU) * -0.5; return { h: 0.6 - 0.5 * n + 0.08 * fino, c: [l + n * 0.2, l + n * 0.17, l + n * 0.05] };
}));
const UV_PETALO = (x, v) => [0.02 + 0.46 * (x * 0.5 + 0.5), v]; const UV_HOJA = (x, v) => [0.5 + 0.5 * (x * 0.485 + 0.5), 0.01 + 0.98 * v]; const UV_LISO = [0.27, 0.5];

const EXTRAS = { aBisagra: [0, 0, 0], aGiro: [0, 0, 0, 0] };
/** Cada pétalo gira sobre su base; la punta va algo retrasada, como al abrirse de verdad. */
const ABRIR = `{ float c = (1. - uAbre) * aGiro.w; if (abs(c) > 1e-4) { vec3 e = aGiro.xyz, q = transformed - aBisagra; float s = sin(c), k = cos(c); transformed = aBisagra + q * k + cross(e, q) * s + e * dot(e, q) * (1. - k); objectNormal = objectNormal * k + cross(e, objectNormal) * s + e * dot(e, objectNormal) * (1. - k); } }`;

/** Pétalo: `perfil(v)` = medio ancho 0..1; `curva` = giro de la base a la punta; `cuenco` = hueco a lo ancho. */
function petalo(K, { base, giro, alza, largo, ancho, perfil, curva = 0.6, cuenco = 0.2, onda = 0, ondas = 3, tonos, cierra = 0, semilla = 0, w = [0, 0, 0.3], nu = 6, nv = 9, muesca = 0, redondo = 0.1, cabeza }) {
  const { o, q } = cabeza; const fuera = V(Math.sin(giro), 0, Math.cos(giro)); const lado = V(Math.cos(giro), 0, -Math.sin(giro)); const b = K.n; const i0 = K.indices; const pie = fuera.clone().multiplyScalar(base.r).add(V(0, base.y, 0)); let c = V(); let a = alza;
  const eje = lado.clone().applyQuaternion(q); const bis = pie.clone().applyQuaternion(q).add(o);
  for (let j = 0; j <= nv; j += 1) {
    const v = j / nv; const t = fuera.clone().multiplyScalar(Math.cos(a)).add(V(0, Math.sin(a), 0)); const n = fuera.clone().multiplyScalar(-Math.sin(a)).add(V(0, Math.cos(a), 0));
    for (let i = 0; i <= nu; i += 1) {
      const x = (i / nu) * 2 - 1; const an = perfil(v) * ancho; const rizo = onda * v * v * Math.sin(x * ondas * 2.2 + semilla * 5 + v * 3) * (0.4 + 0.6 * Math.abs(x)); const retira = -muesca * largo * Math.exp(-((x / 0.28) ** 2)) * suave((v - 0.75) * 4);
      const p = pie.clone().add(c).addScaledVector(lado, x * an).addScaledVector(n, cuenco * an * x * x * (1 - 0.35 * v) + rizo * largo).addScaledVector(t, retira - redondo * largo * Math.abs(x) ** 2.4 * v * v);
      const T = tonos(v, Math.abs(x)); K.v(p.applyQuaternion(q).add(o), n.clone().applyQuaternion(q), ...UV_PETALO(x, v * 0.98 + 0.01), T, [w[0], w[1], w[2] * v], { aBisagra: [bis.x, bis.y, bis.z], aGiro: [eje.x, eje.y, eje.z, -cierra] });
    }
    c = c.clone().addScaledVector(t, largo / nv); a -= curva / nv * (0.35 + 1.3 * v);
  }
  K.rejilla(b, nu, nv); K.alisar(b, i0);
}
/** Hoja con nervios, doblez central y borde aserrado u ondulado. */
function hoja(K, { o, dir, largo, ancho, cae = 0.5, dobla = 0.35, sierra = 0, tono, w = [0, 0, 0.5], perfil = (v) => Math.sin(Math.PI * v ** 0.72) ** 0.85, ondea = 0, nv = 14 }) {
  const b = K.n; const i0 = K.indices; const D = dir.clone().normalize(); const lado = V(0, 1, 0).cross(D).normalize(); let a = Math.asin(lim(D.y, -1, 1)); const plano = V(D.x, 0, D.z).normalize(); let c = o.clone(); const nu = 6;
  for (let j = 0; j <= nv; j += 1) { const v = j / nv; const t = plano.clone().multiplyScalar(Math.cos(a)).add(V(0, Math.sin(a), 0)); const n = plano.clone().multiplyScalar(-Math.sin(a)).add(V(0, Math.cos(a), 0)); const an = Math.max(0.0008, perfil(v) * ancho) * (1 + sierra * (j % 2 ? 0.16 : -0.1));
    for (let i = 0; i <= nu; i += 1) { const x = (i / nu) * 2 - 1; const p = c.clone().addScaledVector(lado, x * an).addScaledVector(n, dobla * an * Math.abs(x) + ondea * largo * Math.sin(v * 9 + x * 2) * Math.abs(x)); const k = tono.clone().multiplyScalar(0.72 + 0.35 * v - 0.08 * Math.abs(x)); K.v(p, n, ...UV_HOJA(x, v), k, [w[0], w[1], w[2] * v]); }
    c = c.clone().addScaledVector(t, largo / nv); a -= cae * 2 / nv * (0.3 + 1.4 * v); }
  K.rejilla(b, nu, nv); K.alisar(b, i0);
}
function tallo(K, pts, r0, r1, tono, w = () => [0, 0, 0], lados = 7) {
  const cv = new THREE.CatmullRomCurve3(pts); const n = pts.length * 5; const b = K.n; let N = V(1, 0, 0);
  for (let i = 0; i <= n; i += 1) { const t = i / n; const p = cv.getPoint(t); const T = cv.getTangent(t); N.addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N); for (let j = 0; j <= lados; j += 1) { const a = (j / lados) * TAU; const m = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); K.v(p.clone().addScaledVector(m, r0 + (r1 - r0) * t), m, ...UV_LISO, tono.clone().multiplyScalar(0.7 + 0.4 * t), w(t)); } }
  K.rejilla(b, lados, n);
}
const BOLA = new THREE.IcosahedronGeometry(1, 1); const BOLITA = new THREE.OctahedronGeometry(1, 1);
/** Granitos (polen, semillas, botones): pocas caras y luz suave. */
function grano(K, p, r, tono, estira = V(1, 1, 1), q = null, w) { const b = K.n; const g = (r < 0.004 ? BOLITA : BOLA).attributes.position; for (let i = 0; i < g.count; i += 1) { const n = V().fromBufferAttribute(g, i); const z = n.clone().multiply(estira).multiplyScalar(r); if (q) { z.applyQuaternion(q); n.applyQuaternion(q); } K.v(z.add(p), n, ...UV_LISO, tono.clone().multiplyScalar(0.72 + 0.3 * n.y), w); } for (let i = 0; i < g.count; i += 3) K.tri(b + i, b + i + 1, b + i + 2); }
const mezcla = (...paradas) => { const c = paradas.map(([v, k]) => [v, color(k)]); return (v) => { for (let i = 1; i < c.length; i += 1) if (v <= c[i][0]) return c[i - 1][1].clone().lerp(c[i][1], suave((v - c[i - 1][0]) / (c[i][0] - c[i - 1][0]))); return c[c.length - 1][1].clone(); }; };
const cabezaEn = (o, mira) => ({ o, q: new THREE.Quaternion().setFromUnitVectors(Y, mira.clone().normalize()) });
/** Ancho de un pétalo que acaba redondo: crece hasta `m` y conserva `fin` en la punta (la redondez la da `redondo`). */
const redonda = (m, fin, pie = 0.26) => (v) => (v < m ? pie + (1 - pie) * suave(v / m) : 1 - (1 - fin) * ((v - m) / (1 - m)) ** 2); const ancha = redonda(0.6, 0.66); const lanza = (v) => Math.max(0.02, Math.sin(Math.PI * (0.1 + 0.9 * v) ** 0.8)) ** 0.8;
const VERDE = color('#4c7a2e');

/* ------------------------------------------------------------------ especies: cada una construye su planta en metros reales (se agranda con `escala`) */
export const FLORES = {
  rosa: { color: '#c81e3a', hace(K, r, C) {
    const cima = V(0.012, 0.42, 0.01); tallo(K, [V(), V(-0.012, 0.14, 0.006), V(0.01, 0.3, 0), cima], 0.0042, 0.0034, color('#476b2c')); const cab = cabezaEn(cima, V(0.22, 1, 0.5)); const o = cab.o;
    const osc = color(C).multiplyScalar(0.42); const med = color(C); const cla = color(C).lerp(color('#ffd9dc'), 0.3);
    grano(K, o.clone().addScaledVector(V(0.22, 1, 0.5).normalize(), -0.006), 0.0078, osc, V(1, 1, 1), cab.q);
    for (let i = 0; i < 5; i += 1) petalo(K, { cabeza: cab, base: { r: 0.006, y: -0.002 }, giro: i * TAU / 5, alza: 0.05, largo: 0.034, ancho: 0.0055, perfil: (v) => (1 - v) ** 0.7 + 0.05, curva: 0.9, cuenco: 0.4, nu: 2, nv: 5, tonos: () => VERDE.clone().multiplyScalar(0.9) });
    const N = 34; for (let i = 0; i < N; i += 1) { const t = i / (N - 1); const L = 0.026 + 0.024 * t ** 0.8; petalo(K, { cabeza: cab, base: { r: 0.0012 + 0.0078 * t, y: 0.007 - 0.003 * t }, giro: i * ORO + r.entre(-0.12, 0.12), alza: 1.52 - 1.02 * t ** 1.35, largo: L * r.entre(0.95, 1.06), ancho: 0.0095 + 0.0155 * t ** 0.75, perfil: ancha, curva: -0.75 + 2.35 * t ** 1.1, cuenco: 0.85 - 0.5 * t, onda: 0.028 * t, semilla: i, redondo: 0.3, cierra: 0.3 + 0.85 * t, nu: 10, nv: 12, w: [r(), 0, 0.12 * t], tonos: (v, x) => osc.clone().lerp(med, suave(v * 1.35 + 0.1 * t)).lerp(cla, suave((v - 0.8) * 4) * (0.12 + 0.3 * t) + 0.08 * x * v) }); }
    for (const [y, a] of [[0.13, 0.6], [0.21, 3.4], [0.28, 5.2]]) { const d = V(Math.sin(a), 0.55, Math.cos(a)).normalize(); const p = V(0, y, 0.002); const q = p.clone().addScaledVector(d, 0.05); tallo(K, [p, p.clone().addScaledVector(d, 0.025), q], 0.0017, 0.0012, VERDE); const w = [r(), 0.15, 0.4]; hoja(K, { o: q, dir: d.clone().setY(0.25), largo: 0.07, ancho: 0.021, sierra: 0.8, tono: color('#3f6d2b'), w, nv: 18 }); for (const s of [-1, 1]) hoja(K, { o: p.clone().addScaledVector(d, 0.036), dir: d.clone().applyAxisAngle(Y, s * 1.15).setY(0.2), largo: 0.05, ancho: 0.016, sierra: 0.8, tono: color('#467631'), w, nv: 16 }); }
    for (let i = 0; i < 9; i += 1) { const a = r() * TAU; const d = V(Math.sin(a), 0.25, Math.cos(a)); petalo(K, { cabeza: { o: V(0, 0.05 + i * 0.036, 0.003), q: new THREE.Quaternion() }, base: { r: 0.003, y: 0 }, giro: Math.atan2(d.x, d.z), alza: 0.3, largo: 0.0075, ancho: 0.0016, perfil: (v) => 1 - v * 0.95, curva: 0.8, nu: 2, nv: 2, tonos: () => color('#8a4a34'), w: [0, 0, 0] }); }
  } },
  girasol: { color: '#ffb90f', hace(K, r, C) {
    const cima = V(0.03, 1.25, 0.05); const mira = V(0.12, 0.42, 1).normalize(); const pts = [V(), V(-0.02, 0.45, -0.02), V(0.02, 1.0, -0.035), V(0.026, 1.2, 0.0), cima]; const eje = new THREE.CatmullRomCurve3(pts); tallo(K, pts, 0.0135, 0.0105, color('#5f8a35')); const cab = cabezaEn(cima.clone().addScaledVector(mira, 0.02), mira); const R = 0.082;
    for (let i = 0; i < 26; i += 1) petalo(K, { cabeza: cab, base: { r: 0.055, y: -0.012 }, giro: i * ORO, alza: 0.1, largo: 0.062, ancho: 0.013, perfil: (v) => (1 - v) ** 0.75 + 0.03, curva: 0.7, nu: 2, nv: 5, tonos: () => color('#55822f').multiplyScalar(r.entre(0.8, 1.1)), cierra: 0.9 });
    const b = K.n; const dom = (q) => 0.02 * Math.cos(Math.min(1.45, q * 1.45)) - 0.006 * Math.exp(-((q / 0.28) ** 2)); for (let j = 0; j <= 12; j += 1) for (let i = 0; i <= 32; i += 1) { const q = j / 12; const a = -(i / 32) * TAU; K.v(V(Math.sin(a) * q * R, dom(q) - 0.004, Math.cos(a) * q * R).applyQuaternion(cab.q).add(cab.o), mira, ...UV_LISO, color('#2b1709')); } K.rejilla(b, 32, 12);
    const S = 620; for (let i = 0; i < S; i += 1) { const q = Math.sqrt((i + 0.5) / S); const a = i * ORO; const fuera = V(Math.sin(a), 0, Math.cos(a)); const p = fuera.clone().multiplyScalar(q * R).add(V(0, dom(q), 0)); const flor = suave((q - 0.62) * 5); const cc = color('#6d7a2c').lerp(color('#4a2a10'), suave(q * 2.6)).lerp(color('#c9781a'), flor * 0.8).multiplyScalar(r.entre(0.75, 1.25)); const giro = new THREE.Quaternion().setFromUnitVectors(Y, fuera.clone().multiplyScalar(0.55 * q).add(Y).normalize()).premultiply(cab.q); grano(K, p.applyQuaternion(cab.q).add(cab.o), 0.0024 + 0.0007 * q, cc, V(0.85, 1.5 + 1.7 * flor, 0.85), giro); }
    for (let fila = 0; fila < 3; fila += 1) for (let i = 0; i < 21; i += 1) { const a = (i + fila / 3) / 21 * TAU + r.entre(-0.07, 0.07); const t0 = r.entre(0.88, 1.1); petalo(K, { cabeza: cab, base: { r: R * (0.95 - fila * 0.04), y: 0.006 - fila * 0.005 }, giro: a, alza: 0.5 - fila * 0.2 + r.entre(-0.12, 0.12), largo: 0.112 * t0, ancho: 0.0185, redondo: 0.05, perfil: (v) => lanza(v) * (0.55 + 0.45 * suave(v * 3)), curva: 0.55 + r.entre(-0.25, 0.4), cuenco: 0.45, onda: 0.022, semilla: i + fila * 30, cierra: -1.35 - 0.1 * fila, w: [r(), 0, 0.35], nv: 9, nu: 4, tonos: ((m) => (v) => m(v).multiplyScalar(0.92 + 0.12 * t0))(mezcla([0, '#b8560a'], [0.3, C], [1, '#ffd545'])) }); }
    for (let i = 0; i < 8; i += 1) { const y = 0.2 + i * 0.115; const a = i * ORO; const d = V(Math.sin(a), 0.5, Math.cos(a)).normalize(); const p = eje.getPoint(y / 1.25); const q = p.clone().addScaledVector(d, 0.1); tallo(K, [p, p.clone().addScaledVector(d, 0.05).add(V(0, 0.006, 0)), q.clone().addScaledVector(d, 0.012)], 0.0052, 0.0036, color('#5f8a35')); hoja(K, { o: q, dir: d.clone().setY(0.2), largo: 0.27 - i * 0.014, ancho: 0.1 - i * 0.005, cae: 0.62, dobla: 0.22, sierra: 0.35, ondea: 0.02, tono: color('#4d7d2e').multiplyScalar(r.entre(0.88, 1.1)), w: [r(), 0.4, 0.6], perfil: (v) => (v < 0.28 ? 0.35 + 0.65 * suave(v / 0.28) : Math.max(0, 1 - ((v - 0.28) / 0.72) ** 1.35)), nv: 20 }); }
  } },
  margarita: { color: '#ffffff', hace(K, r, C) {
    const cima = V(0.015, 0.3, 0.012); const mira = V(0.15, 1, 0.55).normalize(); tallo(K, [V(), V(-0.01, 0.12, 0), V(0.008, 0.24, 0), cima], 0.0022, 0.0018, color('#5c8a3a')); const cab = cabezaEn(cima, mira); grano(K, cima.clone().addScaledVector(mira, -0.002), 0.009, VERDE, V(1, 0.6, 1), cab.q);
    for (let f = 0; f < 2; f += 1) for (let i = 0; i < 17; i += 1) petalo(K, { cabeza: cab, base: { r: 0.0085, y: 0.003 - f * 0.0016 }, giro: (i + f * 0.5) / 17 * TAU + r.entre(-0.06, 0.06), alza: 0.28 - f * 0.12 + r.entre(-0.1, 0.1), largo: 0.027 * r.entre(0.92, 1.08), ancho: 0.0039, redondo: 0.12, perfil: redonda(0.6, 0.72, 0.5), curva: 0.5 + r.entre(-0.15, 0.3), cuenco: 0.35, muesca: 0.05, cierra: -1.15, w: [r(), 0, 0.2], nu: 6, nv: 8, tonos: mezcla([0, '#c9cf9e'], [0.25, C], [1, C]) });
    for (let i = 0; i < 190; i += 1) { const q = Math.sqrt((i + 0.5) / 190); const a = i * ORO; const p = V(Math.sin(a) * q * 0.0102, 0.0036 + 0.0052 * Math.sqrt(1 - 0.92 * q * q), Math.cos(a) * q * 0.0102); grano(K, p.applyQuaternion(cab.q).add(cab.o), 0.00082, color('#f2a90c').lerp(color('#ffd23d'), q).multiplyScalar(r.entre(0.85, 1.12)), V(1, 1.4, 1), cab.q); }
    for (let i = 0; i < 9; i += 1) { const a = i * ORO; hoja(K, { o: V(0, 0.004 + i * 0.003, 0), dir: V(Math.sin(a), 0.75, Math.cos(a)), largo: r.entre(0.05, 0.085), ancho: 0.0095, cae: 0.75, sierra: 1.6, tono: color('#4f8133'), w: [r(), 0.1, 0.4], nv: 14, perfil: (v) => 0.22 + 0.78 * suave((v - 0.25) * 2.2) - suave((v - 0.8) * 5) * 0.95 }); }
  } },
  tulipan: { color: '#f0483e', hace(K, r, C) {
    const cima = V(0.01, 0.36, 0.008); tallo(K, [V(), V(-0.006, 0.12, 0), V(0.006, 0.26, 0), cima], 0.0044, 0.0036, color('#7ba155')); const cab = cabezaEn(cima, V(0.08, 1, 0.16)); const llama = mezcla([0, '#f7d774'], [0.16, C], [1, C]); const borde = color(C).lerp(color('#ffd6a0'), 0.62);
    for (let f = 0; f < 2; f += 1) for (let i = 0; i < 3; i += 1) petalo(K, { cabeza: cab, base: { r: 0.003 + f * 0.0015, y: 0 }, giro: (i + f * 0.5) / 3 * TAU, alza: 0.5 - f * 0.12, largo: 0.071, ancho: 0.0235, redondo: 0.16, perfil: redonda(0.45, 0.2, 0.3), curva: -1.35 + f * 0.05, cuenco: 0.6, onda: 0.012, semilla: i + f * 3, cierra: -0.34, nu: 10, nv: 14, w: [r(), 0, 0.12], tonos: (v, x) => llama(v).multiplyScalar(0.82 + 0.25 * v).lerp(borde, suave((x - 0.72) * 3.4) * 0.55 * suave(v * 2)) });
    for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU; const p = V(Math.sin(a) * 0.006, 0.022, Math.cos(a) * 0.006); grano(K, p.applyQuaternion(cab.q).add(cab.o), 0.0021, color('#2a1830'), V(0.7, 3, 0.7), cab.q); }
    for (const [a, l, al] of [[0.5, 0.27, 1.25], [3.5, 0.23, 1.15], [2.1, 0.17, 1.0]]) hoja(K, { o: V(Math.sin(a) * 0.004, 0.004, Math.cos(a) * 0.004), dir: V(Math.sin(a) * Math.cos(al), Math.sin(al), Math.cos(a) * Math.cos(al)), largo: l, ancho: 0.022, cae: 0.6, dobla: 0.75, ondea: 0.012, tono: color('#6f9a5a'), w: [r(), 0.25, 0.35], nv: 18 });
  } },
  amapola: { color: '#e8321c', hace(K, r, C) {
    const cima = V(0.02, 0.4, 0.01); tallo(K, [V(), V(-0.015, 0.15, 0), V(0.012, 0.32, -0.01), cima], 0.002, 0.0016, color('#6d8f4a')); const cab = cabezaEn(cima, V(0.2, 1, 0.75)); const T = mezcla([0, '#1a0a12'], [0.13, '#2a0c12'], [0.27, C], [1, C]); const cl = color(C).lerp(color('#ff9a6a'), 0.45);
    for (let f = 0; f < 2; f += 1) for (let i = 0; i < 2; i += 1) petalo(K, { cabeza: cab, base: { r: 0.002, y: 0.002 - f * 0.001 }, giro: (i + f * 0.5) * Math.PI + 0.3, alza: 0.55 - 0.22 * f, largo: 0.043, ancho: 0.036, redondo: 0.42, perfil: redonda(0.75, 0.86, 0.14), curva: 0.2, cuenco: 0.42, onda: 0.075, ondas: 6, semilla: i * 2 + f + r(), cierra: -0.95, nu: 18, nv: 14, w: [r(), 0, 0.55], tonos: (v, x) => T(v).lerp(cl, 0.35 * suave((v - 0.55) * 2) + 0.08 * x) });
    grano(K, V(0, 0.007, 0).applyQuaternion(cab.q).add(cab.o), 0.0045, color('#8a9a52'), V(1, 1.25, 1), cab.q); for (let i = 0; i < 70; i += 1) { const a = i * ORO; const q = r.entre(0.006, 0.0115); grano(K, V(Math.sin(a) * q, r.entre(0.006, 0.0115), Math.cos(a) * q).applyQuaternion(cab.q).add(cab.o), 0.00095, color('#1c1220'), V(1, 1.7, 1), cab.q); }
    for (let i = 0; i < 9; i += 1) { const a = i * ORO; hoja(K, { o: V(0, 0.004 + i * 0.011, 0), dir: V(Math.sin(a), 0.7, Math.cos(a)), largo: 0.095 - i * 0.004, ancho: 0.0165, cae: 0.8, sierra: 3.4, tono: color('#55803c'), w: [r(), 0.12, 0.5], nv: 18, perfil: (v) => Math.sin(Math.PI * (0.08 + 0.9 * v)) }); }
    const pb = V(-0.055, 0.29, 0.03); tallo(K, [V(-0.004, 0.02, 0), V(-0.045, 0.2, 0.01), V(-0.057, 0.31, 0.02), pb], 0.0016, 0.0012, color('#6d8f4a')); grano(K, pb, 0.0085, color('#6f9148'), V(0.8, 1.35, 0.8));
  } },
  lavanda: { color: '#8a63d2', hace(K, r, C) {
    for (let t = 0; t < 13; t += 1) { const a = t * ORO; const ab = 0.045 + 0.075 * Math.sqrt(t / 13); const H = r.entre(0.3, 0.42); const fin = V(Math.sin(a) * ab, H, Math.cos(a) * ab); const f = r(); tallo(K, [V(Math.sin(a) * 0.012, 0, Math.cos(a) * 0.012), V(Math.sin(a) * ab * 0.45, H * 0.5, Math.cos(a) * ab * 0.45), fin], 0.0015, 0.001, color('#7d9468'), (v) => [f, v * 0.5, 0], 5); const d = fin.clone().normalize().lerp(Y, 0.6).normalize();
      for (let i = 0; i < 72; i += 1) { const v = i / 72; const b = i * 1.35 + Math.floor(i / 6) * 0.4; const g = (0.0078 * Math.sin(Math.PI * (0.16 + 0.78 * v))) * r.entre(0.85, 1.15); const p = fin.clone().addScaledVector(d, -0.03 + 0.09 * (Math.floor(i / 6) * 6 / 72) + r.entre(0, 0.006)).add(V(Math.sin(b) * g, 0, Math.cos(b) * g)); const q = new THREE.Quaternion().setFromUnitVectors(Y, V(Math.sin(b), 0.9, Math.cos(b)).normalize()); grano(K, p, 0.0034, color(C).lerp(color(i % 3 ? '#5b3d9e' : '#c3a6f5'), r.entre(0, 0.55)), V(0.75, 1.45, 0.75), q, [f, 0.5, 0.15]); }
    } for (let i = 0; i < 34; i += 1) { const a = i * ORO; hoja(K, { o: V(Math.sin(a) * 0.015, 0.003, Math.cos(a) * 0.015), dir: V(Math.sin(a), r.entre(0.9, 2), Math.cos(a)), largo: r.entre(0.09, 0.16), ancho: 0.0034, cae: 0.35, tono: color('#a5bb96'), w: [r(), 0.15, 0.3], nv: 6 }); }
  } },
};

const formaDe = (tipo, semilla, c) => recordar(`flor_${tipo}_${semilla}_${c}`, () => { const K = crearCosedora(EXTRAS); FLORES[tipo].hace(K, crearAzar(semilla * 53 + tipo.length), c); return K.cerrar(); });
const materialFlor = (aire, uAbre) => { const l = lamina(); return materialVegetal({ mapa: l.mapa, relieve: l.relieve, relieveK: 1.2, paso: 0.55, tintePaso: '#fff0b8', cede: 0.05, viento: aire, rugoso: 0.58, brillo: 0.25, volumen: false, declara: 'attribute vec3 aBisagra; attribute vec4 aGiro; uniform float uAbre;', uniformes: { uAbre }, extraVertice: ABRIR }); };

/**
 * Flor completa (tallo, hojas y pétalos) o un campo con `sitios: [{ x, z, giro, escala }]`, siempre en 1 dibujo.
 * tipo: rosa · girasol · margarita · tulipan · amapola · lavanda. Está en metros reales: usa `escala` para un primer plano.
 * Devuelve { grupo, poner(t, { abre: 0..1, fuerza }) }.
 */
export function crearFlor(tipo = 'rosa', { semilla = 1, color: c = null, escala = 1, sitios = null, viento = null } = {}) {
  if (!FLORES[tipo]) throw new Error(`No existe la flor «${tipo}». Hay: ${Object.keys(FLORES).join(', ')}`);
  const aire = viento || crearViento({ fuerza: 0.6 }); const uAbre = { value: 1 }; const grupo = new THREE.Group(); grupo.name = `flor_${tipo}`;
  // El viento se cuenta en metros: en una flor pequeña cede en proporción a su tamaño.
  const m = plantar(formaDe(tipo, semilla, c || FLORES[tipo].color), materialFlor(aire, uAbre), sitios ? matricesDe(sitios) : null); m.name = 'planta'; m.material.userData.u.uCede.value = tipo === 'girasol' ? 0.035 : 0.16; grupo.add(m); grupo.scale.setScalar(escala);
  return { grupo, viento: aire, poner(t = 0, { abre = 1, fuerza = 0.6 } = {}) { aire.poner(t, fuerza); uAbre.value = abre; } };
}

/** Reparte sitios sin amontonarlos: siembra({ ancho, fondo, cuantos, separa, libre: (x, z) => bool }). */
export function siembra({ ancho = 4, fondo = 4, cuantos = 60, separa = 0.12, escala = [0.85, 1.2], semilla = 1, centro = [0, 0], inclina = 0.12, libre = () => true, altura = () => 0 } = {}) {
  const r = crearAzar(semilla * 7919); const s = []; for (let k = 0; k < cuantos * 14 && s.length < cuantos; k += 1) { const x = centro[0] + (r() - 0.5) * ancho; const z = centro[1] + (r() - 0.5) * fondo; if (!libre(x, z) || s.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < separa * separa)) continue; s.push({ x, z, y: altura(x, z), giro: r() * TAU, escala: r.entre(...escala), inclina: (r() - 0.5) * 2 * inclina }); } return s;
}

/** Pasto: miles de briznas en 1 dibujo; cada una se coloca y ondea en la gráfica. `altura(x, z)` sigue el terreno. */
export function crearPasto({ ancho = 6, fondo = 6, densidad = 1600, alto = 0.16, colores = ['#3f6b24', '#8dbb45', '#c9c46a'], semilla = 1, viento = null, centro = [0, 0], altura = () => 0, libre = () => true, suelo = true } = {}) {
  const aire = viento || crearViento(); const r = crearAzar(semilla * 101); const n = Math.min(160000, Math.round(ancho * fondo * densidad)); const sitio = []; const forma = [];
  for (let i = 0; i < n; i += 1) { const x = centro[0] + (r() - 0.5) * ancho; const z = centro[1] + (r() - 0.5) * fondo; if (!libre(x, z)) continue; const mata = ruido(x * 1.7 + 50, z * 1.7 + 50, 999, 999, 3); sitio.push(x, altura(x, z), z, r() * TAU); forma.push(alto * (0.45 + 0.75 * mata) * r.entre(0.65, 1.2), r.entre(0.7, 1.3), r.entre(0.1, 0.75), mata * 0.6 + r() * 0.4); }
  const g = new THREE.InstancedBufferGeometry(); const S = 4; const p = []; const ix = []; for (let j = 0; j <= S; j += 1) { p.push(-1, j / S, 0, 1, j / S, 0); if (j < S) { const a = j * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.map(() => 1), 3)); g.setAttribute('aSitio', new THREE.InstancedBufferAttribute(new Float32Array(sitio), 4)); g.setAttribute('aForma', new THREE.InstancedBufferAttribute(new Float32Array(forma), 4)); g.instanceCount = sitio.length / 4; g.boundingSphere = new THREE.Sphere(V(centro[0], 0, centro[1]), Math.hypot(ancho, fondo)); g.boundingBox = new THREE.Box3(V(centro[0] - ancho / 2, 0, centro[1] - fondo / 2), V(centro[0] + ancho / 2, alto, centro[1] + fondo / 2));
  const [raiz, medio, seco] = colores.map(color);
  const mat = materialVegetal({ viento: aire, cede: 0, paso: 0.75, rugoso: 0.6, brillo: 0.25, uniformes: { uRaiz: { value: raiz }, uMedio: { value: medio }, uSeco: { value: seco } }, declara: 'attribute vec4 aSitio, aForma; uniform vec3 uRaiz, uMedio, uSeco;',
    extraVertice: `{ float v = position.y, c = cos(aSitio.w), s = sin(aSitio.w); vec3 lado = vec3(c, 0., s), frente = vec3(-s, 0., c);
      float ola = sin(uT * 1.7 - dot(aSitio.xz, normalize(uViento.xz + 1e-5)) * 1.6 + sin(aSitio.x * .7 + aSitio.z * 1.3)) * .5 + .5, soplo = length(uViento) * (.18 + .62 * ola * ola) + .05 * sin(uT * 6. + aSitio.w * 5.) * length(uViento);
      vec3 cae = frente * aForma.z * .55 + normalize(uViento + 1e-5) * soplo * .75; float l = length(cae);
      transformed = aSitio.xyz + lado * position.x * .0042 * aForma.y * (1. - v * v * .94) + vec3(0., aForma.x * v * (1. - .3 * l * v), 0.) + cae * aForma.x * v * v;
      objectNormal = normalize(vec3(0., 1., 0.) + frente * .35 + lado * position.x * .35 + cae * .3);
      #ifdef USE_COLOR
        vColor.rgb = mix(uRaiz * .5, mix(uMedio, uSeco, smoothstep(.62, 1., aForma.w) * .7) * (.8 + .4 * aForma.w), smoothstep(0., .85, v));
      #endif
    }` });
  // El pasto ya se mueve en su propia fórmula: la mecida común se anula.
  const sin = (m) => { const antes = m.onBeforeCompile; m.onBeforeCompile = (s, R) => { antes(s, R); s.vertexShader = s.vertexShader.replace(GLSL_VIENTO, GLSL_VIENTO.replace('attribute vec3 aViento; ', 'const vec3 aViento = vec3(0.); ')).replace('transformed = mecer(transformed);', ''); }; const k = m.customProgramCacheKey(); m.customProgramCacheKey = () => `pasto_${k}`; }; [mat, mat.userData.sombra].forEach(sin);
  const m = plantar(g, mat); m.name = 'pasto'; m.castShadow = false; const grupo = new THREE.Group(); grupo.name = 'pasto'; grupo.add(m);
  if (suelo) { const q = new THREE.PlaneGeometry(ancho, fondo, 40, 40).rotateX(-Math.PI / 2).translate(centro[0], 0, centro[1]); const a = q.attributes.position; for (let i = 0; i < a.count; i += 1) a.setY(i, altura(a.getX(i), a.getZ(i)) - 0.002); q.computeVertexNormals(); const t = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: raiz.clone().multiplyScalar(0.62), roughness: 1 })); t.receiveShadow = true; t.name = 'suelo'; grupo.add(t); }
  return { grupo, viento: aire, briznas: g.instanceCount, poner: aire.poner };
}
