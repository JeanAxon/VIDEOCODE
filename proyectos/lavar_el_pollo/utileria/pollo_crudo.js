// Pollo entero crudo, esculpido en una sola piel: pechuga, muslos, piernas con su hueso, alas dobladas y cuello.
// Eje: +X las piernas, −X el cuello, +Y la pechuga. Se esculpe una vez; el campo sirve para apoyar encima bacterias, agua y manos.
import * as THREE from 'three';

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mez = (a, b, k) => a + (b - a) * k;
export const paso = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const elip = (x, y, z, a, b, c, rx, ry, rz) => { const X = (x - a) / rx; const Y = (y - b) / ry; const Z = (z - c) / rz; const k0 = Math.hypot(X, Y, Z); const k1 = Math.hypot(X / rx, Y / ry, Z / rz); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1; };
export const cono = (x, y, z, a, b, r1, r2) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const dz = b[2] - a[2]; const px = x - a[0]; const py = y - a[1]; const pz = z - a[2]; const h = lim((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(px - dx * h, py - dy * h, pz - dz * h) - mez(r1, r2, h); };
const al = (i, j = 0, k = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
export const ruido = (x, y, z) => { const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); const s = (t) => t * t * (3 - 2 * t); const u = s(x - i); const v = s(y - j); const w = s(z - k); let r = 0; for (let a = 0; a < 2; a += 1) for (let b = 0; b < 2; b += 1) for (let c = 0; c < 2; c += 1) r += al(i + a, j + b, k + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w); return r; };

/** Distancia a la piel del pollo, en sus propias unidades (mide 1,5 de largo). */
/** `lleno`: sin el hueco de dentro (para partirlo a la mitad). */
export function campoPollo(x, y, z, lleno = false) {
  const az = Math.sqrt(z * z + 0.0012);
  let d = elip(x, y, z, -0.02, -0.03, 0, 0.50, 0.28, 0.33);
  d = smin(d, elip(x, y, az, -0.12, 0.10, 0.135, 0.37, 0.255, 0.215), 0.12);
  d = smin(d, cono(x, y, z, [-0.42, 0.03, 0], [-0.58, 0.0, 0], 0.155, 0.115), 0.10);
  // muslo y pierna: el pliegue con la pechuga queda marcado
  const mx = x - 0.22; const my = y + 0.01; const g = 0.35; const rx = mx * Math.cos(g) + my * Math.sin(g); const ry = -mx * Math.sin(g) + my * Math.cos(g);
  let p = elip(rx, ry, az, 0, 0, 0.315, 0.255, 0.205, 0.165);
  p = smin(p, cono(x, y, az, [0.33, 0.075, 0.325], [0.64, 0.20, 0.235], 0.142, 0.056), 0.09);
  p = smin(p, Math.min(Math.hypot(x - 0.70, y - 0.255, az - 0.225) - 0.052, Math.hypot(x - 0.715, y - 0.195, az - 0.205) - 0.050), 0.035);
  d = smin(d, p, 0.045);
  // ala doblada: hombro, codo y punta
  let a = cono(x, y, az, [-0.33, 0.06, 0.29], [-0.06, -0.03, 0.445], 0.092, 0.074);
  a = smin(a, cono(x, y, az, [-0.06, -0.03, 0.450], [-0.33, -0.10, 0.475], 0.072, 0.052), 0.03);
  a = smin(a, cono(x, y, az, [-0.33, -0.10, 0.475], [-0.17, -0.175, 0.455], 0.046, 0.022), 0.03);
  d = smin(d, a, 0.035);
  d = smin(d, elip(x, y, z, 0.47, -0.14, 0, 0.11, 0.055, 0.075), 0.05); // rabadilla
  if (lleno) return d;
  const hueco = elip(x, y, z, 0.53, 0.0, 0, 0.17, 0.085, 0.105); const h = Math.max(0.05 - Math.abs(d + hueco), 0) / 0.05; return Math.max(d, -hueco) + h * h * 0.0125;
}
const normalDe = (f, x, y, z, e = 0.004) => new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();

/** Redes de superficie: malla cerrada y sin costuras de cualquier campo. */
export function mallar(f, [x0, y0, z0], [x1, y1, z1], h) {
  const nx = Math.ceil((x1 - x0) / h) + 1; const ny = Math.ceil((y1 - y0) / h) + 1; const nz = Math.ceil((z1 - z0) / h) + 1; const V = new Float32Array(nx * ny * nz); const I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += 1) for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) V[I(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
  const id = new Int32Array(nx * ny * nz).fill(-1); const pos = []; const nor = []; const ind = [];
  for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    let n = 0; let sx = 0; let sy = 0; let sz = 0; const v = (a, b, c) => V[I(i + a, j + b, k + c)];
    const cruza = (a, b, c, A, B, C) => { const p = v(a, b, c); const q = v(A, B, C); if (p < 0 === q < 0) return; const t = p / (p - q); sx += a + (A - a) * t; sy += b + (B - b) * t; sz += c + (C - c) * t; n += 1; };
    for (let a = 0; a < 2; a += 1) for (let b = 0; b < 2; b += 1) { cruza(0, a, b, 1, a, b); cruza(a, 0, b, a, 1, b); cruza(a, b, 0, a, b, 1); }
    if (!n) continue; let x = x0 + (i + sx / n) * h; let y = y0 + (j + sy / n) * h; let z = z0 + (k + sz / n) * h; for (let r = 0; r < 2; r += 1) { const N = normalDe(f, x, y, z); const d = lim(f(x, y, z), -h, h); x -= N.x * d; y -= N.y * d; z -= N.z * d; }
    const N = normalDe(f, x, y, z); id[I(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(N.x, N.y, N.z);
  }
  const cara = (a, b, c, d, giro) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (giro) ind.push(a, b, c, a, c, d); else ind.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) { const o = V[I(i, j, k)] < 0;
    if (o !== V[I(i + 1, j, k)] < 0) cara(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], o);
    if (o !== V[I(i, j + 1, k)] < 0) cara(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], o);
    if (o !== V[I(i, j, k + 1)] < 0) cara(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
}

/** Piel mojada con poros de gallina en relieve (en el sombreado, no en la malla). */
/** `grano`: poros por unidad; `relieve`: cuánto sobresalen. */
export function pielCruda({ grano = 43, relieve = 0.085 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.12, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9d86'), envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPoro; varying float vPoro; varying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPoro = aPoro; vObj = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform mat3 normalMatrix; varying float vPoro; varying vec3 vObj;
      vec3 az3(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
      float poros(vec3 p){ vec3 i=floor(p), f=fract(p); float d=1.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 o=az3(i+g); d=min(d,length(g+.25+.5*o-f)); } return smoothstep(.55,.0,d); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 q=vObj*${grano.toFixed(1)}; float e=.12; float h0=poros(q); vec3 gr=vec3(poros(q+vec3(e,0,0))-h0,poros(q+vec3(0,e,0))-h0,poros(q+vec3(0,0,e))-h0)/e; normal=normalize(normal-normalMatrix*gr*${relieve.toFixed(3)}*vPoro); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\nclearcoatNormal = normalize(mix(clearcoatNormal, normal, .55));');
  };
  m.customProgramCacheKey = () => `pielCruda${grano}_${relieve}`; return m;
}

export function crearPolloCrudo({ escala = 0.5, detalle = 0.0135 } = {}) {
  const geo = mallar(campoPollo, [-0.78, -0.42, -0.62], [0.84, 0.46, 0.62], detalle); const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const poro = new Float32Array(p.count); const C = (h) => new THREE.Color(h); const c = new THREE.Color();
  const PIEL = C('#f5c9bd'); const ROSA = C('#e98a88'); const GRASA = C('#f3dfb8'); const CARNE = C('#c9514f'); const HUESO = C('#f4e6dc'); const HONDO = C('#6d2224');
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const az = Math.abs(z); const n = ruido(x * 5 + 7, y * 5, z * 5); const n2 = ruido(x * 13, y * 13 + 3, z * 13);
    c.copy(PIEL).lerp(ROSA, paso(0.42, 0.85, n) * 0.62); c.lerp(GRASA, paso(0.50, 0.80, ruido(x * 4 + 21, y * 4, z * 4 + 5)) * 0.40);
    c.lerp(ROSA, 0.45 * paso(0.10, 0.0, Math.abs(Math.hypot(x - 0.05, az - 0.20) - 0.13)) * paso(-0.05, 0.12, y)); // pliegue pechuga-muslo
    const pata = paso(0.52, 0.64, x) * paso(0.10, 0.18, y); c.lerp(CARNE, pata * (0.55 + 0.35 * n2)); c.lerp(HUESO, paso(0.655, 0.70, x) * paso(0.12, 0.18, y));
    c.lerp(CARNE, paso(-0.52, -0.64, x) * 0.75); const h = elip(x, y, z, 0.53, 0.0, 0, 0.17, 0.085, 0.105); c.lerp(HONDO, paso(0.02, -0.004, h) * 0.95); c.multiplyScalar(0.94 + 0.10 * n2);
    col.set([c.r, c.g, c.b], i * 3); poro[i] = (1 - paso(0.56, 0.64, x)) * (1 - paso(0.03, 0.0, h)) * (1 - paso(-0.55, -0.62, x)) * (0.45 + 0.75 * ruido(x * 3, y * 3, z * 3 + 9));
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aPoro', new THREE.BufferAttribute(poro, 1));
  const m = new THREE.Mesh(geo, pielCruda()); m.castShadow = true; m.receiveShadow = true; const grupo = new THREE.Group(); grupo.add(m); grupo.scale.setScalar(escala);
  /** Rayo del mundo contra la piel: { punto, normal } en el mundo, o null si no la toca. */
  const tocar = (desde, hacia) => {
    grupo.updateWorldMatrix(true, false); const a = grupo.worldToLocal(desde.clone()); const d = grupo.worldToLocal(desde.clone().add(hacia)).sub(a).normalize(); const q = a.clone(); for (let i = 0; i < 220; i += 1) { const s = campoPollo(q.x, q.y, q.z); if (s < 0.0008) { const n = normalDe(campoPollo, q.x, q.y, q.z); return { local: q.clone(), normalLocal: n, punto: grupo.localToWorld(q.clone()), normal: n.clone().transformDirection(grupo.matrixWorld) }; } q.addScaledVector(d, Math.max(0.002, s * 0.8)); if (q.length() > 40) break; } return null;
  };
  /** Camino de un hilo de agua: baja pegado a la piel desde un punto local. `rumbo`: empuje lateral local. */
  const escurrir = (local, abajo, rumbo, pasos = 34, h = 0.028) => { const q = local.clone(); const pts = [q.clone()]; for (let i = 0; i < pasos; i += 1) { const n = normalDe(campoPollo, q.x, q.y, q.z); if (n.dot(abajo) > 0.55 && i > 6) break; const v = abajo.clone().addScaledVector(rumbo, Math.max(0, 1 - i / 12) * 1.6); v.addScaledVector(n, -v.dot(n)); if (v.length() < 0.05) break; q.addScaledVector(v.normalize(), h); const d = campoPollo(q.x, q.y, q.z); q.addScaledVector(normalDe(campoPollo, q.x, q.y, q.z), -d); pts.push(q.clone()); } return pts; };
  return { grupo, malla: m, tocar, escurrir, campo: campoPollo };
}
