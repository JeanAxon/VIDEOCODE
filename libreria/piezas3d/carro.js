// Carros refinados y ligeros: sedán, camioneta (SUV) y deportivo. Miran hacia +X, en metros, con las ruedas apoyadas en y = 0.
// Puertas, cofre, ruedas, dirección y luces se mueven con `poner({...})`. familia: auto
import { PUNTOS_CARRO } from './carro_puntos.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gauss, lienzo, lim, mez, sombraApoyo, suave } from './malla.js';
import { acero, ala, aluminio, barra, cano, caucho, chapa, cinta, crearArmador, cristal, cromo, espejoZ, foco, mover, ojal, pesoDe, pinturaMetal, plasticoNegro, reflejos, silueta, torno } from './metales.js';

/** Medidas de cada carrocería. `hombro`: altura de la chapa a lo largo; `techo`: arco del techo; XF/XR: parabrisas y luneta [abajo, arriba]. */
export const CARROS = {
  sedan: { L: 2.38, W: 0.925, R: 0.345, ejes: [1.44, -1.42], bajo: 0.19, hombro: [[-2.38, 0.90], [-2.1, 0.985], [-1.6, 1.005], [-0.4, 0.965], [0.9, 0.945], [1.5, 0.905], [2.05, 0.825], [2.38, 0.735]], XF: [1.12, 0.24], XR: [-1.90, -1.12], ZH: [0.80, 0.60], techo: [1.425, 0.05, -0.3], pilar: -0.20, puerta: [0.86, -0.20, -1.16], faro: [0.625, 0.680, 0.700, 0.768], piloto: [0.735, 0.80] },
  suv: { L: 2.34, W: 0.955, R: 0.385, ejes: [1.41, -1.40], bajo: 0.25, hombro: [[-2.34, 1.02], [-2.1, 1.09], [-1.4, 1.10], [-0.3, 1.07], [0.9, 1.06], [1.5, 1.015], [2.05, 0.93], [2.34, 0.83]], XF: [1.12, 0.40], XR: [-2.24, -1.93], ZH: [0.83, 0.67], techo: [1.64, 0.035, -0.4], pilar: -0.16, puerta: [0.86, -0.16, -1.14], faro: [0.735, 0.785, 0.815, 0.875], piloto: [0.84, 0.93] },
  deportivo: { L: 2.27, W: 0.965, R: 0.34, ejes: [1.33, -1.27], bajo: 0.13, hombro: [[-2.27, 0.86], [-2.0, 0.93], [-1.4, 0.935], [-0.5, 0.86], [0.6, 0.845], [1.3, 0.855], [1.9, 0.735], [2.27, 0.585]], XF: [0.98, -0.02], XR: [-1.72, -0.66], ZH: [0.775, 0.535], techo: [1.175, 0.075, -0.3], pilar: -0.46, puerta: [0.72, -0.46, null], faro: [0.490, 0.535, 0.560, 0.640], piloto: [0.70, 0.75], comba: 0.004, sube: 0.030 },
};
const N = 5; // forma en planta: 2 = óvalo, más alto = más cuadrada
const pot = (x, e) => Math.sign(x) * Math.abs(x) ** e;

/** Las fórmulas de la carrocería. φ: 0 = nariz, π = cola (lado +Z). Todo lo demás se apoya en ellas. */
function forma(c) {
  const { L, W, R, ejes } = c; const hombro = silueta(c.hombro); const Ra = R + 0.05; const alto0 = hombro(0);
  const planta = (f) => [L * pot(Math.cos(f), 2 / N), W * pot(Math.sin(f), 2 / N)];
  const fDeX = (x) => { const k = pot(x / L, N / 2); return Math.acos(lim(k, -1, 1)); };
  const fDeZ = (z, dir = 1) => { const a = Math.asin(lim(pot(z / W, N / 2), -1, 1)); return dir > 0 ? a : Math.PI - a; };
  const arco = (x) => { for (const w of ejes) { const d = Ra * Ra - (x - w) ** 2; if (d >= -1e-9) return R + Math.sqrt(Math.max(0, d)); } return 0; };
  const cresta = (x) => Math.max(mez(c.bajo, hombro(x), 0.80), arco(x) ? arco(x) + 0.018 : 0);
  const pared = (f, y) => {
    const [X, Z] = planta(f); const h = hombro(X); const t = (y - c.bajo) / (h - c.bajo); const cerca = suave((Math.abs(X) - L * 0.78) / (L * 0.2));
    let z = Z * (0.945 + 0.055 * Math.sin(lim(t / 0.6) * Math.PI / 2) - 0.028 * suave((t - 0.8) / 0.25));
    z += lim(Z / 0.3, -1, 1) * (1 - cerca) * (0.011 * Math.exp(-Math.abs(t - 0.80) / 0.055) - 0.016 * gauss(t - 0.36, 0.15) * suave((Math.abs(ejes[0] - X) - 0.45) / 0.3) * suave((Math.abs(X - ejes[1]) - 0.45) / 0.3));
    for (const w of ejes) { const d = Math.hypot(X - w, y - R) - Ra; z += lim(Z / 0.3, -1, 1) * (0.020 * gauss(Math.max(0, d), 0.055) + 0.020 * gauss(X - w, 0.5) * gauss(t - 0.82, 0.3)); }
    const medio = mez(c.bajo, hombro(Math.sign(X) * L), X > 0 ? 0.55 : 0.62); const q = (y - medio) / 0.3;
    const x = X - Math.sign(X) * cerca * (X > 0 ? 0.052 : 0.045) * q * q * (q > 0 ? 0.8 : 1);
    return [x, y, z];
  };
  const r = 0.055;
  const dentroDe = (f) => { const a = planta(f - 2e-3); const b = planta(f + 2e-3); let nx = b[1] - a[1]; let nz = -(b[0] - a[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const [X, Z] = planta(f); return nx * X + nz * Z > 0 ? [-nx, -nz] : [nx, nz]; };
  const canto = (f, k) => { const y = hombro(planta(f)[0]); const p = pared(f, y - r); const d = dentroDe(f); const a = k * Math.PI / 2; return [p[0] + d[0] * r * (1 - Math.cos(a)), y - r + r * Math.sin(a), p[2] + d[1] * r * (1 - Math.cos(a))]; };
  /** Chapa de arriba (cofre y cajuela): a = −1..1 de lado a lado. */
  const arriba = (f, a) => { const e = canto(f, 1); const s = Math.abs(a); const x = e[0]; const cofre = suave((x - 0.9) / 0.5) * suave((L - 0.1 - x) / 0.5); return [x, e[1] + 0.042 * (1 - a * a) ** 2 * suave((L - Math.abs(x)) / 0.35) + cofre * (0.016 * suave((s - 0.42) / 0.12) * (1 - suave((s - 0.66) / 0.34))), e[2] * a]; };
  const [yT, caida, xT] = c.techo; const yTecho = (x) => yT - caida * ((x - xT) / 0.75) ** 2 * (x < xT ? 0.8 : 1);
  const cab = (f, k) => {
    const e = k ** 0.92; const a = mez(c.XF[0], c.XF[1], e); const b = mez(c.XR[0], c.XR[1], e); const zh = mez(c.ZH[0], c.ZH[1], k ** 1.3); const xm = (a + b) / 2; const hl = (a - b) / 2;
    const cx = pot(Math.cos(f), 2 / 4.2); const cz = pot(Math.sin(f), 2 / 4.2); const y0 = hombro(xm + hl * cx) - 0.012; const x1 = mez(c.XF[1], c.XR[1], (1 - cx) / 2);
    return [xm + hl * cx, mez(y0, yTecho(x1) - 0.03, k), zh * cz];
  };
  /** φ de la cabina donde la pared pasa por x a la altura k. */
  const cabF = (x, k) => { let a = 0; let b = Math.PI; for (let i = 0; i < 34; i += 1) { const m = (a + b) / 2; if (cab(m, k)[0] > x) a = m; else b = m; } return (a + b) / 2; };
  const cabZ = (z, k, dir) => { const zh = mez(c.ZH[0], c.ZH[1], k ** 1.3); const s = Math.asin(lim(pot(z / zh, 2.1), -1, 1)); return dir > 0 ? s : Math.PI - s; };
  /** Primer trazo del borde del techo (de él sale la curva de lomo): sigue la inclinación del cristal y termina plano (k 0..1). */
  const alero0 = (f, k) => {
    const p = cab(f, 1); const q = cab(f, 0.97); const d = [0, 1, 2].map((i) => p[i] - q[i]); const l = Math.max(0.45 * Math.hypot(...d), d[1]); const s = 0.03 / l; const m = p.map((x, i) => x + d[i] * s);
    const n = dentroDe(f); const fin = [m[0] + n[0] * 0.10, c.sube ? p[1] + c.sube : m[1] + 0.012, m[2] + n[1] * 0.09]; return p.map((x, i) => (1 - k) ** 2 * x + 2 * k * (1 - k) * m[i] + k * k * fin[i]);
  };
  // techo: un polinomio suave ajustado al borde (mínimos cuadrados) más una comba
  const [eF, eL, eR] = [0, Math.PI / 2, Math.PI].map((f) => alero0(f, 1)); const xc = (eF[0] + eR[0]) / 2; const hx = (eF[0] - eR[0]) / 2;
  const base = (x, z) => { const X = (x - xc) / hx; const Z = (z / eL[2]) ** 2; return [1, X, X * X, X ** 3, Z, X * Z]; }; const comba = (x, z) => (c.comba ?? 0.026) * (1 - ((x - xc) / hx) ** 2) * (1 - (z / eL[2]) ** 2);
  const nB = 240; const coef = (() => {
    const m = Array.from({ length: 6 }, () => Array(7).fill(0)); let prev = alero0(0, 1);
    for (let i = 1; i <= nB; i += 1) { const e = alero0((i / nB) * Math.PI, 1); const w = Math.hypot(e[0] - prev[0], e[2] - prev[2]); prev = e; const q = base(e[0], e[2]); const y = e[1] - comba(e[0], e[2]); q.forEach((qi, r) => { q.forEach((qj, k) => { m[r][k] += w * qi * qj; }); m[r][6] += w * qi * y; }); }
    for (let i = 0; i < 6; i += 1) { let r = i; for (let j = i + 1; j < 6; j += 1) if (Math.abs(m[j][i]) > Math.abs(m[r][i])) r = j; [m[i], m[r]] = [m[r], m[i]]; for (let j = 0; j < 6; j += 1) if (j !== i) { const q = m[j][i] / m[i][i]; for (let k = i; k < 7; k += 1) m[j][k] -= q * m[i][k]; } }
    return m.map((f, i) => f[6] / f[i]);
  })();
  const lomo = (x, z = 0) => base(x, z).reduce((t, q, i) => t + q * coef[i], comba(x, z));
  /** Borde definitivo: sale del cristal con su inclinación y entra en el techo tangente a él, sin escalón ni arista (k 0..1). */
  const hechos = new Map(); const trazo = (f) => {
    if (hechos.has(f)) return hechos.get(f);
    const p = cab(f, 1); const q = cab(f, 0.97); const d = [0, 1, 2].map((i) => p[i] - q[i]); const l = Math.max(0.45 * Math.hypot(...d), d[1]); const n = dentroDe(f); const h = 1e-3; let a = 0.008; let b = 0.09; let m; let fin;
    for (let i = 0; i < 16; i += 1) {
      const t = (a + b) / 2; m = p.map((x, j) => x + (d[j] * t) / l); fin = [m[0] + n[0] * 0.10, 0, m[2] + n[1] * 0.09]; fin[1] = lomo(fin[0], fin[2]);
      const baja = ((lomo(fin[0] + n[0] * h, fin[2] + n[1] * h) - lomo(fin[0] - n[0] * h, fin[2] - n[1] * h)) / (2 * h)) * 0.10; if (m[1] > fin[1] - baja) b = t; else a = t;
    }
    hechos.set(f, [p, m, fin]); return [p, m, fin];
  };
  const alero = (f, k) => { const [p, m, fin] = trazo(f); return p.map((x, i) => (1 - k) ** 2 * x + 2 * k * (1 - k) * m[i] + k * k * fin[i]); };
  /** Techo: s = 0 en el centro y 1 en el borde; f da la vuelta entera. */
  const techo = (f, s) => { const e = alero(f, 1); const x = xc + (e[0] - xc) * s; const z = e[2] * s; return [x, lomo(x, z), z]; };
  /** Reparte los puntos por igual alrededor del techo (con el ángulo a secas se amontonan en las esquinas). */
  const vuelta = (u) => Math.atan2(pot(Math.sin(u * Math.PI * 2), 2.1), pot(Math.cos(u * Math.PI * 2), 2.1));
  return { ...c, hombro, planta, vuelta, fDeX, fDeZ, arco, Ra, cresta, pared, canto, arriba, cab, cabF, cabZ, alero, techo, lomo, yTecho, alto0 };
}

const letrero = (texto) => lienzo(512, 256, (g, w, h) => { g.fillStyle = '#eceae2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#23282e'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#23282e'; g.font = '800 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2 + 8, w - 70); });
const huella = () => { const t = lienzo(256, 64, (g) => { g.fillStyle = '#888'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#111'; for (const y of [24, 31, 38]) g.fillRect(0, y, 256, 2.5); for (let i = 0; i < 16; i += 1) { g.save(); g.translate(i * 16, 0); g.transform(1, 0, 0.5, 1, 0, 0); g.fillRect(-10, 19, 3, 26); g.restore(); } }, { lineal: true }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(5, 1); return t; };

/** Geometrías de una rueda (eje en Z, cara vista hacia +Z). Se comparten entre las cuatro. */
function rueda(R, ancho, radios) {
  const a = ancho / 2; const r = R * 0.735; const z = (g) => g.rotateY(-Math.PI / 2);
  const goma = z(torno([[r - 0.01, -a * 0.86], [r + 0.03, -a * 0.98], [R * 0.93, -a], [R * 0.985, -a * 0.82], [R, -a * 0.55], [R, a * 0.55], [R * 0.985, a * 0.82], [R * 0.93, a], [r + 0.03, a * 0.98], [r - 0.004, a * 0.86]], 44));
  const aro = [z(torno([[r - 0.004, a * 0.87], [r - 0.012, a * 0.93], [r - 0.022, a * 0.90], [r - 0.030, a * 0.70], [r - 0.045, a * 0.2], [r - 0.045, -a * 0.8]], 44))]; const cara = [];
  for (let i = 0; i < radios; i += 1) for (const s of [-1, 1]) {
    const w0 = (i / radios) * Math.PI * 2; const g = chapa(5, 8, (u, v) => { const q = mez(0.035, r - 0.018, u); const w = w0 + s * mez(0.30, (Math.PI / radios) * 0.50, u ** 0.7) * (u < 0.02 ? 0.9 : 1); const an = mez(0.021, 0.014, u) * (1 + 0.7 * gauss(u - 1, 0.14)); const b = v * Math.PI * 2; const x = pot(Math.cos(b), 0.6) * an; const pz = a * mez(0.52, 0.84, u ** 1.7) + pot(Math.sin(b), 0.6) * 0.013; return [Math.sin(w) * q + Math.cos(w) * x, Math.cos(w) * q - Math.sin(w) * x, pz]; }, { centro: (p) => { const q = Math.hypot(p[0], p[1]); const u = lim((q - 0.035) / (r - 0.053)); const w = w0 + s * mez(0.30, (Math.PI / radios) * 0.50, u ** 0.7); return [Math.sin(w) * q, Math.cos(w) * q, a * mez(0.52, 0.84, u ** 1.7)]; } }); cara.push(g);
  }
  aro.push(z(torno([[0.060, a * 0.30], [0.064, a * 0.52], [0.052, a * 0.64], [0.034, a * 0.66]], 24)));
  const tapa = [z(torno([[0.034, a * 0.655], [0.030, a * 0.70], [0, a * 0.71]], 20))]; for (let i = 0; i < 5; i += 1) { const w = (i / 5) * Math.PI * 2 + 0.6; tapa.push(z(torno([[0.0085, 0], [0.0085, 0.012], [0, 0.013]], 6)).translate(Math.sin(w) * 0.049, Math.cos(w) * 0.049, a * 0.60)); }
  const disco = [z(torno([[0.07, -0.012], [r * 0.80, -0.012], [r * 0.80, 0.012], [0.07, 0.012]], 36))]; const fondo = [z(torno([[r * 0.98, -a * 0.35], [0.02, -a * 0.30]], 28))];
  const pinza = [chapa(8, 6, (u, v) => { const w = mez(-0.42, 0.42, u); const b = v * Math.PI * 2; const q = r * 0.70 + pot(Math.cos(b), 0.5) * 0.040; return [Math.cos(w) * -q, Math.sin(w) * q, pot(Math.sin(b), 0.5) * 0.030]; }, { centro: (p) => { const l = Math.hypot(p[0], p[1]); return [(p[0] / l) * r * 0.7, (p[1] / l) * r * 0.7, 0]; } })];
  return { goma, aro, cara, tapa, disco, pinza, fondo };
}

/**
 * Carro completo. `poner({ avance, direccion, puertas, puertasAtras, cofre, faros, frenos, intermitente, altura })` es absoluto:
 * avance en metros (gira las ruedas), direccion en radianes, lo demás de 0 a 1. `explotar(k)` lo despieza.
 * `motor: false` deja el vano vacío para el motor detallado de `libreria/mecanica3d`.
 * Devuelve { grupo, poner, explotar, materiales, medidas, peso, asientos, chofer, puntos }. Alguien al volante: conducir(p, carro, t).
 */
export function crearCarro({ tipo = 'sedan', color = tipo === 'suv' ? '#2c4a3e' : tipo === 'deportivo' ? '#c0161c' : '#27508c', entorno = 'dia', placa = '', interior = '#6a5442', cristales = 0.6, motor = true, pinzas = tipo === 'deportivo' ? '#e0b010' : '#8b1a1a', sombra = true } = {}) {
  if (!CARROS[tipo]) throw new Error(`crearCarro: no existe el tipo «${tipo}». Hay: ${Object.keys(CARROS).join(', ')}`);
  const F = forma(CARROS[tipo]); const { L, W, R, ejes, bajo } = F; const A = crearArmador(); const e = { entorno };
  const M = { pintura: pinturaMetal(color, { ...e, side: THREE.DoubleSide }), negro: plasticoNegro(e), hueco: new THREE.MeshStandardMaterial({ color: '#08090b', roughness: 0.95, side: THREE.DoubleSide }), junta: new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), brillo: plasticoNegro({ ...e, roughness: 0.08, color: '#07080a', side: THREE.DoubleSide, envMapIntensity: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), cromo: cromo(e), aluminio: aluminio(e), llanta: aluminio({ ...e, color: tipo === 'deportivo' ? '#4a4e54' : '#9da3a8', roughness: 0.24 }), acero: acero(e), goma: caucho({ bumpMap: huella(), bumpScale: 2 }), vidrio: cristal({ ...e, opacidad: cristales, side: THREE.DoubleSide }), mica: cristal({ ...e, tinte: '#dfe9ee', opacidad: 0.16 }), tapiz: new THREE.MeshStandardMaterial({ color: interior, roughness: 0.8 }), tablero: new THREE.MeshStandardMaterial({ color: '#26262a', roughness: 0.75, side: THREE.DoubleSide }), pinza: new THREE.MeshStandardMaterial({ color: pinzas, roughness: 0.4 }), faro: foco('#fff3da', '#7d8993'), diurna: foco('#ffffff', '#e8edf0'), piloto: foco('#ff0008', '#7c0a0c'), ambar: foco('#ff9a1a', '#b8671a'), placa: placa ? new THREE.MeshStandardMaterial({ map: letrero(placa), roughness: 0.5 }) : new THREE.MeshStandardMaterial({ color: '#dcdad2', roughness: 0.5 }) };
  const dentro = (p) => [p[0] * 0.7, 0.55, 0];
  // normalDe recorta a 0..1: aquí las coordenadas son ángulos y metros, así que se mide a mano
  const Sde = (fn, ref) => (a, b) => { const h = 1e-3; const p = fn(a, b); const q = [0, 1, 2].map((i) => fn(a + h, b)[i] - fn(a - h, b)[i]); const r = [0, 1, 2].map((i) => fn(a, b + h)[i] - fn(a, b - h)[i]); let n = [q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]]; const l = Math.hypot(...n) || 1; const c = ref(p); const s = (n[0] * (p[0] - c[0]) + n[1] * (p[1] - c[1]) + n[2] * (p[2] - c[2]) < 0 ? -1 : 1) / l; n = n.map((x) => x * s); return { p, n }; };
  const enPared = Sde(F.pared, dentro); const enArriba = Sde(F.arriba, (p) => [p[0], 0, 0]); const enCab = Sde(F.cab, (p) => [mez(p[0], -0.3, 0.6), 0.8, 0]); const enCanto = Sde(F.canto, dentro);

  /* ---- partes que se mueven */
  const [pA, pB, pC] = F.puerta; const atras = pC !== null; const zp = F.pared(F.fDeX(pA), 0.6)[2];
  for (const [n, s] of [['Der', 1], ['Izq', -1]]) { A.parte(`puerta${n}`, { eje: [pA, 0.6, s * (zp - 0.03)], fuera: [0.1, 0, s * 0.75] }); if (atras) A.parte(`puertaAtras${n}`, { eje: [pB, 0.6, s * (zp - 0.03)], fuera: [-0.25, 0, s * 0.75] }); }
  A.parte('cofre', { eje: [F.XF[0] + 0.03, F.hombro(F.XF[0]), 0], fuera: [0.25, 0.6, 0] }); A.parte('cabina', { fuera: [0, 0.85, 0] }); A.parte('dentro', { fuera: [0, 0.12, 0] });
  /** Mete una pieza en la parte de la derecha y su espejo en la izquierda. */
  const lados = (parte, mat, ...g) => { for (const x of g.flat()) { A.mete(parte ? `${parte}Der` : 'base', mat, x); A.mete(parte ? `${parte}Izq` : 'base', mat, espejoZ(x)); } };

  /* ---- costados: columnas a mano para que el arco de la rueda salga redondo con pocos triángulos */
  const arcoN = (w) => { const q = []; for (let i = 0; i <= 14; i += 1) q.push([w - F.Ra * Math.cos((i / 14) * Math.PI), true]); return q; };
  const recta = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [mez(a, b, i / n), false]);
  const curvaF = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => ({ f: mez(a, b, i / n) })); const fQ = F.fDeX(L * 0.90); const fP = F.fDeX(-L * 0.90);
  const nodos = (l) => l.map((q) => (Array.isArray(q) ? { f: F.fDeX(q[0]), x: q[0], arco: q[1] } : q));
  const pisoY = (q, y0) => (q.arco ? Math.max(y0, F.arco(q.x)) : y0);
  const filas = [0, 0.10, 0.22, 0.36, 0.52, 0.68, 0.84, 1]; const altas = [0.25, 0.6, 1];
  const tramo = (parte, lista, y0, repisa = null) => {
    const Q = nodos(lista); const n = Q.length - 1; const us = Q.map((_, i) => i / n); const en = (u) => { const k = lim(u) * n; const i = Math.min(n - 1, Math.floor(k + 1e-6)); return [Q[i], Q[i + 1], k - i]; };
    // la normal se mide sobre la chapa completa, no sobre la columna recortada por el arco: así no se arruga
    const P = []; const No = []; const T = []; const I = []; const vs = [...filas, ...altas.map((x) => 1 + x)];
    for (const v of vs) for (const q of Q) { const X = F.planta(q.f)[0]; const cr = F.cresta(X); const tope = F.hombro(X) - 0.055; const y = v <= 1 ? mez(pisoY(q, y0), cr, v) : mez(cr, tope, v - 1); const { p, n: m } = enPared(q.f, y); P.push(p); No.push(m); T.push(p[0], p[1]); }
    const C = Q.length; for (let j = 0; j < vs.length - 1; j += 1) for (let i = 0; i < n; i += 1) { const a = j * C + i; for (const t of [[a, a + C, a + 1], [a + 1, a + C, a + C + 1]]) { const [x, y, z] = t.map((k) => P[k]); const g = [(y[1] - x[1]) * (z[2] - x[2]) - (y[2] - x[2]) * (z[1] - x[1]), (y[2] - x[2]) * (z[0] - x[0]) - (y[0] - x[0]) * (z[2] - x[2]), (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0])]; if (Math.hypot(...g) < 1e-9) continue; const m = No[t[0]]; I.push(...(g[0] * m[0] + g[1] * m[1] + g[2] * m[2] >= 0 ? t : [t[0], t[2], t[1]])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(No.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
    const f = (u) => { const [a, b, k] = en(u); return mez(a.f, b.f, k); };
    const salen = [g, chapa(0, 5, (u, v) => F.canto(f(u), v), { us, centro: dentro })];
    if (repisa !== null) salen.push(chapa(0, 2, (u, v) => F.arriba(f(u), mez(repisa, 1, v)), { us, centro: (p) => [p[0], 0, 0] }));
    lados(parte, M.pintura, salen); return us;
  };
  const xa = [ejes[0] - F.Ra, ejes[0] + F.Ra, ejes[1] - F.Ra, ejes[1] + F.Ra]; const y1 = bajo + 0.075; const fin = atras ? pC : pB; const rep = 0.86;
  const colaX = L * 0.90;
  // aleta delantera y nariz
  tramo(null, [...curvaF(0, fQ, 14), ...recta(L * 0.9, xa[1], 3).slice(1), ...arcoN(ejes[0]).reverse(), ...recta(xa[0], pA, 2)], y1, 0.80);
  tramo('puerta', recta(pA, pB, 8), y1, rep);
  if (atras) tramo('puertaAtras', [...recta(pB, xa[3], 6), ...arcoN(ejes[1]).reverse().filter(([x]) => x > pC + 0.004), [pC, true]], y1, rep);
  tramo(null, [...(fin > xa[3] ? [...recta(fin, xa[3], 4), ...arcoN(ejes[1]).reverse()] : [[fin, true], ...arcoN(ejes[1]).reverse().filter(([x]) => x < fin - 0.004)]), ...recta(xa[2], -colaX, 3), ...curvaF(fP, Math.PI, 14).slice(1)], y1, 0.80);
  // cofre, frente y cajuela
  const tapaX = (x0, x1, a0, n = 14, m = 16) => chapa(n, m, (u, v) => F.arriba(F.fDeX(mez(x0, x1, u)), mez(-a0, a0, v)), { centro: (p) => [p[0], 0, 0] });
  const xC = L * 0.925; A.mete('cofre', M.pintura, tapaX(F.XF[0] + 0.03, xC, 0.80)); { const f0 = F.fDeX(xC); A.mete('base', M.pintura, chapa(8, 16, (u, v) => F.arriba(f0 * (1 - u), v * 2 - 1), { centro: (p) => [p[0] * 0.9, 0, 0] })); }
  A.mete('base', M.negro, tapaX(pA, F.XF[0] + 0.03, 0.80, 3, 10), tapaX(F.XF[0] - 0.36, pA, 0.88, 3, 10).translate(0, -0.003, 0)); A.mete('base', M.tablero, tapaX(F.XR[0] + 0.12, F.XR[0] + 0.44, 0.88, 3, 10).translate(0, -0.004, 0)); A.mete('base', M.pintura, chapa(14, 16, (u, v) => F.arriba(mez(F.fDeX(F.XR[0] + 0.12), Math.PI, u), v * 2 - 1), { centro: (p) => [p[0] * 0.9, 0, 0] }));
  A.mete('cofre', M.hueco, chapa(4, 4, (u, v) => { const p = F.arriba(F.fDeX(mez(F.XF[0] + 0.06, xC - 0.03, u)), mez(-0.76, 0.76, v)); return [p[0], p[1] - 0.03, p[2]]; }));
  // forro de puertas: grosor, tapiz y descansabrazos
  const forro = (parte, x0, x1) => { const g = chapa(6, 4, (u, v) => { const x = mez(x0, x1, u); const y = mez(y1 + 0.02, F.hombro(x) - 0.03, v); const p = F.pared(F.fDeX(x), Math.max(y, F.arco(x))); return [p[0], p[1], p[2] - 0.075 - 0.02 * gauss(v - 0.55, 0.12)]; }, { centro: (p) => [p[0], p[1], 3] }); const borde = (x) => chapa(1, 16, (u, v) => { const y = mez(Math.max(y1, F.arco(x)), F.hombro(x) - 0.03, v); const p = F.pared(F.fDeX(x), y); return [x, y, p[2] - 0.003 - u * 0.072]; }, { centro: [(x0 + x1) / 2, 0.6, zp] }); lados(parte, M.tablero, g); lados(parte, M.pintura, borde(x0), borde(x1)); lados(parte, M.tapiz, mover(new RoundedBoxGeometry(Math.abs(x1 - x0) * 0.55, 0.05, 0.06, 2, 0.02), mez(x0, x1, 0.5), 0.70 * F.alto0, F.pared(F.fDeX(mez(x0, x1, 0.5)), 0.7)[2] - 0.11)); };
  forro('puerta', pA - 0.012, pB + 0.012); if (atras) forro('puertaAtras', pB - 0.012, pC + 0.012);

  /* ---- juntas, faldón, arcos de rueda */
  const enX = (x, y) => enPared(F.fDeX(x), y); const vertical = (x, d = 0) => Array.from({ length: 41 }, (_, i) => [x + d, mez(Math.max(y1, F.arco(x) || 0), F.hombro(x) - 0.055, i / 40)]);
  const canto1 = (x) => Array.from({ length: 6 }, (_, i) => [F.fDeX(x), i / 5]);
  for (const x of [pA, pB, ...(atras ? [pC] : [])]) lados(null, M.junta, cinta(enX, vertical(x), 0.007, 0.003), cinta(enCanto, canto1(x), 0.007));
  lados(null, M.junta, cinta(enArriba, Array.from({ length: 14 }, (_, i) => [F.fDeX(mez(F.XF[0] + 0.03, xC, i / 13)), 0.80]), 0.006)); A.mete('base', M.junta, cinta(enArriba, Array.from({ length: 17 }, (_, i) => [F.fDeX(xC), mez(-0.8, 0.8, i / 16)]), 0.006), cinta(enArriba, Array.from({ length: 17 }, (_, i) => [F.fDeX(F.XR[0] - 0.10), mez(-0.86, 0.86, i / 16)]), 0.006));
  const faldon = (f0, f2, n) => chapa(n, 3, (u, v) => { const f = mez(f0, f2, u); const y = mez(bajo - 0.02, y1 + 0.004, v); const p = F.pared(f, y); const X = F.planta(f); return [p[0] + (Math.abs(X[0]) > L * 0.8 ? Math.sign(X[0]) * 0.012 : 0), y, p[2] + lim(p[2] / 0.1, -1, 1) * 0.006 * (1 - v)]; }, { centro: dentro });
  lados(null, M.negro, faldon(F.fDeX(xa[0]), F.fDeX(xa[3]), 10), faldon(0, F.fDeX(xa[1]), 14), faldon(F.fDeX(xa[2]), Math.PI, 14));
  for (const w of ejes) {
    const pt = (t) => { const a = mez(-0.02, 1.02, t) * Math.PI; return [w + F.Ra * Math.cos(a), Math.max(y1, R + F.Ra * Math.sin(a))]; };
    lados(null, M.hueco, chapa(16, 1, (u, v) => { const [x, y] = pt(u); const z = F.pared(F.fDeX(x), y)[2]; return [x + (x - w) * 0.02, y + 0.008, mez(z - 0.022, 0.50, v)]; }, { centro: (p) => [p[0] * 3 - w * 2, p[1] * 3 - R * 2, p[2]] }), mover(new THREE.CircleGeometry(F.Ra + 0.02, 24, -0.3, Math.PI + 0.6), w, R, 0.52));
    if (tipo === 'suv') lados(null, M.negro, chapa(20, 3, (u, v) => { const a = mez(-0.03, 1.03, u) * Math.PI; const q = F.Ra + mez(-0.004, 0.055, v); const x = w + q * Math.cos(a); const y = Math.max(y1, R + q * Math.sin(a)); const z = F.pared(F.fDeX(x), y)[2]; return [x, y, z + 0.007 + 0.014 * Math.sin(v * Math.PI)]; }, { centro: dentro }));
    else lados(null, M.pintura, chapa(18, 1, (u, v) => { const [x, y] = pt(u); return [x, y, F.pared(F.fDeX(x), y)[2] - 0.03 * v]; }, { centro: (p) => [p[0] * 3 - w * 2, p[1] * 3 - R * 2, p[2]] }));
  }
  A.mete('base', M.hueco, mover(new THREE.BoxGeometry(L * 1.84, 0.03, 1.02), 0, bajo + 0.02, 0), mover(new THREE.BoxGeometry(ejes[0] - ejes[1] - F.Ra * 2, 0.10, W * 1.80), (ejes[0] + ejes[1]) / 2, bajo + 0.05, 0), mover(new THREE.BoxGeometry(0.05, F.alto0 - bajo - 0.10, 1.04), F.XF[0] - 0.02, (F.alto0 + bajo) / 2 - 0.03, 0), mover(new THREE.BoxGeometry(0.05, F.alto0 - bajo - 0.12, 1.04), mez(F.XR[0], ejes[1], 0.5), (F.alto0 + bajo) / 2 - 0.05, 0));

  /* ---- cabina: cristales y marcos son zonas de la misma superficie, así no hay escalones */
  const us01 = (n) => Array.from({ length: n + 1 }, (_, i) => i / n); const cC = (p) => [mez(p[0], -0.3, 0.6), 0.8, 0]; const [kA, kB] = [0.035, 0.955];
  const zona = (izq, der, n, alza = 0, m = 8, k0 = kA, k1 = kB) => chapa(n, m, (u, v) => { const k = mez(k0, k1, v); return F.cab(mez(izq(k), der(k), u), k); }, { centro: cC, alza });
  const fV = (k) => F.cabZ(mez(0.925, 0.90, k) * mez(F.ZH[0], F.ZH[1], k ** 1.3), k, 1); const fL = (k) => F.cabZ(mez(0.90, 0.84, k) * mez(F.ZH[0], F.ZH[1], k ** 1.3), k, -1);
  const xV = (a, b) => (k) => F.cabF(mez(a, b, k), k); const gA = xV(F.XF[0] - 0.19, F.XF[1] - 0.11); const colaV = tipo === 'suv' ? [F.XR[0] + 0.20, F.XR[1] + 0.13] : [F.XR[0] + 0.44, F.XR[1] + (tipo === 'deportivo' ? 0.05 : 0.20)];
  const gB1 = xV(F.pilar + 0.045, F.pilar + 0.01); const gB2 = xV(F.pilar - 0.045, F.pilar - 0.07); const corte = tipo === 'suv' ? [pC - 0.02, pC - 0.06] : tipo === 'sedan' ? [pC + 0.03, -0.86] : null; const dc = tipo === 'suv' ? 0.03 : 0.018; const gC = xV(...colaV);
  const banda2 = (k0, k1) => chapa(48, 1, (u, v) => F.cab(u * Math.PI, mez(k0, k1, v)), { centro: cC });
  const bajoVidrio = (a, b, n) => zona(a, b, n, 0, 1, 0, kA); const gM = xV(pB, F.pilar); const finP = atras ? xV(pC, pC) : gM;
  A.par('cabina', M.pintura, banda2(kB, 1), bajoVidrio(() => 0, gA, 14), bajoVidrio(finP, () => Math.PI, 18), chapa(48, 3, (u, v) => F.alero(u * Math.PI, v), { centro: cC }));
  A.mete('cabina', M.pintura, chapa(72, 9, (u, v) => F.techo(F.vuelta(u), v * 1.015), { centro: (p) => [p[0], 0, 0] })); A.par('cabina', M.pintura, zona(fV, gA, 4), zona(gC, fL, 8));
  lados('puerta', M.pintura, bajoVidrio(gA, gM, 8)); if (atras) lados('puertaAtras', M.pintura, bajoVidrio(gM, finP, 8));
  A.par('cabina', M.brillo, zona(gB1, gB2, 2, 0.001)); const vidrio = (parte, a, b, n) => { const S = enCab; const g = zona(a, b, n, -0.004); const enX2 = (q, k, s) => F.cabF(F.cab(q(k), k)[0] + s * 0.010, k); const kk = us01(8).map((v) => mez(kA, kB, v)); const orilla = [...kk.map((k) => [enX2(a, k, -1), k]), ...us01(n).map((u) => [mez(a(kB), b(kB), u), kB - 0.014]), ...[...kk].reverse().map((k) => [enX2(b, k, 1), k]), ...us01(n).map((u) => [mez(b(kA), a(kA), u), kA + 0.014])]; const c = cinta(S, orilla, 0.026, 0.003); if (parte) { lados(parte, M.vidrio, g); lados(parte, M.negro, c); } else { A.par('cabina', M.vidrio, g); A.par('cabina', M.negro, c); } };
  // parabrisas y luneta enteros (de lado a lado)
  const entero = (fz, dir) => { const g = chapa(18, 8, (u, v) => { const k = mez(kA, kB, v); const q = fz(k); const w = u * 2 - 1; const f = dir > 0 ? q * Math.abs(w) : Math.PI - (Math.PI - q) * Math.abs(w); const p = F.cab(f, k); return [p[0], p[1], p[2] * Math.sign(w || 1)]; }, { centro: cC, alza: -0.004 }); A.mete('cabina', M.vidrio, g); const kk = us01(8).map((v) => mez(kA, kB, v)); const m = us01(12); A.par('cabina', M.negro, cinta(enCab, [...m.map((u) => [dir > 0 ? fz(kA) * u : Math.PI - (Math.PI - fz(kA)) * u, kA + 0.02]), ...kk.map((k) => [fz(k) - dir * 0.02, k]), ...m.map((u) => [dir > 0 ? fz(kB) * (1 - u) : Math.PI - (Math.PI - fz(kB)) * (1 - u), kB - 0.02])], 0.034, 0.003)); };
  entero(fV, 1); entero(fL, -1); vidrio('puerta', gA, gB1, 8);
  if (corte) { const g1 = xV(corte[0] + dc, corte[1] + dc); const g2 = xV(corte[0] - dc, corte[1] - dc); vidrio('puertaAtras', gB2, g1, 7); A.par('cabina', M.brillo, zona(g1, g2, 2, 0.001)); vidrio(null, g2, gC, 6); } else vidrio(atras ? 'puertaAtras' : null, gB2, gC, 8);
  const filo = (a, b) => cinta(enCab, us01(10).map((u) => [mez(a(0.02), b(0.02), u), 0.02]), 0.014, 0.002); const mf = tipo === 'deportivo' ? M.brillo : M.cromo; lados('puerta', mf, filo(gA, gM)); if (atras) lados('puertaAtras', mf, filo(gM, finP)); A.par('cabina', mf, filo(finP, gC));
  A.mete('cabina', M.tablero, chapa(24, 3, (u, v) => { const p = F.techo(F.vuelta(u), v * 0.98); return [p[0], p[1] - 0.03, p[2]]; }, { centro: [0, 9, 0] }));
  A.mete('cabina', M.pintura, ala([{ le: [F.XR[1] + 0.40, F.lomo(F.XR[1] + 0.3) - 0.02, 0], cuerda: 0.19, grosor: 0.26, giro: Math.PI / 2 }, { le: [F.XR[1] + 0.29, F.lomo(F.XR[1] + 0.3) + 0.055, 0], cuerda: 0.075, grosor: 0.20, giro: Math.PI / 2 }], { nu: 6, porTramo: 2 }));
  if (tipo === 'suv') A.par('cabina', M.aluminio, cano([[0.20, F.yTecho(0.20) - 0.05, 0.60], [0.10, F.yTecho(0.10) + 0.030, 0.60], [-0.7, F.yTecho(-0.7) + 0.045, 0.60], [-1.55, F.yTecho(-1.55) + 0.032, 0.60], [-1.66, F.yTecho(-1.66) - 0.05, 0.60]], 0.013, 24, 8));
  { const w = (z0, z1, k1) => { const a = F.cab(F.cabZ(z0, 0.05, 1), 0.05); const b = F.cab(F.cabZ(Math.abs(z1), k1, 1), k1); return barra([a[0] + 0.02, a[1] + 0.022, z0], [b[0] + 0.012, b[1] + 0.018, z1], 0.007, 0.005, 6); }; A.mete('cabina', M.negro, w(0.48, -0.02, 0.10), w(0.02, -0.52, 0.10)); }

  /* ---- frente, cola y luces */
  const parche = (fa, fb, y0, yb, alza, n = 10, m = 2) => chapa(n, m, (u, v) => F.pared(mez(fa, fb, u), mez(y0(u), yb(u), v)), { centro: dentro, alza }); const cte = (y) => () => y; const zA = (z) => F.fDeZ(z, 1); const zT = (z) => F.fDeZ(z, -1);
  const [a0, a1, b0, b1] = F.faro; const farIn = zA(W * 0.52); const farOut = F.fDeX(L * 0.80); const fy0 = (u) => mez(a0, b0, u); const fy1 = (u) => mez(a1, b1, suave(u));
  lados(null, M.brillo, parche(farIn, farOut, fy0, fy1, 0.006, 14, 2)); lados(null, M.mica, parche(farIn, farOut, fy0, fy1, 0.0115, 14, 2)); lados(null, M.diurna, parche(mez(farIn, farOut, 0.02), mez(farIn, farOut, 0.95), (u) => fy1(u) - 0.016, (u) => fy1(u) - 0.006, 0.0085, 14, 1)); lados(null, M.ambar, parche(mez(farIn, farOut, 0.80), mez(farIn, farOut, 0.95), (u) => mez(fy0(0.8), fy0(0.95), u) + 0.008, (u) => mez(fy0(0.8), fy0(0.95), u) + 0.020, 0.0085, 4, 1));
  for (const u of [0.14, 0.34, 0.54]) { const { p, n } = enPared(mez(farIn, farOut, u), mez(fy0(u), fy1(u), 0.40)); const g = torno([[0.025, -0.012], [0.026, 0.001], [0.022, 0.003]], 16); const l = torno([[0.022, 0.000], [0.014, 0.003], [0, 0.004]], 14); const giro = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(n[0], 0, n[2]).normalize()); for (const [x, m] of [[g, M.cromo], [l, M.faro]]) { x.applyQuaternion(giro); x.translate(...p.map((q, i) => q + n[i] * 0.009)); lados(null, m, x); } }
  const nariz = F.hombro(L); const gr = tipo === 'deportivo' ? [bajo + 0.09, bajo + 0.25, 0.60] : [mez(bajo, nariz, 0.42), nariz - 0.085, 0.44]; const todo = (z, y0, yb, alza, mat, n = 12, m = 1) => A.par('base', mat, parche(0, zA(z), cte(y0), cte(yb), alza, n, m));
  todo(gr[2], gr[0], gr[1], 0.007, M.hueco, 14, 3); const lamas = tipo === 'deportivo' ? 3 : 6; for (let i = 1; i < lamas; i += 1) { const y = mez(gr[0], gr[1], i / lamas); todo(gr[2] * 0.985, y - 0.004, y + 0.004, 0.012, tipo === 'deportivo' ? M.negro : M.cromo, 14, 1); }
  A.par('base', tipo === 'deportivo' ? M.brillo : M.cromo, ...[gr[0], gr[1]].map((y) => cinta(enPared, us01(12).map((u) => [zA(gr[2] * 1.012 * Math.max(0.001, u)), y]), 0.013, 0.0135)), cinta(enPared, us01(6).map((u) => [zA(gr[2]), mez(gr[1] + 0.0065, gr[0] - 0.0065, u)]), 0.013, 0.0135));
  if (tipo !== 'deportivo') { todo(0.62, y1 + 0.015, y1 + 0.085, 0.007, M.hueco, 14, 2); todo(0.61, y1 + 0.047, y1 + 0.053, 0.012, M.negro, 14, 1); }
  lados(null, M.hueco, parche(zA(W * 0.76), F.fDeX(L * 0.86), cte(y1 + 0.02), cte(y1 + 0.13), 0.007, 8, 2)); lados(null, M.negro, cinta(enPared, [[zA(W * 0.76), y1 + 0.13], [F.fDeX(L * 0.90), y1 + 0.135], [F.fDeX(L * 0.86), y1 + 0.13], [F.fDeX(L * 0.86), y1 + 0.02]], 0.012, 0.012));
  { const { p } = enPared(0, gr[1] - 0.045); A.mete('base', M.cromo, torno([[0.040, 0], [0.042, 0.006], [0.036, 0.009], [0.030, 0.006]], 28).translate(p[0] + 0.013, p[1], 0)); A.mete('base', M.brillo, torno([[0.031, 0], [0.028, 0.006], [0, 0.009]], 20).translate(p[0] + 0.013, p[1], 0)); }
  const [t0, t1] = F.piloto; const colaF = F.fDeX(-L * 0.84); lados(null, M.brillo, parche(Math.PI, colaF, (u) => t0 - 0.012 * u, (u) => t1 + 0.018 * u, 0.006, 22, 2)); lados(null, M.piloto, parche(Math.PI, colaF, (u) => mez(t0, t1, 0.38) - 0.022 * suave((u - 0.35) / 0.3), (u) => mez(t0, t1, 0.62) + 0.026 * suave((u - 0.35) / 0.3), 0.012, 22, 1)); lados(null, M.ambar, parche(zT(W * 0.86), colaF, cte(t0 - 0.004), cte(t0 + 0.004), 0.013, 8, 1));
  A.par('base', M.negro, parche(Math.PI, zT(W * 0.80), cte(y1 - 0.01), cte(y1 + 0.11), 0.009, 16, 2)); for (const z of [0.12, 0.30, 0.46]) { const x = F.pared(zT(z), bajo + 0.03)[0]; A.par('base', M.negro, mover(new THREE.BoxGeometry(0.12, 0.085, 0.010), x + 0.035, bajo + 0.035, z)); }
  A.par('base', M.cromo, torno([[0.031, 0.05], [0.034, -0.032], [0.040, -0.028], [0.036, 0.06]], 20).scale(1, 0.82, 1.35).translate(F.pared(zT(0.60), bajo + 0.06)[0] + 0.0, bajo + 0.062, 0.62)); const pl = (x, y) => { const g = new THREE.BoxGeometry(0.008, 0.125, 0.36); g.translate(x, y, 0); return g; }; A.mete('base', M.placa, pl(F.pared(Math.PI, mez(y1, t0, 0.62))[0] - 0.010, mez(y1, t0, 0.62))); if (tipo !== 'deportivo') A.mete('base', M.placa, pl(F.pared(0, y1 + 0.10)[0] + 0.020, y1 + 0.10));
  if (tipo === 'deportivo') { const aleron = chapa(20, 10, (u, v) => { const z = mez(-0.80, 0.80, u); const b = v * Math.PI * 2; const cu = 0.13; return [-L + 0.17 + Math.cos(b) * cu - 0.05 * (z / 0.8) ** 2 * -1, F.hombro(-L + 0.2) + 0.115 - 0.02 * (z / 0.8) ** 2 + Math.sin(b) * 0.011 + Math.cos(b) * -0.018, z]; }, { centro: (p) => [-L + 0.17 + 0.05 * (p[2] / 0.8) ** 2, F.hombro(-L + 0.2) + 0.115 - 0.02 * (p[2] / 0.8) ** 2, p[2]] }); A.mete('base', M.brillo, aleron); A.par('base', M.brillo, barra([-L + 0.26, F.hombro(-L + 0.26) - 0.03, 0.42], [-L + 0.19, F.hombro(-L + 0.2) + 0.11, 0.42], 0.013, 0.010, 8)); }

  /* ---- manijas, espejos y tapa de gasolina */
  const manija = (x) => { const y = F.cresta(x) - 0.035; const { p } = enPared(F.fDeX(x), y); return [[M.hueco, ojal(enX, x, y, [0.085, 0.018], { alza: 0.001, lados: 16 })], [tipo === 'sedan' ? M.cromo : M.pintura, new RoundedBoxGeometry(0.185, 0.022, 0.016, 2, 0.007).translate(p[0], p[1] + 0.003, p[2] + 0.013)]]; };
  for (const [parte, x] of [['puerta', pB + 0.16], ...(atras ? [['puertaAtras', pC + 0.20]] : [])]) for (const [m, g] of manija(x)) lados(parte, m, g);
  { const x = F.XF[0] - 0.34; const y = F.hombro(x) + 0.075; const z = W + 0.075; const cuerpo = (inf) => chapa(14, 12, (u, v) => { const a = (u - 0.5) * Math.PI; const b = v * Math.PI * 2; const c = pot(Math.cos(a), 0.5); const px = pot(Math.cos(b), 0.7) * c; return [x + 0.018 + (px > 0 ? 0.085 : 0.028) * px, y + 0.066 * pot(Math.sin(b), 0.65) * c * (inf ? 1 : 1), z + 0.108 * pot(Math.sin(a), 0.8)]; }, { centro: [x + 0.018, y, z] }); lados('puerta', M.pintura, cuerpo()); lados('puerta', M.cromo, chapa(3, 28, (u, v) => { const b = v * Math.PI * 2; return [x - 0.0115, y + 0.052 * u * pot(Math.sin(b), 0.6), z + 0.088 * u * pot(Math.cos(b), 0.6)]; }, { centro: [x + 1, y, z] })); lados('puerta', M.negro, barra([x + 0.05, F.hombro(x) - 0.01, F.ZH[0] + 0.03], [x + 0.025, y - 0.045, z - 0.04], 0.022, 0.018, 8)); lados('puerta', M.ambar, mover(new RoundedBoxGeometry(0.012, 0.010, 0.10, 1, 0.004), x + 0.097, y - 0.004, z + 0.02)); }
  A.mete('base', M.junta, cinta(enX, us01(24).map((u) => { const a = u * Math.PI * 2; const x = ejes[1] - 0.12; return [x + 0.075 * pot(Math.cos(a), 0.6), F.cresta(x) + 0.0 - 0.02 + 0.062 * pot(Math.sin(a), 0.6) - 0.0]; }), 0.005));

  /* ---- interior y motor */
  const hs = F.alto0; const asientoX = tipo === 'deportivo' ? [F.pilar + 0.18, 0] : [F.pilar + 0.16, F.pilar - 0.78]; const banca = tipo !== 'deportivo'; const cojin = (w, h, d, x, y, z, giro = 0) => { const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.4); g.rotateZ(giro); return g.translate(x, y, z); };
  const yA = hs - 0.42; for (const z of [0.38, -0.38]) A.mete('dentro', M.tapiz, cojin(0.50, 0.16, 0.48, asientoX[0], yA, z, 0.08), cojin(0.15, 0.62, 0.46, asientoX[0] - 0.30, yA + 0.34, z, 0.26), cojin(0.09, 0.17, 0.25, asientoX[0] - 0.41, Math.min(yA + 0.74, F.yTecho(asientoX[0]) - 0.16), z, 0.2)); if (banca) A.mete('dentro', M.tapiz, cojin(0.48, 0.16, 1.24, asientoX[1], yA, 0, 0.08), cojin(0.15, 0.58, 1.24, asientoX[1] - 0.27, yA + 0.30, 0, 0.32));
  A.mete('dentro', M.tablero, chapa(8, 12, (u, v) => { const z = mez(-0.74, 0.74, v); const a = u * Math.PI * 0.95; return [F.XF[0] - 0.42 - 0.13 * Math.sin(a) + (u < 0.3 ? 0.40 * (1 - u / 0.3) : 0), hs + 0.005 + 0.02 * gauss(z + 0.38, 0.2) - 0.36 * lim((u - 0.3) / 0.7) ** 1.2, z]; }, { centro: [F.XF[0], hs - 0.3, 0] }), cojin(0.9, 0.22, 0.20, F.pilar + 0.35, yA - 0.02, 0));
  { const v = new THREE.TorusGeometry(0.175, 0.014, 8, 28); const r = new THREE.BoxGeometry(0.33, 0.035, 0.012); const b = new THREE.CylinderGeometry(0.045, 0.05, 0.03, 16).rotateX(Math.PI / 2); for (const g of [v, r, b]) { g.rotateY(-Math.PI / 2); g.rotateZ(-0.38); g.translate(F.XF[0] - 0.62, hs - 0.06, -0.38); } A.mete('dentro', M.brillo, v, r, b); }
  A.mete('dentro', M.brillo, mover(new RoundedBoxGeometry(0.012, 0.13, 0.26, 2, 0.006), F.XF[0] - 0.53, hs - 0.03, 0));
  if (motor) { const x = mez(F.XF[0], xC, 0.45); const y = F.hombro(x) - 0.13; A.mete('base', M.hueco, mover(new THREE.BoxGeometry(xC - F.XF[0] - 0.05, 0.05, 1.0), mez(F.XF[0], xC, 0.5), bajo + 0.22, 0)); A.mete('base', M.negro, cojin(0.52, 0.10, 0.62, x, y, 0), cojin(0.24, 0.16, 0.14, x - 0.20, y - 0.06, 0.43)); A.mete('base', M.aluminio, cojin(0.46, 0.20, 0.54, x, y - 0.14, 0), cojin(0.36, 0.014, 0.05, x, y + 0.053, 0.16), cojin(0.36, 0.014, 0.05, x, y + 0.053, -0.16), cano([[x + 0.28, y - 0.05, 0.1], [x + 0.38, y + 0.0, 0.3], [x + 0.18, y - 0.02, 0.46], [x - 0.05, y - 0.05, 0.42]], 0.035, 16, 8)); }

  /* ---- ruedas */
  const an = tipo === 'deportivo' ? 0.265 : 0.225; const G = rueda(R, an, tipo === 'suv' ? 6 : 5); const zR = W * 0.985 - an / 2 - 0.012; const ruedas = [];
  for (const [i, x] of ejes.entries()) for (const s of [1, -1]) { const n = `rueda${i ? 'Atras' : ''}${s > 0 ? 'Der' : 'Izq'}`; A.parte(`eje_${n}`, { eje: [x, R, s * zR], fuera: [0, 0, s * 0.95] }); A.parte(n, { eje: [x, R, s * zR], en: `eje_${n}` }); const pon = (p, m, g) => { for (const q of [g].flat()) { const c = s > 0 ? q.clone() : espejoZ(q); A.mete(p, m, c.translate(x, R, s * zR)); } }; pon(n, M.goma, G.goma); pon(n, M.llanta, [...G.aro, ...G.cara]); pon(n, M.cromo, G.tapa); pon(n, M.acero, G.disco); pon(n, M.hueco, G.fondo); pon(`eje_${n}`, M.pinza, G.pinza); ruedas.push({ n, i }); }

  const grupo = A.cerrar(); grupo.name = `carro_${tipo}`;
  if (sombra) { const s = sombraApoyo(1, 0.85); s.scale.set(L * 1.22, W * 1.45, 1); s.position.y = 0.006; grupo.add(s); }
  const cuerpo = ['base', 'puertaDer', 'puertaIzq', 'puertaAtrasDer', 'puertaAtrasIzq', 'cofre', 'cabina', 'dentro']; let k0 = 0; let alt = 0; let cae = [0, 0, 0, 0];
  const colocar = () => { A.explotar(k0); for (const n of cuerpo) { try { A.grupoDe(n).position.y += alt; } catch { /* el deportivo no tiene puertas de atrás */ } } ruedas.forEach(({ n }, i) => { A.grupoDe(`eje_${n}`).position.y += cae[i]; }); };
  const poner = ({ avance = 0, direccion = 0, puertas = 0, puertasAtras = 0, cofre = 0, faros = 0, frenos = 0, intermitente = 0, altura = 0 } = {}) => {
    alt = altura; colocar(); for (const { n, i } of ruedas) { A.grupoDe(n).rotation.z = -avance / R; A.grupoDe(`eje_${n}`).rotation.y = i ? 0 : direccion; }
    const p = Array.isArray(puertas) ? puertas : [puertas, puertas]; const q = Array.isArray(puertasAtras) ? puertasAtras : [puertasAtras, puertasAtras];
    A.grupoDe('puertaDer').rotation.y = 1.15 * p[0]; A.grupoDe('puertaIzq').rotation.y = -1.15 * p[1]; if (atras) { A.grupoDe('puertaAtrasDer').rotation.y = 1.1 * q[0]; A.grupoDe('puertaAtrasIzq').rotation.y = -1.1 * q[1]; }
    A.grupoDe('cofre').rotation.z = 0.95 * cofre; M.faro.emissiveIntensity = 3.2 * faros; M.diurna.emissiveIntensity = 0.25 + 1.6 * faros; M.piloto.emissiveIntensity = 0.22 + 0.35 * faros + 0.7 * frenos; M.ambar.emissiveIntensity = 2.6 * intermitente; return grupo;
  };
  grupo.traverse((o) => { for (const m of [o.material].flat()) if (m) m.userData.desgaste = 0.15; });
  // lo que necesita `conducir` (montar.js) para sentar a alguien al volante
  const estado = { direccion: 0 }; const ponerBase = poner; const ponerCarro = (o = {}) => { estado.direccion = o.direccion || 0; return ponerBase(o); };
  const chofer = { en: [asientoX[0] + 0.10, yA + 0.02, -0.38], piso: bajo + 0.10, volante: { en: [F.XF[0] - 0.62, hs - 0.06, -0.38], r: 0.175, eje: [-Math.cos(0.38), Math.sin(0.38), 0] } };
  poner();
  return { grupo, cuerpo: grupo, estado, chofer, puntos: PUNTOS_CARRO, poner: ponerCarro, explotar(k = 0) { k0 = k; colocar(); return grupo; }, materiales: M, parte: (n) => A.grupoDe(n), ruedas: ejes.flatMap((x) => [1, -1].map((s) => ({ x, z: s * zR, R, ancho: an }))), suspension: { f: 1.4, z: 0.28, recorrido: tipo === 'suv' ? 0.10 : 0.06 }, suspender(l) { cae = l.map((q) => Math.max(-0.12, Math.min(0.12, q))); colocar(); }, medidas: { largo: L * 2, ancho: W * 2, alto: F.yTecho(-0.2) + 0.04, radioRueda: R }, peso: pesoDe(grupo), asientos: { conductor: [asientoX[0], yA + 0.08, -0.38], copiloto: [asientoX[0], yA + 0.08, 0.38] }, cambiarEntorno(m) { for (const x of Object.values(M)) if (x.envMap) { x.envMap = reflejos(m); x.needsUpdate = true; } } };
}
