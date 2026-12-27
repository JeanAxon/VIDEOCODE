// Primitivas de modelado 3D deterministas: materiales, cajas redondeadas, tubos posables, lienzos y uniones suaves.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const aV3 = (p) => (p?.isVector3 ? p.clone() : V3(...p));
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
export const paso = (t, a, b) => suave((t - a) / (b - a));
export const mez = (a, b, k) => a + (b - a) * k;
export const gauss = (d, s) => Math.exp(-((d / s) ** 2));

/** Ruido fijo para dar grano a telas y paredes (sin azar en tiempo de ejecución). */
export const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const granos = {};
export function grano(tipo = 'tela', rx = 6, ry = 6) {
  if (!granos[tipo]) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y += 1) for (let x = 0; x < 256; x += 1) {
      const n = azar(x + y * 256); let v;
      if (tipo === 'tela') v = 128 + 60 * Math.sin(x * Math.PI / 4) * Math.sin(y * Math.PI / 4) + 40 * (n - 0.5);
      else if (tipo === 'madera') v = 140 + 45 * Math.sin((y + 9 * Math.sin(x / 41)) * 0.29) + 26 * Math.sin((y + 5 * Math.sin(x / 23)) * 1.27) + 24 * (n - 0.5);
      else if (tipo === 'punto') { const u = ((x % 32) / 32) * 2 - 1; const w = (((y + 13 * (1 - Math.abs(u))) % 32) + 32) % 32 / 32; v = 120 + 110 * Math.sqrt(Math.max(0, 1 - (2 * w - 1) ** 2)) * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.abs(u) * 0.94 + 0.09))) + 14 * (n - 0.5); }
      else v = 128 + 70 * (n - 0.5);
      const k = (x + y * 256) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); granos[tipo] = c;
  }
  const t = new THREE.CanvasTexture(granos[tipo]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}

export const mate = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, ...o });
/** Piel cálida lisa con sheen subsuperficial sutil. */
export const pielSSS = (color = '#de946d', o = {}) => mate(color, {
  roughness: 0.52,
  metalness: 0,
  sheen: 0.34,
  sheenRoughness: 0.62,
  sheenColor: new THREE.Color('#ff845f'),
  clearcoat: 0.06,
  clearcoatRoughness: 0.65,
  ...o,
});
export const paño = (color, o = {}) => mate(color, { roughness: 0.88, bumpMap: grano('tela', o.rx || 10, o.ry || 10), bumpScale: 0.6, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5), ...Object.fromEntries(Object.entries(o).filter(([k]) => !/^r[xy]$/.test(k))) });
/** Lana tejida: columnas de puntos en V. `giro` acuesta el dibujo para tubos (en ellos la u va a lo largo). */
export const tejido = (color, { rx = 8, ry = 4, giro = false } = {}) => { const t = (srgb) => { const q = grano('punto', rx, ry); if (giro) q.rotation = Math.PI / 2; q.anisotropy = 8; if (srgb) q.colorSpace = THREE.SRGBColorSpace; return q; }; return mate(new THREE.Color(color).multiplyScalar(1.25), { roughness: 0.95, map: t(true), bumpMap: t(), bumpScale: 1.8, sheen: 0.4, sheenRoughness: 0.7, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5) }); };
export const madera = (color, rx = 1, ry = 2) => mate(color, { roughness: 0.5, map: tinteMadera(color), bumpMap: grano('madera', rx, ry), bumpScale: 0.8, color: '#ffffff' });
const maderas = {};
function tinteMadera(color) {
  if (maderas[color]) return maderas[color];
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i += 1) { g.strokeStyle = i % 3 ? 'rgba(60,28,10,.10)' : 'rgba(255,220,170,.10)'; g.lineWidth = 1 + 4 * azar(i); g.beginPath(); const y = 512 * azar(i + 40); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + 9 * Math.sin(x / 70 + i)); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; maderas[color] = t; return t;
}
export const metal = () => new THREE.MeshStandardMaterial({ color: '#c9d3d8', roughness: 0.25, metalness: 0.9 });

export function malla(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
export const caja = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.03) => malla(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z);
export const bola = (r, mat, x = 0, y = 0, z = 0, ex = 1, ey = 1, ez = 1) => { const m = malla(new THREE.SphereGeometry(r, 36, 26), mat, x, y, z); m.scale.set(ex, ey, ez); return m; };
export const cilindro = (r1, r2, h, mat, x = 0, y = 0, z = 0) => malla(new THREE.CylinderGeometry(r1, r2, h, 40), mat, x, y, z);

const TAPA = 6;
/** Tubo continuo con puntas redondas (`tapa`/`punta` < 1 las aplana, o [inicio, fin]: puños y dobladillos; negativa = extremo hueco). `.poner(puntos, radios, relieve)` lo vuelve a posar sin cambiar la malla. */
export function crearTubo(mat, { seg = 36, lados = 22, tapa = undefined, punta = 1, alLargo = false } = {}) {
  const tEff = tapa !== undefined ? tapa : punta;
  const anillos = seg + 1 + TAPA * 2; const ancho = lados + 1; const total = anillos * ancho;
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(total * 3); const nor = new Float32Array(total * 3); const uv = new Float32Array(total * 2); const ind = [];
  for (let i = 0; i < anillos - 1; i += 1) for (let j = 0; j < lados; j += 1) { const a = i * ancho + j; const b = a + ancho; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.cols = ancho;
  m.poner = (puntos, radios, relieve = null) => {
    const c = new THREE.CatmullRomCurve3(puntos.map(aV3), false, 'centripetal'); const P = []; const T = [];
    for (let i = 0; i <= seg; i += 1) { P.push(c.getPoint(i / seg)); T.push(c.getTangent(i / seg)); }
    let N = Math.abs(T[0].y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0); N.addScaledVector(T[0], -N.dot(T[0])).normalize();
    const R = (u) => { const k = u * (radios.length - 1); const a = Math.min(radios.length - 2, Math.floor(k)); return mez(radios[a], radios[a + 1], suave(k - a) * 0.5 + (k - a) * 0.5); };
    m.eje = P; m.radios = P.map((_, i) => R(i / seg));
    const largos = [0]; for (let i = 1; i <= seg; i += 1) largos.push(largos[i - 1] + P[i].distanceTo(P[i - 1])); const uDe = (i) => (alLargo ? largos[i] / Math.max(1e-9, largos[seg]) : i / seg);
    let f = 0; const anillo = (o, t, r, nT, rN, u) => {
      const B = t.clone().cross(N);
      for (let j = 0; j <= lados; j += 1) { const a = (j / lados) * Math.PI * 2; const dx = N.x * Math.cos(a) + B.x * Math.sin(a); const dy = N.y * Math.cos(a) + B.y * Math.sin(a); const dz = N.z * Math.cos(a) + B.z * Math.sin(a); const q = f * ancho + j; const rr = relieve && rN === 1 && nT === 0 ? r + relieve(u, { x: dx, y: dy, z: dz }) : r; pos[q * 3] = o.x + dx * rr; pos[q * 3 + 1] = o.y + dy * rr; pos[q * 3 + 2] = o.z + dz * rr; nor[q * 3] = dx * rN + t.x * nT; nor[q * 3 + 1] = dy * rN + t.y * nT; nor[q * 3 + 2] = dz * rN + t.z * nT; uv[q * 2] = alLargo ? uDe(Math.round(u * seg)) : u; uv[q * 2 + 1] = j / lados; }
      f += 1;
    };
    const r0 = radios[0]; const r1 = radios[radios.length - 1];
    for (let k = 0; k < TAPA; k += 1) { const a = (k / TAPA) * Math.PI / 2; anillo(P[0].clone().addScaledVector(T[0], -r0 * (tEff[0] ?? tEff) * Math.cos(a)), T[0], Math.max(1e-4, r0 * Math.sin(a)), -Math.cos(a), Math.sin(a), 0); }
    for (let i = 0; i <= seg; i += 1) { if (i) { N.addScaledVector(T[i], -N.dot(T[i])).normalize(); } anillo(P[i], T[i], R(i / seg), 0, 1, i / seg); }
    for (let k = 1; k <= TAPA; k += 1) { const a = (k / TAPA) * Math.PI / 2; anillo(P[seg].clone().addScaledVector(T[seg], r1 * (tEff[1] ?? tEff) * Math.sin(a)), T[seg], Math.max(1e-4, r1 * Math.cos(a)), Math.sin(a), Math.cos(a), 1); }
    if (relieve) { geo.computeVertexNormals(); for (let i = 0; i < anillos; i += 1) { const a = i * ancho * 3; const b = a + lados * 3; const v = V3(nor[a] + nor[b], nor[a + 1] + nor[b + 1], nor[a + 2] + nor[b + 2]).normalize(); for (const k of [a, b]) { nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z; } } }
    for (const k of ['position', 'normal', 'uv']) geo.attributes[k].needsUpdate = true; geo.computeBoundingSphere(); return m;
  };
  return m;
}
export const tubo = (puntos, radios, mat, seg = 36, lados = 20) => crearTubo(mat, { seg, lados }).poner(puntos, radios);

/** Textura pintada con lienzo 2D y método `.repintar(fn)`. */
export function lienzo(ancho, alto, pintar, { lineal = false } = {}) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto; pintar(c.getContext('2d'), ancho, alto);
  const t = new THREE.CanvasTexture(c); if (!lineal) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.repintar = (fn) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ancho, alto); fn(g, ancho, alto); t.needsUpdate = true; };
  return t;
}

/** Sombra suave de contacto (plano circular apoyado sobre una superficie). */
export function sombraApoyo(radio = 0.25, opacidad = 0.55) {
  const tex = lienzo(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    f.addColorStop(0, `rgba(18, 14, 22, ${opacidad})`);
    f.addColorStop(0.55, `rgba(18, 14, 22, ${opacidad * 0.42})`);
    f.addColorStop(1, 'rgba(18, 14, 22, 0)');
    g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}

/** Distancia a una cadena de esferas unidas (eje y radios). Deja en `g` hacia dónde se aleja. */
export function distCadena(eje, radios, x, y, z, g) {
  let mejor = 1e9;
  for (let i = 0; i < eje.length - 1; i += 1) {
    const a = eje[i]; const b = eje[i + 1]; const bx = b.x - a.x; const by = b.y - a.y; const bz = b.z - a.z; const h = lim(((x - a.x) * bx + (y - a.y) * by + (z - a.z) * bz) / (bx * bx + by * by + bz * bz + 1e-12));
    const dx = x - a.x - bx * h; const dy = y - a.y - by * h; const dz = z - a.z - bz * h; const r = mez(radios[i], radios[i + 1], h); const tope = mejor + r + 1e-7; if (tope > 0 && dx * dx + dy * dy + dz * dz > tope * tope) continue; const l = Math.hypot(dx, dy, dz) + 1e-9; const d = l - r; if (d < mejor) { mejor = d; g[0] = dx / l; g[1] = dy / l; g[2] = dz / l; }
  }
  return mejor;
}
const gA = [0, 0, 0]; const gB = [0, 0, 0]; const gC = [0, 0, 0];
/** Lleva un vértice a la piel común de dos volúmenes, así la unión no deja junta. */
export function fundir(P0, N0, P, N, q, propia, otra, ancho) {
  let x = P0[q]; let y = P0[q + 1]; let z = P0[q + 2]; const k0 = ancho(x, y, z); const b0 = otra(x, y, z, gB); P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = N0[q]; N[q + 1] = N0[q + 1]; N[q + 2] = N0[q + 2]; if (b0 >= k0 || b0 < -1.6 * k0) return;
  const a0 = propia(x, y, z, gC); let w = 0; let a = 0; let b = b0;
  for (let i = 0; i < 30; i += 1) {
    if (i) { a = propia(x, y, z, gA) - a0; b = otra(x, y, z, gB); } else { gA[0] = gC[0]; gA[1] = gC[1]; gA[2] = gC[2]; }
    const k = ancho(x, y, z); const h = Math.max(k - Math.abs(a - b), 0) / k; const f = Math.min(a, b) - h * h * k * 0.25; w = a < b ? h / 2 : 1 - h / 2; let gx = gA[0] * (1 - w) + gB[0] * w; let gy = gA[1] * (1 - w) + gB[1] * w; let gz = gA[2] * (1 - w) + gB[2] * w; const l = Math.max(0.35, Math.hypot(gx, gy, gz)); if (Math.abs(f) < 3e-5) break; const e = (-f * 0.9) / l; gx *= e / l; gy *= e / l; gz *= e / l; x += gx; y += gy; z += gz;
  }
  const X = (N0[q] + gA[0] - gC[0]) * (1 - w) + gB[0] * w; const Y = (N0[q + 1] + gA[1] - gC[1]) * (1 - w) + gB[1] * w; const Z = (N0[q + 2] + gA[2] - gC[2]) * (1 - w) + gB[2] * w; const l = Math.hypot(X, Y, Z) || 1;
  P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = X / l; N[q + 1] = Y / l; N[q + 2] = Z / l;
}
/** Alisa lo que movió `fundir` en una malla de anillos (filas × cols, cerrada en cols). */
export function alisarUnion(P0, P, N, filas, cols, { doble = false, veces = 5, minimo = 0.0015 } = {}) {
  const c = doble ? cols - 1 : cols; const toca = []; for (let i = 1; i < filas - 1; i += 1) for (let j = 0; j < c; j += 1) { const q = (i * cols + j) * 3; if (Math.hypot(P[q] - P0[q], P[q + 1] - P0[q + 1], P[q + 2] - P0[q + 2]) > minimo) toca.push(i * cols + j, (i - 1) * cols + j, (i + 1) * cols + j, i * cols + ((j + 1) % c), i * cols + ((j + c - 1) % c)); }
  for (let v = 0; v < veces; v += 1) { const n = new Float32Array((toca.length / 5) * 6); for (let k = 0; k < toca.length; k += 5) for (let e = 0; e < 3; e += 1) { const m = (A) => 0.4 * A[toca[k] * 3 + e] + 0.15 * (A[toca[k + 1] * 3 + e] + A[toca[k + 2] * 3 + e] + A[toca[k + 3] * 3 + e] + A[toca[k + 4] * 3 + e]); const o = (k / 5) * 6 + e; n[o] = m(P); n[o + 3] = m(N); } for (let k = 0; k < toca.length; k += 5) for (let e = 0; e < 3; e += 1) { const o = (k / 5) * 6 + e; P[toca[k] * 3 + e] = n[o]; N[toca[k] * 3 + e] = n[o + 3]; } }
  if (doble) for (let i = 0; i < filas; i += 1) for (let e = 0; e < 3; e += 1) { P[(i * cols + c) * 3 + e] = P[i * cols * 3 + e]; N[(i * cols + c) * 3 + e] = N[i * cols * 3 + e]; }
}
/** Solo el sombreado: donde dos volúmenes se cruzan, comparten la normal y no se ve la junta. */
export function empalmarNormal(N, q, d, g, k) { if (Math.abs(d) >= k) return; const h = 1 - Math.abs(d) / k; const w = d > 0 ? h / 2 : 1 - h / 2; const X = N[q] * (1 - w) + g[0] * w; const Y = N[q + 1] * (1 - w) + g[1] * w; const Z = N[q + 2] * (1 - w) + g[2] * w; const l = Math.hypot(X, Y, Z) || 1; N[q] = X / l; N[q + 1] = Y / l; N[q + 2] = Z / l; }
