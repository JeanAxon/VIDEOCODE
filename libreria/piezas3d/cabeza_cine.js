// Cabeza de cine animado, para cualquier personaje 3D de cualquier modo. Una sola piel con párpados y boca de verdad, siluetas distintas y gestos exagerados.
//   const cab = crearCabezaCine({ forma: 'corazon', piel, pelo, peinado: 'melena' });  cab.g · cab.expresar({ boca: 1 })
//   ponerCabezaCine(persona)  cambia la cabeza de una persona ya hecha y conserva su `expresar`.
// Unidades locales: unas 0,92 de alto, como cabeza.js. Frente = +Z, izquierda del personaje = +X.
import * as THREE from 'three';
import { crearGorroCine } from './gorros_cine.js';
import { crearGlobo } from './ojo.js';
import { crearOreja } from './oreja.js';
import { V3, mez, lim, suave, gauss, mate, malla, crearTubo, lienzo } from './malla.js';
import { crearPeloCine } from './pelo_cine.js';
import { crearBocaFina } from './boca_fina.js';
import { comic } from './acabado_comic.js';

const CENTRO = V3(0, 0.06, -0.02);
const elip = (x, y, z, c, r) => { const a = (x - c[0]) / r[0]; const b = (y - c[1]) / r[1]; const d = (z - c[2]) / r[2]; const k0 = Math.sqrt(a * a + b * b + d * d); const k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
const hueso = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const h = lim(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(x - a[0] - bx * h, y - a[1] - by * h, z - a[2] - bz * h) - mez(ra, rb, h); };
const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const resta = (a, b, k) => -une(-a, b, k);

/**
 * Siluetas. Cada una se reconoce en negro: corazón, cuadrada, redonda, larga y las de niño.
 * ojo: { x, y, r, w, arriba, abajo }: sitio, radio del globo y abertura. nariz: { y, z, punta, ala, puente }.
 */
export const FORMAS_CINE = {
  corazon: { craneo: [0.330, 0.335, 0.350], cara: [0.262, 0.262, 0.262], mejilla: [0.158, -0.118, 0.150, 0.112], quijada: [0.150, -0.190, -0.010, 0.050, -0.320, 0.170, 0.055], menton: [0.058, 0.048, 0.062, -0.338, 0.232], arco: 0.024, ojo: { x: 0.142, y: 0.010, r: 0.152, w: 0.100, arriba: 0.073, abajo: 0.056 }, nariz: { y: -0.112, z: 0.372, punta: 0.034, ala: 0.019, puente: 0.018 }, boca: -0.225, labio: 1.10, ceja: 0.019, pestana: 0.0064 },
  cuadrada: { craneo: [0.322, 0.335, 0.360], cara: [0.262, 0.285, 0.264], mejilla: [0.150, -0.122, 0.142, 0.104], quijada: [0.182, -0.222, -0.020, 0.086, -0.350, 0.160, 0.062], menton: [0.088, 0.058, 0.074, -0.366, 0.226], arco: 0.040, ojo: { x: 0.138, y: 0.014, r: 0.138, w: 0.088, arriba: 0.058, abajo: 0.046 }, nariz: { y: -0.112, z: 0.394, punta: 0.048, ala: 0.027, puente: 0.026 }, boca: -0.246, labio: 0.74, ceja: 0.030, pestana: 0.0034 },
  larga: { craneo: [0.300, 0.350, 0.350], cara: [0.240, 0.330, 0.256], mejilla: [0.140, -0.120, 0.140, 0.088], quijada: [0.166, -0.228, -0.010, 0.076, -0.378, 0.165, 0.056], menton: [0.076, 0.058, 0.070, -0.392, 0.228], arco: 0.034, ojo: { x: 0.132, y: 0.020, r: 0.136, w: 0.086, arriba: 0.060, abajo: 0.046 }, nariz: { y: -0.122, z: 0.400, punta: 0.043, ala: 0.024, puente: 0.028 }, boca: -0.260, labio: 0.86, ceja: 0.026, pestana: 0.0034 },
  redonda: { craneo: [0.335, 0.325, 0.350], cara: [0.300, 0.270, 0.266], mejilla: [0.178, -0.140, 0.140, 0.126], quijada: [0.190, -0.225, -0.010, 0.085, -0.330, 0.150, 0.070], menton: [0.080, 0.052, 0.066, -0.338, 0.222], arco: 0.028, ojo: { x: 0.140, y: 0.010, r: 0.142, w: 0.092, arriba: 0.062, abajo: 0.050 }, nariz: { y: -0.112, z: 0.384, punta: 0.044, ala: 0.026, puente: 0.022 }, boca: -0.235, labio: 0.95, ceja: 0.018, pestana: 0.0046 },
  peque: { craneo: [0.352, 0.345, 0.365], cara: [0.292, 0.246, 0.262], mejilla: [0.178, -0.148, 0.142, 0.122], quijada: [0.150, -0.205, 0.000, 0.060, -0.290, 0.165, 0.062], menton: [0.056, 0.040, 0.056, -0.300, 0.226], arco: 0.018, ojo: { x: 0.150, y: -0.014, r: 0.166, w: 0.110, arriba: 0.086, abajo: 0.066 }, nariz: { y: -0.122, z: 0.350, punta: 0.031, ala: 0.017, puente: 0.012 }, boca: -0.214, labio: 0.74, ceja: 0.017, pestana: 0.0056 },
};
/** Lo que cada silueta cambia según el sexo: así una cara cuadrada de mujer sigue siendo de mujer, y una de corazón de hombre, de hombre. */
const POR_SEXO = {
  mujer: {
    cuadrada: { quijada: [0.158, -0.205, -0.012, 0.062, -0.330, 0.166, 0.056], menton: [0.066, 0.050, 0.064, -0.346, 0.230], arco: 0.026, ojo: { r: 0.148, w: 0.097, arriba: 0.069, abajo: 0.053 }, nariz: { z: 0.380, punta: 0.038, ala: 0.021, puente: 0.020 }, boca: -0.232, labio: 1.05, ceja: 0.020, pestana: 0.0060 },
    larga: { quijada: [0.146, -0.212, -0.010, 0.056, -0.352, 0.168, 0.054], menton: [0.062, 0.050, 0.062, -0.368, 0.230], arco: 0.026, ojo: { r: 0.146, w: 0.095, arriba: 0.069, abajo: 0.053 }, nariz: { z: 0.386, punta: 0.036, ala: 0.020, puente: 0.021 }, boca: -0.246, labio: 1.05, ceja: 0.019, pestana: 0.0060 },
    redonda: { quijada: [0.168, -0.210, -0.010, 0.070, -0.325, 0.158, 0.066], menton: [0.066, 0.048, 0.062, -0.334, 0.226], arco: 0.024, ojo: { r: 0.146, w: 0.095, arriba: 0.066, abajo: 0.052 }, nariz: { z: 0.380, punta: 0.040, ala: 0.023, puente: 0.020 }, labio: 1.05, pestana: 0.0056 },
    peque: { labio: 0.84, ceja: 0.014 },
  },
  hombre: {
    corazon: { cara: [0.262, 0.276, 0.264], quijada: [0.172, -0.212, -0.018, 0.078, -0.342, 0.163, 0.060], menton: [0.080, 0.055, 0.072, -0.356, 0.228], arco: 0.038, ojo: { x: 0.139, r: 0.140, w: 0.090, arriba: 0.060, abajo: 0.048 }, nariz: { z: 0.390, punta: 0.045, ala: 0.025, puente: 0.025 }, boca: -0.240, labio: 0.76, ceja: 0.029, pestana: 0.0034 },
    redonda: { quijada: [0.196, -0.230, -0.014, 0.096, -0.344, 0.152, 0.072], menton: [0.090, 0.056, 0.072, -0.352, 0.224], arco: 0.038, ojo: { r: 0.139, w: 0.089, arriba: 0.058, abajo: 0.047 }, nariz: { punta: 0.049, ala: 0.028 }, boca: -0.242, labio: 0.78, ceja: 0.028, pestana: 0.0034 },
    peque: { labio: 0.68, ceja: 0.021, pestana: 0.0036 },
  },
};
const MOLDES = new Map();
const CARA0 = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abreI: null, abreD: null, abajo: 0, boca: 0, ancho: 0.085, abreBoca: 0, arriba: 0.35, ladeo: 0, dientes: null, aprieta: 0, junta: 0, nariz: 0, inflar: 0, encias: 0, lengua: 0, detalle: 0, mira: [0, 0], luz: 0.2, rubor: 0, lagrimas: 0, gota: 0, vivo: [0, 0, 0] };

export function crearCabezaCine({ forma = 'corazon', piel = '#c98d68', pelo = '#3a2016', labio = null, iris = {}, peinado = 'lado', canas = null, pestanas = null, barba = 0, bigote = false, lentes = false, arrugas = 0, pecas = false, aretes = false, cubrebocas = null, gorro = null, cambios = {}, estilo = 'cine', sexo = null } = {}) {
  { const s = POR_SEXO[sexo]?.[forma]; if (s) cambios = { ...s, ...cambios, ojo: { ...s.ojo, ...cambios.ojo }, nariz: { ...s.nariz, ...cambios.nariz } }; } if (sexo === 'mujer' && peinado === 'corto' && !gorro) { peinado = 'pixie'; }
  if (gorro?.tipo && /^(lado|rizos|nino)$/.test(peinado)) peinado = 'corto'; /* el volumen de arriba atravesaba la gorra */
  const base0 = FORMAS_CINE[forma]; const C = { ...base0, ...cambios, ojo: { ...base0.ojo, ...cambios.ojo }, nariz: { ...base0.nariz, ...cambios.nariz } }; const O = C.ojo; const N0 = C.nariz; const YB = C.boca; const g = new THREE.Group(); const peque = forma === 'peque'; const filo = estilo === 'comic' ? 0.62 : 1; // en cómic los planos se funden menos: cara más angulosa
  const largas = pestanas ?? (sexo ? sexo === 'mujer' : forma === 'corazon' || forma === 'redonda'); const Q = C.quijada; const M = C.menton;
  const hueca = (x, y, z) => {
    const ax = Math.abs(x); let d = elip(x, y, z < -0.02 ? -0.02 + (z + 0.02) * (1 + 0.42 * suave((0.10 - y) / 0.34)) : z, [0, 0.100, -0.045], C.craneo); /* la nuca entra hacia el cuello */
    d = une(d, elip(x, y, z, [0, -0.090, 0.052], C.cara), 0.13);
    d = une(d, hueso(ax, y, z, [Q[0], Q[1], Q[2]], [Q[3], Q[4], Q[5]], Q[6], Q[6] * 0.95), 0.11 * filo);
    d = une(d, elip(x, y, z, [0, M[3], M[4]], [M[0], M[1], M[2]]), 0.085 * filo);
    d = une(d, elip(ax, y, z, [C.mejilla[0], C.mejilla[1], C.mejilla[2]], [C.mejilla[3], C.mejilla[3] * 0.92, C.mejilla[3]]), 0.12 * filo);
    d = une(d, hueso(ax, y, z, [0.035, O.y + 0.105, 0.285], [0.200, O.y + 0.112, 0.205], C.arco, C.arco * 0.7), 0.11 * filo);
    d = une(d, elip(x, y, z, [0, YB, 0.212], [0.118, 0.078, 0.092]), 0.085);
    d = resta(d, elip(ax, y, z, [O.x, O.y + 0.004, 0.365], [O.w * 1.18, O.arriba * 1.30, 0.082]), 0.10);
    d = une(d, hueso(x, y, z, [0, O.y + 0.050, 0.292], [0, N0.y + 0.030, N0.z - N0.punta * 0.9], N0.puente * 0.8, N0.puente), 0.070 * filo);
    d = une(d, elip(x, y, z, [0, N0.y, N0.z - N0.punta * 0.25], [N0.punta * 1.05, N0.punta * 0.86, N0.punta]), 0.034 * mez(0.8, 1, filo));
    return une(d, elip(ax, y, z, [N0.punta * 0.98, N0.y - 0.008, N0.z - N0.punta - 0.012], [N0.ala, N0.ala * 0.84, N0.ala * 1.25]), 0.034);
  };
  const frente = (f, x, y) => { let z = 0.62; for (let i = 0; i < 70; i += 1) { const d = f(x, y, z); if (d < 4e-4) return z; z -= d * 0.8; if (z < -0.1) return -0.1; } return z; };
  const ojoZ = frente(hueca, O.x, O.y) + 0.030 - O.r; const rP = O.r * 1.055;
  const sdf = (x, y, z) => une(hueca(x, y, z), Math.hypot(Math.abs(x) - O.x, y - O.y, z - ojoZ) - rP, 0.026);
  const NX = 120; const NY = 170; const molde = JSON.stringify([forma, filo, cambios]); let tabla = MOLDES.get(molde); if (!tabla) { tabla = new Float32Array((NX + 1) * (NY + 1)); MOLDES.set(molde, tabla); for (let j = 0; j <= NY; j += 1) for (let i = 0; i <= NX; i += 1) tabla[j * (NX + 1) + i] = frente(sdf, (i / NX) * 0.36, -0.52 + j / NY); } // el mismo molde sirve para todo el elenco
  const zQuieta = (x, y) => { const u = lim(Math.abs(x) / 0.36, 0, 0.9999) * NX; const v = lim(y + 0.52, 0, 0.9999) * NY; const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; const T = (p, q) => tabla[q * (NX + 1) + p]; return mez(mez(T(i, j), T(i + 1, j), a), mez(T(i, j + 1), T(i + 1, j + 1), a), b); };
  /** Radio de la piel en una dirección desde el centro: ahí se asienta el pelo. */
  const radio = (dx, dy, dz) => { let t = 0.72; for (let i = 0; i < 200; i += 1) { const d = sdf(CENTRO.x + dx * t, CENTRO.y + dy * t, CENTRO.z + dz * t); if (d < 2e-4) break; t -= d * 0.92; if (t < 0.05) break; } return t; };

  /* ---- la carne se mueve con el gesto: mejillas, ceño, nariz y mandíbula acompañan a la boca y a las cejas */
  let E = { ...CARA0 };
  const curvaBoca = () => (E.boca > 0 ? E.boca * mez(0.045, 0.036, lim(E.abreBoca / 0.06)) : E.boca * 0.046); // sonrisa en U: baja plana al centro y sube al final; abierta, el labio de arriba queda casi recto
  const comisura = (s) => YB + curvaBoca() * (Math.abs(s) ** 2.0 - 0.30) + E.ladeo * 0.034 * s * Math.abs(s) ** 0.4;
  const risa = () => lim((E.boca - 0.4) / 0.6) * lim(E.abreBoca / 0.05);
  const arco = (s) => Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.5));
  const mover = (x, y, z) => {
    const f = suave((z - 0.02) / 0.12); if (f <= 0 && y > -0.1) return [0, 0, 0]; const ax = Math.abs(x); const sg = x > 0 ? 1 : -1; const r = Math.max(0, E.boca + sg * E.ladeo * 0.55); let dx = 0; let dy = 0; let dz = 0;
    const mj = f * gauss(ax - C.mejilla[0], 0.062) * gauss(y + 0.112, 0.058); const rr = r * (peque ? 0.55 : 1); /* la mejilla infantil ya es redonda: subida como la de un adulto hacía pico */ dz += mj * (rr * 0.036 + E.inflar * 0.030); dy += mj * rr * 0.028; dx += sg * mj * (rr * 0.016 + E.inflar * 0.026);
    const u = lim((N0.y - 0.02 - y) / 0.115); const surco = mez(N0.punta * 1.5, 0.118 + (E.ancho - 0.085) * 0.9, u); if (y < N0.y && y > YB - 0.07) dz -= f * (0.0015 + 0.0062 * Math.min(1, r) + 0.004 * E.nariz + 0.0035 * arrugas) * gauss(ax - surco, 0.019) * suave((N0.y - y) / 0.05) * suave((y - YB + 0.07) / 0.05);
    dz -= f * 0.008 * Math.max(0, -E.boca) * gauss(ax - E.ancho * 1.15, 0.022) * gauss(y - YB + 0.03, 0.03); dz += f * 0.010 * Math.max(0, -E.boca) * gauss(ax, 0.055) * gauss(y - M[3] - 0.035, 0.030); // barbilla apretada al hacer un puchero
    const ex = sg > 0 ? E.cejaI : E.cejaD; const alza = E.ceja + ex; const ce = f * gauss(y - O.y - 0.125, 0.045) * gauss(ax - 0.12, 0.11); dy += ce * (0.030 * alza - 0.026 * E.enojo); dz += ce * 0.010 * E.enojo; // la frente sube y baja con la ceja
    dz += f * E.enojo * 0.010 * gauss(ax - 0.032, 0.016) * gauss(y - O.y - 0.092, 0.034); dz -= f * E.enojo * 0.012 * gauss(ax, 0.010) * gauss(y - O.y - 0.092, 0.034);
    dy += f * E.nariz * 0.014 * gauss(ax, 0.055) * gauss(y - N0.y, 0.045); dx += sg * f * (E.nariz * 0.008 + 0.005 * E.enojo) * gauss(ax - N0.punta, 0.022) * gauss(y - N0.y + 0.008, 0.022); // aletas
    const mand = suave((comisura(0) + 0.012 - y) / 0.06) * suave((z + 0.10) / 0.22); const cae = E.abreBoca * (1 - E.arriba * 0.6) * 0.95; dy -= cae * mand; dz -= E.abreBoca * 0.20 * mand; dx -= x * mand * E.abreBoca * 0.9; dz -= f * 0.026 * risa() * gauss(ax, 0.13) * gauss(y - YB, 0.060);
    return [dx, dy, dz];
  };
  // busca qué punto quieto acabó en (x, y): también de lado y con la quijada abierta, o los párpados y la boca se cruzan con la piel
  const zCara = (x, y) => { let x0 = x; let y0 = y; let m = mover(x0, y0, 0.25); const k = E.abreBoca > 0.02 && y < YB + 0.05 ? 0.4 : 1; for (let i = 0; i < 14; i += 1) { const ex = x - m[0] - x0; const ey = y - m[1] - y0; if (Math.abs(ex) + Math.abs(ey) < 3e-4) break; x0 += ex * k; y0 += ey * k; m = mover(x0, y0, 0.25); } return zQuieta(x0, y0) + m[2]; };

  const base = new THREE.Color(piel);
  const tinte = (x, y, z, sal) => { // rubor en mejillas, nariz y orejas; mandíbula algo más fría; barba y pecas
    const ax = Math.abs(x); const f = lim(z / 0.2); const rub = f * (0.80 * gauss(Math.hypot(ax - C.mejilla[0] - 0.012, (y + 0.118) * 1.25), 0.070) + 0.75 * gauss(Math.hypot(ax * 0.9, y - N0.y), N0.punta * 1.15)); const cu = f * 0.26 * gauss(Math.hypot((ax - O.x) * 0.75, (y - O.y - 0.066) * 1.5), 0.050);
    const m = lim((-(y - YB - 0.020) + (ax - 0.12) * 0.9 * (ax > 0.12 ? 1 : 0)) / 0.05) * lim((z + 0.06) / 0.08); const big = f * gauss(y - YB - 0.045, 0.022) * lim((0.115 - ax) / 0.03); const b = barba * lim(Math.max(m, big) - f * 0.5 * gauss(Math.hypot(ax * 0.6, y - YB), 0.035)) * 0.5;
    const nar = 0.80 * gauss(Math.hypot((ax - N0.punta * 0.50) * 1.1, (y - N0.y + N0.punta * 0.82) * 1.5, (z - N0.z + 0.024) * 0.5), N0.punta * 0.25); let pe = 0; if (pecas && z > 0.1) for (let i = 0; i < 9; i += 1) pe = Math.max(pe, gauss(Math.hypot(ax - 0.085 - 0.021 * (i % 5) - 0.006 * Math.sin(i * 7), y + 0.092 + 0.019 * Math.floor(i / 3) + 0.007 * Math.sin(i * 11)), 0.0055));
    const o = (1 - nar) * (1 - 0.42 * pe); sal[0] = (1 + 0.02 * rub - 0.14 * cu) * (1 - 0.60 * b) * o; sal[1] = (1 - 0.30 * rub - 0.22 * cu) * (1 - 0.50 * b) * o; sal[2] = (1 - 0.27 * rub - 0.18 * cu) * (1 - 0.38 * b) * o; return sal; };
  const matPiel = mate('#ffffff', { color: base, roughness: 0.50, sheen: 0.45, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ff7d55'), vertexColors: true, side: THREE.DoubleSide });

  const FI = 170; const CO = 200; const N = 1 + FI * CO; const quieta = new Float32Array(N * 3); const col = new Float32Array(N * 3); const ind = []; const tmp = [0, 0, 0];
  for (let k = 0; k < N; k += 1) { const i = k ? Math.floor((k - 1) / CO) + 1 : 0; const j = k ? (k - 1) % CO : 0; const u = i / FI; const th = Math.PI * (0.55 * u + 0.45 * u * u) * 0.9995; const ph = (j / CO) * Math.PI * 2; const d = [Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph), Math.cos(th)]; const r = radio(...d); const p = [CENTRO.x + d[0] * r, CENTRO.y + d[1] * r, CENTRO.z + d[2] * r]; quieta.set(p, k * 3); col.set(tinte(...p, tmp), k * 3); }
  for (let it = 0; it < 7; it += 1) { const a = quieta.slice(); for (let i = 2; i < FI - 3; i += 1) for (let j = 0; j < CO; j += 1) { const k = 1 + (i - 1) * CO + j; const z = a[k * 3 + 2]; const w = 0.55 * suave((z - 0.245) / 0.03) * suave((0.105 - Math.abs(a[k * 3])) / 0.03) * suave((0.05 - a[k * 3 + 1]) / 0.06) * suave((a[k * 3 + 1] - YB - 0.040) / 0.02); if (w <= 0) continue; const v = [k - CO, k + CO, 1 + (i - 1) * CO + ((j + 1) % CO), 1 + (i - 1) * CO + ((j + CO - 1) % CO)]; for (let q = 0; q < 3; q += 1) quieta[k * 3 + q] = mez(a[k * 3 + q], (a[v[0] * 3 + q] + a[v[1] * 3 + q] + a[v[2] * 3 + q] + a[v[3] * 3 + q]) / 4, w); } }
  for (let j = 0; j < CO; j += 1) { ind.push(0, 1 + ((j + 1) % CO), 1 + j); for (let i = 0; i < FI - 1; i += 1) { const a = 1 + i * CO + j; const b = 1 + i * CO + ((j + 1) % CO); ind.push(a, b, a + CO, b, b + CO, a + CO); } }
  const geo = new THREE.BufferGeometry(); geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(quieta.slice(), 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  // la boca se recorta en la piel con la misma curva de los labios
  const matCara = matPiel.clone(); matCara.color = matPiel.color; const uB = { value: new THREE.Vector4(0.1, 0, 0.35, 0) }; const uL = { value: 0 }; const uR = { value: 0 };
  matCara.onBeforeCompile = (s) => { s.uniforms.uBoca = uB; s.uniforms.uLadeo = uL; s.uniforms.uRubor = uR; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; uniform vec4 uBoca; uniform float uLadeo; uniform float uRubor;').replace('#include <color_fragment>', `#include <color_fragment>
    if (uRubor > 0.0 && vLoc.z > 0.0) { vec2 rm = vec2(abs(vLoc.x) - ${(C.mejilla[0] + 0.012).toFixed(4)}, (vLoc.y + 0.105) * 1.25); vec2 rn = vec2(vLoc.x, vLoc.y - ${N0.y.toFixed(4)}); float ru = clamp(exp(-dot(rm, rm) / 0.0085) + 0.55 * exp(-dot(rn, rn) / 0.0030), 0.0, 1.0) * uRubor * smoothstep(0.0, 0.12, vLoc.z); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.04, 0.62, 0.60), ru); }`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if (uBoca.y > 0.0 && vLoc.z > 0.12) { float s = vLoc.x / uBoca.x; float a = abs(s); if (a < 1.0) { float m = ${YB.toFixed(4)} + uBoca.w * (pow(a, 2.0) - 0.30) + uLadeo * 0.034 * sign(s) * pow(a, 0.4); float h = sqrt(1.0 - pow(a, 2.5)); float d = vLoc.y - m; if (d < uBoca.y * uBoca.z * h + 0.0012 + 0.010 * h && d > -uBoca.y * (1.0 - uBoca.z) * h - 0.0012 - 0.012 * h) discard; } }`); };
  matCara.customProgramCacheKey = () => `cine_${forma}_${YB}_${N0.y}_${C.mejilla[0]}`;
  const mCara = malla(geo, matCara); g.add(mCara);
  // el párpado es la misma piel, sonrojo incluido, y su orilla de abajo se funde con la mejilla: cortada en seco dejaba una línea de puntos
  const matParpado = matCara.clone(); matParpado.color = matPiel.color; matParpado.transparent = true; matParpado.onBeforeCompile = matCara.onBeforeCompile; matParpado.customProgramCacheKey = matCara.customProgramCacheKey;
  const esculpir = () => { const p = geo.attributes.position; for (let k = 0; k < N; k += 1) { const x = quieta[k * 3]; const y = quieta[k * 3 + 1]; const z = quieta[k * 3 + 2]; const [dx, dy, dz] = mover(x, y, z); let hz = 0; if (z > 0.10) { const e = Math.hypot((Math.abs(x) - O.x) / (O.w + 0.026), (y - O.y) / ((y > O.y ? O.arriba : O.abajo) + 0.024 - 0.008 * lim(E.boca) * suave((O.y - y) / 0.03))); if (e < 1) hz -= 0.13 * suave((1 - e) / 0.14); const e2 = Math.hypot((Math.abs(x) - O.x) / (O.w + 0.040), (y - O.y) / ((y > O.y ? O.arriba : O.abajo) + 0.036)); const hasta = 0.93 - 0.13 * suave((-(y - O.y) / (O.abajo + 0.036) / Math.max(e2, 0.2) - 0.05) / 0.2); /* por abajo acaba bien dentro del párpado: su orilla dentada se veía en la mejilla */ if (e2 < hasta) hz -= 0.013 * suave((hasta - e2) / 0.12); } p.setXYZ(k, x + dx, y + dy, z + dz + hz); } p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  /** Fila de pestañas en una sola malla: cada una nace gruesa en el párpado y termina en punta curva. fn(i, n) da [raíz, medio, punta]. */
  const franja = (mat, n) => { const S = 6; const q = new THREE.BufferGeometry(); const I = []; for (let i = 0; i < n; i += 1) for (let j = 0; j < S; j += 1) for (let k = 0; k < 4; k += 1) { const a = (i * (S + 1) + j) * 4 + k; const b = (i * (S + 1) + j) * 4 + ((k + 1) % 4); I.push(a, b, a + 4, b, b + 4, a + 4); } q.setIndex(I); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * (S + 1) * 12), 3)); const m = malla(q, mat); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.userData.sinTinta = true;
    m.poner = (fn, r) => { const p = q.attributes.position; for (let i = 0; i < n; i += 1) { const [A, M1, Z] = fn(i, n); for (let j = 0; j <= S; j += 1) { const t = j / S; const u = 1 - t; const P = V3().addScaledVector(A, u * u).addScaledVector(M1, 2 * u * t).addScaledVector(Z, t * t); const T = V3().addScaledVector(A, -2 * u).addScaledVector(M1, 2 * u - 2 * t).addScaledVector(Z, 2 * t).normalize(); const X = V3(1, 0, 0).addScaledVector(T, -T.x).normalize(); const Y = T.clone().cross(X); const g1 = r * (1 - 0.92 * t ** 1.3); for (let k = 0; k < 4; k += 1) { const e = (k * Math.PI) / 2; const cx = Math.cos(e) * g1; const cy = Math.sin(e) * g1; p.setXYZ((i * (S + 1) + j) * 4 + k, P.x + X.x * cx + Y.x * cy, P.y + X.y * cx + Y.y * cy, P.z + X.z * cx + Y.z * cy); } } } p.needsUpdate = true; q.computeVertexNormals(); }; return m; };
  const zGlobo = (x, y) => { const r2 = O.r ** 2 - (Math.abs(x) - O.x) ** 2 - (y - O.y) ** 2; return ojoZ + Math.sqrt(Math.max(0, r2)); }; const hunde = (x, y, z) => 0.45 * Math.max(0, z - zGlobo(x, y) - 0.010); // el borde del párpado baja hasta el ojo: sin hueco en el lagrimal
  const tira = (mat, nx, ny) => { const q = new THREE.PlaneGeometry(1, 1, nx, ny); const m = malla(q, mat); m.frustumCulled = false; m.poner = (fn) => { const p = q.attributes.position; for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) p.setXYZ(j * (nx + 1) + i, ...fn((i / nx) * 2 - 1, j / ny)); p.needsUpdate = true; q.computeVertexNormals(); }; return m; };

  /* ---- ojos: grandes y vivos; el párpado es piel posada sobre el globo, con su pliegue */
  const negro = mate('#1a0f0b', { roughness: 0.6 }); const colorCeja = new THREE.Color(pelo).multiplyScalar(canas ? 0.95 : 1.15);
  const ojos = [-1, 1].map((s) => {
    const og = new THREE.Group(); og.position.set(s * O.x, O.y, ojoZ); g.add(og);
    const globo = crearGlobo({ radio: O.r, rIris: peque ? 0.505 : 0.470, venas: 0, suave: 0.5, esclera: '#f6f3f0', ...iris, anchoAnillo: 0.075, fuerzaAnillo: 0.45 }); globo.pupilas = (k) => { const r = 0.50 * (1 - 0.55 * k); globo.u.uP1.value.set(0, 0, r, 0); globo.u.uP2.value.set(0, 0, r, 0); }; og.add(globo.malla);
    /* solo se dibuja la parte del globo que asoma entre los párpados: en caras de ojos grandes asomaba dentro de la boca abierta */ const uCorte = { value: new THREE.Vector4(0, 1, 0, -1) }; const uDelante = { value: V3(0, 0, 1) }; const mG = globo.malla.material; Object.assign(mG.uniforms, { uCorte, uDelante }); mG.fragmentShader = mG.fragmentShader.replace('void main(){', 'uniform vec4 uCorte; uniform vec3 uDelante;\n  void main(){ float altoG = dot(normalize(vLocal), uCorte.xyz); if (altoG < uCorte.w || (altoG < 0.0 && dot(normalize(vLocal), uDelante) < 0.30)) discard;'); const giroG = new THREE.Quaternion(); globo.cortar = () => { const n = V3(0, 1, 0).applyQuaternion(giroG.copy(globo.malla.quaternion).invert()); uDelante.value.set(0, 0, 1).applyQuaternion(giroG); uCorte.value.set(n.x, n.y, n.z, -(O.abajo * 1.25 + 0.012) / O.r); };
    const NA = 72; const NV = 16; const pg = new THREE.PlaneGeometry(1, 1, NA, NV); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array((NA + 1) * (NV + 1) * 4), 4)); const mp = malla(pg, matParpado); mp.renderOrder = -1; mp.frustumCulled = false; g.add(mp);
    const raya = crearTubo(negro, { seg: 30, lados: 8 }); g.add(raya); const pest = franja(negro, largas ? 19 : 15); const pestB = largas ? franja(negro, 9) : null; g.add(pest); if (pestB) g.add(pestB);
    const poner = (ab, sube, eno, pena) => {
      const hU = mez(-O.abajo * 0.80, O.arriba, ab); const hL = O.abajo * (1 - 0.55 * sube) * (ab > 1 ? 1 + (ab - 1) * 0.6 : 1); const cae = lim(ab) * O.arriba; // el enojo baja el párpado por dentro; la pena, por fuera
      const borde = (a) => { const c = Math.cos(a); const q = Math.sin(a); let h = q > 0 ? hU * q ** 0.80 * (1 - 0.08 * c) : -hL * (-q) ** 1.05; if (q > 0) h -= cae * q * (0.62 * Math.max(0, eno) * lim(0.55 - c * 0.75) + 0.50 * Math.max(0, pena) * lim(0.45 + c * 0.75)); return [s * (O.x + O.w * c), O.y + h + (largas ? 0.011 : 0.006) * c]; };
      const p = pg.attributes.position; const cc = pg.attributes.color.array;
      for (let j = 0; j <= NV; j += 1) for (let i = 0; i <= NA; i += 1) {
        const a = s * (i / NA) * Math.PI * 2; const [mx, my] = borde(a); const k = j * (NA + 1) + i; let x; let y; let z; let osc = 1;
        if (j === 0) { x = mez(s * O.x, mx, 0.95); y = mez(O.y, my, 0.95); const r2 = O.r ** 2 - (x - s * O.x) ** 2 - (y - O.y) ** 2; z = ojoZ + Math.sqrt(Math.max(0, r2)) - 0.006; osc = 0.90; } else {
          const v = (j - 1) / (NV - 1); const ex = s * (O.x + (O.w + 0.040) * Math.cos(a)); const ey = O.y + ((Math.sin(a) > 0 ? O.arriba : O.abajo) + 0.036) * Math.sin(a); const vv = v ** 1.25; x = mez(mx, ex, vv); y = mez(my, ey, vv); const [mvx, mvy] = mover(x, y, 0.25); x += mvx * vv; y += mvy * vv; z = zCara(x, y); z += 0.0007 + 0.0045 * (1 - suave(v / 0.6)) - hunde(x, y, z) * (1 - suave(v / 0.62)); // borde grueso
          const sup = suave((Math.sin(s * a) * s - 0.12) * 1.7); const pl = sup * gauss(y - my - 0.020 - 0.006 * ab, 0.0060) * lim(ab * 1.3) * (1 - suave((v - 0.50) / 0.35)); z -= 0.0075 * pl; osc = 1 - 0.36 * pl - 0.10 * (1 - suave(v / 0.10)); }
        p.setXYZ(k, x, y, z); tinte(x, y, z, tmp); cc[k * 4] = tmp[0] * osc; cc[k * 4 + 1] = tmp[1] * osc * (j < 2 ? 0.90 : 1); cc[k * 4 + 2] = tmp[2] * osc * (j < 2 ? 0.88 : 1); cc[k * 4 + 3] = 1 - suave((-Math.sin(a) - 0.2) / 0.25) * (1 - lim(NV - j));
      }
      p.needsUpdate = true; pg.attributes.color.needsUpdate = true; pg.computeVertexNormals();
      const B = (a, fuera = 0, dz = 0.006) => { const [x, y] = borde(a); return V3(x + s * fuera * Math.cos(a), y + fuera * Math.max(0.2, Math.sin(a)), zCara(x, y) + dz - hunde(x, y, zCara(x, y))); }; const rr = C.pestana; const L = 12;
      raya.poner(Array.from({ length: L + 1 }, (_, i) => B(mez(0.03, Math.PI * 0.97, i / L))), [rr * 0.9, rr * 1.25, rr, rr * 0.7, rr * 0.3]);
      const largo = largas ? (peque ? 0.034 : 0.044) : peque ? 0.024 : 0.021; const cierre = mez(-0.55, 1, lim(ab)); // cerrado, apuntan hacia abajo
      pest.poner((i, n) => { const k = i / (n - 1); const a = mez(0.05, Math.PI * 0.86, k); const o = B(a); const l = largo * mez(1, 0.50, k ** 0.8) * (0.90 + 0.10 * Math.sin(i * 2.4)); const c = Math.cos(a); return [o, V3(o.x + s * l * 0.50 * c, o.y + l * 0.10 * cierre, o.z + l * 0.42), V3(o.x + s * l * (0.80 * c + 0.06), o.y + l * (0.62 + 0.22 * Math.sin(a)) * cierre, o.z + l * 0.50)]; }, largas ? 0.0032 : 0.0022);
      pestB?.poner((i, n) => { const a = -mez(0.22, 1.75, i / (n - 1)); const o = B(a); const l = 0.012 * (1 - 0.35 * i / (n - 1)); return [o, V3(o.x + s * l * 0.35 * Math.cos(a), o.y - l * 0.35, o.z + l * 0.45), V3(o.x + s * l * 0.75 * Math.cos(a), o.y - l * 0.90, o.z + l * 0.45)]; }, 0.0017);
      ojos[s > 0 ? 1 : 0].orilla = B;
      globo.u.uParpado.value.set(hU / O.r + 0.06, -0.6, 0.30, 0.55);
    };
    /* ceja: cuña de pelo con carácter; se arquea, se frunce y sube mucho */
    const ceja = tira(mate(colorCeja, { roughness: 0.85 }), 60, 8); g.add(ceja); const alta = O.y + O.arriba + (peque ? 0.052 : 0.046);
    const ponerCeja = (sb, eno, pena) => ceja.poner((q, v) => {
      const u = (1 - s * q) / 2; const x = mez(0.040 - 0.014 * eno, O.x + O.w + 0.004, u); const alza = sb > 0 ? 0.062 * sb : 0.040 * sb; let y = alta + (largas ? 0.026 : 0.014) * Math.sin(Math.PI * Math.min(1, u * 0.80)) - 0.024 * u * u + alza * (sb > 0 ? 0.88 + 0.30 * Math.sin(Math.PI * u) : 0.60 + 0.55 * Math.sin(Math.PI * u)); y += (1 - u) ** 1.3 * (-0.068 * eno + 0.056 * pena) + u * 0.014 * eno - 0.034 * pena * u; y = Math.max(y, O.y + O.arriba * 0.78 + 0.014);
      const h = C.ceja * (0.06 + 0.94 * Math.sqrt(1 - (1 - lim(u / 0.15)) ** 2)) * (1 - 0.84 * suave((u - 0.40) / 0.60)); const yy = y + (v - 0.5) * 2 * h; const b = Math.sin(Math.PI * v) * (0.92 + 0.08 * Math.sin(u * 48 + v * 9)); return [s * x, yy, zCara(x, yy) + 0.0005 + 0.0065 * lim(eno + Math.max(0, -sb)) * Math.min(1, b * 3) + 0.0125 * b * (0.15 + 0.85 * suave(u / 0.12)) * (1 - 0.55 * u)];
    });
    return { s, g: og, globo, poner, ponerCeja };
  });

  /* ---- boca: anillo de labios, saco cerrado, dientes de arriba y abajo y lengua */
  const cL = labio ? new THREE.Color(labio).lerp(base, 0.30) : base.clone().lerp(new THREE.Color('#a8483c'), 0.38); const NB = 96; const NL = 14; const anillo = (nv, mat, color) => { const q = new THREE.BufferGeometry(); const n = NB * (nv + 1); const I = []; for (let j = 0; j < nv; j += 1) for (let i = 0; i < NB; i += 1) { const a = j * NB + i; const b = j * NB + ((i + 1) % NB); I.push(a, b, a + NB, b, b + NB, a + NB); } q.setIndex(I); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const K = new Float32Array(n * 3); for (let j = 0; j <= nv; j += 1) for (let i = 0; i < NB; i += 1) K.set(color(Math.cos((i / NB) * Math.PI * 2), j / nv), (j * NB + i) * 3); q.setAttribute('color', new THREE.BufferAttribute(K, 3)); const m = malla(q, mat); m.frustumCulled = false; g.add(m); m.poner = (fn) => { const p = q.attributes.position; for (let j = 0; j <= nv; j += 1) for (let i = 0; i < NB; i += 1) p.setXYZ(j * NB + i, ...fn((i / NB) * Math.PI * 2, j / nv)); p.needsUpdate = true; q.computeVertexNormals(); }; return m; };
  const labios = anillo(NL, mate('#ffffff', { roughness: 0.42, vertexColors: true, side: THREE.DoubleSide }), (s, v) => { const k = suave(v / 0.26) * suave((1 - Math.abs(s)) / 0.05); const o = v > 0.86 ? 0.60 : 1; return [mez(base.r, cL.r, k) * o, mez(base.g * 0.95, cL.g, k) * o, mez(base.b * 0.95, cL.b, k) * o]; });
  const RS = [[0.40, 0.095, 0.080], [0.36, 0.080, 0.068], [0.27, 0.052, 0.045], [0.15, 0.024, 0.023], [0.10, 0.015, 0.015], [0.10, 0.015, 0.015], [0.030, 0.004, 0.005]]; const saco = anillo(6, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), (s, v) => RS[Math.round(v * 6)]); saco.castShadow = false; // mejilla por dentro, de carne a garganta oscura
  const fina = crearBocaFina({ escala: peque ? 0.88 : 1 }); g.add(fina.g); const eB = peque ? 0.88 : 1;
  const PX = 18; const PY = 24; const TP = new Float32Array((PX + 1) * (PY + 1));
  /** Profundidad de la piel alrededor de la boca en este gesto, en una tabla: nada de dentro puede pasar de ahí. */
  const mapaPiel = (y1, y0) => { const X = 0.17; for (let j = 0; j <= PY; j += 1) for (let i = 0; i <= PX; i += 1) TP[j * (PX + 1) + i] = zCara(-X + (2 * X * i) / PX, y0 + ((y1 - y0) * j) / PY); return (x, y) => { const u = lim((x + X) / (2 * X), 0, 0.9999) * PX; const v = lim((y - y0) / (y1 - y0), 0, 0.9999) * PY; const i = Math.floor(u); const j = Math.floor(v); const q = j * (PX + 1) + i; return mez(mez(TP[q], TP[q + 1], u - i), mez(TP[q + PX + 1], TP[q + PX + 2], u - i), v - j); }; };
  const ponerBoca = () => {
    const w = E.ancho; const ab = E.abreBoca < 0.006 ? 0 : E.abreBoca; const ap = 1 - 0.55 * E.aprieta; const estira = 0.085 / Math.max(0.045, w); uB.value.set(w, ab, E.arriba, curvaBoca()); uL.value = E.ladeo;
    const son = lim(E.boca); const grueso = mez(1, estira, 0.28); // al sonreír el labio se estira y su arco se alisa
    const hS = (s) => C.labio * ap * 0.0235 * (1 - Math.abs(s) ** 2.6) ** 0.62 * (1 + (1 - 0.65 * son) * (0.07 * gauss(Math.abs(s) - 0.24, 0.17) - 0.15 * gauss(s, 0.15))) * grueso * (1 + 0.16 * son) + 0.0014; const hI = (s) => C.labio * ap * 0.034 * (1 - Math.abs(s) ** 2.8) ** 0.62 * grueso * (1 - 0.10 * son) + 0.0014;
    const perfil = (v) => (v < 0.62 ? Math.sin((v / 0.62) * Math.PI / 2) : Math.cos(((v - 0.62) / 0.38) * Math.PI / 2) * 1.35 - 0.35); const bul = (s) => (0.0125 + 0.022 * E.junta) * Math.sqrt(C.labio) * (1 - 0.35 * E.aprieta) * (1 - 0.55 * risa()) * (0.10 + 0.90 * Math.max(0, 1 - s * s) ** 0.55);
    const punto = (a, v) => { const s = Math.cos(a); const n = Math.sin(a); const arr = n >= 0; const h = ab * (arr ? E.arriba : -(1 - E.arriba)) * arco(s); const gr = (arr ? hS(s) : -hI(s)) * suave(Math.abs(n) / 0.16) + n * 0.003; const lado = Math.abs(s) ** 14 * (0.0055 + 0.03 * ab); const x = s * w + Math.sign(s) * lado * (1 - v); const y0 = comisura(s) + h; const yF = y0 + gr; return [x, y0 + gr * (1 - v) - (ab ? 0 : 0.0042) * n * v, zCara(x, yF) + bul(s) * perfil(v) + 0.0006 - 0.006 * Math.abs(s) ** 8 * Math.max(0, E.boca)]; };
    labios.poner(punto); saco.visible = ab > 0; fina.g.visible = ab > 0; if (!ab) return; const dD = lim(E.dientes ?? E.boca * 1.2 + 0.25);
    const zM = zCara(0, comisura(0) + ab * E.arriba + 0.02) - 0.020; const c0 = comisura(0); const cur = (x) => { const s = lim(x / w, -1.15, 1.15); return 0.75 * (comisura(Math.abs(s)) - E.ladeo * 0.034 * Math.abs(s) ** 0.4 - c0) + E.ladeo * 0.016 * s; };
    const recta = 0.90 * suave((ab - 0.012) / 0.030) * suave((0.40 - E.boca) / 0.40); const curA = (x) => cur(x) * (1 - recta); // con la boca muy abierta y las comisuras caídas, la fila de arriba no baja con ellas: colgaba en escalera
    const filo = c0 + ab * E.arriba - Math.min(0.036, ab * 0.50) * dD * eB - 0.030 * E.encias; const bajo = Math.min(c0 - ab * (1 - E.arriba) + 0.020 * mez(0.35, 1, dD) * (1 - (E.detalle > 0 ? 0 : 0.60) * son) + 0.014 * E.encias, filo + 0.004); // con la boca casi cerrada, los dientes se tocan
    const piel = mapaPiel(filo + 0.10, bajo - 0.10);
    // cada fila se retira y se curva entera, lo justo para quedar detrás de los labios y de la piel: así ningún diente se deforma
    const estirada = lim(w / (fina.medio * 1.02), 1, 1.22); /* la fila llega a las comisuras: si no, al reír quedaba un hueco a los lados */ const fila = (z0, ys, orilla, cv) => { let z = z0; for (const x of [-0.016, 0, 0.016]) for (const y of ys) z = Math.min(z, piel(x, y) - 0.012); z = Math.min(z, punto(orilla * Math.PI / 2, 1)[2] - 0.010); let c = -4.6 * son * suave((ab - 0.02) / 0.05); /* al reír, la fila se abre y sigue al labio si hay sitio: de lado, media boca se veía sin dientes */ const mira = (x, zp) => { c = Math.max(c, (z - fina.fondo(x / estirada) - zp + 0.010) / (x * x)); }; for (const x of [0.03, 0.045, 0.06, 0.075, 0.09, 0.105]) for (const g of [-x, x]) for (const y of ys) mira(g, piel(g, y + cv(g))); for (const s of [-0.95, -0.8, -0.6, 0.6, 0.8, 0.95]) { const [x, , zl] = punto(orilla * Math.acos(s), 1); mira(x, zl); } return [z, Math.min(c, 9)]; };
    const fA = fila(zM, [filo, filo + 0.030 * eB], 1, curA); const fB = fila(fA[0] - 0.011, [bajo, bajo - 0.026 * eB], -1, cur);
    fina.poner({ piel, fA, fB, nivel: E.detalle > 0 ? 'cerca' : 'normal', z: fA[0], arriba: filo, abajo: bajo, curva: cur, curvaArriba: curA, sube: 0.050 * eB * Math.max(recta, 0.5 * suave((ab - 0.030) / 0.040)), estirada, tope: O.y - O.abajo * 1.25 - 0.025, abre: filo - bajo, saca: E.lengua, sinAbajo: E.boca < -0.35 && dD < 0.35 }); // con la boca caída, los de abajo asomaban como colmillos
    /* el saco se abre detrás de los labios y envuelve los dientes; nunca sale de la piel */
    const techo = filo + 0.064 * eB; const piso = bajo - 0.064 * eB; const cy = (techo + piso) / 2; const vest = (x) => fA[0] + 0.016 - 1.9 * x * x;
    saco.poner((a, v) => { const k = Math.round(v * 6); const [x, y, z] = punto(a, 1); if (!k) return [x, y, z]; const c = Math.cos(a); const n = Math.sin(a); const X = (k === 1 ? x * 1.10 : 0.142 * eB * Math.sign(c) * Math.abs(c) ** 0.7); const Y = k === 1 ? mez(c0, y, 1.10) : cy + ((techo - piso) / 2) * Math.sign(n) * Math.abs(n) ** 0.7; if (k <= 2) return [X, Y, Math.min(vest(X), z, piel(X, Y) - 0.010)]; const q = [0, 0, 0, 1, 0.50, 0.46, 0][k]; const qy = [0, 0, 0, 1, 1, 0.97, 0][k]; const yy = mez(cy, Y, qy); return [X * q, yy, Math.min(fA[0] - [0, 0, 0, 0.200, 0.205, 0.128, 0.134][k], piel(X * q, yy) - 0.014)]; });
  };

  const orejas = [-1, 1].map((s) => crearOreja({ s, sdf, mat: matPiel, alto: peque ? 0.098 : 0.108, en: [-0.020, 0.0], abre: peque ? 0.52 : 0.40, atras: 0.15 })); g.add(...orejas);
  const cab = { g, C, forma, sdf, radio, CENTRO, orejas, zCara: (x, y) => zCara(x, y), ojos, ojoZ, matPiel };
  const melena = crearPeloCine(cab, peinado, pelo, { canas }); if (melena) g.add(melena); cab.pelo = melena;

  if (bigote) { const mb = tira(mate(colorCeja, { roughness: 0.85 }), 60, 10); g.add(mb); cab.bigote = () => mb.poner((s, v) => { const a = Math.abs(s); const x = s * 0.128; const y0 = YB + 0.052 + 0.010 * Math.sin(a * 2.6) - 0.040 * a ** 2 + (E.boca > 0 ? 0.034 * (a - 0.30) : 0.014 * (a - 0.4)) * E.boca; const h = 0.024 * (1 - a ** 2.4) * (1 - 0.40 * gauss(s, 0.10)) + 0.0012; const y = y0 - (v - 0.5) * 2 * h; return [x, y, zCara(x, y) - 0.002 + 0.024 * Math.sin(Math.PI * v) * (1 - a * a * 0.75) * (0.94 + 0.06 * Math.sin(s * 42))]; }); }
  if (arrugas) { const m = mate(base.clone().multiplyScalar(0.62), { roughness: 0.8 }); for (const s of [-1, 1]) for (const [y0, y1] of [[0.012, 0.028], [-0.010, -0.014]]) { const x = O.x + O.w + 0.026; const t = crearTubo(m, { seg: 10, lados: 6 }); t.castShadow = false; g.add(t); t.poner([0, 0.5, 1].map((k) => { const X = x + 0.026 * k; const Y = O.y + mez(y0, y1, k); return V3(s * X, Y, zCara(X, Y) - 0.0004); }), [0.0006, 0.0024, 0.0006]); } }
  if (lentes) { const gl = new THREE.Group(); g.add(gl); cab.lentes = gl; const m = mate('#3a1530', { roughness: 0.25, clearcoat: 0.8 }); const ra = Math.max(O.w, O.arriba) * 1.16; const zl = Math.max(ojoZ + O.r + 0.016, zCara(0.03, O.y) + 0.02, zCara(O.x, O.y - ra * 0.92) + 0.052); /* la mejilla sube al reír y no debe tragarse el aro */ for (const s of [-1, 1]) { const aro = malla(new THREE.TorusGeometry(ra, 0.0085, 12, 60), m); aro.position.set(s * (O.x + 0.006), O.y - 0.006, zl - 0.014); aro.rotation.y = s * 0.17; aro.scale.set(1, 0.92, 1); aro.castShadow = false; const pat = crearTubo(m, { seg: 20, lados: 8 }); pat.castShadow = false; pat.poner([V3(s * (O.x + ra), O.y + 0.018, zl - 0.036), V3(s * 0.335, O.y + 0.016, 0.14), V3(s * 0.352, O.y + 0.010, -0.02)], [0.0075, 0.0075, 0.006]); gl.add(aro, pat); } const pu = crearTubo(m, { seg: 12, lados: 8 }); pu.castShadow = false; pu.poner([V3(-(O.x - ra) - 0.008, O.y + 0.014, zl), V3(0, O.y + 0.026, zl + 0.012), V3(O.x - ra + 0.008, O.y + 0.014, zl)], [0.0075, 0.0075]); gl.add(pu); }

  /* ---- lágrimas: charco en el párpado de abajo y una gota que nace, engorda y baja por la mejilla. Se fabrican la primera vez que alguien llora */
  let llanto = null;
  const llorar = () => {
    if (E.lagrimas <= 0.02) { if (llanto) llanto.g.visible = false; return; }
    if (!llanto) { const m = new THREE.MeshPhysicalMaterial({ color: '#d9ecf5', roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.42, depthWrite: false }); const fino = m.clone(); fino.opacity = 0.16; llanto = { g: new THREE.Group(), l: [-1, 1].map((s) => ({ s, charco: crearTubo(fino, { seg: 24, lados: 8 }), surco: crearTubo(fino, { seg: 24, lados: 8 }), gota: malla(new THREE.SphereGeometry(1, 20, 16), m) })) }; for (const o of llanto.l) for (const q of [o.charco, o.surco, o.gota]) { q.castShadow = false; q.receiveShadow = false; q.frustumCulled = false; q.userData.sinTinta = true; llanto.g.add(q); } g.add(llanto.g); }
    llanto.g.visible = true; const k = lim(E.lagrimas); const fin = cubrebocas && cab.cubrebocas.visible ? -0.12 : -0.235;
    for (const o of llanto.l) {
      const { s } = o; const ojo = ojos[s > 0 ? 1 : 0]; o.charco.poner(Array.from({ length: 11 }, (_, i) => ojo.orilla(-mez(0.35, 2.75, i / 10), 0, 0.004)), [0.0010, 0.0042 * k, 0.0050 * k, 0.0042 * k, 0.0010]);
      const f = ((E.gota + (s > 0 ? 0.43 : 0)) % 1 + 1) % 1; const nace = ojo.orilla(-1.35, 0, 0.003); const en = (u) => { const y = mez(nace.y - 0.004, fin, u); const x = nace.x + s * 0.016 * Math.sin(u * 2.4); return V3(x, y, zCara(x, y)); };
      const cae = suave((f - 0.25) / 0.75) ** 1.3; const T = 0.0145 * k * suave(f / 0.25) * (1 - suave((f - 0.90) / 0.10)); const P = en(cae); o.gota.position.copy(P).add(V3(0, 0, T * 0.25)); o.gota.scale.set(Math.max(1e-4, T * 0.80), Math.max(1e-4, T * (1.15 + 0.35 * Math.sin(Math.PI * cae))), Math.max(1e-4, T * 0.62));
      o.surco.poner(Array.from({ length: 9 }, (_, i) => en((i / 8) * Math.max(0.02, cae)).add(V3(0, 0, 0.0004))), [0.0036 * k, 0.0040 * k, 0.0050 * k]);
    }
  };
  let clave = '';
  /** Pone el gesto. Acepta los mismos campos de siempre y los lleva más lejos: la sonrisa cierra el ojo por abajo, el susto encoge la pupila y el enojo baja el párpado. */
  if (aretes) for (const s of [-1, 1]) { const b = malla(new THREE.SphereGeometry(0.022, 20, 16), mate('#e6b13c', { roughness: 0.25, metalness: 0.6 })); b.position.copy(CENTRO).addScaledVector(V3(s, -0.30, -0.02).normalize(), radio(s / Math.hypot(1, 0.30, 0.02), -0.30 / Math.hypot(1, 0.30, 0.02), -0.02 / Math.hypot(1, 0.30, 0.02)) + 0.030); g.add(b);
    if (aretes === 'largos') { b.add(malla(new THREE.CylinderGeometry(0.004, 0.004, 0.075, 10).translate(0, -0.050, 0), b.material), malla(new THREE.LatheGeometry([[0, 0.045], [0.006, 0.030], [0.017, 0.004], [0.021, -0.014], [0.016, -0.030], [0, -0.038]].map(([x, y]) => new THREE.Vector2(x, y)), 24).translate(0, -0.118, 0), b.material)); } }
  cab.cubrebocas = new THREE.Group(); g.add(cab.cubrebocas);
  if (cubrebocas) { // tela separada de la piel, del puente de la nariz a debajo del mentón; `cubrebocas.visible = false` lo quita
    const NA = 60; const NV = 36; const q = new THREE.PlaneGeometry(1, 1, NA, NV); const p = q.attributes.position; const tela = mate(typeof cubrebocas === 'string' ? cubrebocas : '#8fc4dc', { roughness: 0.85, side: THREE.DoubleSide }); const d = V3();
    for (let j = 0; j <= NV; j += 1) for (let i = 0; i <= NA; i += 1) { const u = (i / NA) * 2 - 1; const v = j / NV; const a = u * 1.12; const alto = mez(-0.24 - 0.10 * Math.abs(u) ** 1.6, -1.16 + 0.42 * Math.abs(u) ** 1.8, v); d.set(Math.sin(a) * Math.cos(alto), Math.sin(alto), Math.cos(a) * Math.cos(alto)); let r = 0; for (const [e, f] of [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].flatMap((e) => [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].map((f) => [e, f]))) { const m = V3(Math.sin(a + e) * Math.cos(alto + f), Math.sin(alto + f), Math.cos(a + e) * Math.cos(alto + f)); r = Math.max(r, radio(m.x, m.y, m.z) * m.dot(d)); } r += 0.016 + 0.004 * Math.sin(v * 26) * gauss(u, 0.75) * suave(v / 0.2) * suave((1 - v) / 0.2); p.setXYZ(j * (NA + 1) + i, CENTRO.x + d.x * r, CENTRO.y + d.y * r, CENTRO.z + d.z * r); }
    q.computeVertexNormals(); const m = malla(q, tela); m.frustumCulled = false; cab.cubrebocas.add(m);
    for (const s of [-1, 1]) for (const v of [0, 1]) { const i = (v * NV) * (NA + 1) + (s > 0 ? NA : 0); const A = V3(p.getX(i), p.getY(i), p.getZ(i)); const cu = new THREE.CatmullRomCurve3([A, V3(s * (radio(s, 0, 0) + 0.012), A.y * 0.5 + 0.03, 0.01), V3(s * (radio(s, 0, 0) + 0.006), 0.05 - v * 0.09, -0.055)]); const h = malla(new THREE.TubeGeometry(cu, 16, 0.005, 8), mate('#ffffff')); cab.cubrebocas.add(h); }
  }
  if (gorro?.tipo) { cab.gorro = crearGorroCine(cab, gorro); g.add(cab.gorro); } else if (gorro) { // gorro de quirófano: tela fruncida con elástico; cubre el pelo y baja hasta la nuca
    const NA = 288; const NV = 48; const q = new THREE.SphereGeometry(1, NA, NV); const p = q.attributes.position; for (let j = 0; j <= NV; j += 1) for (let i = 0; i <= NA; i += 1) { const az = (i / NA) * Math.PI * 2; const v = j / NV; const fr = Math.cos(az); const orilla = fr > 0 ? mez(0.34, 0.74, fr ** 1.5) : mez(0.34, -0.30, (-fr) ** 0.8); const el = mez(Math.PI / 2, orilla, v); const dx = Math.sin(az) * Math.cos(el); const dy = Math.sin(el); const dz = Math.cos(az) * Math.cos(el); const fru = Math.sin(az * 26 + 1.4 * Math.sin(az * 5)) * gauss(v - 0.90, 0.09); const cinta = suave((v - 0.93) / 0.03); const R1 = radio(dx, dy, dz) + mez(0.030 + 0.022 * Math.sin(Math.PI * Math.min(1, v * 1.05)) * (fr < 0 ? 1.5 : 1) + 0.0045 * fru, 0.016, cinta) - (j === NV ? 0.030 : 0); p.setXYZ(j * (NA + 1) + i, CENTRO.x + dx * R1, CENTRO.y + dy * R1, CENTRO.z + dz * R1); }
    q.computeVertexNormals(); const m = malla(q, mate(typeof gorro === 'string' ? gorro : '#3f9aa0', { roughness: 0.9, sheen: 0.3, sheenRoughness: 0.6, side: THREE.DoubleSide })); m.frustumCulled = false; g.add(m); cab.gorro = m;
  }
  cab.expresar = (x = {}) => {
    E = { ...CARA0 }; for (const k in x) if (x[k] != null) E[k] = x[k]; E.ancho = Math.min(peque ? 0.116 : 0.136, E.ancho * (peque ? 0.98 : 1.10)); if (E.abreBoca > 0.006) E.abreBoca = Math.min(E.detalle > 0 ? 0.20 : 0.17, E.abreBoca * 1.30); if (cubrebocas && cab.cubrebocas.visible) { E.boca = Math.min(E.boca, 0.2); E.abreBoca *= 0.2; }
    const k = [E.boca, E.ladeo, E.ancho, E.abreBoca, E.arriba, E.enojo, E.aprieta, E.dientes ?? 9, E.ceja, E.cejaI, E.cejaD, E.nariz, E.junta, E.inflar, E.encias, E.lengua, E.detalle > 0 ? 1 : 0].map((v) => v.toFixed(3)).join(); if (k !== clave) { clave = k; esculpir(); ponerBoca(); cab.bigote?.(); }
    if (cab.lentes) { const r = Math.max(0, E.boca + Math.abs(E.ladeo) * 0.55); cab.lentes.position.set(0, 0.012 * Math.min(1, r), 0.027 * Math.min(1.5, r)); } // la mejilla los empuja
    uR.value = lim(E.rubor); const susto = lim((E.abre - 1.08) / 0.25); const [v0, v1, v2] = E.vivo; // vivo: temblor mínimo de cejas y párpados, sin volver a esculpir la piel
    for (const o of ojos) { const ab0 = (o.s > 0 ? E.abreI : E.abreD) ?? E.abre; const ab = ab0 * (1 - 0.10 * lim(E.mira[1] * -2)) * (1 + v2) + 0.10 * lim(E.mira[1]); const ex = o.s > 0 ? E.cejaI : E.cejaD; o.poner(ab, lim(E.abajo + 0.70 * Math.max(0, E.boca - 0.3)), E.enojo, E.pena); o.ponerCeja(E.ceja + ex + v0 + o.s * v1, E.enojo, E.pena); o.globo.malla.rotation.set(-E.mira[1], E.mira[0], 0); o.globo.cortar(); o.globo.pupilas(lim(E.luz + 0.55 * susto)); } llorar(); return E;
  };
  cab.expresar(); if (estilo === 'comic') { g.traverse((o) => { if (o.isMesh && !o.userData.pelo && o !== mCara) o.userData.sinTinta = true; }); comic(g); }
  return cab;
}

/** Lee la ficha de una persona ya hecha (sexo, edad, peinado, colores) y propone su cabeza de cine. */
export function rasgosDe(F = {}) {
  const mujer = F.sexo ? F.sexo === 'mujer' : !!(F.pestanas || F.melena || F.mono || F.bob || F.trenzas); const mayor = !!F.arrugas; const forma = F.infantil || F.R && F.cara && !F.cara.menton ? 'peque' : mujer ? (mayor ? 'redonda' : 'corazon') : (F.cara?.alto ?? 1) >= 1.16 ? 'larga' : 'cuadrada';
  const peinado = F.calvo ? null : F.trenzas ? 'trenzas' : F.cola ? 'cola' : F.rizos ? 'rizos' : F.corta || F.bob ? 'media' : F.melena ? 'melena' : F.mono ? 'mono' : F.infantil ? 'nino' : F.corto || F.rapado ? 'corto' : 'lado';
  return { sexo: F.sexo || null, forma, peinado, piel: F.piel, pelo: F.pelo, canas: F.canas || null, labio: mujer ? F.labio : null, iris: F.iris, barba: F.cara?.barba || 0, bigote: !!F.bigote && !F.infantil, lentes: !!F.lentes, arrugas: mayor ? 1 : 0, pestanas: mujer, aretes: !!F.aretes, cubrebocas: F.cubrebocas ? '#8fc4dc' : null };
}

/** Cambia la cabeza de una persona hecha con cualquiera de las fábricas (`grupo`, `cabeza` y `expresar`). `opciones` manda sobre lo que se lee de su ficha. */
export function ponerCabezaCine(persona, opciones = {}) {
  const doctor = persona.tipo === 'medico' ? { gorro: '#3f9aa0', peinado: null } : {}; /* con la cara a la vista; el cubrebocas se pide con rasgos: { cubrebocas: '#cfe9ee' } */ const cab = crearCabezaCine({ ...rasgosDe(persona.ficha), ...doctor, ...opciones }); const destino = persona.cabeza; for (const h of destino.children) h.visible = h === persona.capucha; destino.add(cab.g); if (persona.capucha) { persona.capucha.scale.set(1.10, 1.06, 1.10); if (cab.pelo) cab.pelo.visible = false; } // la capucha se queda, holgada sobre la cabeza nueva
 
  persona.cine = cab; if (persona.cubrebocas || cab.cubrebocas.children.length) persona.cubrebocas = cab.cubrebocas; persona.zCara = cab.zCara; if (cab.lentes) persona.lentes = cab.lentes; persona.ojoI = cab.ojos[1]; persona.ojoD = cab.ojos[0]; persona.ojos = cab.ojos;
  persona.punto = (q) => { destino.updateWorldMatrix(true, false); const O = cab.C.ojo; return destino.localToWorld(q === 'boca' ? V3(0, cab.C.boca, zBoca(cab)) : q === 'ojoI' || q === 'ojoD' ? V3((q === 'ojoI' ? 1 : -1) * O.x, O.y, cab.ojoZ + O.r) : new THREE.Vector3(...(q.toArray ? q.toArray() : q))); };
  persona.expresar = (x = {}) => { persona.expresion = cab.expresar(x); return persona; }; persona.expresar(persona.expresion || {}); if (opciones.estilo === 'comic') comic(persona.grupo); return persona;
}
const zBoca = (cab) => cab.zCara(0, cab.C.boca);
