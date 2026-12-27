// Ayudas comunes de los objetos del video: cajas, tornos, tubos y perfiles.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { M, lienzo } from './cocina_casa.js';
export { M, lienzo };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const al = (i, s = 2.3) => { const v = Math.sin(i * 12.9898 + s) * 43758.5453; return v - Math.floor(v); };
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mez = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
export const sombra = (m) => { m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return m; };
export const poner = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const caja = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.012) => sombra(poner(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat), x, y, z));
export const bola = (r, mat, x = 0, y = 0, z = 0, s = [1, 1, 1]) => { const m = sombra(poner(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat), x, y, z)); m.scale.set(...s); return m; };
export const torno = (p, mat, n = 80, fi = 0, arco = Math.PI * 2, pts = 90) => sombra(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(pts), n, fi, arco), mat));
export const tubo = (p, r, mat, n = 60, k = 16, cerrado = false) => sombra(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => V(...q)), cerrado, 'centripetal'), n, r, k, cerrado), mat));
/** Rectángulo redondeado como forma plana (centro cx, cy). */
export const forma = (w, h, r, cx = 0, cy = 0, F = THREE.Shape) => { const s = new F(); const a = cx - w / 2; const b = cy - h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2); s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; };
/** Volumen continuo a lo largo de Z: secciones [z, x, y, ancho, grueso]. */
export function perfil(sec, mat, { N = 32, exp = 2.4, pasos = 60 } = {}) {
  const c = [0, 1, 2, 3, 4].map((j) => (u) => { const f = u * (sec.length - 1); const i = Math.min(sec.length - 2, Math.floor(f)); const k = f - i; const p = (q) => sec[lim(q, 0, sec.length - 1)][j]; const [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return b + 0.5 * k * (d - a + k * (2 * a - 5 * b + 4 * d - e + k * (3 * (b - d) + e - a))); });
  const pos = []; const ind = [];
  for (let j = 0; j <= pasos; j += 1) { const u = j / pasos; const [z, x, y, w, h] = c.map((f) => f(u)); for (let i = 0; i < N; i += 1) { const a = (i / N) * Math.PI * 2; const p = (v) => Math.sign(v) * Math.abs(v) ** (2 / exp); pos.push(x + (Math.max(0.0004, w) / 2) * p(Math.cos(a)), y + (Math.max(0.0004, h) / 2) * p(Math.sin(a)), z); } }
  for (let j = 0; j < pasos; j += 1) for (let i = 0; i < N; i += 1) { const a = j * N + i; const b = j * N + ((i + 1) % N); ind.push(a, b, a + N, b, b + N, a + N); }
  for (const [j, s] of [[0, 1], [pasos, -1]]) { const k = pos.length / 3; const [z, x, y] = c.map((f) => f(j / pasos)); pos.push(x, y, z); for (let i = 0; i < N; i += 1) { const a = j * N + i; const b = j * N + ((i + 1) % N); if (s > 0) ind.push(k, b, a); else ind.push(k, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); mat.side = THREE.DoubleSide; return sombra(new THREE.Mesh(g, mat));
}
/** Vidrio: casi invisible de frente y claro en los cantos. */
export function matVidrio(color = '#e8f6f8', min = 0.08, max = 0.62) { const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, clearcoat: 1, transparent: true, depthWrite: false, envMapIntensity: 1.6 }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `diffuseColor.a = mix(${min.toFixed(2)}, ${max.toFixed(2)}, pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.)); diffuseColor.a = min(1., diffuseColor.a + .6 * smoothstep(.9, 1.6, max(outgoingLight.r, outgoingLight.g)));\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => `vidrio${min}_${max}`; return m; }
