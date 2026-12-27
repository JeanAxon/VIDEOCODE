// La mesa servida: palillos, arroz en su olla, platos con su par de palillos, teléfono que llama y salsa aguada.
import * as THREE from 'three';
import { azar, mezclar, paso, ruido } from './ruido3d.js';
import { crearPlato, lathe, mate, metal, sombras } from './cocina.js';
import { lienzo } from './estudio.js';
import { crearGota, crearMaterialLiquido, hondura } from './salsa.js';

const TAU = 6.28318, Y = new THREE.Vector3(0, 1, 0);

/** Par de palillos: las puntas aprietan en el origen y las varas suben hacia +X. `abrir(a)`: puntas en z = ±a. Tumbados: `g.rotation.z = 0`. */
export function crearPalillos(largo = 8.5) {
  const g = new THREE.Group(), laca = new THREE.MeshPhysicalMaterial({ color: '#a3190f', roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 }), madera = mate('#e0b071', 0.55), oro = metal('#e6b453', 0.25), d = new THREE.Vector3();
  const tramo = (a, b, m) => { const r = (u) => mezclar(0.06, 0.145, u), h = (b - a) * largo, x = new THREE.Mesh(new THREE.CylinderGeometry(r(b), r(a), h, 20), m); x.position.y = a * largo + h / 2; return x; };
  const varas = [-1, 1].map((s) => { const v = new THREE.Group(), p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), madera), c = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 12).scale(1, 0.5, 1), laca); c.position.y = largo; v.add(p, tramo(0, 0.36, madera), tramo(0.36, 0.38, oro), tramo(0.38, 1, laca), c); g.add(v); return { v, s }; });
  g.rotation.set(0, 0.3, 0.66); sombras(g);
  const abrir = (a, mano = 0.3) => varas.forEach(({ v, s }) => { v.position.set(-0.25, 0, s * a); d.set(largo, 0, s * (mano - a)).normalize(); v.quaternion.setFromUnitVectors(Y, d); }); abrir(0.6);
  return { g, abrir };
}

/** Montículo de arroz cocido: granos largos echados en todas direcciones sobre una cúpula. */
export function crearArroz({ R = 1.95, alto = 0.7, n = 3000, grano = 1 } = {}) {
  const g = new THREE.Group(), cima = (x, z) => { const q = Math.min(1, Math.hypot(x, z) / R); return alto * (1 - q ** 2.4) * (0.82 + 0.36 * ruido(x * 1.5 + 4, 2, z * 1.5)); };
  const cup = new THREE.CircleGeometry(R, 60), base = new THREE.Mesh(new THREE.RingGeometry(0.001, R, 60, 24).rotateX(-Math.PI / 2), mate('#cdbfa6', 0.9)); cup.dispose(); const p = base.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) p.setY(i, cima(p.getX(i), p.getZ(i)) - 0.05); base.geometry.computeVertexNormals(); base.receiveShadow = true;
  const geo = new THREE.SphereGeometry(1, 14, 18), q = geo.attributes.position; for (let i = 0; i < q.count; i += 1) { const y = q.getY(i), k = 0.054 * (1 - 0.12 * y); q.setXYZ(i, q.getX(i) * k + y * y * 0.008, y * 0.15, q.getZ(i) * k * 0.9); } geo.computeVertexNormals();
  const m = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: '#ece6da', roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.75 }), n), o = new THREE.Object3D(), N = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), eu = new THREE.Euler(), c = new THREE.Color(); m.castShadow = true; m.receiveShadow = true;
  for (let i = 0; i < n; i += 1) { const a = azar(i * 1.7 + 1) * TAU, r = Math.sqrt(azar(i * 2.9 + 5)) * R * 0.985, x = Math.cos(a) * r, z = Math.sin(a) * r, e = 0.05; N.set(cima(x - e, z) - cima(x + e, z), 2 * e, cima(x, z - e) - cima(x, z + e)).normalize(); qa.setFromUnitVectors(Y, N); eu.set(Math.PI / 2 + (azar(i * 4.1) - 0.5) * 0.9, 0, azar(i * 3.3) * TAU, 'YXZ'); qb.setFromEuler(new THREE.Euler(0, azar(i * 6.7) * TAU, 0)).multiply(new THREE.Quaternion().setFromEuler(eu)); o.quaternion.copy(qa).multiply(qb); o.position.set(x, cima(x, z) - 0.035 + azar(i * 5.3) * 0.085, z); o.scale.setScalar(grano * (0.85 + azar(i * 8.1) * 0.35)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const k = 0.86 + azar(i * 9.7) * 0.14; m.setColorAt(i, c.setRGB(k, k * 0.98, k * 0.93)); }
  g.add(base, m); return g;
}

/** Olla de barro esmaltado con arroz y su `tapa` suelta (cerrada en y = 1.95). */
export function crearOllaArroz() {
  const g = new THREE.Group(), esm = new THREE.MeshPhysicalMaterial({ color: '#2d4c55', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide }), crema = new THREE.MeshPhysicalMaterial({ color: '#e6d8bd', roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(lathe([[0, 0], [1.1, 0], [1.2, 0.12], [1.75, 0.45], [2.12, 1.1], [2.2, 1.85]]), esm), new THREE.Mesh(lathe([[2.2, 1.85], [2.16, 1.93], [2.06, 1.88], [1.98, 1.2], [1.6, 0.5], [0, 0.3]]), crema));
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 16, 40, Math.PI).rotateX(Math.PI / 2).rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2), esm); a.position.set(s * 2.12, 1.4, 0); g.add(a); }
  const arroz = crearArroz({ R: 1.98, alto: 0.75 }); arroz.position.y = 1.55; const tapa = new THREE.Group(), perilla = new THREE.Mesh(lathe([[0, 0.5], [0.3, 0.52], [0.42, 0.7], [0.34, 0.86], [0, 0.9]], 50, 30), crema);
  tapa.add(new THREE.Mesh(lathe([[2.22, 0], [2.2, 0.1], [1.7, 0.36], [0.9, 0.52], [0, 0.56]]), esm), new THREE.Mesh(lathe([[2.22, 0], [1.9, 0.06], [1.2, 0.3], [0, 0.42]]), crema), perilla); tapa.position.y = 1.95; g.add(tapa, arroz); sombras(g); return { g, tapa, arroz };
}

/** Lugar en la mesa: plato claro con filo de color y su par de palillos al lado. */
export function crearLugar(R = 2) {
  const g = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(R * 0.985, 0.035, 10, 120).rotateX(Math.PI / 2), mate('#2d4c55', 0.35)), p = crearPalillos(R * 1.9); aro.position.y = R * 0.167; p.abrir(0.1, 0.17); p.g.rotation.set(0, Math.PI / 2, 0); p.g.position.set(R * 1.22, 0.13, R * 0.95); g.add(crearPlato('#ddd2bd', R), aro, p.g); return g;
}

const redondo = (w, l, r) => { const s = new THREE.Shape(), a = w / 2, b = l / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
export const ALTO_TEL = 0.27;
/** Teléfono acostado, pantalla arriba (y = ALTO_TEL), cabecera hacia −Z. `encender(0..1)`, `llamar(t)` vibra y late. */
export function crearTelefono(w = 2.9, l = 5.7) {
  const g = new THREE.Group(), cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(redondo(w - 0.08, l - 0.08, 0.38), { depth: 0.17, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.04, bevelSegments: 5, curveSegments: 20 }).rotateX(-Math.PI / 2), metal('#50555c', 0.3)); cuerpo.position.y = 0.045;
  const cara = lienzo(720, 1440, (x, W, H) => {
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#17453f'); gr.addColorStop(1, '#071a1c'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; const F = "'Bricolage Grotesque', sans-serif";
    x.fillStyle = '#000'; x.beginPath(); x.arc(W / 2, 52, 19, 0, 7); x.fill(); x.fillStyle = '#a9d8cc'; x.font = `600 62px ${F}`; x.fillText('Llamando…', W / 2, 165);
    x.fillStyle = '#ffffff'; x.font = `800 124px ${F}`; x.fillText('Pollo a', W / 2, 300); x.fillText('domicilio', W / 2, 425);
    x.fillStyle = '#f2b13c'; x.beginPath(); x.arc(W / 2, 730, 180, 0, 7); x.fill(); // cajita de comida para llevar
    x.fillStyle = '#fff7ea'; x.beginPath(); x.moveTo(258, 690); x.lineTo(462, 690); x.lineTo(432, 840); x.lineTo(288, 840); x.closePath(); x.fill(); x.fillStyle = '#e4d3b4'; x.beginPath(); x.moveTo(258, 690); x.lineTo(300, 645); x.lineTo(420, 645); x.lineTo(462, 690); x.closePath(); x.fill(); x.strokeStyle = '#8b2a12'; x.lineWidth = 9; x.beginPath(); x.arc(360, 680, 88, Math.PI, 0); x.stroke(); x.fillStyle = '#e8590c'; x.beginPath(); x.arc(360, 768, 36, 0, 7); x.fill();
    x.fillStyle = '#e03131'; x.beginPath(); x.arc(W / 2, 1210, 105, 0, 7); x.fill(); x.save(); x.translate(W / 2, 1222); x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = 27; x.beginPath(); x.arc(0, 38, 60, Math.PI * 1.17, Math.PI * 1.83); x.stroke(); x.lineWidth = 38; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 50, 4); x.lineTo(s * 55, 17); x.stroke(); } x.restore();
  });
  const plano = (a, b, r, y, m) => { const q = new THREE.ShapeGeometry(redondo(a, b, r), 20), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i += 1) u.setXY(i, p.getX(i) / a + 0.5, p.getY(i) / b + 0.5); const x = new THREE.Mesh(q.rotateX(-Math.PI / 2), m); x.position.y = y; x.receiveShadow = true; g.add(x); return x; };
  g.add(cuerpo); cuerpo.castShadow = cuerpo.receiveShadow = true; plano(w - 0.04, l - 0.04, 0.38, 0.264, new THREE.MeshPhysicalMaterial({ color: '#050607', roughness: 0.15, clearcoat: 1 }));
  const mat = new THREE.MeshPhysicalMaterial({ color: '#000', roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 0.45, emissive: '#fff', emissiveMap: cara, emissiveIntensity: 0 }); plano(w - 0.24, l - 0.24, 0.3, ALTO_TEL, mat);
  for (const [z, a] of [[-0.9, 0.7], [-0.1, 0.42]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, a), metal('#3b3f45', 0.35)); b.position.set(w / 2 + 0.01, 0.13, z); g.add(b); }
  let luz = 0; return { g, encender(k) { luz = k; mat.emissiveIntensity = k * 0.95; }, llamar(t, k = 1) { const on = (t % 1) < 0.55 ? 1 : 0; g.rotation.y = Math.sin(t * 95) * 0.006 * on * k; mat.emissiveIntensity = luz * (0.88 + 0.12 * Math.sin(t * 9)); } };
}

/** Salsa aguada: charco fino que se abre por lenguas y gotas que bajan del trozo (radio ~1). `poner(k 0..1, t)`. `tono`: otros colores del líquido. */
export function crearAguada(R = 1.6, semilla = 4, tono = {}) {
  const g = new THREE.Group(), NR = 44, NA = 170, n = (NR + 1) * (NA + 1), pos = new Float32Array(n * 3), idx = [], geo = new THREE.BufferGeometry(); for (let i = 0; i < NR; i += 1) for (let j = 0; j < NA; j += 1) { const k = i * (NA + 1) + j; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); hondura(geo, 0.4); const h = geo.attributes.aHondo, mat = crearMaterialLiquido({ claro: '#e27a1a', hondo: '#a03f08', aFino: 0.62, aHondo: 0.92, luz: 0.06, ...tono }), m = new THREE.Mesh(geo, mat); mat.userData.u.uMez.value.set(tono.mezcla || '#f0a44c'); mat.userData.u.uVeta.value = 0.3; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  const gotas = Array.from({ length: 9 }, (_, i) => { const x = crearGota(0.07 + azar(i + 3) * 0.04, mat, 1.7); g.add(x); return { x, a: 0.75 + i * 0.19 + azar(i) * 0.12, ini: azar(i * 3.1) * 0.55 }; });
  return { g, m, poner(k, t = 0) {
    g.visible = k > 0.01; if (!g.visible) return; mat.userData.u.uT.value = t * 0.8; let v = 0;
    for (let i = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1, v += 1) { const q = i / NR, a = (j / NA) * TAU, C = Math.cos(a), S = Math.sin(a), len = ruido(C * 2 + semilla, S * 2, 5), abre = paso(0.35 * (1 - len), 0.6 + 0.4 * (1 - len), k), r = mezclar(0.75, R * (0.66 + 0.62 * len), abre) * q, y = 0.045 * Math.sqrt(Math.max(0, 1 - q ** 10)) * (1 + 0.5 * Math.exp(-(((q - 0.93) / 0.05) ** 2))) + 0.004 * Math.sin(r * 9 - t * 5) * (1 - q); pos[v * 3] = C * r; pos[v * 3 + 1] = y + 0.004; pos[v * 3 + 2] = S * r; h.array[v] = mezclar(0.75, 0.22, q ** 1.5) + 0.3 * Math.exp(-(((q - 0.95) / 0.04) ** 2)); }
    geo.attributes.position.needsUpdate = true; h.needsUpdate = true; geo.computeVertexNormals();
    gotas.forEach(({ x, a, ini }) => { const u = Math.min(1, Math.max(0, (k - ini) / 0.42)), r = mezclar(0.86, 1.08, Math.sin(u * 1.57)); x.visible = u > 0 && u < 1; x.position.set(Math.cos(a) * r, mezclar(0.72, 0.06, u * u), Math.sin(a) * r); x.scale.setScalar(paso(0, 0.2, u)); });
  } };
}
