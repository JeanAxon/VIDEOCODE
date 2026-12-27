// Cabeza adulta esculpida en una sola piel: cráneo, pómulos, mandíbula, mentón, cuencas y nariz se funden entre sí.
// Unidades locales: la cara mide unas 0,92 de alto; persona.js la escala. Frente = +Z, izquierda del personaje = +X.
import * as THREE from 'three';
import { crearGlobo } from './ojo.js';
import { crearOreja } from './oreja.js';
import { V3, mez, lim, suave, gauss, mate, malla, crearTubo, lienzo } from './malla.js';

export const CENTRO = V3(0, 0.06, -0.02);
const elip = (x, y, z, c, r) => { const a = (x - c[0]) / r[0]; const b = (y - c[1]) / r[1]; const d = (z - c[2]) / r[2]; const k0 = Math.sqrt(a * a + b * b + d * d); const k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
const hueso = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const h = lim(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(x - a[0] - bx * h, y - a[1] - by * h, z - a[2] - bz * h) - mez(ra, rb, h); };
const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const resta = (a, b, k) => -une(-a, b, k);

export const CARAS = {
  el: { craneo: [0.312, 0.350, 0.372], cara: [0.264, 0.320, 0.264], mandibula: [0.230, 0.145, 0.232], angulo: [0.196, -0.200, -0.040], hacia: [0.090, -0.365, 0.165], rAng: [0.056, 0.058], menton: [0.092, 0.062, 0.082], yMen: -0.375, zMen: 0.206, pomulo: 0.070, ceja: 0.040, puente: [0.028, 0.038], punta: 0.045, ala: 0.028, largo: -0.138, salto: 0.394, labio: 0.86, pestana: 0.0030, cejaG: 0.020, barba: 0.62 },
  ella: { craneo: [0.300, 0.343, 0.362], cara: [0.250, 0.310, 0.260], mandibula: [0.192, 0.135, 0.222], angulo: [0.158, -0.190, -0.030], hacia: [0.056, -0.350, 0.165], rAng: [0.046, 0.048], menton: [0.062, 0.052, 0.070], yMen: -0.362, zMen: 0.224, pomulo: 0.072, ceja: 0.028, puente: [0.021, 0.027], punta: 0.035, ala: 0.021, largo: -0.124, salto: 0.368, labio: 1.12, pestana: 0.0062, cejaG: 0.0135, barba: 0 },
  vecino: { craneo: [0.318, 0.335, 0.366], cara: [0.292, 0.318, 0.268], mandibula: [0.268, 0.155, 0.236], angulo: [0.226, -0.205, -0.030], hacia: [0.110, -0.350, 0.160], rAng: [0.066, 0.068], menton: [0.112, 0.066, 0.086], yMen: -0.362, zMen: 0.204, pomulo: 0.082, ceja: 0.044, puente: [0.034, 0.046], punta: 0.056, ala: 0.034, largo: -0.146, salto: 0.402, labio: 0.80, pestana: 0.0030, cejaG: 0.026, barba: 0.9 },
};
export const OJO = { x: 0.136, y: 0.004, r: 0.108, w: 0.081, arriba: 0.040, abajo: 0.031 };
export const BOCA_Y = -0.250;
export const CARA0 = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abreI: null, abreD: null, abajo: 0, boca: 0, ancho: 0.096, abreBoca: 0, arriba: 0.35, ladeo: 0, dientes: 1, aprieta: 0, mira: [0, 0], luz: 0.2 };

export function crearCabeza(quien, { piel, pelo, labio, iris }) {
  const C = CARAS[quien]; const g = new THREE.Group(); const ella = quien === 'ella';
  const hueca = (x, y, z) => { // hueso y carne, sin párpados
    const ax = Math.abs(x); let d = elip(x, y, z, [0, 0.10, -0.05], C.craneo);
    d = une(d, elip(x, y, z, [0, -0.09, 0.05], C.cara), 0.10); d = une(d, elip(x, y, z, [0, -0.265, 0.045], C.mandibula), 0.08);
    d = une(d, hueso(ax, y, z, C.angulo, C.hacia, ...C.rAng), 0.09); d = une(d, elip(x, y, z, [0, C.yMen, C.zMen], C.menton), 0.07);
    d = une(d, elip(ax, y, z, [0.165, -0.085, 0.172], [C.pomulo, 0.060, 0.080]), 0.13); d = une(d, elip(ax, y, z, [0.128, -0.185, 0.150], [0.098, 0.100, 0.098]), 0.12);
    d = une(d, hueso(ax, y, z, [0.03, 0.098, 0.292], [0.185, 0.108, 0.215], C.ceja, C.ceja * 0.8), 0.10);
    d = une(d, elip(x, y, z, [0, BOCA_Y, ella ? 0.215 : 0.222], [0.125, 0.085, 0.098]), 0.08); // base de los labios
    d = resta(d, elip(ax, y, z, [OJO.x, 0.010, 0.350], [0.100, 0.064, 0.080]), 0.09); // cuenca
    d = une(d, hueso(x, y, z, [0, 0.075, 0.300], [0, C.largo + 0.03, C.salto - 0.030], ...C.puente), 0.065);
    d = une(d, elip(x, y, z, [0, C.largo, C.salto - 0.012], [C.punta * 1.02, C.punta * 0.84, C.punta]), 0.036);
    return une(d, elip(ax, y, z, [C.punta * 1.02, C.largo - 0.010, C.salto - 0.055], [C.ala, C.ala * 0.86, C.ala * 1.35]), 0.040);
  };
  const frente = (f, x, y) => { let z = 0.62; for (let i = 0; i < 70; i += 1) { const d = f(x, y, z); if (d < 4e-4) return z; z -= d * 0.8; if (z < -0.1) return -0.1; } return z; };
  const ojoZ = frente(hueca, OJO.x, OJO.y) + 0.030 - OJO.r; const rP = OJO.r * 1.065;
  const sdf = (x, y, z) => une(hueca(x, y, z), Math.hypot(Math.abs(x) - OJO.x, y - OJO.y, z - ojoZ) - rP, 0.022);
  // tabla de profundidad: cejas, labios y párpados se posan sobre la piel leyéndola
  const NX = 140; const NY = 200; const tabla = new Float32Array((NX + 1) * (NY + 1)); for (let j = 0; j <= NY; j += 1) for (let i = 0; i <= NX; i += 1) tabla[j * (NX + 1) + i] = frente(sdf, (i / NX) * 0.34, -0.5 + j / NY);
  const zQuieta = (x, y) => { const u = lim(Math.abs(x) / 0.34, 0, 0.9999) * NX; const v = lim(y + 0.5, 0, 0.9999) * NY; const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; const T = (p, q) => tabla[q * (NX + 1) + p]; return mez(mez(T(i, j), T(i + 1, j), a), mez(T(i, j + 1), T(i + 1, j + 1), a), b); };
  /** Radio del cráneo en una dirección desde CENTRO (para asentar el pelo). */
  const radio = (dx, dy, dz) => { let t = 0.72; for (let i = 0; i < 260; i += 1) { const d = sdf(CENTRO.x + dx * t, CENTRO.y + dy * t, CENTRO.z + dz * t); if (d < 1.2e-4) break; t -= d * 0.92; if (t < 0.05) break; } return t; };

  /* la carne se mueve con el gesto */
  let E = { ...CARA0 };
  const comisura = (s) => BOCA_Y + E.boca * 0.040 * (Math.abs(s) ** 1.7 - 0.22) + E.ladeo * 0.024 * s * Math.abs(s) ** 0.4;
  const risa = () => lim((E.boca - 0.5) / 0.8) * lim(E.abreBoca / 0.05);
  const arco = (s) => Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.3));
  const mover = (x, y, z) => {
    const f = suave((z - 0.02) / 0.12); if (f <= 0 && y > -0.1) return [0, 0]; const ax = Math.abs(x); const r = Math.max(0, E.boca + (x > 0 ? 1 : -1) * E.ladeo * 0.55); let dz = 0; let dy = 0;
    dz += f * r * 0.020 * gauss(ax - 0.165, 0.055) * gauss(y + 0.130, 0.055); // el pómulo sube
    const u = lim((-0.165 - y) / 0.125); const surco = mez(0.066, 0.128 + (E.ancho - 0.088) * 0.8, u); if (y < -0.13 && y > -0.33) dz -= f * (0.0030 + 0.0042 * Math.min(1, r)) * gauss(ax - surco, 0.021) * suave((-0.13 - y) / 0.05) * suave((y + 0.33) / 0.05); // pliegue de la mejilla
    dz -= f * 0.006 * Math.max(0, -E.boca) * gauss(ax - E.ancho * 1.15, 0.022) * gauss(y - BOCA_Y + 0.03, 0.03);
    dz += f * E.enojo * 0.008 * gauss(ax - 0.034, 0.018) * gauss(y - 0.095, 0.035); dz -= f * E.enojo * 0.010 * gauss(ax, 0.009) * gauss(y - 0.095, 0.035); // ceño
    const mand = suave((comisura(0) + 0.012 - y) / 0.06) * suave((z + 0.10) / 0.22); dy -= E.abreBoca * (1 - E.arriba * 0.6) * 0.9 * mand; dz -= E.abreBoca * 0.22 * mand; dz -= f * (ella ? 0.036 : 0.020) * risa() * gauss(ax, 0.13) * gauss(y - BOCA_Y, 0.060); // al reír, la carne se pega a los dientes
    return [dy, dz];
  };
  /** Profundidad de la cara ya con el gesto puesto. */
  const zCara = (x, y) => { let y0 = y; for (let i = 0; i < 3; i += 1) y0 = y - mover(x, y0, 0.25)[0]; return zQuieta(x, y0) + mover(x, y0, 0.25)[1]; };

  const base = new THREE.Color(piel); const tinte = (x, y, z, sal) => { // un solo tono con rubor, ojeras y barba de un día
    const ax = Math.abs(x); const f = lim(z / 0.2); const rub = f * (0.55 * gauss(Math.hypot(ax - 0.175, (y + 0.125) * 1.2), 0.075) + 0.55 * gauss(Math.hypot(ax * 0.9, y - C.largo), 0.045)); const cu = f * 0.30 * gauss(Math.hypot((ax - OJO.x) * 0.8, (y + 0.045) * 1.9), 0.055) + f * (ella ? 0.42 : 0.12) * gauss(Math.hypot((ax - OJO.x) * 0.75, (y - 0.055) * 1.5), 0.045);
    const m = lim((-(y + 0.215) + (ax - 0.12) * 0.9 * (ax > 0.12 ? 1 : 0)) / 0.05) * lim((z + 0.06) / 0.08); const big = f * gauss(y + 0.212, 0.022) * lim((0.115 - ax) / 0.03); const b = C.barba * lim(Math.max(m, big) - f * 0.5 * gauss(Math.hypot(ax * 0.6, y - BOCA_Y), 0.035)) * 0.5;
    const nar = 0.75 * gauss(Math.hypot((ax - C.punta * 0.52) * 1.1, (y - C.largo + C.punta * 0.80) * 1.5, (z - C.salto + 0.030) * 0.5), 0.0125);
    sal[0] = (1 - 0.05 * rub - 0.16 * cu) * (1 - 0.62 * b) * (1 - nar); sal[1] = (1 - 0.26 * rub - 0.24 * cu) * (1 - 0.52 * b) * (1 - nar); sal[2] = (1 - 0.24 * rub - 0.20 * cu) * (1 - 0.40 * b) * (1 - nar); return sal; };
  const matPiel = mate('#ffffff', { color: base, roughness: 0.52, sheen: 0.18, sheenColor: new THREE.Color('#ff8a66'), vertexColors: true, side: THREE.DoubleSide });

  /* malla: polo en el entrecejo, filas más juntas hacia la cara */
  const FI = 190; const CO = 220; const N = 1 + FI * CO; const quieta = new Float32Array(N * 3); const col = new Float32Array(N * 3); const ind = []; const tmp = [0, 0, 0];
  for (let k = 0; k < N; k += 1) { const i = k ? Math.floor((k - 1) / CO) + 1 : 0; const j = k ? (k - 1) % CO : 0; const u = i / FI; const th = Math.PI * (0.55 * u + 0.45 * u * u) * 0.9995; const ph = (j / CO) * Math.PI * 2; const d = [Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph), Math.cos(th)]; const r = radio(...d); const p = [CENTRO.x + d[0] * r, CENTRO.y + d[1] * r, CENTRO.z + d[2] * r]; quieta.set(p, k * 3); col.set(tinte(...p, tmp), k * 3); }
  // la nariz crece casi de canto a los rayos: se alisa para que no queden escalones
  for (let it = 0; it < 7; it += 1) { const a = quieta.slice(); for (let i = 2; i < FI - 3; i += 1) for (let j = 0; j < CO; j += 1) { const k = 1 + (i - 1) * CO + j; const z = a[k * 3 + 2]; const w = 0.55 * suave((z - 0.245) / 0.03) * suave((0.115 - Math.abs(a[k * 3])) / 0.03) * suave((0.06 - a[k * 3 + 1]) / 0.06) * suave((a[k * 3 + 1] + 0.215) / 0.02); if (w <= 0) continue; const v = [k - CO, k + CO, 1 + (i - 1) * CO + ((j + 1) % CO), 1 + (i - 1) * CO + ((j + CO - 1) % CO)]; for (let q = 0; q < 3; q += 1) quieta[k * 3 + q] = mez(a[k * 3 + q], (a[v[0] * 3 + q] + a[v[1] * 3 + q] + a[v[2] * 3 + q] + a[v[3] * 3 + q]) / 4, w); } }
  for (let j = 0; j < CO; j += 1) { ind.push(0, 1 + ((j + 1) % CO), 1 + j); for (let i = 0; i < FI - 1; i += 1) { const a = 1 + i * CO + j; const b = 1 + i * CO + ((j + 1) % CO); ind.push(a, b, a + CO, b, b + CO, a + CO); } }
  const geo = new THREE.BufferGeometry(); geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(quieta.slice(), 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const normales = geo.attributes.normal.array.slice(); 
  // la abertura de la boca se recorta en la piel con la misma curva de los labios: ni bordes rotos ni carne dentro
  const matCara = matPiel.clone(); matCara.color = matPiel.color; const uB = { value: new THREE.Vector4(0.1, 0, 0.35, 0) }; const uL = { value: 0 }; matCara.onBeforeCompile = (s) => { s.uniforms.uBoca = uB; s.uniforms.uLadeo = uL; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; uniform vec4 uBoca; uniform float uLadeo;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if (uBoca.y > 0.0 && vLoc.z > 0.12) { float s = vLoc.x / uBoca.x; float a = abs(s); if (a < 1.0) { float m = ${BOCA_Y.toFixed(3)} + uBoca.w * 0.040 * (pow(a, 1.7) - 0.22) + uLadeo * 0.024 * sign(s) * pow(a, 0.4); float h = sqrt(1.0 - pow(a, 2.3)); float d = vLoc.y - m; if (d < uBoca.y * uBoca.z * h + 0.0012 + 0.011 * h && d > -uBoca.y * (1.0 - uBoca.z) * h - 0.0012 - 0.013 * h) discard; } }`); }; matCara.customProgramCacheKey = () => 'cara_boca';
  const mCara = malla(geo, matCara); g.add(mCara);
  const esculpir = () => { const p = geo.attributes.position; for (let k = 0; k < N; k += 1) { const x = quieta[k * 3]; const y = quieta[k * 3 + 1]; const z = quieta[k * 3 + 2]; const [dy, dz] = mover(x, y, z); let hz = 0; if (z > 0.12) { const e = Math.hypot((Math.abs(x) - OJO.x) / 0.110, (y - OJO.y) / 0.076); if (e < 1) hz -= 0.12 * suave((1 - e) / 0.14); } p.setXYZ(k, x, y + dy, z + dz + hz); } p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };

  /** Tira posada sobre la cara: fn(s de -1 a 1, v de 0 a 1) => [x, y, z] */
  const tira = (mat, nx, ny, color = null) => { const q = new THREE.PlaneGeometry(1, 1, nx, ny); if (color) { const c = new Float32Array((nx + 1) * (ny + 1) * 3); for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) c.set(color((i / nx) * 2 - 1, j / ny), (j * (nx + 1) + i) * 3); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); } const m = malla(q, mat); m.frustumCulled = false; m.poner = (fn) => { const p = q.attributes.position; for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) p.setXYZ(j * (nx + 1) + i, ...fn((i / nx) * 2 - 1, j / ny)); p.needsUpdate = true; q.computeVertexNormals(); }; return m; };

  /* ojos: el párpado es piel que se posa sobre el globo, con borde, pliegue y comisuras */
  const negro = mate('#1a0f0b', { roughness: 0.6 });
  const ojos = [-1, 1].map((s) => {
    const og = new THREE.Group(); og.position.set(s * OJO.x, OJO.y, ojoZ); g.add(og);
    const globo = crearGlobo({ radio: OJO.r, rIris: 0.415, venas: 0, suave: 0.45, esclera: '#ece6e0', ...iris, anchoAnillo: 0.075, fuerzaAnillo: 0.4 }); globo.pupilas = (k) => { const r = 0.46 * (1 - 0.5 * k); globo.u.uP1.value.set(0, 0, r, 0); globo.u.uP2.value.set(0, 0, r, 0); }; og.add(globo.malla);
    const NA = 72; const NV = 16; const pg = new THREE.PlaneGeometry(1, 1, NA, NV); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array((NA + 1) * (NV + 1) * 3), 3)); const mp = malla(pg, matPiel); mp.frustumCulled = false; g.add(mp);
    const raya = crearTubo(negro, { seg: 30, lados: 8 }); g.add(raya); const pest = ella ? [0, 1, 2, 3].map(() => { const t = crearTubo(negro, { seg: 6, lados: 6 }); g.add(t); return t; }) : [];
    const poner = (ab, sube) => {
      const hU = mez(-OJO.abajo * 0.86, OJO.arriba, ab); const hL = OJO.abajo * (1 - 0.42 * sube) * (ab > 1 ? 1 + (ab - 1) * 0.5 : 1);
      const borde = (a) => { const c = Math.cos(a); const q = Math.sin(a); const h = q > 0 ? hU * q ** 0.85 * (1 - 0.10 * c) : -hL * (-q) ** 1.1; return [s * (OJO.x + OJO.w * c), OJO.y + h + 0.010 * c + (ella ? 0.004 * c : 0)]; };
      const p = pg.attributes.position; const cc = pg.attributes.color.array; const zP = (x, y) => zCara(x, y);
      for (let j = 0; j <= NV; j += 1) for (let i = 0; i <= NA; i += 1) {
        const a = s * (i / NA) * Math.PI * 2; const [mx, my] = borde(a); const k = j * (NA + 1) + i; let x; let y; let z; let osc = 1;
        if (j === 0) { x = mez(s * OJO.x, mx, 0.95); y = mez(OJO.y, my, 0.95); const r2 = OJO.r ** 2 - (x - s * OJO.x) ** 2 - (y - OJO.y) ** 2; z = ojoZ + Math.sqrt(Math.max(0, r2)) - 0.006; osc = 0.72; } else {
          const v = (j - 1) / (NV - 1); const ex = s * (OJO.x + 0.122 * Math.cos(a)); const ey = OJO.y + 0.088 * Math.sin(a); const vv = v ** 1.25; x = mez(mx, ex, vv); y = mez(my, ey, vv); z = zP(x, y) + 0.0008;
          const sup = suave((Math.sin(s * a) * s - 0.12) * 1.7); const pl = sup * gauss(y - my - 0.017 - 0.004 * ab, 0.0055) * lim(ab * 1.3) * (1 - suave((v - 0.45) / 0.35)); z -= 0.0060 * pl; osc = 1 - 0.34 * pl - 0.12 * (1 - suave(v / 0.10)); }
        p.setXYZ(k, x, y, z); tinte(x, y, z, tmp); cc[k * 3] = tmp[0] * osc; cc[k * 3 + 1] = tmp[1] * osc * (j < 2 ? 0.90 : 1); cc[k * 3 + 2] = tmp[2] * osc * (j < 2 ? 0.88 : 1);
      }
      p.needsUpdate = true; pg.attributes.color.needsUpdate = true; pg.computeVertexNormals();
      const B = (a, fuera = 0, dz = 0.002) => { const [x, y] = borde(a); return V3(x + s * fuera * Math.cos(a), y + fuera * Math.max(0.2, Math.sin(a)), zP(x, y) + dz); }; const rr = C.pestana; const L = 12;
      raya.poner(Array.from({ length: L + 1 }, (_, i) => B(mez(0.03, Math.PI * 0.97, i / L))), [rr * 0.9, rr * 1.15, rr, rr * 0.75, rr * 0.35]);
      pest.forEach((t, i) => { const a = 0.10 + i * 0.20; const o = B(a); const q = o.clone().add(V3(s * (0.026 - i * 0.004), 0.015 + 0.004 * i - 0.010 * (1 - lim(ab)), 0.010)); t.poner([o, o.clone().lerp(q, 0.5).add(V3(0, -0.003, 0.003)), q], [0.0042, 0.0030, 0.0008]); });
      globo.u.uParpado.value.set(hU / OJO.r + 0.06, -0.6, 0.30, 0.62);
    };
    /* ceja: masa de pelitos que nace de la piel y sigue el hueso */
    const matC = mate(pelo, { roughness: 0.8 }); const ceja = tira(matC, 60, 8); g.add(ceja);
    const ponerCeja = (sb, eno, pena) => ceja.poner((q, v) => {
      const u = (1 - s * q) / 2; const x = mez(0.050 - 0.010 * eno, 0.232, u); const arc = ella ? 0.022 : 0.012; let y = 0.110 + arc * Math.sin(Math.PI * Math.min(1, u * 0.80)) - 0.020 * u * u + 0.036 * sb * (0.65 + 0.5 * Math.sin(Math.PI * u)); y += (1 - u) ** 1.4 * (-0.040 * eno + 0.034 * pena) - 0.012 * eno - 0.016 * pena * u;
      const h = C.cejaG * (0.50 + 0.50 * suave(u / 0.22)) * (1 - 0.86 * suave((u - 0.45) / 0.55)); const diente = 0.05 * Math.sin(u * 61) * (v > 0.9 || v < 0.1 ? 1 : 0); const yy = y + (v - 0.5) * 2 * h * (1 + diente); const b = Math.sin(Math.PI * v) * (0.93 + 0.07 * Math.sin(u * 61 + v * 9)); return [s * x, yy, zCara(x, yy) - 0.0016 + 0.0085 * b * (0.35 + 0.65 * suave(u / 0.1)) * (1 - 0.6 * u)];
    }); return { s, g: og, globo, poner, ponerCeja };
  });

  /* boca: un solo anillo de labios con las comisuras unidas, y detrás un saco cerrado con dientes y lengua */
  const cL = new THREE.Color(labio); const NB = 96; const NL = 14; const anillo = (nv, mat, color) => { const q = new THREE.BufferGeometry(); const n = NB * (nv + 1); const I = []; for (let j = 0; j < nv; j += 1) for (let i = 0; i < NB; i += 1) { const a = j * NB + i; const b = j * NB + ((i + 1) % NB); I.push(a, b, a + NB, b, b + NB, a + NB); } q.setIndex(I); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const C = new Float32Array(n * 3); for (let j = 0; j <= nv; j += 1) for (let i = 0; i < NB; i += 1) C.set(color(Math.cos((i / NB) * Math.PI * 2), j / nv), (j * NB + i) * 3); q.setAttribute('color', new THREE.BufferAttribute(C, 3)); const m = malla(q, mat); m.frustumCulled = false; g.add(m); m.poner = (fn) => { const p = q.attributes.position; for (let j = 0; j <= nv; j += 1) for (let i = 0; i < NB; i += 1) p.setXYZ(j * NB + i, ...fn((i / NB) * Math.PI * 2, j / nv)); p.needsUpdate = true; q.computeVertexNormals(); }; return m; };
  const labios = anillo(NL, mate('#ffffff', { roughness: ella ? 0.36 : 0.52, vertexColors: true, side: THREE.DoubleSide }), (s, v) => { const k = suave(v / 0.22) * suave((1 - Math.abs(s)) / 0.035); const o = v > 0.86 ? 0.62 : 1; return [mez(base.r * 0.96, cL.r, k) * o, mez(base.g * 0.90, cL.g, k) * o, mez(base.b * 0.90, cL.b, k) * o]; });
  const saco = anillo(6, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), (s, v) => { const k = 1 - 0.75 * suave(v / 0.5); return [0.085 * k, 0.012 * k, 0.014 * k]; });
  const dien = tira(mate('#f3ece2', { roughness: 0.3, side: THREE.DoubleSide, map: lienzo(512, 64, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 512, 64); for (let i = -4; i <= 4; i += 1) { const x = 256 + i * 54 * (1 - 0.018 * Math.abs(i)); const f = q.createLinearGradient(x - 5, 0, x + 5, 0); f.addColorStop(0, 'rgba(120,96,84,0)'); f.addColorStop(0.5, 'rgba(120,96,84,.24)'); f.addColorStop(1, 'rgba(120,96,84,0)'); q.fillStyle = f; q.fillRect(x - 5, 0, 10, 64); } }) }), 40, 6); const leng = tira(mate('#b9504c', { roughness: 0.45, side: THREE.DoubleSide }), 24, 8); g.add(dien, leng);
  const ponerBoca = () => {
    const w = E.ancho; const ab = E.abreBoca < 0.006 ? 0 : E.abreBoca; const ap = 1 - 0.55 * E.aprieta; const estira = 0.088 / Math.max(0.05, w); uB.value.set(w, ab, E.arriba, E.boca); uL.value = E.ladeo;
    const hS = (s) => C.labio * ap * 0.029 * (1 - Math.abs(s) ** 2.0) * (1 - 0.24 * gauss(s, 0.14) + 0.06 * gauss(Math.abs(s) - 0.28, 0.14)) * mez(1, estira, 0.4) + 0.0016; const hI = (s) => C.labio * ap * 0.036 * (1 - Math.abs(s) ** 2.6) * mez(1, estira, 0.4) + 0.0016;
    const perfil = (v) => (v < 0.62 ? Math.sin((v / 0.62) * Math.PI / 2) : Math.cos(((v - 0.62) / 0.38) * Math.PI / 2) * 1.35 - 0.35); const bul = (s) => (ella ? 0.0120 : 0.0160) * (1 - 0.35 * E.aprieta) * (1 - (ella ? 0.80 : 0.45) * risa()) * (0.10 + 0.90 * Math.max(0, 1 - s * s) ** 0.55);
    /* a: ángulo alrededor de la boca; 0 y π son las comisuras. v: 0 en la piel, 1 en el borde de dentro */
    const punto = (a, v) => { const s = Math.cos(a); const n = Math.sin(a); const arr = n >= 0; const h = ab * (arr ? E.arriba : -(1 - E.arriba)) * arco(s); const gr = (arr ? hS(s) : -hI(s)) * suave(Math.abs(n) / 0.16) + n * 0.003; const lado = Math.abs(s) ** 14 * (0.0055 + 0.03 * ab); const x = s * w + Math.sign(s) * lado * (1 - v); const y0 = comisura(s) + h; const yF = y0 + gr; return [x, y0 + gr * (1 - v) - (ab ? 0 : 0.0042) * n * v, zCara(x, yF) + bul(s) * perfil(v) + 0.0006]; };
    labios.poner(punto); for (const m of [saco, dien, leng]) m.visible = ab > 0; if (!ab) return; dien.visible = E.dientes > 0; leng.visible = ab > 0.03;
    const zM = zCara(0, comisura(0) + ab * E.arriba + 0.02) - 0.020; const arcada = (x) => zM - 3.4 * x * x; const cy = comisura(0) + ab * (E.arriba - 0.5);
    saco.poner((a, v) => { const [x, y, z] = punto(a, 1); const q = v > 0.84 ? 0 : 1; const e = 1 + 0.03 * v; return [x * e * q, mez(cy, y, q * (1 + 0.1 * v)), mez(z, Math.min(z, zM) - 0.085, Math.min(1, v / 0.84))]; });
    const hd = Math.min(0.030, ab * 0.55) * E.dientes; dien.poner((s, v) => { const x = s * w * 0.90; return [x, comisura(s * 0.90) + ab * E.arriba * arco(s * 0.90) + 0.010 - v * (hd + 0.010) * (0.30 + 0.70 * arco(s)), arcada(x) - 0.004 * v]; });
    leng.poner((s, v) => { const x = s * w * 0.62; return [x, comisura(s * 0.62) - ab * (1 - E.arriba) * arco(s * 0.62) - 0.006 + v * ab * 0.36 * Math.sqrt(1 - s * s * 0.98), arcada(x) - 0.012 - 0.030 * v]; });
  };

  /* orejas: ver oreja.js. La de ella va más pegada, bajo la melena */
  for (const s of [-1, 1]) g.add(crearOreja({ s, sdf, mat: matPiel, ...(ella ? { alto: 0.100, abre: 0.24, atras: 0.14 } : {}) }));

  let clave = '';
  const expresar = (x = {}) => {
    E = { ...CARA0, ...x }; const k = [E.boca, E.ladeo, E.ancho, E.abreBoca, E.arriba, E.enojo, E.aprieta, E.dientes].map((v) => v.toFixed(3)).join(); if (k !== clave) { clave = k; esculpir(); ponerBoca(); }
    for (const o of ojos) { const ab = (o.s > 0 ? E.abreI : E.abreD) ?? E.abre; const ex = o.s > 0 ? E.cejaI : E.cejaD; o.poner(ab, E.abajo + 0.5 * Math.max(0, E.boca)); o.ponerCeja(E.ceja + ex, E.enojo, E.pena); o.globo.malla.rotation.set(-E.mira[1], E.mira[0], 0); o.globo.pupilas(E.luz); } return E;
  };
  return { g, C, dien, sdf, radio, zCara: (x, y) => zCara(x, y), quieta, normales, indice: ind, FI, CO, ojos, ojoZ, matPiel, expresar, mover, uBoca: uB, uLadeo: uL };
}
