// La sartén y lo que se cocina en ella: aceite, ajo y jengibre, chile seco y la salsa que espesa.
import * as THREE from 'three';
import { azar, mezclar, paso, ruido } from './ruido3d.js';
import { lathe, mate, metal, sombras } from './cocina.js';
import { crearCharco, crearMaterialLiquido, hondura } from './salsa.js';

const V = (p) => new THREE.Vector3(...p), TAU = 6.28318;
/** Altura del fondo por dentro y radio interior a la altura y. */
export const PISO = 0.12;
export const radioSarten = (y) => 1.86 + Math.min(1, Math.max(0, (y - PISO) / 0.8)) ** 0.75 * 0.5;
/** Sartén de acero con interior oscuro; se apoya en y = 0, borde en y = 0.95, R 2.45. El mango sale por +X: girar `g.rotation.y`. */
export function crearSarten() {
  const g = new THREE.Group(), acero = metal('#a9adb2', 0.3), fuera = metal('#a9adb2', 0.3), negro = new THREE.MeshPhysicalMaterial({ color: '#2b2623', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.8 });
  fuera.side = THREE.DoubleSide; g.add(new THREE.Mesh(lathe([[0, PISO], [1.0, PISO], [1.74, PISO], [1.98, 0.22], [2.2, 0.52], [2.38, 0.94]], 120, 70), negro), new THREE.Mesh(lathe([[2.38, 0.94], [2.46, 0.98], [2.47, 0.92], [2.3, 0.5], [2.06, 0.14], [1.84, 0.02], [0, 0]], 120, 70), fuera));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(2.43, 0.035, 12, 130).rotateX(Math.PI / 2), acero); aro.position.y = 0.965; g.add(aro);
  const base = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[2.28, 0.66, 0], [2.62, 0.78, 0], [3.1, 1.0, 0]].map(V)), 24, 0.13, 14).scale(1, 1, 1.5), acero), mango = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[2.95, 0.93, 0], [3.6, 1.2, 0], [4.8, 1.5, 0], [5.9, 1.62, 0]].map(V)), 40, 0.17, 18).scale(1, 1, 1.45), mate('#1b1411', 0.45)), punta = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16).scale(1, 1, 1.45), mango.material); punta.position.set(5.9, 1.62, 0); g.add(base, mango, punta);
  for (const z of [-0.17, 0.17]) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12).scale(0.6, 1, 1), acero); r.position.set(2.2, 0.68, z); g.add(r); }
  return sombras(g);
}
/** Película de aceite en el fondo. `poner(k)` la extiende. */
export function crearPelicula(R = 1.75) { const m = crearCharco(R, crearMaterialLiquido({ claro: '#e0a43a', hondo: '#c98a1e', aFino: 0.12, aHondo: 0.34, luz: 0.03, onda: 0.02 }), 6, 0.03); m.position.y = PISO + 0.004; m.renderOrder = 1; return { m, poner(t, k = 1) { m.scale.set(k, 1, k); m.material.userData.u.uT.value = t * 2; } }; }

const irregular = (geo, k, s) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + (ruido(x * 2.1 + s, y * 2.1 + s, z * 2.1) - 0.5) * k; p.setXYZ(i, x * q, y * q, z * q); } geo.computeVertexNormals(); return geo; };
/** Cubo de esquinas gastadas: así queda lo picado a cuchillo. */
const dado = (sx, sy, sz, s) => { const b = new THREE.SphereGeometry(1, 20, 14), p = b.attributes.position; for (let i = 0; i < p.count; i += 1) { const f = (v) => Math.sign(v) * Math.abs(v) ** 0.62; p.setXYZ(i, f(p.getX(i)) * sx, f(p.getY(i)) * sy, f(p.getZ(i)) * sz); } return irregular(b, 0.34, s); };
const pintar = (geo, fn) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 1) c.set(fn(p.getX(i), p.getY(i), p.getZ(i)), i * 3); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
/** Lámina de diente de ajo: panza, punta, algo combada, con el brote al centro y la orilla más tostada. */
const lamina = () => { const g = new THREE.SphereGeometry(1, 60, 40), p = g.attributes.position, q0 = []; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.min(1, Math.hypot(x, z)), a = Math.atan2(x, z), R = 0.72 + 0.5 * Math.exp(-((a / 0.42) ** 2)) + 0.05 * Math.cos(a * 2 + 0.6) + 0.04 * Math.sin(a * 3), X = Math.sin(a) * q * R, Z = Math.cos(a) * q * R; q0.push(q); p.setXYZ(i, X * (1 + 0.12 * Z), Math.sign(y) * (1 - q ** 8) ** 0.5 * 0.1 * (1 + (ruido(X * 4, Z * 4, 3) - 0.5) * 0.5) + (X * X * 0.28 - Z * Z * 0.1), Z); } g.computeVertexNormals();
  let i = 0; return pintar(g, (x, y, z) => { const q = q0[i++], o = paso(0.72, 1, q), b = Math.exp(-((x / 0.07) ** 2)) * paso(0.62, 0.3, Math.abs(z + 0.05)) * 0.35; return [1 - 0.12 * o - 0.1 * b, 1 - 0.34 * o - 0.1 * b, 1 - 0.55 * o - 0.45 * b]; }); };
/** Reparto natural en el fondo: montoncitos y claros. */
const sitio = (s, R) => { const a = azar(s) * TAU, r = Math.sqrt(azar(s + 1)) * R, c = Math.floor(azar(s + 2) * 9), ca = azar(c * 5.3) * TAU, cr = Math.sqrt(azar(c * 3.1 + 2)) * R * 0.75, k = azar(s + 3) < 0.5 ? 0.62 : 0.1; return [mezclar(Math.cos(a) * r, Math.cos(ca) * cr, k), mezclar(Math.sin(a) * r, Math.sin(ca) * cr, k)]; };
/** Ajo (láminas y picado) y jengibre (bastoncitos). `poner(t, { cae, jengibre, dora 0..1, baila 0..1 })`: `cae` y `jengibre` son los segundos en que entran. */
export function crearAjoJengibre({ R = 1.55, alto = 5 } = {}) {
  const g = new THREE.Group(), o = new THREE.Object3D(), c = new THREE.Color(), mat = () => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.6, vertexColors: true });
  const AJO = ['#ecdcb4', '#dba03c', '#ad661a'], JEN = ['#e3b83e', '#cd8424', '#955210'];
  const lote = (geo0, n, tono, e, plano, tipo) => { const geo = geo0.attributes.color ? geo0 : pintar(geo0, (x, y, z) => { const k = 0.86 + 0.28 * ruido(x * 2.5 + 3, y * 2.5, z * 2.5); return [k, k * 0.97, k * 0.92]; }), m = new THREE.InstancedMesh(geo, mat(), n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, c.set('#fff')); g.add(m); return { m, n, tono: tono.map((h) => new THREE.Color(h)), e, plano, tipo }; };
  const lotes = [lote(lamina(), 13, AJO, 0.25, 0.12, 0), lote(dado(1, 0.6, 0.85, 1), 110, AJO, 0.07, 0.5, 0), lote(dado(0.75, 0.55, 1.1, 5), 110, AJO, 0.05, 0.5, 0), lote(dado(2.6, 0.42, 0.5, 9), 60, JEN, 0.075, 0.2, 1), lote(dado(1.7, 0.5, 0.6, 13), 50, JEN, 0.06, 0.3, 1)];
  return { g, poner(t, { cae = -9, jengibre = cae, dora = 0, baila = 0 }) {
    lotes.forEach((L, v) => { for (let i = 0; i < L.n; i += 1) { const s = i * 3.7 + v * 101, a = (L.tipo ? jengibre : cae) + azar(s + 5) * 0.4, u = Math.max(0, t - a), dur = Math.sqrt((2 * alto) / 16), [x, z] = sitio(s, R), w = Math.min(1, u / dur), q = u - dur, e = L.e * (0.72 + azar(s + 6) * 0.6);
      const f = t * (1.7 + azar(s + 7) * 1.6) + azar(s + 8) * 5, fr = f - Math.floor(f), salta = azar(s + 9 + Math.floor(f) * 2.3) < 0.42 ? Math.sin(fr * Math.PI) * baila * (0.1 + 0.32 * azar(s + 10)) : 0, reb = q > 0 ? Math.exp(-q * 7) * Math.abs(Math.sin(q * 13)) * 0.35 : 0;
      o.position.set(mezclar(x * 0.45, x, w) + Math.sin(t * 5 + s) * 0.02 * baila, PISO + e * 0.5 + azar(s + 11) * 0.09 + alto * (1 - w * w) + (q > 0 ? salta + reb : 0), mezclar(z * 0.45, z, w)); o.rotation.set((azar(s + 12) - 0.5) * 2 * L.plano + (1 - w) * 6 + salta * 3, azar(s + 13) * TAU + t * 0.25 * baila, (azar(s + 14) - 0.5) * 2 * L.plano + (1 - w) * 4); o.scale.setScalar(u <= 0 ? 0.0001 : e); o.updateMatrix(); L.m.setMatrixAt(i, o.matrix);
      const d = Math.min(1, Math.max(0, dora * (0.7 + azar(s + 15) * 0.75))); c.copy(L.tono[0]).lerp(L.tono[1], Math.min(1, d * 1.25)).lerp(L.tono[2], Math.max(0, d - 0.8) * 1.1); L.m.setColorAt(i, c); } L.m.instanceMatrix.needsUpdate = true; L.m.instanceColor.needsUpdate = true; });
  } };
}

/** Chile seco entero: vaina larga, arrugada y curva, con su rabito; más aros y semillas. `poner(t, { entra, suelta, reparte 0..1 })`: baja, queda suspendido y cae sobre la mitad −X; `reparte` lo dispersa al revolver y deja libre el centro. */
export function crearChile(n = 15) {
  const g = new THREE.Group(), o = new THREE.Object3D(), piel = new THREE.MeshPhysicalMaterial({ color: '#8a0f0a', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.75, emissive: '#5a0400', emissiveIntensity: 0.2 }), rabo = mate('#7b6a35', 0.75), por = Math.ceil(n / 3);
  const vaina = (v) => { const NL = 70, NA = 30, pos = [], idx = [], cur = [0.1, 0.2, -0.14][v], eje = (u) => [(u - 0.5) * 1.5, Math.sin(u * Math.PI) * cur + (v === 1 ? Math.sin(u * 6) * 0.04 : 0), Math.sin(u * 4 + v) * 0.06]; for (let i = 0; i <= NL; i += 1) { const u = i / NL, [cx, cy, cz] = eje(u), r = 0.125 * Math.min(1, (u / 0.05) ** 0.5) * (1 - u ** 2.6 * 0.93) * (1 + 0.1 * Math.sin(u * 13 + v)); for (let j = 0; j <= NA; j += 1) { const a = (j / NA) * TAU, x = Math.cos(a), y = Math.sin(a), pl = 1 + (ruido(x * 2 + v * 9, y * 2 + 5, u * 9) - 0.5) * 0.75 - 0.2 * Math.max(0, Math.sin(a * 4 + u * 5 + v)) ; pos.push(cx, cy + y * r * pl, cz + x * r * pl); if (i < NL && j < NA) { const k = i * (NA + 1) + j; idx.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  const colita = (v) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.73, 0, 0.05], [-0.86, -0.03, 0.06], [-1.0, 0.03 + v * 0.03, 0.05], [-1.12, 0.12, 0.02]].map(V)), 16, 0.032, 8), caliz = new THREE.SphereGeometry(1, 16, 12).scale(0.05, 0.08, 0.08).translate(-0.74, 0.01, 0.04);
  const inst = (geo, m, k) => { const x = new THREE.InstancedMesh(geo, m, k); x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; g.add(x); return x; };
  const tandas = [0, 1, 2].map((v) => [inst(vaina(v), piel, por), inst(colita(v), rabo, por), inst(caliz, rabo, por)]), NA2 = 26, NS = 70; piel.side = THREE.DoubleSide;
  const aros = inst(irregular(new THREE.TorusGeometry(0.1, 0.03, 10, 26).scale(1, 0.85, 1.9), 0.2, 3), piel, NA2), sem = inst(new THREE.SphereGeometry(0.035, 12, 8).scale(1, 0.35, 0.8), mate('#e8c675', 0.6), NS);
  const una = (ms, i, s, t, E, S, e, piso, plano, rep) => { const x0 = (azar(s) - 0.5) * 2.7, y0 = mezclar(1.75, 4.1, azar(s + 1)), z0 = (azar(s + 2) - 0.5) * 1.5; let a = azar(s + 3) * Math.PI + Math.PI / 2, r = Math.sqrt(azar(s + 4)) * 1.45; a = mezclar(a, Math.PI, 0.12); const a2 = azar(s + 14) * TAU, r2 = 1.0 + azar(s + 15) * 0.55, x1 = mezclar(Math.min(-0.22 - e * 0.35, Math.cos(a) * r), Math.cos(a2) * r2, rep), z1 = mezclar(Math.sin(a) * r * 0.92, Math.sin(a2) * r2, rep), en = E + azar(s + 5) * 0.35, k = 1 - (1 - paso(en, en + 0.5, t)) ** 2, sa = S + azar(s + 6) * 0.16, d = Math.sqrt((2 * (y0 - piso)) / 20), w = Math.min(1, Math.max(0, (t - sa) / d)), q = t - sa - d, reb = q > 0 ? Math.exp(-q * 8) * Math.abs(Math.sin(q * 14)) * 0.3 : 0, gi = 1 - w;
    o.position.set(mezclar(x0, x1, w), mezclar(y0 + (1 - k) * 5 + Math.sin(t * 1.3 + s) * 0.05 * gi, piso, w * w) + reb, mezclar(z0, z1, w)); o.rotation.set((azar(s + 7) - 0.5) * mezclar(plano, 3, gi) + t * 0.35 * gi, azar(s + 8) * TAU + t * 0.2 * gi, (azar(s + 9) - 0.5) * mezclar(plano, 2.4, gi)); o.scale.setScalar(t < en ? 0.0001 : e); o.updateMatrix(); ms.forEach((m) => m.setMatrixAt(i, o.matrix)); };
  return { g, poner(t, { entra = -9, suelta = -5, reparte = 0 }) { tandas.forEach((ms, v) => { for (let i = 0; i < por; i += 1) una(ms, i, i * 7.1 + v * 41, t, entra, suelta, 0.62 + azar(i * 3 + v) * 0.24, PISO + 0.14 + azar(i + v * 7) * 0.12 * (1 - reparte), 0.35, reparte); }); for (let i = 0; i < NA2; i += 1) una([aros], i, i * 5.3 + 300, t, entra, suelta, 0.9 + azar(i) * 0.5, PISO + 0.1, 2.6, reparte); for (let i = 0; i < NS; i += 1) una([sem], i, i * 4.7 + 600, t, entra, suelta, 1, PISO + 0.05, 1, reparte); g.children.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); } };
}

/** Tonos de la salsa en la sartén: [claro, hondo, opacidad fina, opacidad honda]. */
export const SALSAS = { liquida: ['#f7a53c', '#c8691a', 0.42, 0.7], espesa: ['#ffa220', '#c05a06', 0.84, 0.98] };
/** Salsa de la sartén. `poner(t, { nivel, cubre 0..1, espesa 0..1, hervor 0..1, giro, surco 0..1, monton: [x, z, k] })`; `giro` es el ángulo de la cuchara que deja el surco. */
export function crearSalsaSarten() {
  const NR = 54, NA = 150, n = (NR + 1) * (NA + 1), pos = new Float32Array(n * 3), idx = [], geo = new THREE.BufferGeometry(); for (let i = 0; i < NR; i += 1) for (let j = 0; j < NA; j += 1) { const k = i * (NA + 1) + j; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); hondura(geo, 0.7); const h = geo.attributes.aHondo, mat = crearMaterialLiquido({ onda: 0.008, luz: 0.12 }), u = mat.userData.u, c = new THREE.Color(), m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 2;
  return { m, u, poner(t, { nivel = 0.42, cubre = 1, espesa = 0, hervor = 0, giro = 0, surco = 0, monton = null }) {
    m.visible = cubre > 0.01; if (!m.visible) return; const A = SALSAS.liquida, B = SALSAS.espesa, R = radioSarten(nivel) - 0.015; u.uClaro.value.set(A[0]).lerp(c.set(B[0]), espesa); u.uHondo.value.set(A[1]).lerp(c.set(B[1]), espesa); u.uFino.value = mezclar(A[2], B[2], espesa); u.uDenso.value = mezclar(A[3], B[3], espesa); u.uT.value = t * mezclar(2.4, 0.5, espesa); let k = 0;
    for (let i = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1) { const q = i / NR, a = (j / NA) * TAU, C = Math.cos(a), S = Math.sin(a), borde = cubre >= 1 ? 1 : Math.min(1, cubre * (0.82 + 0.5 * ruido(C * 1.7 + 3, S * 1.7, 2))), r = R * borde * q, x = C * r, z = S * r, labio = Math.sqrt(Math.max(0, 1 - q ** 14));
      let y = (ruido(x * 3.2, t * 3.2, z * 3.2) - 0.5) * 0.11 * hervor + (ruido(x * 1.4 + 7, t * 0.5, z * 1.4) - 0.5) * 0.09 * espesa;
      if (surco) { const at = (((giro - a) % TAU) + TAU) % TAU, f = surco * Math.exp(-at * 0.62) * paso(0, 0.12, at), d = (r - 1.02) / 0.2; y += f * (-0.15 * Math.exp(-d * d) + 0.085 * Math.exp(-(((Math.abs(d) - 1.75) / 0.6) ** 2))); }
      if (monton) { const d = Math.hypot(x - monton[0], z - monton[1]); y += monton[2] * Math.exp(-((d / 0.42) ** 2)) * (0.2 + 0.045 * Math.sin(d * 34 - t * 9 + Math.atan2(z - monton[1], x - monton[0]))); }
      pos[k * 3] = x; pos[k * 3 + 1] = mezclar(PISO + 0.02, nivel + y, cubre >= 1 ? 1 : labio * Math.max(0.5, cubre)); pos[k * 3 + 2] = z; h.array[k] = Math.max(0.12, Math.min(1, mezclar(0.35, 0.72, 1 - q ** 5) + y * 3.2)); k += 1; }
    geo.attributes.position.needsUpdate = true; h.needsUpdate = true; geo.computeVertexNormals();
  } };
}
