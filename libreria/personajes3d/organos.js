// Corazón que late, pulmones que respiran y circulación principal, a la medida de cualquier persona 3D. Nada existe hasta que se pide.
//   Dentro del cuerpo: rayosX(p, { organos: true, t })   (rayos_x.js)      Sueltos, para acercamientos: crearCorazon() y crearPulmones(), con `.latir(t)` y `.respirar(t)`
// Se esculpen una vez en «torso normal» (cuello a 0.86, medidas de adulto) y se estiran a cada caja torácica. Izquierda del personaje = +X, frente = +Z.
// Rojo = sangre con oxígeno, azul = sin oxígeno (convención de las láminas): por eso las arterias pulmonares son azules y las venas pulmonares, rojas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V3, mez, lim, suave, crearTubo } from './malla.js';
import { mallar } from './mano.js';
import { une, quita, elip, palo } from './esqueleto.js';

export const lineal = (h) => new THREE.Color(h).toArray();

export const ROJO = lineal('#c8202a'); 
export const AZUL = lineal('#2f5fc4'); const MUSCULO = lineal('#a3302c'); const AURICULA = lineal('#b5524a'); const GRASA = lineal('#e6bb6a'); const TRAQUEA = lineal('#e9d8bd');
const LOBULOS = ['#e79a94', '#d9827f', '#c96f72'].map(lineal);
const CORAZON = [0.022, 0.600, 0.052]; // centro del corazón en el torso normal
const HECHAS = new Map();
export const una = (n, f) => { if (!HECHAS.has(n)) { const R = globalThis.RELOJ_TELA; const a = R?.repaso; if (R) R.repaso = null; /* en el repaso de las telas los tubos no se dibujan */ try { HECHAS.set(n, f()); } finally { if (R) R.repaso = a; } } return HECHAS.get(n); };
const gauss = (d, a) => Math.exp(-((d / a) ** 2));

/* ---------------------------------------------------------------- latido y respiración */
/** Ciclo cardiaco: primero se aprietan las aurículas y enseguida los ventrículos. Devuelve cuánto se contrae cada uno, 0..1, y cuánto abren las válvulas: `entrada` (mitral y tricúspide) y `salida` (aórtica y pulmonar). Nunca abren las cuatro a la vez. */
export function ciclo(t = 0, lpm = 70) {
  const f = (((t * lpm) / 60) % 1 + 1) % 1; const s = (a, b) => suave((f - a) / (b - a)); return { a: s(0, 0.08) * (1 - s(0.11, 0.20)), v: s(0.17, 0.36) * (1 - s(0.52, 0.72)), entrada: Math.max(1 - s(0.125, 0.17), s(0.53, 0.60)) * (1 - 0.35 * s(0.70, 0.80) * (1 - s(0.94, 1))), salida: s(0.185, 0.235) * (1 - s(0.44, 0.49)), vueltas: (t * lpm) / 60 };
}
const aire = (t = 0, rpm = 14) => 0.5 - 0.5 * Math.cos((t * rpm * Math.PI) / 30);
/** `vivo`: ventrículo, aurícula, metros recorridos por la sangre y sentido (+1 se aleja del corazón, −1 vuelve, 0 no lleva). uLat: ventrículos, aurículas, vueltas. */
const LATIR = `attribute vec4 vivo; uniform vec3 uLat; varying float vFlujo;
vec3 latir(vec3 p, vec3 n){ vec3 B = vec3(0.006, 0.022, -0.014); vec3 D = vec3(0.5866, -0.7374, 0.3352); vec3 q = p - B; float h = dot(q, D); vec3 r = q - D * h; float V = (uLat.x - 0.22 * uLat.y) * vivo.x; float g = 0.16 * V * clamp(h / 0.12, 0.0, 1.0);
 r = r * cos(g) + cross(D, r) * sin(g); vec3 o = B + D * (h + 0.011 * V * (1.0 - clamp(h / 0.12, 0.0, 1.0))) + r * (1.0 - 0.17 * V); o -= n * 0.0065 * uLat.y * vivo.y;
 vFlujo = abs(vivo.w) * pow(0.5 + 0.5 * cos(6.28318 * (vivo.z / 0.24 - vivo.w * uLat.z)), 7.0); return o + n * 0.0009 * vFlujo; }`;

/* ---------------------------------------------------------------- mallas */
export const atributo = (g, n, k, f) => { const N = g.attributes.position.count; const a = new Float32Array(N * k); for (let i = 0; i < N; i += 1) a.set(f(i), i * k); g.setAttribute(n, new THREE.BufferAttribute(a, k)); return g; };
export const solido = (f, min, max, h, color, vivo = () => [0, 0, 0, 0]) => {
  const { pos, nor, ind } = mallar(f, min, max, h); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(ind, 1));
  const de = (fn) => (i) => fn(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); const hueco = (x, y, z, i) => { let a = 1; for (const q of [0.005, 0.014]) a = Math.min(a, lim(f(x + nor[i * 3] * q, y + nor[i * 3 + 1] * q, z + nor[i * 3 + 2] * q) / q)); return mez(0.38, 1, a); };
  atributo(g, 'color', 3, (i) => { const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]; const s = hueco(x, y, z, i); return color(x, y, z).map((c) => c * s); }); return atributo(g, 'vivo', 4, de(vivo));
};
/** Vaso: `o.desde` metros ya recorridos, `o.va` sentido de la sangre, `o.tapa` −0.7 deja el corte hueco. */
export const vaso = (P, r, color, { desde = 0, va = 1, seg = 20, lados = 10, tapa = 1, peso = null, relieve = null } = {}) => {
  const t = crearTubo(null, { seg, lados, tapa }); t.poner(P, [r].flat().length > 1 ? r : [[r].flat()[0], [r].flat()[0]], relieve); const L = largo(P); const uv = t.geometry.attributes.uv; const q = t.geometry.attributes.position; t.geometry.computeBoundingSphere();
  atributo(t.geometry, 'color', 3, () => color); atributo(t.geometry, 'vivo', 4, (i) => [...(peso ? peso(q.getX(i), q.getY(i), q.getZ(i)) : [0, 0]), desde + uv.getX(i) * L, va]); t.geometry.deleteAttribute('uv'); return t.geometry;
};
const largo = (P) => P.reduce((s, p, i) => (i ? s + Math.hypot(...[0, 1, 2].map((k) => aA(p)[k] - aA(P[i - 1])[k])) : 0), 0);
const aA = (p) => (Array.isArray(p) ? p : p.toArray());
export const juntar = (L) => { const g = mergeGeometries(L); L.forEach((q) => q.dispose()); return g; };
const aLinea = (P) => { const t = P.slice(1).map((b, i) => palo(P[i], b, 0)); return (x, y, z) => { let d = 1; for (const q of t) d = Math.min(d, q(x, y, z)); return d; }; };

/* ---------------------------------------------------------------- corazón (origen en su centro) */
const SURCOS = { descendente: [[0.027, 0.046, 0.052], [0.040, 0.014, 0.066], [0.057, -0.018, 0.066], [0.072, -0.046, 0.054], [0.078, -0.068, 0.036]], derecha: [[-0.010, 0.046, 0.056], [-0.032, 0.030, 0.056], [-0.043, 0.002, 0.052], [-0.040, -0.028, 0.040], [-0.022, -0.050, 0.010]], izquierda: [[0.027, 0.046, 0.052], [0.050, 0.034, 0.034], [0.062, 0.018, 0.0], [0.050, 0.006, -0.040], [0.016, -0.006, -0.056]] };
const surcos = Object.values(SURCOS).map(aLinea); const surco = (x, y, z) => Math.min(...surcos.map((f) => f(x, y, z)));
const EJE = [0.5866, -0.7374, 0.3352]; const lv = (x, y, z) => { const a = x - 0.006; const b = y - 0.022; const c = z + 0.014; const h = a * EJE[0] + b * EJE[1] + c * EJE[2]; return elip(h, Math.sqrt(Math.max(0, a * a + b * b + c * c - h * h)), 0, [0.048, 0, 0], [0.084, 0.054, 0.054]); };
const rv = palo([-0.022, 0.000, 0.022], [0.046, -0.050, 0.032], 0.040, 0.023); const cono = palo([-0.002, 0.020, 0.034], [0.016, 0.064, 0.030], 0.030, 0.0215);
const ventriculos = (x, y, z) => une(une(lv(x, y, z), rv(x, y, z), 0.016), cono(x, y, z), 0.022);
const auriculas = (x, y, z) => { const arruga = 0.0012 * Math.sin(x * 330 + y * 210); return Math.min(une(elip(x, y, z, [-0.056, 0.014, -0.004], [0.031, 0.047, 0.036]), elip(x, y, z, [-0.034, 0.050, 0.026], [0.026, 0.015, 0.018]) + arruga, 0.014), une(elip(x, y, z, [0.004, 0.038, -0.044], [0.047, 0.031, 0.029]), elip(x, y, z, [0.050, 0.045, 0.006], [0.019, 0.013, 0.021]) + arruga, 0.014)); };
export const corazon = (x, y, z) => une(ventriculos(x, y, z), auriculas(x, y, z), 0.007) + 0.0030 * gauss(surco(x, y, z), 0.007);
const pesos = (x, y, z) => { const v = ventriculos(x, y, z); const a = auriculas(x, y, z); const k = suave((a - v) / 0.016 * 0.5 + 0.5); const base = suave(((x - 0.006) * 0.5866 - (y - 0.022) * 0.7374 + (z + 0.014) * 0.3352 + 0.045) / 0.055); const quieto = suave((Math.hypot(x - 0.016, y - 0.066, z - 0.030) - 0.022) / 0.045); /* la salida al pulmón no se mueve: ahí nace el tronco */ return [k * base * quieto, 1 - k]; };
export const colorCorazon = (x, y, z) => {
  const [, a] = pesos(x, y, z); const veta = 0.92 + 0.08 * Math.sin((x * 0.74 + y * 0.59) * 420 + 6 * Math.sin(z * 60)); const grasa = lim(gauss(surco(x, y, z), 0.0075) * 1.1 * mez(0.25, 1, lim((y + 0.075) / 0.06)) + 0.5 * gauss(Math.hypot(x - 0.010, y - 0.064, z - 0.026), 0.016) - 0.10) * 0.75; return MUSCULO.map((c, i) => mez(mez(c, AURICULA[i], a) * veta, GRASA[i], grasa));
};
export const moldeCorazon = () => una('corazon', () => {
  const g = [solido(corazon, [-0.095, -0.095, -0.082], [0.108, 0.092, 0.078], 0.0024, colorCorazon, (x, y, z) => [...pesos(x, y, z), 0, 0])];
  // coronarias: se posan sobre la superficie y laten con ella
  const posar = (P, r, dx = 0) => new THREE.CatmullRomCurve3(P.map((p) => V3(...p))).getPoints(12).map((p) => { p.x += dx; for (let k = 0; k < 5; k += 1) { const e = 0.001; const n = V3(corazon(p.x + e, p.y, p.z) - corazon(p.x - e, p.y, p.z), corazon(p.x, p.y + e, p.z) - corazon(p.x, p.y - e, p.z), corazon(p.x, p.y, p.z + e) - corazon(p.x, p.y, p.z - e)).normalize(); p.addScaledVector(n, r * 0.45 - corazon(p.x, p.y, p.z)); } return p; });
  const cor = (P, r, c = ROJO, dx = 0) => g.push(vaso(posar(P, r[0], dx), r, c, { va: c === ROJO ? 1 : -1, seg: 24, lados: 7, peso: pesos }));
  const { descendente: D, derecha: R, izquierda: I } = SURCOS; cor(D, [0.0031, 0.0026, 0.0014]); cor(D.slice(1), [0.0026, 0.0014], AZUL, 0.0062); cor(R, [0.0031, 0.0026, 0.0018]); cor(I, [0.0029, 0.0022, 0.0014]);
  for (const [a, b, c] of [[D[1], [0.062, 0.004, 0.050], [0.078, -0.022, 0.030]], [D[2], [0.074, -0.028, 0.046], [0.088, -0.050, 0.022]], [D[1], [0.022, 0.004, 0.066], [0.008, -0.004, 0.062]], [D[2], [0.040, -0.026, 0.060], [0.026, -0.030, 0.056]], [R[1], [-0.012, 0.018, 0.064], [0.004, 0.012, 0.064]], [R[2], [-0.018, -0.010, 0.062], [0.006, -0.018, 0.062]], [R[3], [-0.008, -0.036, 0.050], [0.024, -0.050, 0.048], [0.048, -0.066, 0.044]]].map((q) => q)) cor([a, b, c], [0.0020, 0.0015, 0.0009]);
  return juntar(g);
});
/** Grandes vasos que salen y entran, en las medidas del corazón: cayado con sus tres ramas, tronco pulmonar, cavas y venas pulmonares. */
const moldeGrandes = () => una('grandes', () => juntar([
  vaso([[-0.006, 0.030, 0.006], [-0.018, 0.066, 0.014], [-0.024, 0.098, 0.006], [-0.010, 0.123, -0.022], [0.010, 0.118, -0.062], [0.018, 0.084, -0.104], [0.016, 0.040, -0.128]], [0.0160, 0.0165, 0.0160, 0.0145, 0.0135], ROJO, { seg: 40, lados: 18, tapa: [1, -0.7] }),
  vaso([[-0.020, 0.112, -0.004], [-0.034, 0.140, -0.012], [-0.046, 0.166, -0.022]], [0.0095, 0.0088], ROJO, { desde: 0.12, lados: 14, tapa: [1, -0.7] }), vaso([[-0.006, 0.118, -0.026], [-0.002, 0.148, -0.038], [0.004, 0.174, -0.046]], [0.0074, 0.0070], ROJO, { desde: 0.14, lados: 12, tapa: [1, -0.7] }), vaso([[0.006, 0.116, -0.046], [0.018, 0.144, -0.058], [0.032, 0.172, -0.060]], [0.0080, 0.0074], ROJO, { desde: 0.16, lados: 12, tapa: [1, -0.7] }),
  vaso([[0.012, 0.040, 0.024], [0.018, 0.076, 0.028], [0.022, 0.096, 0.000], [0.038, 0.090, -0.036], [0.054, 0.060, -0.078], [0.060, 0.030, -0.096]], [0.0165, 0.0165, 0.0140, 0.0115, 0.0100], AZUL, { seg: 34, lados: 18, tapa: [1, -0.7] }), vaso([[0.022, 0.092, -0.006], [-0.006, 0.084, -0.030], [-0.046, 0.066, -0.056], [-0.082, 0.026, -0.092]], [0.0125, 0.0115, 0.0100], AZUL, { desde: 0.06, seg: 24, lados: 14, tapa: [1, -0.7] }),
  vaso([[-0.056, 0.164, -0.022], [-0.062, 0.110, -0.016], [-0.058, 0.044, -0.008]], [0.0140, 0.0150, 0.0160], AZUL, { va: -1, lados: 16, tapa: [-0.7, 1] }), vaso([[-0.056, -0.106, -0.052], [-0.057, -0.060, -0.024], [-0.054, -0.018, -0.008]], [0.0160, 0.0165, 0.0160], AZUL, { va: -1, lados: 16, tapa: [-0.7, 1] }),
  ...[[-0.084, 0.006, -0.090, -0.030, 0.046], [-0.078, -0.020, -0.094, -0.028, 0.030], [0.062, 0.010, -0.092, 0.040, 0.046], [0.056, -0.016, -0.098, 0.036, 0.030]].map(([x, y, z, bx, by]) => vaso([[x, y, z], [mez(x, bx, 0.5), mez(y, by, 0.7), -0.070], [bx, by, -0.048]], [0.0078, 0.0088], ROJO, { va: -1, lados: 11, tapa: [-0.7, 1] })),
]));

/* ---------------------------------------------------------------- pulmones (torso normal) */
const TABLA = [[0.30, 0.225, -0.110, 0.125], [0.36, 0.237, -0.131, 0.146], [0.42, 0.247, -0.149, 0.163], [0.48, 0.252, -0.164, 0.170], [0.54, 0.252, -0.174, 0.171], [0.60, 0.244, -0.178, 0.163], [0.66, 0.229, -0.177, 0.146], [0.72, 0.206, -0.167, 0.134], [0.78, 0.160, -0.148, 0.112], [0.84, 0.060, -0.095, 0.045], [0.90, 0.010, -0.05, 0.01]]; // lo que mide la jaula por fuera a cada altura
const caja = (y) => { const k = lim((y - 0.30) / 0.06, 0, 9.999); const i = Math.floor(k); const u = k - i; const [a, b, c, d] = [-1, 0, 1, 2].map((j) => TABLA[lim(i + j, 0, 10)]); return [1, 2, 3].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3)); };
const columnaZ = palo([0, 0.36, -0.112], [0, 0.56, -0.150], 0.056, 0.054); const columnaZ2 = palo([0, 0.56, -0.150], [0, 0.88, -0.086], 0.054, 0.046);
const oblicua = (y, z) => (y - 0.546 + 0.893 * z) / 1.34; // cisura que sube hacia la espalda
const HUECO = palo([-0.004, 0.622, 0], [0.074, 0.556, 0], 0.066, 0.050);
const pulmon = (x, y, z) => {
  const [X, z0, z1] = caja(y); const rx = Math.max(0.004, X - 0.031); const rz = Math.max(0.004, (z1 - z0) / 2 - 0.029); const zc = (z0 + z1) / 2; const a = Math.abs(x) / rx; const b = (z - zc) / rz; const k0 = Math.hypot(a, b); let d = k0 < 1e-6 ? -rx : (k0 * (k0 - 1)) / Math.hypot(a / rx, b / rz);
  const muesca = Math.max(HUECO(x, y, 0), -0.045 - z); // sitio del corazón, abierto por delante para que se vea
  const medio = Math.abs(x) - mez(0.030, 0.046, suave((0.66 - y) / 0.2)); d = quita(d, medio, 0.050); d = quita(d, muesca, 0.034); d = quita(d, Math.min(columnaZ(x, y, z), columnaZ2(x, y, z)), 0.030);
  d = quita(d, elip(x, y, z, [x < 0 ? -0.118 : 0.122, x < 0 ? 0.308 : 0.296, -0.005], [0.122, 0.150, 0.165]), 0.022); d = -une(-d, y - 0.382 - 0.16 * z, 0.020); d = -une(-d, 0.822 - y, 0.050);
  let c = gauss(oblicua(y, z), 0.0080); if (x < 0 && oblicua(y, z) > 0) c = Math.max(c, gauss(y - 0.590, 0.0080)); return d + 0.0070 * c;
};
const moldePulmones = () => una('pulmones', () => solido(pulmon, [-0.232, 0.34, -0.165], [0.232, 0.88, 0.160], 0.0058, (x, y, z) => { const m = 0.93 + 0.07 * Math.sin(x * 170 + 3 * Math.sin(y * 90)) * Math.sin(y * 150 + 3 * Math.sin(z * 110)); const o = lim(oblicua(y, z) / 0.012 + 0.5); const n = x < 0 ? lim((y - 0.590) / 0.012 + 0.5) : 1; return LOBULOS[2].map((c, i) => mez(c, mez(LOBULOS[1][i], LOBULOS[0][i], n), o) * m); }));
const RAMAS = { '-1': [[0.100, 0.755, -0.030], [0.135, 0.690, 0.050], [0.155, 0.680, -0.090], [0.165, 0.550, 0.080], [0.125, 0.500, 0.095], [0.180, 0.500, -0.030], [0.115, 0.470, -0.100], [0.170, 0.440, 0.020], [0.110, 0.570, -0.130]], 1: [[0.100, 0.755, -0.030], [0.145, 0.690, 0.045], [0.155, 0.680, -0.090], [0.185, 0.570, 0.060], [0.180, 0.490, -0.020], [0.115, 0.470, -0.100], [0.170, 0.440, 0.010], [0.110, 0.570, -0.130]] };
/** Árbol que sale del hilio de cada pulmón: bronquios, arterias o venas. */
const arbol = (hilio, r, color, va, corre, desde = 0) => { const L = []; for (const s of [-1, 1]) for (const [n, q] of RAMAS[s].entries()) {
  const A = V3(...hilio(s)); const cabe = (P) => { const C = V3(s * 0.13, 0.58, -0.04); for (let k = 0; k < 12 && pulmon(P.x, P.y, P.z) > -0.010; k += 1) P.lerp(C, 0.10); return P; }; const B = cabe(V3(s * q[0] + s * corre[0], q[1] + corre[1], q[2] + corre[2])); const M = A.clone().lerp(B, 0.5).add(V3(s * 0.012, 0, 0)); const l = largo([A, M, B]);
  L.push(vaso([A, M, B], [r, r * 0.62, r * 0.32], color, { va, desde, seg: 10, lados: 7 }));
  for (let k = 0; k < 4; k += 1) { const u = 0.42 + 0.15 * k; const O = A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(M, 2 * u * (1 - u)).addScaledVector(B, u * u); const g = n * 2.4 + k * 2.1; const P = cabe(B.clone().lerp(O, 0.45).add(V3(Math.cos(g) * 0.042, Math.sin(g) * 0.046, Math.sin(g * 1.7) * 0.042))); L.push(vaso([O, O.clone().lerp(P, 0.5).add(V3(s * 0.004, 0.003, 0)), P], [r * 0.40, r * 0.18], color, { va, desde: desde + l * u, seg: 6, lados: 5 })); }
} return L; };
const enTorso = (p) => p.map((v, i) => v + CORAZON[i]);
const moldeArbol = () => una('arbol', () => { const anillos = (u) => 0.0016 * Math.max(0, Math.sin(u * 95)); return juntar([
  vaso([[0, 0.935, 0.012], [0, 0.84, 0.000], [0, 0.74, -0.028], [0, 0.668, -0.044]], [0.0135, 0.0135], TRAQUEA, { va: 0, seg: 90, lados: 14, relieve: anillos }), vaso([[0, 0.676, -0.043], [-0.024, 0.638, -0.046], [-0.058, 0.602, -0.048]], [0.0120, 0.0100], TRAQUEA, { va: 0, lados: 12 }), vaso([[0, 0.676, -0.043], [0.030, 0.645, -0.047], [0.076, 0.608, -0.050]], [0.0110, 0.0092], TRAQUEA, { va: 0, lados: 12 }),
  ...arbol((s) => [s < 0 ? -0.056 : 0.074, s < 0 ? 0.604 : 0.609, -0.048], 0.0082, TRAQUEA, 0, [0, 0, 0]), ...arbol((s) => (s < 0 ? enTorso([-0.080, 0.028, -0.090]) : enTorso([0.059, 0.034, -0.093])), 0.0068, AZUL, 1, [0, 0.012, 0.010], 0.18), ...arbol((s) => (s < 0 ? enTorso([-0.082, -0.006, -0.090]) : enTorso([0.060, -0.002, -0.093])), 0.0060, ROJO, -1, [0, -0.013, 0.008], 0.08)]); });

/* ---------------------------------------------------------------- vasos del cuerpo */
const AORTA = [[0.038, 0.655, -0.074], [0.030, 0.58, -0.076], [0.018, 0.48, -0.058], [0.012, 0.38, -0.012], [0.010, 0.28, 0.020], [0.010, 0.205, 0.022]]; const CAVA = [[-0.014, 0.190, 0.020], [-0.026, 0.28, 0.020], [-0.030, 0.38, -0.008], [-0.034, 0.46, -0.016], [-0.034, 0.510, -0.002]];
const moldeTronco = () => una('tronco', () => juntar([vaso(AORTA, [0.0135, 0.0125, 0.0110], ROJO, { desde: 0.24, seg: 34, lados: 14 }), vaso(CAVA, [0.0135, 0.0150, 0.0165], AZUL, { va: -1, seg: 28, lados: 14 }),
  ...[-1, 1].flatMap((s) => [vaso([[s * 0.062, 0.800, 0.014], [s < 0 ? -0.050 : 0.030, 0.782, 0.036], [-0.034, 0.756, 0.032]], [0.0095, 0.0115], AZUL, { va: -1, lados: 12 })])]));

/** Fabrica los órganos de una persona. `h` es su esqueleto (crearEsqueleto), `m` los materiales { tejido, pulmon, hondo }. */
export function crearOrganos(persona, h, m) {
  const reloj = globalThis.RELOJ_TELA; const antes = reloj?.repaso; if (reloj) reloj.repaso = null;
  const { grupo: raiz, torso, pecho = torso, cabeza, cine: cab, ficha: F } = persona; const { kX, kY, kZ } = h.medidas; const M = new THREE.Matrix4().makeScale(kX, kY, kZ); const sitio = { corazon: [], pulmones: [], vasos: [], ambos: [] };
  const nueva = (g, padre, donde, mat = m.tejido, orden = 0) => { const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.userData.hueso = true; o.renderOrder = orden; o.matrixAutoUpdate = false; padre.add(o); sitio[donde].push(o); return o; };
  const enCorazon = M.clone().multiply(new THREE.Matrix4().makeTranslation(...CORAZON)); let vistos = null; let hechos = false;
  const fijar = (o, x) => { o.matrix.copy(x); o.matrixWorldNeedsUpdate = true; return o; };
  const movibles = []; // vasos que se vuelven a tender en cada pose: cuello, brazos y piernas
  const largoVaso = (padre, r, color, { desde = 0, seg = 30, lados = 8, va = color === ROJO ? 1 : -1 } = {}) => { const k = Math.min(1, kX); const t = crearTubo(m.tejido, { seg, lados }); const radios = r.map((q) => q * mez(k, 1, 0.35)); t.poner([[0, 0, 0], [0, 1, 0]], radios); const uv = t.geometry.attributes.uv; atributo(t.geometry, 'color', 3, () => color); atributo(t.geometry, 'vivo', 4, (i) => [0, 0, desde + uv.getX(i), va]);
    t.castShadow = t.receiveShadow = false; t.userData.hueso = true; t.matrixAutoUpdate = false; t.matrix.identity(); padre.add(t); sitio.vasos.push(t); let L0 = 1; movibles.push(t); t.tender = (P) => { t.poner(P, radios); const L = largo(P); if (Math.abs(L / L0 - 1) > 0.03) { const v = t.geometry.attributes.vivo; for (let i = 0; i < v.count; i += 1) v.setZ(i, desde + uv.getX(i) * L); v.needsUpdate = true; L0 = L; } }; return t; };
  let cuello; let brazos; let piernas; let H = [];
  const hacer = {
    corazon() { fijar(nueva(moldeCorazon(), pecho, 'corazon'), enCorazon); },
    ambos() { fijar(nueva(moldeGrandes(), pecho, 'ambos'), enCorazon); },
    pulmones() { nueva(moldeArbol(), pecho, 'pulmones'); nueva(moldePulmones(), pecho, 'pulmones', m.hondo, 8); nueva(moldePulmones(), pecho, 'pulmones', m.pulmon, 9); },
    vasos() {
      fijar(nueva(moldeTronco(), torso, 'vasos'), M);
      cuello = [-1, 1].map((s) => ({ s, art: largoVaso(pecho, [0.0072, 0.0070, 0.0060, 0.0048, 0.0026], ROJO, { desde: 0.20, seg: 46 }), ven: largoVaso(pecho, [0.0092, 0.0088, 0.0072, 0.0052, 0.0028], AZUL, { desde: 0.10, seg: 46 }) }));
      brazos = h.brazos.map((b) => ({ b, art: largoVaso(raiz, [0.0080, 0.0070, 0.0058, 0.0052], ROJO, { desde: 0.20, seg: 40 }), rad: largoVaso(raiz, [0.0046, 0.0036], ROJO, { desde: 0.72, seg: 20 }), cub: largoVaso(raiz, [0.0046, 0.0036], ROJO, { desde: 0.72, seg: 20 }), ven: largoVaso(raiz, [0.0092, 0.0076, 0.0060, 0.0044], AZUL, { desde: 0.10, seg: 48 }), cef: largoVaso(raiz, [0.0052, 0.0052, 0.0040], AZUL, { desde: 0.10, seg: 44 }) }));
      piernas = h.piernas.map((b) => ({ b, art: largoVaso(raiz, [0.0095, 0.0088, 0.0080, 0.0056, 0.0040], ROJO, { desde: 0.68, seg: 60 }), tib: largoVaso(raiz, [0.0050, 0.0042, 0.0032], ROJO, { desde: 1.34, seg: 34 }), ven: largoVaso(raiz, [0.0110, 0.0100, 0.0088, 0.0060, 0.0044], AZUL, { desde: 0.40, seg: 60 }), saf: largoVaso(raiz, [0.0054, 0.0052, 0.0042, 0.0034], AZUL, { desde: 0.55, seg: 52 }) }));
      if (cab) { // ramas de la cara y la sien: van justo bajo la piel, pegadas al cráneo
        cab.g.updateMatrix(); const L = []; for (const s of [-1, 1]) { const x = (y, z) => { let q = 0.32; for (let k = 0; k < 60 && cab.sdf(s * q, y, z) > -0.016; k += 1) q -= 0.005; return s * q; }; const P = (dz) => [[0.36, -0.150, -0.040], [0.80, -0.095, -0.018], [1, -0.02, 0.012], [1, 0.08, 0.030], [1, 0.17, 0.005]].map(([k, y, z]) => [k < 1 ? mez(s * 0.055, x(-0.05, z + dz), k * k) : x(y, z + dz), y, z + dz]);
          const [, , , r] = P(0); L.push(vaso([r, [x(0.15, 0.09), 0.15, 0.09], [x(0.20, 0.12), 0.20, 0.12]], [0.0036, 0.0020], ROJO, { desde: 0.80, seg: 12, lados: 6 })); const sube = (Q) => Q.map((p) => V3(...p).applyMatrix4(cab.g.matrix)); cuello.find((q) => q.s === s).cara = { a: sube(P(0)), v: sube(P(-0.022)) }; } fijar(nueva(juntar(L), cab.g, 'vasos'), new THREE.Matrix4());
      }
    },
  };
  const manos = () => h.brazos.forEach((b, i) => { const Q = b.m.mano.huesos(); if (H[i]?.Q === Q) return; if (H[i]) { H[i].o.removeFromParent(); H[i].o.geometry.dispose(); sitio.vasos.splice(sitio.vasos.indexOf(H[i].o), 1); } const L = []; const X0 = [0.0150, 0.0055, -0.0055, -0.0150]; // arco de la palma, una arteria por dedo y las venas del dorso
    L.push(vaso([[0.019, -0.012, 0.004], [0.017, -0.014, 0.034], [0, -0.015, 0.042], [-0.016, -0.014, 0.034], [-0.018, -0.012, 0.004]], [0.0030, 0.0026], ROJO, { desde: 1.05, lados: 6 }));
    Q.dedos.forEach(({ pts, dorso }, j) => { const a = pts.map((p) => p.clone().addScaledVector(dorso, -0.0075)); const v = pts.slice(0, 3).map((p) => p.clone().addScaledVector(dorso, 0.0070)); L.push(vaso([V3(X0[j], -0.014, 0.038), ...a], [0.0022, 0.0016, 0.0010], ROJO, { desde: 1.10, seg: 14, lados: 6 }), vaso([V3(X0[j] * 0.7, 0.012, 0.004), V3(X0[j], 0.012, 0.040), ...v], [0.0026, 0.0018, 0.0010], AZUL, { va: -1, desde: 1.0, seg: 14, lados: 6 })); });
    const [p0, p1, p2] = Q.pulgar.pts; L.push(vaso([V3(0.019, -0.012, 0.006), p0.clone().lerp(p1, 0.35).add(V3(-0.004, -0.007, 0)), p1.clone().add(V3(-0.003, -0.007, 0)), p2], [0.0024, 0.0017, 0.0010], ROJO, { desde: 1.08, seg: 14, lados: 6 }));
    const o = fijar(nueva(juntar(L), b.m.mano.interior, 'vasos'), new THREE.Matrix4()); o.visible = true; H[i] = { Q, o }; });
  const N = (x, y, z) => V3(x, y, z).applyMatrix4(M); const enRaiz = (x, y, z) => { const v = N(x, y, z); persona.espalda?.doblez?.punto(v); return v.applyMatrix4(torso.matrix); };
  const cor = CORAZON;
  const tender = () => {
    torso.updateMatrix(); cabeza.updateMatrix(); const deCabeza = (x, y, z) => V3(x, y, z).applyMatrix4(cabeza.matrix);
    for (const { s, art, ven, cara } of cuello) { const a = s < 0 ? N(-0.046 + cor[0], 0.160 + cor[1], -0.020 + cor[2]) : N(0.004 + cor[0], 0.172 + cor[1], -0.045 + cor[2]); const sitios = (Q, z) => (Q ? Q.map((p) => p.clone().applyMatrix4(cabeza.matrix)) : [deCabeza(s * 0.09, -0.16, z)]); const fa = sitios(cara?.a, 0); const fv = sitios(cara?.v, -0.02); const sube = (x, z) => N(s * x, 0.865, z).lerp(fa[0].clone().setX(s * x * kX), 0.35);
      const g = Math.min(0.052, (F.rCuello / kX) * 0.52); art.tender([a, N(s * g * 0.80, 0.835, 0.006), sube(g, 0.010), ...fa]); ven.tender([N(s * 0.062, 0.800, 0.014), sube(g * 1.28, 0.020), ...fv]); }
    for (const { b, art, rad, cub, ven, cef } of brazos) {
      const { S, E, W, fuera, delante, munR, munC, kB } = b.marco; const s = b.m.s; const q = (u, f, d) => (u <= 1 ? S.clone().lerp(E, u) : E.clone().lerp(W, u - 1)).addScaledVector(fuera, f * kB).addScaledVector(delante, d * kB); const o = s < 0 ? [-0.044 + cor[0], 0.158 + cor[1], -0.020 + cor[2]] : [0.028 + cor[0], 0.166 + cor[1], -0.058 + cor[2]];
      const axila = S.clone().lerp(E, 0.16).addScaledVector(fuera, -0.034 * kB).addScaledVector(delante, 0.010 * kB); const codo = q(1, -0.004, 0.024);
      art.tender([enRaiz(...o), enRaiz(s * 0.072, 0.808, -0.012), enRaiz(s * 0.150, 0.768, 0.018), axila, q(0.55, -0.026, 0.006), codo]); rad.tender([codo, q(1.35, 0.012, 0.018), munR.clone().addScaledVector(delante, 0.012 * kB)]); cub.tender([codo, q(1.35, -0.018, 0.016), munC.clone().addScaledVector(delante, 0.012 * kB)]);
      ven.tender([enRaiz(s * 0.062, 0.800, 0.014), enRaiz(s * 0.110, 0.800, 0.024), enRaiz(s * 0.165, 0.758, 0.034), axila.clone().addScaledVector(delante, 0.016 * kB), q(0.55, -0.038, 0.012), q(1, -0.026, 0.018), q(1.45, -0.030, 0.006), munC.clone().addScaledVector(delante, -0.010 * kB)]);
      cef.tender([enRaiz(s * 0.150, 0.768, 0.040), q(0.10, 0.018, 0.034), q(0.55, 0.030, 0.026), q(1, 0.022, 0.026), q(1.45, 0.030, 0.010), munR.clone().addScaledVector(delante, -0.008 * kB)]);
    }
    for (const { b, art, tib, ven, saf } of piernas) {
      const { S, E, W, fuera, delante, frente, punta, kL } = b.marco; const s = b.m.s; const q = (u, f, d) => (u <= 1 ? S.clone().lerp(E, u) : E.clone().lerp(W, u - 1)).addScaledVector(fuera, f * kL).addScaledVector(delante, d * kL); const corva = (f, d) => E.clone().addScaledVector(fuera, f * kL).addScaledVector(frente, d * kL); const baja = E.clone().sub(W).normalize().multiplyScalar(-1);
      const tobillo = (f, p, y) => W.clone().addScaledVector(fuera, f * kL).addScaledVector(punta, p).addScaledVector(baja, y * F.tobillo / 0.09); const ingle = (f, d) => q(0.03, f, d); const pieD = F.infantil ? 0.70 : 1;
      const camino = (x, f) => [enRaiz(x, 0.207, 0.022), enRaiz(s * 0.050 + x * 0.3, 0.130, 0.020), ingle(-0.034 + f, 0.052), q(0.35, -0.034 + f, 0.034), q(0.72, -0.036 + f * 0.6, 0.000), corva(-0.004 + f, -0.050), q(1.40, -0.012 + f, -0.036), tobillo(-0.030 - f * 0.5, -0.026, -0.02), tobillo(-0.022, 0.030 * pieD, 0.050)];
      art.tender(camino(0.010, 0.004)); ven.tender(camino(-0.014, -0.013)); tib.tender([q(1.10, 0.000, -0.040), q(1.22, 0.022, 0.002), q(1.60, 0.020, 0.022), tobillo(0.002, 0.034 * pieD, 0.002), tobillo(-0.004, 0.105 * pieD, 0.036)]);
      saf.tender([ingle(-0.044, 0.056), q(0.45, -0.068, 0.018), corva(-0.058, -0.022), q(1.45, -0.044, 0.004), tobillo(-0.034, 0.016 * pieD, -0.004), tobillo(-0.026, 0.080 * pieD, 0.034)]);
    }
  };
  const org = {
    /** `cuales`: true (todo) o lista con 'corazon', 'pulmones', 'vasos'. */
    ver(cuales) { const L = !cuales ? [] : cuales === true ? ['corazon', 'pulmones', 'vasos'] : [cuales].flat(); for (const c of L) if (!hacer[c] || c === 'ambos') throw new Error(`Órgano desconocido «${c}»: usa corazon, pulmones o vasos`); vistos = new Set(L); if (L.includes('corazon') || L.includes('vasos')) vistos.add('ambos');
      const R = globalThis.RELOJ_TELA; const a = R?.repaso; if (R) R.repaso = null; for (const c of vistos) if (!sitio[c].length) hacer[c](); if (R) R.repaso = a; for (const [c, P] of Object.entries(sitio)) for (const o of P) o.visible = vistos.has(c); hechos = L.length > 0; return org; },
    seguir() { if (!hechos || !vistos.has('vasos') || globalThis.RELOJ_TELA?.repaso != null) return; manos(); tender(); },
    /** Mueve los pulmones con el aire (0 vacío, 1 lleno). El latido va en el material. */
    respirar(t, rpm) { const a = aire(t, rpm); const x = M.clone().multiply(hinchar(a)); for (const o of sitio.pulmones) fijar(o, x); },
    triangulos: () => Object.values(sitio).flat().filter((o) => o.visible).reduce((n, o) => n + o.geometry.index.count / 3, 0), piezas: () => Object.values(sitio).flat().filter((o) => o.visible),
  };
  if (reloj) reloj.repaso = antes; return org;
}
const hinchar = (a) => new THREE.Matrix4().makeTranslation(0, 0.80, -0.03).multiply(new THREE.Matrix4().makeScale(1 + 0.022 * a, 1 + 0.035 * a, 1 + 0.030 * a)).multiply(new THREE.Matrix4().makeTranslation(0, -0.80, 0.03));

/* ---------------------------------------------------------------- órganos sueltos, para acercamientos con la luz de la escena */
export const fisico = (o, uLat) => { const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.25, sheenColor: new THREE.Color('#ff9a86'), ...o });
  m.onBeforeCompile = (s) => { s.uniforms.uLat = uLat; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${LATIR}`).replace('#include <begin_vertex>', 'vec3 transformed = latir(position, normal);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlujo;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 1.0 + 0.35 * vFlujo;'); }; m.customProgramCacheKey = () => 'organo'; return m; };
const suelto = (partes) => { const g = new THREE.Group(); const uLat = { value: V3() }; for (const [geo, o, orden = 0] of partes) { const q = new THREE.Mesh(geo, fisico(o, uLat)); q.castShadow = q.receiveShadow = !o.transparent; q.renderOrder = orden; g.add(q); } return { g, uLat }; };
/** Corazón suelto con sus grandes vasos cortados. Mide unos 0.28 m de alto con `escala` 1 (es de personaje: para tamaño real, 0.65). `latir(t, lpm)` en cada fotograma. */
export function crearCorazon({ escala = 1 } = {}) { const { g, uLat } = suelto([[moldeCorazon(), {}], [moldeGrandes(), { roughness: 0.5, side: THREE.DoubleSide }]]); g.scale.setScalar(escala); g.latir = (t, lpm = 70) => { const c = ciclo(t, lpm); uLat.value.set(c.v, c.a, c.vueltas); return g; }; return g.latir(0); }
/** Pulmones sueltos con tráquea y bronquios; `respirar(t, rpm)`. `alfa` menor que 1 deja ver los bronquios. */
export function crearPulmones({ escala = 1, alfa = 0.55 } = {}) {
  const piel = { roughness: 0.55, clearcoat: 0.35 }; const partes = [[moldeArbol(), { roughness: 0.55 }]]; if (alfa < 1) partes.push([moldePulmones(), { ...piel, transparent: true, colorWrite: false }, 8]); partes.push([moldePulmones(), alfa < 1 ? { ...piel, transparent: true, opacity: alfa } : piel, 9]);
  const { g: dentro, uLat } = suelto(partes); const g = new THREE.Group(); const centro = new THREE.Group(); centro.position.set(0, -0.60, 0); centro.add(dentro); dentro.matrixAutoUpdate = false; g.add(centro); g.scale.setScalar(escala); g.respirar = (t, rpm = 14) => { dentro.matrix.copy(hinchar(aire(t, rpm))); dentro.matrixWorldNeedsUpdate = true; uLat.value.set(0, 0, (t * 70) / 60); return g; }; return g.respirar(0);
}
export { LATIR };
