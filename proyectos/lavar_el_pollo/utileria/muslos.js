// Muslos de pollo crudos en charola de peltre: hueso con su perilla, piel rosada con grasa y jugo, y la carne del corte.
// Rasgos: perilla blanca del hueso, bulto que se afina, piel rosada y mojada.
import * as THREE from 'three';
import { mallar, pielCruda, ruido, elip, cono, smin, paso } from './pollo_crudo.js';
const C = (h) => new THREE.Color(h);
/** Un muslo: +X el hueso, −X el corte, +Y hacia arriba; mide 1 de largo. */
const campo = (f) => (x, y, z) => {
  let d = elip(x, y, z, -0.17, 0, 0, 0.29, 0.165 + 0.012 * f, 0.205); d = smin(d, elip(x, y, z, -0.27, -0.015, 0.05 * f, 0.17, 0.150, 0.185), 0.10);
  d = smin(d, cono(x, y, z, [-0.02, 0.0, 0], [0.265, 0.018, 0.012 * f], 0.142, 0.060), 0.11); d = smin(d, elip(x, y, z, 0.275, 0.018, 0.012 * f, 0.030, 0.064, 0.064), 0.030); // la piel se arremanga al acabar
  d += 0.010 * (ruido(x * 7 + f * 9, y * 7, z * 7) - 0.5) + 0.006 * Math.sin(x * 26 + z * 9 + f * 2) * paso(0.10, 0.24, x);
  const h = 0.016 * f; let b = cono(x, y, z, [0.22, 0.018, h], [0.40, 0.030, h], 0.030, 0.029); b = smin(b, Math.min(Math.hypot((x - 0.430) * 1.05, y - 0.036, z - h - 0.030) - 0.042, Math.hypot((x - 0.424) * 1.05, y - 0.030, z - h + 0.030) - 0.040), 0.030); return smin(d, b, 0.012);
};
const guardada = {};
function geometria(f) {
  if (guardada[f]) return guardada[f]; const F = campo(f); const g = mallar(F, [-0.52, -0.24, -0.29], [0.50, 0.24, 0.29], 0.0092); const p = g.attributes.position; const col = new Float32Array(p.count * 3); const poro = new Float32Array(p.count); const c = C('#fff'); const PIEL = C('#f3bfb2'); const ROSA = C('#e58380'); const GRASA = C('#f4dcae'); const CARNE = C('#c64a4b'); const HUESO = C('#f6eadf');
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const n = ruido(x * 7 + f * 5, y * 7, z * 7); const n2 = ruido(x * 21, y * 21 + 3, z * 21); c.copy(PIEL).lerp(ROSA, paso(0.36, 0.78, n) * 0.72).lerp(GRASA, paso(0.55, 0.80, ruido(x * 6 + 21, y * 6, z * 6 + f)) * 0.50); const corte = paso(-0.385, -0.420, x + 0.022 * (n - 0.5)); c.lerp(GRASA, paso(-0.36, -0.39, x) * (1 - corte) * 0.8); c.lerp(CARNE, corte * (0.80 + 0.2 * n2)); c.lerp(CARNE, paso(0.262, 0.298, x) * 0.82); c.lerp(HUESO, paso(0.312, 0.342, x + 0.016 * (n2 - 0.5))); c.lerp(C('#e2a09a'), paso(0.40, 0.45, x) * 0.28 * n); c.multiplyScalar(0.94 + 0.10 * n2); col.set([c.r, c.g, c.b], i * 3); poro[i] = (1 - paso(0.22, 0.28, x)) * (1 - corte) * (0.45 + 0.7 * ruido(x * 5, y * 5, z * 5 + 9)); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aPoro', new THREE.BufferAttribute(poro, 1)); guardada[f] = g; return g;
}
let piel = null; const material = () => { if (!piel) { piel = pielCruda({ grano: 62, relieve: 0.042 }); piel.roughness = 0.34; piel.clearcoatRoughness = 0.08; } return piel; };
/** Un muslo suelto. `largo` en metros de escena; `forma` 0, 1 o −1 (para que no salgan iguales). */
export function crearMuslo({ largo = 0.36, forma = 0 } = {}) { const m = new THREE.Mesh(geometria(forma), material()); m.scale.setScalar(largo); m.castShadow = m.receiveShadow = true; return m; }
/** Charola de peltre blanca con filo azul. `w`×`d` por fuera; el fondo queda en y = 0,008. */
export function crearCharola({ w = 0.74, d = 0.50, alto = 0.070 } = {}) {
  const N = 120; const R = (a, b, y) => Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2; const c = Math.cos(t); const s = Math.sin(t); const k = (Math.abs(c) ** 6 + Math.abs(s) ** 6) ** (-1 / 6); return [(a / 2) * c * k, y, (b / 2) * s * k]; }); const aros = [R(0.01, 0.01, 0.008), R(w * 0.80, d * 0.74, 0.008), R(w * 0.86, d * 0.81, 0.014), R(w * 0.905, d * 0.87, alto * 0.75), R(w * 0.925, d * 0.895, alto), R(w * 0.985, d * 0.98, alto + 0.004), R(w, d, alto), R(w * 0.985, d * 0.98, alto - 0.006), R(w * 0.93, d * 0.90, alto - 0.007), R(w * 0.87, d * 0.82, 0.003), R(w * 0.80, d * 0.74, 0), R(0.01, 0.01, 0)]; const pos = []; const col = []; const ind = []; const B = C('#fbfaf4'); const A = C('#2456a6');
  aros.forEach((r, j) => r.forEach((q) => { pos.push(...q); const c = j >= 5 && j <= 7 ? A : B; col.push(c.r, c.g, c.b); })); for (let j = 0; j < aros.length - 1; j += 1) for (let i = 0; i < N; i += 1) { const a = j * N + i; const b = j * N + ((i + 1) % N); ind.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ind); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.08, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
/** Cinco muslos en su charola, con jugo rosado al fondo. `piezas`: las mallas (para apoyar bacterias con un rayo). */
export function crearMuslos({ escala = 1 } = {}) {
  const grupo = new THREE.Group(); grupo.scale.setScalar(escala); grupo.add(crearCharola()); const L = 0.335; const piezas = [[-0.185, 0.064, -0.080, 0.45, 0.10, 0], [0.020, 0.062, -0.095, 0.62, -0.12, 1], [0.175, 0.064, -0.020, 0.95, 0.08, -1], [-0.150, 0.066, 0.090, 0.16, -0.06, 1], [0.075, 0.108, 0.070, 0.30, 0.10, 0]].map(([x, y, z, giro, rueda, f]) => { const m = crearMuslo({ largo: L, forma: f }); m.position.set(x, y, z); m.rotation.set(rueda, giro, 0.03, 'YXZ'); grupo.add(m); return m; });
  const jg = new THREE.CircleGeometry(1, 80); { const p = jg.attributes.position; for (let i = 0; i < p.count; i += 1) { const a = Math.atan2(p.getY(i), p.getX(i)); const k = 1 + 0.10 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5); p.setXY(i, p.getX(i) * k * 0.265, p.getY(i) * k * 0.155); } } const jugo = new THREE.Mesh(jg, new THREE.MeshPhysicalMaterial({ color: '#d8605c', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false })); jugo.rotation.x = -Math.PI / 2; jugo.position.y = 0.0105; jugo.receiveShadow = true; grupo.add(jugo); return { grupo, piezas };
}
