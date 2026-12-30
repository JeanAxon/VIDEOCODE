// Esqueleto de cualquier persona 3D: se ajusta a su ficha y sigue su pose. No existe hasta que se pide, así que un video sin huesos no lo paga.
//   const h = crearEsqueleto(persona, material);  h.seguir()  vuelve a colocar los huesos (persona.posar ya lo llama).
// Los huesos se esculpen una sola vez con medidas de adulto y se estiran a cada cuerpo; solo costillas y cráneo se hacen a medida.
// Izquierda del personaje = +X, frente = +Z. En los huesos en pareja, +X es hacia fuera.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V3, mez, lim, suave, crearTubo } from './malla.js';
import { mallar } from './mano.js';

/* ---------------------------------------------------------------- formas */
export const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const quita = (a, b, k) => -une(-a, b, k);
export const elip = (x, y, z, c, r) => { const a = (x - c[0]) / r[0]; const b = (y - c[1]) / r[1]; const d = (z - c[2]) / r[2]; const k0 = Math.sqrt(a * a + b * b + d * d); const k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
export const palo = (a, b, ra, rb = ra) => { const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const bb = 1 / Math.max(1e-9, bx * bx + by * by + bz * bz); return (x, y, z) => { const h = lim(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) * bb); return Math.hypot(x - a[0] - bx * h, y - a[1] - by * h, z - a[2] - bz * h) - mez(ra, rb, h); }; };
/** Lámina triangular con grueso: omóplato y ala de la cadera. */
const lamina = (A, B, C, r) => {
  const [a, b, c] = [A, B, C].map((p) => V3(...p)); const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); const lados = [[a, b], [b, c], [c, a]].map(([p, q]) => [p, q.clone().sub(p), q.clone().sub(p).cross(n)]); const bordes = [palo(A, B, 0), palo(B, C, 0), palo(C, A, 0)]; const v = V3();
  return (x, y, z) => { v.set(x, y, z); const dentro = lados.every(([p, , fuera]) => (x - p.x) * fuera.x + (y - p.y) * fuera.y + (z - p.z) * fuera.z <= 0); return (dentro ? Math.abs((x - a.x) * n.x + (y - a.y) * n.y + (z - a.z) * n.z) : Math.min(...bordes.map((q) => q(x, y, z)))) - r; };
};
/** Caña de varios tramos sin bultos en las uniones: `p` puntos y su radio. */
const cana = (...p) => { const t = p.slice(1).map((b, i) => palo(p[i][0], b[0], p[i][1], b[1])); return (x, y, z) => { let d = t[0](x, y, z); for (let i = 1; i < t.length; i += 1) d = Math.min(d, t[i](x, y, z)); return d; }; };
const junta = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i += 1) d = une(d, fs[i](x, y, z), k); return d; };
const geometria = ({ pos, nor, ind }, claro = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(ind, 1)); return tono(g, claro); };
/** `claro`: 1 hueso, 0.6 cartílago, 1.25 diente. */
const tono = (g, claro) => { g.setAttribute('claro', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(claro), 1)); return g; };

/** Oscurece los huecos (cuencas, uniones) mirando cuánto aire hay delante de cada punto: sin esto el cráneo se ve plano. */
const sombrear = (g, f, r) => { const { position: p, normal: n, claro } = g.attributes; for (let i = 0; i < p.count; i += 1) { let a = 1; for (const q of [r * 0.35, r]) a = Math.min(a, lim(f(p.getX(i) + n.getX(i) * q, p.getY(i) + n.getY(i) * q, p.getZ(i) + n.getZ(i) * q) / q)); claro.array[i] *= mez(0.22, 1, a); } return g; };
const HECHAS = new Map(); const una = (n, f) => { if (!HECHAS.has(n)) HECHAS.set(n, f()); return HECHAS.get(n); };
const tallar = (n, f, min, max, h, hondo = 0.035) => una(n, () => sombrear(geometria(mallar(f, min, max, h)), f, hondo));
const MOLDES = {
  femur: () => tallar('femur', junta(0.030, palo([0, 0, 0], [0, 0, 0], 0.042), palo([0.012, -0.010, 0], [0.066, -0.052, -0.004], 0.023, 0.027), palo([0.078, -0.030, -0.010], [0.078, -0.060, -0.004], 0.024), cana([[0.068, -0.075, 0], 0.028], [[0.050, -0.26, 0.013], 0.0235], [[0.026, -0.44, 0.008], 0.0250], [[0.010, -0.535, 0], 0.036]), palo([-0.028, -0.572, -0.016], [-0.026, -0.572, 0.012], 0.029), palo([0.031, -0.572, -0.016], [0.029, -0.572, 0.012], 0.029), palo([0.046, -0.112, -0.014], [0.046, -0.118, -0.014], 0.012)), [-0.09, -0.63, -0.08], [0.14, 0.065, 0.075], 0.0105),
  tibia: () => tallar('tibia', junta(0.024, palo([-0.029, -0.026, 0], [0.029, -0.026, 0], 0.027), cana([[0, -0.045, 0.004], 0.037], [[-0.004, -0.13, 0.010], 0.026], [[-0.008, -0.34, 0.006], 0.0205], [[-0.008, -0.54, 0], 0.0195], [[-0.006, -0.600, 0], 0.029]), palo([-0.028, -0.60, 0], [-0.032, -0.630, 0], 0.014, 0.011)), [-0.08, -0.67, -0.06], [0.08, 0.02, 0.06], 0.0100),
  perone: () => tallar('perone', junta(0.012, palo([0.054, -0.062, -0.022], [0.054, -0.075, -0.022], 0.018), palo([0.054, -0.08, -0.022], [0.045, -0.59, -0.007], 0.011), palo([0.044, -0.59, -0.006], [0.038, -0.640, -0.002], 0.015, 0.012)), [0.02, -0.67, -0.055], [0.085, -0.03, 0.025], 0.0078),
  rotula: () => tallar('rotula', (x, y, z) => elip(x, y, z, [0, 0, 0], [0.028, 0.032, 0.014]), [-0.04, -0.045, -0.025], [0.04, 0.045, 0.025], 0.0080),
  humero: () => tallar('humero', junta(0.018, palo([-0.012, 0, 0], [-0.012, 0, 0], 0.037), palo([0.018, -0.012, 0.006], [0.016, -0.034, 0.004], 0.023), cana([[0.006, -0.05, 0], 0.023], [[0.003, -0.18, 0], 0.0175], [[0.002, -0.32, 0.003], 0.0180], [[0, -0.385, 0], 0.020]), palo([0.002, -0.335, 0.003], [-0.034, -0.392, 0], 0.014, 0.014), palo([0.002, -0.335, 0.003], [0.033, -0.390, 0], 0.014, 0.012), palo([-0.024, -0.406, 0.004], [0.026, -0.404, 0.004], 0.018)), [-0.07, -0.45, -0.055], [0.06, 0.055, 0.055], 0.0082),
  cubito: () => tallar('cubito', junta(0.014, palo([0, 0.014, -0.020], [0, -0.030, -0.012], 0.019), palo([0, -0.036, 0.004], [0, -0.05, 0], 0.017), palo([0, -0.05, 0], [0, -0.36, 0], 0.0175, 0.010), palo([0, -0.375, 0], [0, -0.383, 0], 0.013)), [-0.035, -0.415, -0.055], [0.035, 0.05, 0.035], 0.0076),
  radio: () => tallar('radio', junta(0.012, palo([0, -0.016, 0], [0, -0.024, 0], 0.018), cana([[0, -0.03, 0], 0.011], [[0.012, -0.15, 0], 0.0125], [[0.010, -0.25, 0], 0.0140], [[0, -0.355, 0], 0.019]), palo([-0.005, -0.370, 0], [0.007, -0.374, 0], 0.021), palo([0.016, -0.378, 0], [0.017, -0.390, 0], 0.009)), [-0.035, -0.42, -0.035], [0.050, 0.015, 0.035], 0.0076),
  falange: () => tallar('falange', junta(0.06, palo([0, 0.085, 0], [0, 0.085, 0], 0.100), palo([0, 0.1, 0], [0, 0.4, 0], 0.062), palo([-0.03, 0.415, 0], [0.03, 0.415, 0], 0.078)), [-0.16, -0.06, -0.16], [0.16, 0.56, 0.16], 0.036, 0.08),
  carpo: () => tallar('carpo', (x, y, z) => elip(x, y, z, [0, 0, 0], [0.1, 0.095, 0.085]), [-0.16, -0.16, -0.16], [0.16, 0.16, 0.16], 0.036, 0.08),
  vertebra: () => tallar('vertebra', junta(0.12, (x, y, z) => { const a = Math.hypot(x / 1.15, z - 0.05) - 0.38 - 0.06 * Math.min(1, (y * 2.6) ** 2); const b = Math.abs(y) - 0.27; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 0.12; }, palo([-0.22, 0.02, -0.36], [0.22, 0.02, -0.36], 0.13), palo([0, 0, -0.45], [0, -0.46, -1.05], 0.16, 0.13), palo([-0.25, 0.04, -0.42], [-0.80, 0.10, -0.66], 0.14, 0.13), palo([0.25, 0.04, -0.42], [0.80, 0.10, -0.66], 0.14, 0.13)), [-1.15, -0.85, -1.45], [1.15, 0.55, 0.72], 0.105, 0.3),
  lumbar: () => tallar('lumbar', junta(0.12, (x, y, z) => { const a = Math.hypot(x / 1.15, z - 0.05) - 0.38 - 0.06 * Math.min(1, (y * 2.6) ** 2); const b = Math.abs(y) - 0.27; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 0.12; }, palo([-0.22, 0.02, -0.36], [0.22, 0.02, -0.36], 0.13), palo([0, 0.04, -0.50], [0, -0.02, -1.02], 0.15, 0.17), palo([0, -0.16, -0.50], [0, -0.20, -1.00], 0.14, 0.16), palo([-0.25, 0.04, -0.34], [-0.98, 0.08, -0.44], 0.13, 0.10), palo([0.25, 0.04, -0.34], [0.98, 0.08, -0.44], 0.13, 0.10)), [-1.15, -0.85, -1.45], [1.15, 0.55, 0.72], 0.105, 0.3),
  clavicula: () => tallar('clavicula', junta(0.05, palo([0, 0.02, 0], [0, 0.03, 0], 0.085), cana([[0, 0.02, 0], 0.066], [[0, 0.20, 0.060], 0.058], [[0, 0.40, 0.075], 0.054], [[0, 0.60, 0.010], 0.054], [[0, 0.76, -0.035], 0.060], [[0, 1, 0], 0.068])), [-0.16, -0.12, -0.18], [0.16, 1.14, 0.22], 0.042, 0.15),
  escapula: () => tallar('escapula', junta(0.014, lamina([-0.050, -0.030, -0.040], [-0.182, 0.028, -0.150], [-0.188, -0.060, -0.176], 0.008), lamina([-0.050, -0.030, -0.040], [-0.188, -0.060, -0.176], [-0.140, -0.230, -0.186], 0.008), palo([-0.182, 0.028, -0.150], [-0.188, -0.060, -0.176], 0.009), palo([-0.188, -0.060, -0.176], [-0.140, -0.230, -0.186], 0.009), palo([-0.050, -0.030, -0.040], [-0.140, -0.230, -0.186], 0.013, 0.011), palo([-0.186, -0.034, -0.176], [-0.050, 0.030, -0.104], 0.010, 0.013), cana([[-0.050, 0.030, -0.104], 0.013], [[-0.012, 0.040, -0.070], 0.014], [[0.006, 0.040, -0.020], 0.015]), palo([-0.052, -0.004, -0.022], [-0.050, -0.030, -0.020], 0.021), palo([-0.060, 0.008, -0.030], [-0.050, 0.014, 0.026], 0.012, 0.010)), [-0.215, -0.26, -0.215], [0.045, 0.085, 0.055], 0.0085),
  esternon: () => tallar('esternon', (x, y, z) => { const q = z * 1.9; return junta(0.012, palo([-0.030, 0.0, 0], [0.030, 0.0, 0], 0.022), palo([-0.012, -0.03, 0], [0.012, -0.03, 0], 0.022), cana([[0, -0.062, 0], 0.021], [[0, -0.16, 0], 0.027], [[0, -0.205, 0], 0.022]), palo([0, -0.22, 0], [0, -0.262, 0], 0.013, 0.007))(x, y, q) / 1.9; }, [-0.070, -0.30, -0.03], [0.070, 0.045, 0.03], 0.0075),
};
{
  const cot = [0.126, 0.026, -0.006]; const asis = [0.216, 0.140, 0.060]; const alto = [0.188, 0.222, -0.006]; const psis = [0.066, 0.176, -0.112]; const cia = [0.074, 0.070, -0.096];
  const ala = junta(0.018, lamina(cot, asis, alto, 0.010), lamina(cot, alto, psis, 0.010), lamina(cot, psis, cia, 0.012), cana([asis, 0.014], [[0.214, 0.190, 0.034], 0.013], [alto, 0.014], [[0.136, 0.214, -0.066], 0.013], [psis, 0.016]), palo(asis, [0.176, 0.062, 0.034], 0.013, 0.015), palo(cia, cot, 0.018, 0.024),
    palo([0.130, 0.010, 0], [0.130, 0.010, 0], 0.050), palo([0.120, 0.014, 0.026], [0.016, -0.038, 0.078], 0.017, 0.015), palo([0.124, -0.020, -0.014], [0.100, -0.122, -0.024], 0.024, 0.025), palo([0.098, -0.128, -0.012], [0.017, -0.082, 0.066], 0.015, 0.013), palo([0.013, -0.036, 0.080], [0.013, -0.080, 0.070], 0.016));
  const agujeros = [0.108, 0.070, 0.034, 0.004]; // los cuatro pares del sacro
  const sacro = (x, y, z) => { const k = lim((0.150 - y) / 0.215); const c = -0.080 - 0.052 * Math.sin(k * 2.5); const a = mez(0.078, 0.011, k ** 1.3); const b = mez(0.030, 0.010, k); const q = Math.hypot(x / a, (z - c) / b); let d = Math.max((q - 1) * b * 0.8, y - 0.148, -0.072 - y); for (let i = 0; i < 4; i += 1) d = Math.max(d, 0.0085 - i * 0.0008 - Math.hypot(Math.abs(x) - 0.036 + i * 0.006, y - agujeros[i])); return d; };
  const todo = (x, y, z) => une(ala(Math.abs(x), y, z), sacro(x, y, z), 0.014);
  MOLDES.pelvis = () => tallar('pelvis', todo, [-0.245, -0.165, -0.165], [0.245, 0.250, 0.115], 0.0092);
  // Pie: siete huesos del tarso, cinco metatarsianos y 14 falanges (dos en el dedo gordo). Dedos: [x del nacimiento, x de la cabeza, z donde nace, z donde acaba, punta, radio]
  const DEDOS = [[-0.022, -0.036, 0.096, 0.154, 0.232, 0.0125], [-0.007, -0.014, 0.093, 0.158, 0.230, 0.0082], [0.006, 0.004, 0.092, 0.152, 0.220, 0.0080], [0.018, 0.021, 0.088, 0.145, 0.208, 0.0080], [0.029, 0.037, 0.080, 0.137, 0.194, 0.0080]];
  const tarso = [junta(0.018, palo([0.010, -0.052, -0.058], [0.013, -0.046, 0.012], 0.026, 0.019), palo([0.008, -0.060, -0.066], [0.008, -0.062, -0.058], 0.020)), junta(0.014, palo([-0.012, -0.010, 0.002], [0.010, -0.010, 0.002], 0.021), palo([-0.004, -0.016, 0.010], [-0.012, -0.026, 0.034], 0.019, 0.016)),
    (x, y, z) => elip(x, y, z, [-0.013, -0.031, 0.0585], [0.025, 0.020, 0.0115]), (x, y, z) => elip(x, y, z, [0.021, -0.044, 0.055], [0.017, 0.016, 0.028]), ...[[-0.025, -0.038, 0.080, 0.0125, 0.019], [-0.008, -0.032, 0.079, 0.0098, 0.016], [0.006, -0.035, 0.079, 0.0098, 0.016]].map(([a, b, c, w, h]) => (x, y, z) => elip(x, y, z, [a, b, c], [w, h, 0.0145]))];
  const falanges = DEDOS.flatMap(([xa, xb, za, zb, fin, R], i) => { const y0 = -0.036 - i * 0.002; const L = [junta(0.006, palo([xa, y0, za + 0.004], [xa, y0, za + 0.004], R * 1.25), palo([xa, y0, za], [xb, -0.060, zb], R * 0.88, R * 0.80), palo([xb, -0.061, zb], [xb, -0.061, zb], R * 1.18))]; const cortes = i ? [0, 0.50, 0.78, 1] : [0, 0.56, 1]; const ini = zb + R * 1.18 + 0.001; const xf = xb + (i - 1) * 0.0012;
    for (let q = 1; q < cortes.length; q += 1) { const g = R * (i ? [0.92, 0.84, 0.72] : [0.95, 0.85])[q - 1]; const a = mez(ini, fin, cortes[q - 1]) + g * 0.55; const b = mez(ini, fin, cortes[q]) - g * 0.55 - 0.001; L.push(palo([xf, -0.063 - q * 0.0012, Math.min(a, b)], [xf, -0.064 - q * 0.0012, b], g, g * 0.88)); } return L; });
  MOLDES.pie = () => tallar('pie', (x, y, z) => { let d = 1; for (const f of tarso) d = Math.min(d, f(x, y, z)); for (const f of falanges) d = Math.min(d, f(x, y, z)); return d; }, [-0.060, -0.095, -0.100], [0.060, 0.030, 0.245], 0.0045, 0.012);
}

/** Cráneo y mandíbula a la medida de una cabeza de cine: siempre queda por dentro de su piel. */
function crearCraneo(cab) {
  const { C, forma } = cab; const O = C.ojo; const N = C.nariz; const Y = C.boca; const Q = C.quijada; const M = C.menton;
  return una(`craneo ${forma} ${JSON.stringify(C)}`, () => {
    const cr = C.craneo[0]; const cuenca = [O.x * 0.97, O.y - 0.004, 0.300]; const rCuenca = [O.w * 0.94, (O.arriba + O.abajo) * 0.62, 0.205]; const dentro = (x, y, z, d) => Math.max(d, cab.sdf(x, y, z) + 0.016);
    /* Dientes: 16 por fila en arco de herradura (2 incisivos, colmillo, 2 premolares y 3 muelas por lado); el arco se encoge hasta caber en la cara. */
    const DIENTE = [[0.0122, 0.027, 0.010], [0.0098, 0.025, 0.010], [0.0104, 0.0265, 0.012], [0.0098, 0.024, 0.013], [0.0098, 0.023, 0.013], [0.0140, 0.022, 0.015], [0.0138, 0.021, 0.015], [0.0125, 0.019, 0.014]]; let e = 1;
    const sitios = (k) => { const L = []; let a = 0; let largo = 0; let meta = 0; for (const [w] of DIENTE) { meta += w * k; while (largo < meta && a < 1.75) { largo += Math.hypot(0.094 * Math.cos(a), 0.150 * Math.sin(a)) * k * 0.004; a += 0.004; } L.push([0.094 * k * Math.sin(a), 0.258 - 0.150 * k * (1 - Math.cos(a)), Math.atan2(Math.sin(a) / 0.094, Math.cos(a) / 0.150)]); meta += w * k; } return L; };
    while (e > 0.7 && sitios(e).some(([x, z]) => [0.03, -0.045].some((h) => cab.sdf(x, Y + h, z) > -0.016))) e -= 0.03; const ARCO = sitios(e); const xm = ARCO[6][0]; const zm = ARCO[6][1];
    const arriba = (x, y, z) => { const ax = Math.abs(x); let d = elip(x, y, z, [0, 0.100, -0.030], [cr - 0.036, C.craneo[1] - 0.040, C.craneo[2] - 0.070]);
      d = une(d, elip(x, y, z, [0, 0.000, -0.115], [cr * 0.62, 0.145, 0.150]), 0.08); d = une(d, elip(x, y, z, [0, -0.085, -0.020], [cr * 0.46, 0.075, 0.170]), 0.06); /* nuca y base */ d = une(d, palo([cr * 0.60, O.y - 0.110, -0.080], [cr * 0.55, O.y - 0.200, -0.062], 0.036, 0.019)(ax, y, z), 0.03); /* bulto de detrás de la oreja */
      d = une(d, elip(x, y, z, [0, O.y - 0.09, 0.120], [0.130, 0.125, 0.150]), 0.05); d = une(d, elip(x, y, z, [0, Y + 0.058, 0.258 - 0.140 * e], [0.106 * e, 0.050, 0.138 * e]), 0.04);
      d = une(d, palo([0.03, O.y + 0.092, 0.258], [O.x + 0.075, O.y + 0.078, 0.175], 0.026, 0.024)(ax, y, z), 0.05); d = une(d, palo([O.x + 0.078, O.y + 0.060, 0.165], [O.x + 0.055, O.y - 0.095, 0.190], 0.020, 0.032)(ax, y, z), 0.03);
      d = une(d, palo([O.x - 0.045, O.y - 0.105, 0.235], [O.x + 0.055, O.y - 0.095, 0.190], 0.030, 0.034)(ax, y, z), 0.03); d = une(d, cana([[O.x + 0.060, O.y - 0.092, 0.180], 0.024], [[cr - 0.082, O.y - 0.078, 0.070], 0.016], [[cr - 0.112, O.y - 0.072, -0.040], 0.020])(ax, y, z), 0.025); /* el arco del pómulo llega hasta la sien */
      const h = Math.max(0, 0.300 - z); d = quita(d, elip(ax + h * 0.42, cuenca[1] + (y - cuenca[1]) * (1 + h * 2.4), z, cuenca, rCuenca), 0.022); /* la cuenca se cierra hacia el centro, como la real: recta salía por la sien */
      d = une(d, palo([0, O.y + 0.060, 0.255], [0, O.y - 0.028, 0.292], 0.022, 0.024)(x, y, z), 0.035); // hueso de la nariz: corto; debajo, el hueco en forma de pera
      d = quita(d, elip(ax, y, z, [0.018, N.y - 0.010, 0.310], [0.028, 0.038, 0.130]), 0.018); d = quita(d, elip(x, y, z, [0, N.y + 0.032, 0.320], [0.024, 0.050, 0.110]), 0.018); return dentro(x, y, z, d); };
    const quijada = (x, y, z) => { const ax = Math.abs(x); const g = [Q[0], Q[1] - 0.012, Q[2] + 0.012]; const cb = [Q[3] * 0.85, Q[4] + 0.014, Q[5] - 0.012]; const alta = cr - 0.115; let d = palo([alta, O.y - 0.118, -0.006], [alta, O.y - 0.118, -0.006], 0.022)(ax, y, z); d = une(d, palo([alta, O.y - 0.125, -0.004], g, 0.017, 0.032)(ax, y, z), 0.02);
      d = une(d, palo([alta - 0.006, O.y - 0.105, 0.078], [g[0] - 0.016, Y - 0.050, 0.088], 0.012, 0.026)(ax, y, z), 0.05); d = une(d, palo([g[0] - 0.006, g[1] + 0.030, 0.030], [g[0] - 0.010, Y - 0.060, 0.070], 0.026)(ax, y, z), 0.04); /* rama ancha, con sus dos puntas arriba */
      d = une(d, palo(g, cb, 0.034, 0.034)(ax, y, z), 0.04); d = une(d, cana([[g[0] - 0.012, Y - 0.066, 0.075], 0.024], [[xm, Y - 0.066, zm], 0.024], [[ARCO[3][0], Y - 0.068, ARCO[3][1]], 0.022], [[0, Y - 0.070, 0.240], 0.021])(ax, y, z), 0.045);
      d = une(d, elip(x, y, z, [0, M[3] + 0.018, M[4] - 0.004], [M[0] * 0.95, M[1] * 0.85, M[2] * 0.72]), 0.06); return dentro(x, y, z, d); };
    const dientes = (s) => { const L = []; for (const lado of [-1, 1]) DIENTE.forEach(([w, h, f], i) => { const [x, z, giro] = ARCO[i]; const g = new THREE.SphereGeometry(1, 12, 10); const p = g.attributes.position; const c = (v) => Math.sign(v) * Math.abs(v) ** 0.62; for (let k = 0; k < p.count; k += 1) p.setXYZ(k, c(p.getX(k)), c(p.getY(k)), c(p.getZ(k))); g.computeVertexNormals(); /* cuadrado de esquinas redondas */
      g.scale(w * e * 1.03 * (s < 0 && i < 2 ? 0.95 : 1), h * 0.86, f * e); g.rotateY(lado * giro); g.translate(lado * x, Y + s * (h * 0.86 + 0.001) - 0.004, z - (s > 0 ? 0 : 0.005)); g.deleteAttribute('uv'); L.push(tono(g, 1.25)); }); return L; };
    const caja = [[-0.36, -0.50, -0.42], [0.36, 0.46, 0.42]]; const fijo = mergeGeometries([sombrear(geometria(mallar(arriba, ...caja, 0.0150)), arriba, 0.12), ...dientes(1)]); const eje = V3(0, O.y - 0.110, 0.0);
    const movil = mergeGeometries([sombrear(geometria(mallar(quijada, [-0.32, -0.50, -0.12], [0.32, 0.02, 0.36], 0.0140)), quijada, 0.06), ...dientes(-1)]); movil.translate(-eje.x, -eje.y, -eje.z); return { fijo, movil, eje };
  });
}

/* ---------------------------------------------------------------- montaje */
const base3 = new THREE.Matrix4(); const qT = new THREE.Quaternion(); const eT = V3();
/** Coloca un hueso tallado hacia −Y (o +Y con `alza`) entre dos puntos; `fuera` dice a dónde mira su +X. */
function entre(o, A, B, fuera, { ancho = 1, largo = 1, alza = false, espejo = 1 } = {}) {
  const y = (alza ? B.clone().sub(A) : A.clone().sub(B)); const d = y.length(); y.divideScalar(d || 1); const x = fuera.clone().addScaledVector(y, -fuera.dot(y)).normalize(); const z = x.clone().cross(y).multiplyScalar(espejo); // espejo −1: el lado derecho es el izquierdo reflejado
  o.matrix.makeBasis(x.multiplyScalar(ancho), y.multiplyScalar(d / largo), z.multiplyScalar(ancho)).setPosition(A); o.matrixWorldNeedsUpdate = true;
}

export function crearEsqueleto(persona, material) {
  const reloj = globalThis.RELOJ_TELA; const antes = reloj?.repaso; if (reloj) reloj.repaso = null; // en el repaso de las telas los tubos no se dibujan
  const { ficha: F, grupo: raiz, torso, pecho = torso, cabeza } = persona; const piezas = [];
  const nueva = (g, padre, n = 0) => { const o = n ? new THREE.InstancedMesh(g, material, n) : new THREE.Mesh(g, material); o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; o.userData.hueso = true; padre.add(o); piezas.push(o); return o; };
  const kY = F.cuello / 0.86; const kX = persona.rTorso(F.hombro[1] * 0.75) / 0.305; const kP = Math.min(F.cadera / 0.145, persona.rTorso(0.02) / 0.278); const kB = F.rBrazo[1] / 0.063; const kL = Math.min(1.1, F.rPierna[1] / 0.094);

  /* tronco: columna, costillas, esternón, cadera */
  const pelvis = nueva(MOLDES.pelvis(), raiz); pelvis.matrix.makeScale(F.cadera / 0.145, kP, kP * 0.96);
  const zC = (z) => z * kX * (F.hondo / 0.76); const arco = new THREE.CatmullRomCurve3([[0.152, -0.080], [0.25, -0.052], [0.37, -0.080], [0.56, -0.142], [0.72, -0.130], [0.845, -0.080]].map(([y, z], i) => V3(0, y * (i ? kY : kP), zC(z))));
  const columna = nueva(MOLDES.vertebra(), torso, 19); const lumbares = nueva(MOLDES.lumbar(), torso, 5); const pV = Array.from({ length: 17 }, (_, i) => arco.getPointAt((i + 0.45) / 16.6)); const tV = pV.map((_, i) => arco.getTangentAt((i + 0.45) / 16.6)); const paso = arco.getLength() / 16.6;
  const vertebra = (i, p, t, alto, ancho) => { const x = V3(1, 0, 0); const z = x.clone().cross(t).normalize(); base3.makeBasis(x.multiplyScalar(ancho), t.clone().multiplyScalar(alto), z.multiplyScalar(ancho)).setPosition(p); (i < 5 ? lumbares : columna).setMatrixAt(i < 5 ? i : i - 5, base3); };
  pV.forEach((p, i) => vertebra(i, p, tV[i], paso * 1.08, mez(0.066, 0.044, i / 16) * kX));

  const cartilago = { '-1': null, 1: null }; const PERFIL = [0.40, 0.60, 0.74, 0.85, 0.92, 0.97, 1, 1, 0.98, 0.94, 0.86, 0.74]; const rM = persona.rTorso(F.hombro[1] * 0.7) * 0.80; const hueso = []; const grueso = 0.0112 * Math.min(1, kX) * (0.5 + 0.5 * kY); const Yest = F.cuello - 0.105 * kY;
  const esternon = nueva(MOLDES.esternon(), pecho); const zEst = (y) => { const k = lim((Yest - y) / (0.27 * kY)); return mez(0.112, 0.176, k) * kX * (F.hondo / 0.76); }; const baja = Math.atan2(zEst(Yest - 0.27 * kY) - zEst(Yest), 0.27 * kY);
  esternon.matrix.makeRotationX(-baja).scale(V3(kX, kY, kX)).setPosition(0, Yest, zEst(Yest));
  const tuboDe = (P, r, claro) => { const t = crearTubo(material, { seg: 26, lados: 8 }).poner(P, r); t.geometry.deleteAttribute('uv'); hueso.push(tono(t.geometry, claro)); };
  for (let i = 0; i < 12; i += 1) {
    const v = pV[16 - i]; const rx = Math.min(rM * PERFIL[i], persona.rTorso(v.y - 0.03) * 0.86); const rz = rx * F.hondo * 1.02; const zM = mez(v.z * 0.10, 0.004, i / 11); const cae = (i > 9 ? 0.23 : mez(0.045, 0.125, lim(i / 7))) * kY; const fin = i < 7 ? 0.80 : i < 10 ? 0.74 - (i - 7) * 0.05 : i === 10 ? 0.51 : 0.40; const giro = (u) => 0.10 + u * (Math.PI - 0.10);
    for (const s of [-1, 1]) {
      const P = []; for (let j = 0; j <= 11; j += 1) { const u = (j / 11) * fin; const a = giro(u); const k = suave(u * 3.2); P.push(V3(s * mez(0.020 * kX, rx * Math.sin(a), k), v.y + 0.012 * kY * Math.sin(Math.min(1, u * 5) * Math.PI) - cae * suave(u / 0.85), mez(v.z - 0.022 * kX, zM - rz * Math.cos(a), k))); }
      tuboDe(P, [grueso * 0.9, grueso, grueso * 1.06, grueso], 1);
      if (i > 9) continue; const A = P[11]; const yE = Yest - (0.004 + Math.min(i, 6) * 0.0345) * kY; const B = i < 7 ? V3(s * 0.024 * kX, yE, zEst(yE)) : cartilago[s].clone(); // las siete primeras llegan al esternón; de la 8 a la 10, al cartílago de arriba
      const m = A.clone().lerp(B, 0.5); m.y = Math.min(m.y, A.y - 0.004 * kY) + (i > 6 ? 0.004 : 0); m.z = Math.max(m.z, mez(A.z, B.z, 0.72)); cartilago[s] = i < 6 ? null : m.clone().lerp(A, 0.12); tuboDe([A.clone().lerp(P[10], 0.25), m, B], [grueso * 0.80, grueso * 0.84, grueso * 0.8], 0.70);
    }
  }
  const jaula = nueva(mergeGeometries(hueso), torso); hueso.forEach((g) => g.dispose()); jaula.matrix.identity();

  /* cabeza */
  const cab = persona.cine; let quijada = null; const C = cab && crearCraneo(cab); if (cab) { nueva(C.fijo, cab.g).matrix.identity(); quijada = nueva(C.movil, cab.g); }

  /* brazos, manos, piernas y pies */
  const brazos = persona.brazos.map((m) => ({ m, clav: nueva(MOLDES.clavicula(), pecho), omo: nueva(MOLDES.escapula(), pecho), hum: nueva(MOLDES.humero(), raiz), cub: nueva(MOLDES.cubito(), raiz), rad: nueva(MOLDES.radio(), raiz), dedos: nueva(MOLDES.falange(), m.mano.interior, 19), carpo: nueva(MOLDES.carpo(), m.mano.interior, 8) }));
  const piernas = persona.piernas.map((m) => ({ m, fem: nueva(MOLDES.femur(), raiz), tib: nueva(MOLDES.tibia(), raiz), per: nueva(MOLDES.perone(), raiz), rot: nueva(MOLDES.rotula(), raiz), pie: nueva(MOLDES.pie(), raiz) }));
  const CARPO = [[0.019, -0.002, 0.001], [0.007, 0.001, -0.002], [-0.006, 0.001, -0.001], [-0.017, -0.003, 0.003], [0.021, -0.003, 0.015], [0.008, 0.001, 0.013], [-0.005, 0.001, 0.013], [-0.017, -0.002, 0.016]];
  const palito = (o, i, a, b, r) => { const y = b.clone().sub(a); const d = y.length(); y.divideScalar(d || 1); const x = V3(1, 0, 0).addScaledVector(y, -y.x).normalize(); const z = x.clone().cross(y); base3.makeBasis(x.multiplyScalar(r / 0.1), y.multiplyScalar(d / 0.5), z.multiplyScalar(r / 0.1)).setPosition(a); o.setMatrixAt(i, base3); };
  const ponerDedos = (b) => { const H = b.m.mano.huesos(); if (b.H === H) return; b.H = H; let n = 0; const X0 = [0.0165, 0.0060, -0.0055, -0.0160];
    H.dedos.forEach(({ pts }, i) => { palito(b.dedos, n++, V3(X0[i], 0, 0.022), pts[0].clone().add(V3(0, 0, -0.002)), 0.0074); for (let j = 1; j < 4; j += 1) palito(b.dedos, n++, pts[j - 1].clone().lerp(pts[j], 0.03), pts[j], [0.0072, 0.0064, 0.0056][j - 1]); });
    const [o, m, f] = H.pulgar.pts; const medio = o.clone().lerp(m, 0.38); palito(b.dedos, n++, V3(0.020, -0.006, 0.016), medio, 0.0082); palito(b.dedos, n++, medio, m, 0.0078); palito(b.dedos, n++, m, f, 0.0066);
    CARPO.forEach((c, i) => b.carpo.setMatrixAt(i, base3.makeScale(0.092, 0.080, 0.092).setPosition(...c))); b.carpo.instanceMatrix.needsUpdate = true; b.dedos.instanceMatrix.needsUpdate = true; };

  const cuello = () => { // siete cervicales entre el tronco y la base del cráneo, siga donde siga la cabeza
    cabeza.updateMatrix(); const s = cabeza.scale.y; const fin = V3(0, -0.168, -0.082).applyMatrix4(cabeza.matrix); const A = pV[16]; const c = new THREE.CatmullRomCurve3([pV[15], A, A.clone().lerp(fin, 0.5).add(V3(0, 0, 0.018 * s)), fin]); const u0 = pV[15].distanceTo(A) / c.getLength(); const alto = (c.getLength() * (1 - u0)) / 7.3;
    for (let i = 0; i < 7; i += 1) { const u = lim(u0 + (1 - u0) * ((i + 0.95) / 7.3)); vertebra(17 + i, c.getPointAt(u), c.getTangentAt(u), alto * 1.05, 0.038 * Math.min(1, F.rCuello / 0.09) * mez(1, 0.92, i / 6)); } columna.instanceMatrix.needsUpdate = true; };

  const h = { piezas, brazos, piernas, activo: true, medidas: { kX, kY, kZ: kX * (F.hondo / 0.76) }, seguir() {
    if (globalThis.RELOJ_TELA?.repaso != null || !h.activo) return h; torso.updateMatrix(); const esp = persona.espalda; esp?.enderezar(true); const D = esp?.doblez; const vuelta = (D ? torso.matrix.clone().multiply(pecho.matrix) : torso.matrix.clone()).invert(); const gPecho = D ? torso.quaternion.clone().multiply(pecho.quaternion) : torso.quaternion;
    cuello(); if (quijada) { const e = persona.expresion || {}; const abre = (e.abreBoca || 0) * (1 - (e.arriba ?? 0.35) * 0.6) * 0.95; quijada.matrix.makeRotationX(abre / 0.24).setPosition(C.eje.x, C.eje.y - abre * 0.12, C.eje.z); quijada.matrixWorldNeedsUpdate = true; }
    for (const b of brazos) {
      const { s, mano, nudos: { S: S0, E, W } } = b.m; const espejo = s; const S = S0.clone().add(V3(-s * 0.026, -0.022, -0.004).multiplyScalar(kX).applyQuaternion(gPecho)); /* la ficha pone el hombro casi en la piel */ const sube = V3().copy(S).applyMatrix4(vuelta); const a = E.clone().sub(S).normalize(); const c = W.clone().sub(E).normalize(); const fuera = a.clone().cross(c).multiplyScalar(-s); if (fuera.lengthSq() < 1e-6) fuera.set(s, 0, 0); fuera.normalize();
      entre(b.clav, V3(s * 0.034 * kX, Yest + 0.022 * kY, zEst(Yest) - 0.004), sube.clone().add(V3(-s * 0.012, 0.036 * kY, -0.012)), V3(0, 1, 0), { alza: true, ancho: 0.20 * kX, espejo: -s });
      b.omo.matrix.makeScale(s * F.hombro[0] / 0.29, kY, kX * (F.hondo / 0.76)).setPosition(sube); b.omo.matrixWorldNeedsUpdate = true;
      entre(b.hum, S, E, fuera, { ancho: kB, largo: 0.42, espejo });
      const pulgar = V3(s < 0 ? 1 : -1, 0, 0).applyQuaternion(mano.quaternion); pulgar.addScaledVector(c, -pulgar.dot(c)).normalize(); if (pulgar.lengthSq() < 0.5) pulgar.copy(fuera); const w = 0.019 * kB; // el radio cruza sobre el cúbito cuando la palma mira atrás
      const codoR = E.clone().addScaledVector(fuera, w * 1.1); const codoC = E.clone().addScaledVector(fuera, -w * 0.45).addScaledVector(c, 0.010); const munR = W.clone().addScaledVector(pulgar, w); const munC = W.clone().addScaledVector(pulgar, -w * 1.05);
      const atras = a.clone().sub(c).normalize(); const ladoC = c.clone().cross(atras).multiplyScalar(1); entre(b.cub, codoC, munC, ladoC.lengthSq() > 1e-6 ? ladoC : fuera, { ancho: kB, largo: 0.392 }); entre(b.rad, codoR, munR, fuera, { ancho: kB, largo: 0.392, espejo });
      const abre = V3(0, 0, 1).applyQuaternion(gPecho); abre.addScaledVector(a, -abre.dot(a)); b.marco = { S, E, W, fuera, delante: atras.lengthSq() > 0.5 && a.dot(c) < 0.97 ? atras.clone().negate() : abre.normalize(), munR, munC, kB };
      ponerDedos(b);
    }
    for (const b of piernas) {
      const { s, nudos: { S, E, W, punta } } = b.m; const eje = W.clone().sub(S).normalize(); const delante = E.clone().sub(S); delante.addScaledVector(eje, -delante.dot(eje)).normalize(); const fuera = delante.clone().cross(eje).multiplyScalar(s); const o = { ancho: kL, espejo: s };
      entre(b.fem, S, E, fuera, { ...o, largo: 0.60 }); entre(b.tib, E, W, fuera, { ...o, largo: 0.635 }); b.per.matrix.copy(b.tib.matrix); b.per.matrixWorldNeedsUpdate = true;
      const m = E.clone().sub(S).normalize(); const c = W.clone().sub(E).normalize(); const frente = m.clone().sub(c); if (frente.lengthSq() < 1e-4) frente.copy(delante); frente.normalize(); const arriba = m.clone().add(c).normalize().negate(); const x = arriba.clone().cross(frente); b.rot.matrix.makeBasis(x.multiplyScalar(kL), arriba.multiplyScalar(kL), frente.clone().multiplyScalar(kL)).setPosition(E.clone().addScaledVector(frente, 0.058 * kL)); b.rot.matrixWorldNeedsUpdate = true;
      b.marco = { S, E, W, fuera, delante, frente: frente.clone(), punta: (punta || V3(0, 0, 1)).clone().normalize(), kL };
      const t = b.marco.punta.clone(); const lado = V3(0, 1, 0).cross(t).normalize(); const alto = t.clone().cross(lado); const L = F.infantil ? 0.70 : 1; b.pie.matrix.makeBasis(lado.multiplyScalar(s * Math.min(1.08, kL * 1.12)), alto.multiplyScalar(F.tobillo / 0.09), t.multiplyScalar(L)).setPosition(W); b.pie.matrixWorldNeedsUpdate = true;
    }
    esp?.doblar(true); /* columna y costillas, con la espalda */ raiz.updateMatrixWorld(true); return h;
  }, ver(si) { for (const p of piezas) p.visible = si; return h; }, triangulos: () => piezas.reduce((n, p) => n + (p.geometry.index.count / 3) * (p.count ?? 1), 0) };
  if (reloj) reloj.repaso = antes; return h;
}
