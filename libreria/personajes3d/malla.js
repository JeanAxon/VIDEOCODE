// Piezas básicas de modelado: material mate, cajas redondeadas y tubos que se pueden volver a posar.
import * as THREE from 'three';
import { normales } from './caida.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const aV3 = (p) => (p?.isVector3 ? p.clone() : V3(...p));
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
export const paso = (t, a, b) => suave((t - a) / (b - a));
export const mez = (a, b, k) => a + (b - a) * k;
export const gauss = (d, s) => Math.exp(-((d / s) ** 2));

/** Ruido fijo para dar grano a telas y paredes (sin azar). */
const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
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
/** Tubo continuo con puntas redondas (`tapa` < 1 las aplana, o [inicio, fin]: puños y dobladillos). negativa = extremo hueco). `.poner(puntos, radios, relieve)` lo vuelve a posar sin cambiar la malla; `relieve(u, dir)` suma metros al radio (arrugas) y `alLargo` reparte la textura por metros. */
export function crearTubo(mat, { seg = 36, lados = 22, tapa = 1, alLargo = false } = {}) {
  const anillos = seg + 1 + TAPA * 2; const ancho = lados + 1; const total = anillos * ancho;
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(total * 3); const nor = new Float32Array(total * 3); const uv = new Float32Array(total * 2); const ind = [];
  for (let i = 0; i < anillos - 1; i += 1) for (let j = 0; j < lados; j += 1) { const a = i * ancho + j; const b = a + ancho; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  m.poner = (puntos, radios, relieve = null) => {
    if (globalThis.RELOJ_TELA?.repaso != null) return m; // repaso del plano para las telas (caida.js): no se dibuja
    const c = new THREE.CatmullRomCurve3(puntos.map(aV3), false, 'centripetal'); const P = []; const T = [];
    for (let i = 0; i <= seg; i += 1) { P.push(c.getPoint(i / seg)); T.push(c.getTangent(i / seg)); }
    let N = m.lado0 ? m.lado0.clone() : Math.abs(T[0].y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0); /* lado0: de dónde arranca la vuelta; fijo, un dibujo pintado no gira al doblar la pierna */ N.addScaledVector(T[0], -N.dot(T[0])).normalize();
    const R = (u) => { const k = u * (radios.length - 1); const a = Math.min(radios.length - 2, Math.floor(k)); return mez(radios[a], radios[a + 1], suave(k - a) * 0.5 + (k - a) * 0.5); };
    m.eje = P; m.radios = P.map((_, k) => R(k / seg));
    const largos = [0]; for (let i = 1; i <= seg; i += 1) largos.push(largos[i - 1] + P[i].distanceTo(P[i - 1])); const uDe = (i) => (alLargo ? largos[i] / largos[seg] : i / seg);
    let f = 0; const anillo = (o, t, r, nT, rN, u) => {
      const B = t.clone().cross(N);
      for (let j = 0; j <= lados; j += 1) { const a = (j / lados) * Math.PI * 2; const dx = N.x * Math.cos(a) + B.x * Math.sin(a); const dy = N.y * Math.cos(a) + B.y * Math.sin(a); const dz = N.z * Math.cos(a) + B.z * Math.sin(a); const q = f * ancho + j; const rr = relieve && rN === 1 && nT === 0 ? r + relieve(u, { x: dx, y: dy, z: dz }) : r; pos[q * 3] = o.x + dx * rr; pos[q * 3 + 1] = o.y + dy * rr; pos[q * 3 + 2] = o.z + dz * rr; nor[q * 3] = dx * rN + t.x * nT; nor[q * 3 + 1] = dy * rN + t.y * nT; nor[q * 3 + 2] = dz * rN + t.z * nT; uv[q * 2] = alLargo ? uDe(Math.round(u * seg)) : u; uv[q * 2 + 1] = j / lados; }
      f += 1;
    };
    const r0 = radios[0]; const r1 = radios[radios.length - 1];
    for (let k = 0; k < TAPA; k += 1) { const a = (k / TAPA) * Math.PI / 2; anillo(P[0].clone().addScaledVector(T[0], -r0 * (tapa[0] ?? tapa) * Math.cos(a)), T[0], Math.max(1e-4, r0 * Math.sin(a)), -Math.cos(a), Math.sin(a), 0); }
    for (let i = 0; i <= seg; i += 1) { if (i) { N.addScaledVector(T[i], -N.dot(T[i])).normalize(); } anillo(P[i], T[i], R(i / seg), 0, 1, i / seg); }
    for (let k = 1; k <= TAPA; k += 1) { const a = (k / TAPA) * Math.PI / 2; anillo(P[seg].clone().addScaledVector(T[seg], r1 * (tapa[1] ?? tapa) * Math.sin(a)), T[seg], Math.max(1e-4, r1 * Math.cos(a)), Math.sin(a), Math.cos(a), 1); }
    if (relieve) { normales(geo); for (let i = 0; i < anillos; i += 1) { const a = i * ancho * 3; const b = a + lados * 3; const v = V3(nor[a] + nor[b], nor[a + 1] + nor[b + 1], nor[a + 2] + nor[b + 2]).normalize(); for (const k of [a, b]) { nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z; } } }
    for (const k of ['position', 'normal', 'uv']) geo.attributes[k].needsUpdate = true; geo.computeBoundingSphere(); return m;
  };
  return m;
}
export const tubo = (puntos, radios, mat, seg = 36, lados = 20) => crearTubo(mat, { seg, lados }).poner(puntos, radios);

/** Textura pintada con lienzo 2D. */
export function lienzo(ancho, alto, pintar) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto; pintar(c.getContext('2d'), ancho, alto);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repintar = (fn) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ancho, alto); fn(g, ancho, alto); t.needsUpdate = true; }; return t;
}
