// Comida que se reconoce: bolillos, puré con salsa, pierna de pollo, chícharos y la porción mínima de la niña. Todo con azar fijo.
import * as THREE from 'three';
import { V3, mez, lim, suave, gauss, mate, malla, bola, tubo, grano } from './malla.js';

const azar = (i) => { const s = Math.sin(i * 53.9 + 12.1) * 15731.743; return s - Math.floor(s); };
const C = (h) => new THREE.Color(h);
const pintar = (geo, fn) => { const p = geo.attributes.position; const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 1) { const q = fn(i, p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
const nube = (x, y, z) => 0.5 + 0.25 * Math.sin(x * 61 + 3 * Math.sin(z * 47)) + 0.25 * Math.sin(z * 83 + 2 * Math.sin(y * 71 + x * 39));

let hogaza = null;
/** Bolillo: puntas afinadas, un corte abierto con el labio tostado, miga clara dentro y harina por encima. */
export function pan() {
  if (!hogaza) {
    const geo = new THREE.SphereGeometry(1, 150, 80); geo.rotateZ(Math.PI / 2); const p = geo.attributes.position; const tono = []; const miga = C('#eec488'); const labio = C('#7d3f14'); const oro = C('#b56d2b'); const claro = C('#d79c55'); const harina = C('#fbf1dc');
    for (let i = 0; i < p.count; i += 1) {
      const x = p.getX(i); const a = Math.atan2(p.getZ(i), p.getY(i)); const R = Math.max(0, 1 - Math.abs(x) ** 2.1) ** 0.72; const boca = Math.max(0, 1 - (x / 0.74) ** 2) ** 0.6; const w = 0.05 + 0.27 * boca; const s = (a - 0.16 * Math.sin(x * 3.2)) / w; const hay = suave(boca * 3);
      const hundido = hay * (Math.abs(s) < 1 ? -0.013 * (1 - s * s) : 0) + hay * (0.010 * gauss(s + 1.12, 0.20) + 0.005 * gauss(s - 1.12, 0.20)); const X = 0.122 * x; const ry = 0.050 * R + hundido + 0.0012 * Math.sin(x * 23 + a * 4); const rz = 0.056 * R + hundido; const cy = Math.cos(a); p.setXYZ(i, X, cy * ry * (cy < 0 ? 0.62 : 1), Math.sin(a) * rz);
      const c = oro.clone().lerp(claro, suave((0.35 - cy) / 0.9)).lerp(labio, 0.45 * suave((Math.abs(x) - 0.80) / 0.2)); const dentro = hay * suave((1.0 - Math.abs(s)) / 0.45); c.lerp(labio, 0.80 * hay * gauss(Math.abs(s) - 1.15, 0.30)); c.lerp(miga, dentro); const n = nube(X, cy * 0.05, Math.sin(a) * 0.05); c.lerp(harina, 0.13 * (1 - dentro) * suave(n) * suave((cy + 0.1) / 0.6)); tono.push(c);
    }
    geo.computeVertexNormals(); hogaza = { geo: pintar(geo, (i) => tono[i]), mat: mate('#ffffff', { vertexColors: true, roughness: 0.9, specularIntensity: 0.3, bumpMap: grano('pared', 3, 3), bumpScale: 0.7 }) };
  }
  return malla(hogaza.geo, hogaza.mat);
}

let horneada = null;
/** Barra de pan de pie (eje y, cortes hacia +z): corteza dorada, extremos romos y tajos al sesgo abiertos, con la miga clara y el labio tostado. Mide 0,40. */
export function barra() {
  if (!horneada) {
    const geo = new THREE.SphereGeometry(1, 120, 260); const p = geo.attributes.position; const tono = []; const miga = C('#f3d59c'); const labio = C('#6e3410'); const oro = C('#b5631d'); const claro = C('#d99a4a'); const harina = C('#fbf1dc'); const TAJOS = [-0.62, -0.10, 0.40, 0.84];
    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i); const a = Math.atan2(p.getX(i), p.getZ(i)); const R = Math.max(0, 1 - Math.abs(y) ** 3.6) ** 0.52; let hueco = 0; let filo = 0;
      for (const t of TAJOS) { const q = a / 1.05; if (Math.abs(q) >= 1) continue; const w = 0.012 + 0.052 * Math.sqrt(1 - q * q); const s = (y - t - 0.24 * a) / w; hueco = Math.max(hueco, suave((1 - Math.abs(s)) / 0.45)); filo = Math.max(filo, gauss(s - 1.18, 0.26) * suave((1 - Math.abs(q)) * 4), 0.6 * gauss(s + 1.18, 0.24) * suave((1 - Math.abs(q)) * 4)); }
      const r = 0.054 * R * (1 + 0.025 * Math.sin(y * 9 + 1)) + R * (0.0060 * filo - 0.0070 * hueco) + 0.0010 * Math.sin(y * 31 + a * 5); p.setXYZ(i, Math.sin(a) * r, y * 0.20, Math.cos(a) * r * 0.94);
      const n = nube(Math.sin(a) * 0.05, y * 0.2, Math.cos(a) * 0.05); const c = oro.clone().lerp(claro, 0.40 * suave(n * 1.2 - 0.2)).lerp(labio, 0.40 * suave((Math.abs(y) - 0.86) / 0.14)); c.lerp(labio, 0.75 * filo * (1 - hueco)); c.lerp(miga, hueco * (0.86 + 0.14 * n)); c.lerp(harina, 0.16 * (1 - hueco) * suave(n)); tono.push(c);
    }
    geo.computeVertexNormals(); horneada = { geo: pintar(geo, (i) => tono[i]), mat: mate('#ffffff', { vertexColors: true, roughness: 0.85, specularIntensity: 0.3, bumpMap: grano('pared', 3, 6), bumpScale: 0.8 }) };
  }
  return malla(horneada.geo, horneada.mat);
}

const polar = (fn, nr = 44, na = 110) => { const pos = []; const ind = []; for (let i = 0; i <= nr; i += 1) for (let j = 0; j <= na; j += 1) pos.push(...fn(i / nr, (j / na) * Math.PI * 2)); const A = na + 1; for (let i = 0; i < nr; i += 1) for (let j = 0; j < na; j += 1) { const a = i * A + j; const b = a + A; ind.push(a, b, a + 1, b, b + 1, a + 1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind); geo.computeVertexNormals(); return geo; };
/** Puré: montón irregular con vueltas de cuchara y un hueco con salsa que escurre por un lado. */
export function pure() {
  const g = new THREE.Group(); const R = (a) => 0.088 * (1 + 0.05 * Math.sin(3 * a + 0.4) + 0.035 * Math.sin(5 * a + 2)); const pozo = (r) => gauss(r, 0.34);
  const H = (r, a) => 0.050 * Math.max(0, 1 - r ** 2.6) ** 0.62 - 0.026 * pozo(r) + 0.0042 * Math.sin(r * 21 - a) * suave((r - 0.28) / 0.15) * suave((0.97 - r) / 0.2) + 0.0014 * Math.sin(a * 11 + r * 17) * suave((r - 0.4) / 0.2) * suave((1 - r) / 0.2);
  const P = (r, a, d = 0) => [Math.cos(a) * r * R(a), H(r, a) + d, Math.sin(a) * r * R(a)]; g.add(malla(polar(P), mate('#ffd286', { roughness: 0.85, specularIntensity: 0.35, side: THREE.DoubleSide })));
  const dir = 1.15; const lejos = (a) => { let d = Math.abs(a - dir); d = Math.min(d, Math.PI * 2 - d); return 0.37 + 0.025 * Math.sin(3 * a) + 0.68 * gauss(d, 0.27); }; const nivel = 0.0345; // la salsa llena el hueco a ras y baja en lengua por el frente
  g.add(malla(polar((r, a) => { const q = r * lejos(a); const [x, y, z] = P(q, a); return [x, Math.max(y + 0.0052 * (1 - r ** 6) - 0.0006, q < 0.34 ? nivel : 0), z]; }), mate('#7a3312', { roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide }))); return g;
}
/** Pierna de pollo asada: gorda atrás, fina hacia el hueso, con piel dorada y dispareja. */
export function pollo() {
  const g = new THREE.Group(); const perfil = [[0, -0.078], [0.022, -0.075], [0.041, -0.058], [0.049, -0.028], [0.044, 0.006], [0.030, 0.038], [0.019, 0.060], [0.015, 0.074], [0.010, 0.078], [0, 0.078]]; const geo = new THREE.LatheGeometry(new THREE.SplineCurve(perfil.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60), 72); geo.rotateZ(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const k = 1 + 0.05 * Math.sin(p.getX(i) * 70 + 2 * Math.sin(p.getZ(i) * 60)); p.setY(i, p.getY(i) * k * 0.92); p.setZ(i, p.getZ(i) * k); } geo.computeVertexNormals();
  const a = C('#c9752a'); const b = C('#7c3410'); pintar(geo, (i, x, y, z) => a.clone().lerp(b, lim(0.75 * suave((nube(x, y, z) - 0.42) / 0.4) + 0.5 * suave((x - 0.03) / 0.04)))); g.add(malla(geo, mate('#ffffff', { vertexColors: true, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5, bumpMap: grano('pared', 4, 4), bumpScale: 0.8 })));
  const hueso = mate('#f1e4cb', { roughness: 0.6 }); g.add(tubo([V3(0.06, 0, 0), V3(0.112, 0, 0)], [0.0095, 0.0085], hueso, 10, 14)); for (const s of [-1, 1]) { const n = malla(new THREE.SphereGeometry(0.0125, 20, 16), hueso, 0.116, 0, s * 0.0085); g.add(n); } return g;
}
export function chicharos(n = 15) { const g = new THREE.Group(); const ms = ['#6fa53a', '#7fae45', '#5f9433'].map((c) => mate(c, { roughness: 0.62, specularIntensity: 0.4 })); const geo = new THREE.SphereGeometry(0.0125, 20, 16); const puestos = [];
  // caen sueltos: cada uno busca sitio al azar dentro de un montoncito, unos juntos, otros rodados y dos encima
  for (let q = 0; puestos.length < n - 2 && q < 900; q += 1) { const a = azar(q * 3 + 5) * Math.PI * 2; const r = azar(q * 3 + 6) ** 0.8; const rodado = puestos.length > n - 6 ? 1.35 : 0.85; const x = Math.cos(a) * r * 0.062 * rodado; const z = Math.sin(a) * r * 0.030 * rodado; const t = 0.86 + 0.26 * azar(q + 700); if (puestos.every((p) => Math.hypot(p.x - x, p.z - z) > 0.0122 * (p.t + t))) puestos.push({ x, z, y: 0.0125 * t, t }); }
  for (let i = 0; i < 2; i += 1) { const a = puestos[i * 2]; const b = puestos.filter((p) => p !== a && p.y < 0.016).sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z))[0]; puestos.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 + 0.002, y: 0.0305, t: 0.95 }); }
  puestos.forEach((p, i) => { const b = malla(geo, ms[i % 3], p.x, p.y, p.z); b.scale.set(p.t, p.t * 0.95, p.t); b.rotation.set(i, i * 2, 0); g.add(b); }); return g; }

/** Lo que le sirvieron a la niña: una cucharada de arroz de granos sueltos y cinco frijoles. */
export function porcionNina() {
  const g = new THREE.Group(); const blanco = mate('#f1e6d0', { roughness: 0.75, specularIntensity: 0.3 }); const N = 620; const alto = (r) => 0.038 * Math.max(0, 1 - r * r);
  const base = malla(polar((r, a) => [Math.cos(a) * r * 0.050, alto(r) - 0.003, Math.sin(a) * r * 0.038], 14, 40), mate('#d9cfba', { roughness: 0.95, side: THREE.DoubleSide })); base.position.set(-0.052, 0, -0.012); g.add(base);
  const granos = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0027, 0.0098, 4, 8), blanco, N); const o = new THREE.Object3D(); for (let i = 0; i < N; i += 1) { const suelto = i > N - 16; const r = suelto ? 1.03 + 0.14 * azar(i) : Math.sqrt((i + 0.5) / (N - 16)); const a = i * 2.39996; o.position.set(-0.052 + Math.cos(a) * r * 0.052, suelto ? 0.0022 : alto(r) + 0.0004 + 0.0026 * azar(i + 500), -0.012 + Math.sin(a) * r * 0.040); o.rotation.set(Math.PI / 2 + 0.7 * (azar(i + 9) - 0.5), 0, azar(i + 300) * Math.PI, 'YXZ'); o.rotation.y = azar(i + 70) * Math.PI; o.updateMatrix(); granos.setMatrixAt(i, o.matrix); } granos.castShadow = granos.receiveShadow = true; g.add(granos);
  // frijoles cocidos: riñón gordo con su ojo claro, amontonados sobre un poco de caldo
  const cascara = ['#6a2f22', '#7a3a29', '#5c281e'].map((c) => mate(c, { roughness: 0.42, specularIntensity: 0.5 })); const ojo = mate('#d9bd93', { roughness: 0.8 }); const riñon = new THREE.SphereGeometry(1, 28, 20); { const p = riñon.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const z = p.getZ(i); p.setXYZ(i, x * 0.0138, p.getY(i) * 0.0078, z * 0.0094 + 0.0050 * x * x - (z < 0 ? 0 : 0.0030 * Math.exp(-((x / 0.35) ** 2)) * z)); } riñon.computeVertexNormals(); }
  const caldo = malla(polar((r, a) => [0.070 + Math.cos(a) * r * (0.052 + 0.006 * Math.sin(a * 3 + 1)), 0.0032 * (1 - r ** 4) - 0.0005, 0.018 + Math.sin(a) * r * (0.043 + 0.005 * Math.sin(a * 2))], 8, 48), mate('#6d3a22', { roughness: 0.22, side: THREE.DoubleSide })); g.add(caldo);
  for (let i = 0; i < 24; i += 1) { const arriba = i > 16; const r = arriba ? 0.55 * Math.sqrt((i - 16.5) / 7) : Math.sqrt((i + 0.5) / 17); const a = i * 2.39996; const f = new THREE.Group(); f.add(malla(riñon, cascara[i % 3])); if (i % 2) { const h = bola(1, ojo, 0, 0.0016, 0.0063); h.scale.set(0.0030, 0.0014, 0.0012); f.add(h); } f.position.set(0.070 + Math.cos(a) * r * 0.044, arriba ? 0.0185 : 0.0085, 0.018 + Math.sin(a) * r * 0.035); f.rotation.set((azar(i + 5) - 0.5) * 0.7, azar(i + 40) * 6.28, (azar(i + 80) - 0.5) * 0.5, 'YXZ'); g.add(f); } return g;
}
/** Cesta de mimbre: varas de pie y tiras delgadas que pasan por delante de una y por detrás de la siguiente; arriba, una trenza. rx, rz: radios de la base. */
export function cesta(rx = 0.25, rz = 0.17, alto = 0.14) {
  const g = new THREE.Group(); const N = 34; const F = 9; const paja = ['#dcb77a', '#cfa663', '#e4c48c'].map((c) => mate(c, { roughness: 0.9, specularIntensity: 0.2 })); const en = (a, k, d = 0) => { const abre = 1 + 0.20 * k; return V3(Math.sin(a) * (rx * abre + d), 0.008 + k * alto, Math.cos(a) * (rz * abre + d)); };
  const dentro = malla(new THREE.BufferGeometry(), mate('#5a3a1c', { roughness: 1, side: THREE.DoubleSide })); { const pos = []; const ind = []; for (let i = 0; i <= 80; i += 1) for (let j = 0; j <= 1; j += 1) { pos.push(...en((i / 80) * Math.PI * 2, j, -0.012).toArray()); if (i < 80 && !j) { const a = i * 2; ind.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } dentro.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dentro.geometry.setIndex(ind); dentro.geometry.computeVertexNormals(); } g.add(dentro);
  for (let i = 0; i < N; i += 1) { const a = (i / N) * Math.PI * 2; g.add(tubo([en(a, 0), en(a, 0.5), en(a, 1.0)], [0.0055, 0.0055], paja[1], 8, 8)); }
  for (let j = 0; j < F; j += 1) g.add(tubo(Array.from({ length: N * 4 + 1 }, (_, i) => { const a = (i / (N * 4)) * Math.PI * 2; return en(a, (j + 0.5) / F, 0.0088 * Math.cos((a * N) / 2 + j * Math.PI)); }), [0.0080, 0.0080], paja[j % 3], N * 8, 8));
  for (const q of [0, 1]) g.add(tubo(Array.from({ length: 145 }, (_, i) => { const a = (i / 144) * Math.PI * 2; const f = a * 24 + q * Math.PI; return en(a, 1.03, 0.0095 * Math.cos(f)).add(V3(0, 0.0095 * Math.sin(f), 0)); }), [0.0115, 0.0115], paja[q * 2], 420, 8)); return g;
}
