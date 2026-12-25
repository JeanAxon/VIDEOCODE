// Escultor: volúmenes que se funden entre sí (distancias) y su malla suave. Todo en centímetros y sin azar.
import * as THREE from 'three';

export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mez = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
export const paso = (a, b, x) => suave((x - a) / (b - a));

/** Unión y resta con transición blanda de ancho k. */
export const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
export const resta = (a, b, k) => -une(-a, b, k);
export const elipsoide = (x, y, z, c, r) => {
  const a = (x - c[0]) / r[0]; const b = (y - c[1]) / r[1]; const d = (z - c[2]) / r[2];
  const k0 = Math.sqrt(a * a + b * b + d * d); if (k0 < 1e-6) return -Math.min(...r);
  const k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return (k0 * (k0 - 1)) / k1;
};
/** Cápsula de radio variable entre dos puntos [x, y, z, r]. */
export const capsula = (x, y, z, a, b) => {
  const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const px = x - a[0]; const py = y - a[1]; const pz = z - a[2];
  const h = lim((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)); const dx = px - bx * h; const dy = py - by * h; const dz = pz - bz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - mez(a[3], b[3], h);
};
/** Curva suave por puntos de cualquier dimensión, muestreada en n tramos. */
export function curva(puntos, n) {
  const N = puntos.length - 1; const r = []; const D = puntos[0].length;
  for (let i = 0; i <= n; i += 1) {
    const u = (i / n) * N; const k = Math.min(N - 1, Math.floor(u)); const t = u - k; const p = [k - 1, k, k + 1, k + 2].map((q) => puntos[Math.max(0, Math.min(N, q))]); const s = [];
    for (let d = 0; d < D; d += 1) s.push(0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t * t * t));
    r.push(s);
  }
  return r;
}
export const cordon = (x, y, z, pts) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i += 1) d = Math.min(d, capsula(x, y, z, pts[i], pts[i + 1])); return d; };

/** Malla suave de un volumen f(x,y,z) dentro de la caja. `color(p, n, sombra)` pinta cada punto; la sombra de los huecos ya va calculada. */
export function malla(f, min, max, paso3, color, { hueco = 0.9 } = {}) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / paso3) + 1); const [nx, ny, nz] = n; const v = new Float32Array(nx * ny * nz);
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += 1) for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) v[id(i, j, k)] = f(min[0] + i * paso3, min[1] + j * paso3, min[2] + k * paso3);
  const celda = new Int32Array(nx * ny * nz).fill(-1); const pos = []; const ind = [];
  const ARI = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    const c = []; let m = 0; for (let q = 0; q < 8; q += 1) { const w = v[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; c.push(w); if (w < 0) m += 1; } if (!m || m === 8) continue;
    let x = 0; let y = 0; let z = 0; let s = 0;
    for (const [a, b] of ARI) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); x += mez(a & 1, b & 1, t); y += mez((a >> 1) & 1, (b >> 1) & 1, t); z += mez(a >> 2, b >> 2, t); s += 1; }
    celda[id(i, j, k)] = pos.length / 3; pos.push(min[0] + (i + x / s) * paso3, min[1] + (j + y / s) * paso3, min[2] + (k + z / s) * paso3);
  }
  const cara = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) ind.push(a, c, b, a, d, c); else ind.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) {
    const o = v[id(i, j, k)] < 0;
    if (o !== (v[id(i + 1, j, k)] < 0)) cara(celda[id(i, j - 1, k - 1)], celda[id(i, j, k - 1)], celda[id(i, j, k)], celda[id(i, j - 1, k)], !o);
    if (o !== (v[id(i, j + 1, k)] < 0)) cara(celda[id(i - 1, j, k - 1)], celda[id(i - 1, j, k)], celda[id(i, j, k)], celda[id(i, j, k - 1)], !o);
    if (o !== (v[id(i, j, k + 1)] < 0)) cara(celda[id(i - 1, j - 1, k)], celda[id(i, j - 1, k)], celda[id(i, j, k)], celda[id(i - 1, j, k)], !o);
  }
  const nor = new Float32Array(pos.length); const luz = new Float32Array(pos.length / 3); const col = new Float32Array(pos.length); const e = Math.max(0.02, paso3 * 0.45); const C = new THREE.Color();
  for (let q = 0; q < pos.length; q += 3) {
    const x = pos[q]; const y = pos[q + 1]; const z = pos[q + 2];
    let a = f(x + e, y, z) - f(x - e, y, z); let b = f(x, y + e, z) - f(x, y - e, z); let c = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; nor.set([a, b, c], q);
    let oc = 0; for (let s = 1; s <= 5; s += 1) { const h = (hueco * s) / 5; oc += Math.max(0, h - f(x + a * h, y + b * h, z + c * h)) / h / (1 + s * 0.25); }
    luz[q / 3] = lim(1 - oc * 0.36); color(C, [x, y, z], [a, b, c], luz[q / 3]); col.set([C.r, C.g, C.b], q);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ind); g.userData.luz = luz; return g;
}
/** La misma malla con otro color (otra edad), sin volver a esculpirla. */
export function repintar(geo, color) {
  const g = geo.clone(); const p = g.attributes.position; const n = g.attributes.normal; const c = new Float32Array(p.count * 3); const C = new THREE.Color();
  for (let i = 0; i < p.count; i += 1) { color(C, [p.getX(i), p.getY(i), p.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], geo.userData.luz[i]); c.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}

/** Piel: color por punto, poro fino en la luz y un borde cálido donde la luz la atraviesa. */
export function piel({ poro = 0.05, rugosa = 0.52 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rugosa, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffb99a'), specularIntensity: 0.6 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vLoc;
float az(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.23,37.72)))*43758.55); }
float ru(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z); }
const mat3 GI=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
float poros(vec3 p){ return ru(GI*p*4.3)*.62+ru(GI*GI*p*10.7)*.38; }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .93 + .14*ru(vLoc*1.7) ;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float e=.03; float b=poros(vLoc); vec3 gr=vec3(poros(vLoc+vec3(e,0,0))-b,poros(vLoc+vec3(0,e,0))-b,poros(vLoc+vec3(0,0,e))-b)/e; normal = normalize(normal - ${poro.toFixed(3)}*(viewMatrix*vec4(gr,0.)).xyz); }`);
  };
  return m;
}
