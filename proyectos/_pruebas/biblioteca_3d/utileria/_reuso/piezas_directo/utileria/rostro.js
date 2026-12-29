// Rostro común de persona.js y persona_cocina.js: cráneo con quijada, pómulos y nariz en una sola piel, oreja con sus pliegues, labios con volumen y mandíbula que baja al hablar.
import * as THREE from 'three';
import { crearOreja } from '@libreria/piezas3d/oreja.js';
import { V3, mez, lim, suave, gauss, malla, crearTubo, tubo } from './malla.js';

const cupula = (r) => Math.exp(-(r ** 2.7)); // cima redonda y ladera firme: con una campana normal la nariz se derrite en la mejilla
const juntar = (a, b, k) => { const h = lim(0.5 + 0.5 * (a - b) / k); return mez(b, a, h) + k * h * (1 - h); };

/** Forma de la cabeza: de un punto (nx, ny, nz) de la esfera unidad a la piel. */
export function moldeRostro(F, nino) {
  const { R } = F; const c = F.cara; const n = F.nariz; const OX = F.ojo.x; const OY = F.ojo.y; const RO = F.ojo.r; const yb = F.bocaY; const adulto = nino ? 0 : 1; const hombre = adulto * lim(c.menton);
  const wN = n.r * n.ex; const yN = n.y; const alza = n.r * n.ez * (nino ? 0.95 : 1.28);
  const nariz = (x, y) => {
    const ax = Math.abs(x); const k = lim((0.075 - y) / (0.075 - yN)); // 0 en el entrecejo, 1 en la punta
    const puente = adulto * lim((0.115 - y) / 0.05) * lim((y - yN + 0.030) / 0.03) * mez(0.013, alza * 0.72, k ** 1.25) * gauss(x, mez(0.030, wN * 0.62, k));
    const dy = y - yN; const punta = alza * cupula(Math.hypot(x / (wN * 0.80), dy / (dy > 0 ? n.r * 1.25 : n.r * 0.72)));
    const ala = alza * 0.44 * cupula(Math.hypot((ax - wN * 0.76) / (wN * 0.40), (dy + n.r * 0.16) / (n.r * 0.50)));
    return juntar(juntar(puente, punta, 0.012), ala, 0.007);
  };
  return (nx, ny, nz) => {
    let x = nx * R * c.ancho; let y = ny * R * c.alto; let z = nz * R * c.fondo; const f = Math.max(0, nz); const ab = Math.max(0, -ny); const ss = Math.sign(x); const frente = suave((nz + 0.35) / 0.7);
    x *= 1 - c.afina * ab ** 2.2; z *= 1 - 0.05 * ab;
    // quijada: la cara se estrecha hacia el mentón y por debajo sube hacia el cuello, para que de perfil haya mandíbula y no un huevo
    x *= 1 - (0.06 + 0.08 * adulto) * suave((ab - 0.30) / 0.60) * frente; y *= 1 - (0.10 + 0.06 * adulto) * suave((ab - 0.42) / 0.45) * suave((0.42 - nz) / 0.75);
    x += ss * adulto * (0.004 + 0.008 * hombre) * gauss(y + 0.250, 0.085) * gauss(nz - 0.20, 0.38); // ángulo de la mandíbula
    x -= ss * adulto * 0.011 * gauss(y - 0.10, 0.09) * gauss(nz - 0.55, 0.30); // sien
    const mej = f * gauss(Math.abs(x) - 0.215, 0.10) * gauss(y + 0.165, 0.095) * (nino ? 1 : 0.35); x += ss * 0.03 * mej; z += 0.035 * mej;
    const pom = adulto * f * gauss(Math.abs(x) - 0.205, 0.070) * gauss(y + 0.095, 0.050); x += ss * 0.010 * pom; z += 0.016 * pom; // pómulo
    z -= adulto * 0.010 * f * gauss(Math.abs(x) - 0.200, 0.055) * gauss(y + 0.215, 0.050); // hueco bajo el pómulo
    const yM = -0.345 - 0.025 * c.menton; z += (0.034 + 0.020 * c.menton) * f * gauss(x, 0.080 + 0.030 * c.menton) * gauss(y - yM, 0.050); // mentón
    if (c.menton) z += 0.018 * f * gauss(Math.abs(x) - OX, 0.095) * gauss(y - 0.125, 0.045); // arco de la ceja
    // alrededor de la boca: la piel sale con los dientes, surco del labio de arriba y hueco sobre el mentón
    z += f * (0.017 + 0.008 * adulto) * gauss(x, 0.115) * gauss(y - yb, 0.055); z -= f * 0.0040 * gauss(x, 0.012) * gauss(y - (yb + 0.052), 0.020); z -= f * 0.013 * gauss(x, 0.075) * gauss(y - (yb - 0.060), 0.020);
    // la cuenca es honda por arriba y casi plana por abajo: así el párpado inferior no dibuja una bolsa
    z -= 0.045 * (RO / 0.128) * (y < OY ? mez(1, 0.12, lim((OY - y) / (RO * 0.75))) : 1) * f * gauss(Math.hypot(Math.abs(x) - OX, (y - OY) * 0.95), RO * 0.9);
    if (nz > 0) z += suave(nz / 0.3) * nariz(x, y);
    return [x, y, z];
  };
}

/** Profundidad de la piel en (x, y), sin gesto. Se calcula una vez en una tabla: boca y cejas la leen cientos de veces por fotograma. */
export function crearZCara(F, moldear) {
  const { R } = F; const c = F.cara; const AX = R * c.ancho; const AY = R * c.alto; const NX = 90; const NY = 230; const X1 = 0.36; const Y1 = 0.47; const t = new Float32Array((NX + 1) * (NY + 1));
  const exacta = (x, y) => { let nx = x / AX; let ny = y / AY; let z = 0; for (let i = 0; i < 10; i += 1) { const s = nx * nx + ny * ny; if (s > 0.96) { const k = Math.sqrt(0.96 / s); nx *= k; ny *= k; } const q = moldear(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))); z = q[2]; nx += (x - q[0]) / AX; ny += (y - q[1]) / AY; } return z; };
  for (let j = 0; j <= NY; j += 1) for (let i = 0; i <= NX; i += 1) t[j * (NX + 1) + i] = exacta((i / NX) * X1, -Y1 + (j / NY) * 2 * Y1);
  return (x, y) => { const u = lim(Math.abs(x) / X1, 0, 0.99999) * NX; const v = lim((y + Y1) / (2 * Y1), 0, 0.99999) * NY; const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; const T = (p, q) => t[q * (NX + 1) + p]; return mez(mez(T(i, j), T(i + 1, j), a), mez(T(i, j + 1), T(i + 1, j + 1), a), b); };
}

/** Esfera con los puntos apretados en la cara (la nariz los necesita) y la unión detrás, bajo el pelo. */
function esferaDeCara(NX = 230, NY = 170) {
  const P = []; const I = []; for (let j = 0; j <= NY; j += 1) for (let i = 0; i <= NX; i += 1) { const u = (i / NX) * 2 - 1; const w = (j / NY) * 2 - 1; const a = Math.PI * (0.42 * u + 0.58 * u ** 3); const h = Math.PI / 2 * (1 + 0.66 * w + 0.34 * w ** 3); P.push(Math.sin(h) * Math.sin(a), Math.cos(h), Math.sin(h) * Math.cos(a)); }
  for (let j = 0; j < NY; j += 1) for (let i = 0; i < NX; i += 1) { const a = j * (NX + 1) + i; const b = a + NX + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.userData = { NX, NY }; return g;
}
const coser = (g) => { const { NX, NY } = g.userData; const n = g.attributes.normal; for (let j = 0; j <= NY; j += 1) { const a = j * (NX + 1); const b = a + NX; const v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } };

/** Piel de la cabeza con sus gestos. `extra`: más formas (x, y, z) => [dx, dy, dz]. Orden de pesos: extra…, mandíbula, sonrisa. */
export function crearPielRostro({ F, nino, moldear, mat, extra = [] }) {
  const c = F.cara; const n = F.nariz; const yb = F.bocaY; const wN = n.r * n.ex; const geo = esferaDeCara(); const p = geo.attributes.position; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 1) {
    const nz = p.getZ(i); const [x, y, z] = moldear(p.getX(i), p.getY(i), nz); p.setXYZ(i, x, y, z); const f = Math.max(0, nz); const ax = Math.abs(x);
    const rub = f * gauss(Math.hypot(ax - 0.225, (y + 0.150) * 1.25), 0.085); const nar = f * gauss(Math.hypot(x, y - n.y), n.r * 1.15) * 0.55; const k = Math.min(1, (rub * 0.75 + nar) * (nino ? 1 : 0.6));
    // barba de un día: mandíbula y bigote, con el borde difuminado
    const mand = lim((-(y + 0.150) - 0.35 * Math.max(0, 0.20 - ax)) / 0.06) * lim((nz + 0.45) / 0.3); const big = f * gauss(y - yb - 0.055, 0.024) * lim((0.125 - ax) / 0.04); const men = f * lim((-(y + 0.31)) / 0.03);
    const b = c.barba * 0.5 * Math.min(1, Math.max(mand, big, men));
    const fosa = f * 0.62 * cupula(Math.hypot((ax - wN * 0.40) / (wN * 0.24), (y - n.y + n.r * 0.72) / (n.r * 0.20))); const pliegue = f * 0.16 * gauss(Math.hypot((ax - wN * 1.12) * 1.3, (y - n.y + n.r * 0.20) * 0.7), n.r * 0.20); const o = 1 - lim(fosa + pliegue);
    col[i * 3] = (1 - 0.62 * b) * o; col[i * 3 + 1] = (1 - 0.26 * k) * (1 - 0.56 * b) * o; col[i * 3 + 2] = (1 - 0.26 * k) * (1 - 0.42 * b) * o;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); coser(geo);
  // la mandíbula gira hacia abajo y atrás; `1` equivale a bajar 5 cm el labio
  const mandibula = (x, y, z) => { const k = suave((yb + 0.004 - y) / 0.045) * suave((z + 0.10) / 0.24); return [0, -0.05 * k, -0.013 * k]; };
  const sonrisa = (x, y, z) => { const ax = Math.abs(x); const f = suave(z / 0.14); const m = f * gauss(ax - 0.195, 0.070) * gauss(y + 0.130, 0.055); const q = lim((-0.120 - y) / 0.130); const linea = mez(wN * 1.15 + 0.006, 0.150, q); const s = f * gauss(ax - linea, 0.015) * suave((-0.110 - y) / 0.03) * suave((y + 0.275) / 0.05); return [Math.sign(x) * 0.007 * m, 0.012 * m, 0.022 * m - 0.0060 * s]; };
  const dP = []; const dN = []; const N0 = geo.attributes.normal.array;
  for (const fn of [...extra, mandibula, sonrisa]) { const g2 = geo.clone(); g2.userData = geo.userData; const q = g2.attributes.position; const d = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); if (z < -0.12) continue; const v = fn(x, y, z); d.set(v, i * 3); q.setXYZ(i, x + v[0], y + v[1], z + v[2]); } g2.computeVertexNormals(); coser(g2); dP.push(new THREE.BufferAttribute(d, 3)); dN.push(new THREE.BufferAttribute(g2.attributes.normal.array.map((v, i) => v - N0[i]), 3)); }
  geo.morphAttributes.position = dP; geo.morphAttributes.normal = dN; geo.morphTargetsRelative = true; const m = malla(geo, mat); m.morphTargetInfluences = dP.map(() => 0); const a = extra.length;
  m.gesto = (e) => { m.morphTargetInfluences[a] = e.abreBoca * (1 - e.arriba) / 0.05; m.morphTargetInfluences[a + 1] = lim((e.boca - 0.25) / 0.75); };
  return m;
}

/** Las dos orejas, con hélice, surco, concha, trago y lóbulo, nacidas de la piel. */
export function crearOrejas({ F, nino, moldear, mat }) {
  const { R } = F; const c = F.cara; const A = V3(R * c.ancho, R * c.alto, R * c.fondo); const v = V3();
  const sdf = (x, y, z) => { v.set(x / A.x, y / A.y, z / A.z).normalize(); let q; const L = Math.hypot(x, y, z); for (let i = 0; i < 3; i += 1) { q = moldear(v.x, v.y, v.z); const l = Math.hypot(...q); v.x += (x / L - q[0] / l) * 0.95; v.y += (y / L - q[1] / l) * 0.95; v.z += (z / L - q[2] / l) * 0.95; v.normalize(); } return L - Math.hypot(...moldear(v.x, v.y, v.z)); };
  const o = F.oreja || {}; return [-1, 1].map((s) => crearOreja({ s, sdf, mat, alto: o.alto ?? (nino ? 0.096 : 0.108), en: [-0.030, 0.022], abre: o.abre ?? (nino ? 0.50 : 0.40), atras: 0.15 }));
}

/** Labios con arco de Cupido y raya entre ellos. poner(e, { medio, yU, yL, z }): las curvas de la boca que ya usa la persona. */
export function crearLabios({ mat, raya, grueso = 1 }) {
  const NS = 44; const NV = 9; const grupo = new THREE.Group();
  const tira = (arriba) => { const g = new THREE.PlaneGeometry(1, 1, NS, NV); if (arriba) { const q = g.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } /* se dibuja de abajo arriba: sin girar las caras salía gris */ const m = malla(g, mat); m.frustumCulled = false; m.castShadow = false; grupo.add(m); return m; }; const sup = tira(true); const inf = tira(false);
  const linea = crearTubo(raya, { seg: 40, lados: 8 }); linea.castShadow = false; grupo.add(linea);
  const lleno = (s) => Math.max(0, 1 - Math.abs(s) ** 2.1) ** 0.72;
  const poner = (e, { medio, yU, yL, z }) => {
    const w = e.ancho; const abre = e.abreBoca >= 0.006; const estira = lim(0.075 / w, 0.72, 1.15); const H = 0.0200 * grueso * estira;
    const pinta = (m, dir) => { const p = m.geometry.attributes.position; for (let i = 0; i <= NS; i += 1) { const s = (i / NS) * 2 - 1; const q = lleno(s); const y0 = abre ? (dir > 0 ? yU(s) : yL(s)) : medio(s); const alto = dir > 0 ? H * 0.92 * q * (1 - 0.26 * gauss(s, 0.10) + 0.14 * gauss(Math.abs(s) - 0.24, 0.13)) : H * 1.22 * q * (0.90 + 0.10 * gauss(s, 0.45)); for (let j = 0; j <= NV; j += 1) { const k = j / NV; const y = y0 + dir * alto * k; const x = s * w; const d = (0.0125 * grueso ** 0.5 * q) * Math.sin(Math.PI * k ** 0.80) ** (dir > 0 ? 1.25 : 0.75) * (dir > 0 ? 0.82 : 1) /* el labio de arriba nace suave: de golpe su filo brillaba */ + 0.0032 * q * (1 - k) + 0.0006; p.setXYZ(j * (NS + 1) + i, x, y, z(x, y) + d); } } p.needsUpdate = true; m.geometry.computeVertexNormals(); };
    pinta(sup, 1); pinta(inf, -1);
    linea.visible = !abre; if (!abre) linea.poner(Array.from({ length: 13 }, (_, i) => { const s = (-1 + i / 6) * 1.05; const x = s * w; const y = medio(s); return V3(x, y, z(x, y) + 0.0042 * lleno(s / 1.06)); }), [0.0010, 0.0023, 0.0025, 0.0023, 0.0010]);
  };
  return { grupo, poner };
}

/** Borde del párpado de arriba: grueso en el centro y fino en los extremos, pegado al globo. */
export const lineaParpado = (r, grosor, mat, s) => tubo(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * mez(0.13, 0.87, i / 14); return V3(Math.cos(a) * r, 0, Math.sin(a) * r); }), (s > 0 ? [1.0, 1.25, 1, 0.75, 0.25] : [0.25, 0.75, 1, 1.25, 1.0]).map((k) => k * grosor), mat, 48, 10);
/** Ceja: cinta de pelo que nace ancha junto a la nariz y termina en punta. */
export const crearCeja = (k, mat) => { const m = tubo([V3(-0.080, -0.010, 0.002), V3(-0.035, 0.009, 0.010), V3(0.030, 0.014, 0.009), V3(0.092, -0.012, -0.016)], [0.0135 * k, 0.0175 * k, 0.0140 * k, 0.0035 * k], mat, 30); const g = new THREE.Group(); m.scale.z = 0.62; g.add(m); return g; };
