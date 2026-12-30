// La cena (beats 13 y 14): emparedado de pan rebanado con queso amarillo que se parte en dos, tabla con el resto del pan y del queso, y platos de barro vidriado.
import * as THREE from 'three';

const V2 = (l) => l.map(([a, b]) => new THREE.Vector2(a, b)), con = (o) => { o.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return o; };
const az = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Miga con poros irregulares; tostada: manchas doradas de comal. */
function miga(tostada) {
  const l = document.createElement('canvas'); l.width = l.height = 512; const g = l.getContext('2d'); g.fillStyle = '#ecd3a0'; g.fillRect(0, 0, 512, 512);
  if (tostada) for (let i = 0; i < 26; i += 1) { const x = 60 + 390 * az(i), y = 60 + 390 * az(i + 50), r = 40 + 70 * az(i + 99), d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(176,104,40,.42)'); d.addColorStop(1, 'rgba(176,104,40,0)'); g.fillStyle = d; g.fillRect(0, 0, 512, 512); }
  if (tostada) { for (let i = 0; i < 18; i += 1) { const x = 90 + 330 * az(i + 200), y = 90 + 330 * az(i + 260), r = 34 + 56 * az(i + 300), d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(160,84,24,.60)'); d.addColorStop(1, 'rgba(160,84,24,0)'); g.fillStyle = d; g.fillRect(0, 0, 512, 512); } g.strokeStyle = 'rgba(132,66,20,.92)'; g.lineWidth = 46; g.lineJoin = 'round'; g.beginPath(); g.roundRect(34, 30, 444, 452, 90); g.stroke(); }
  for (let i = 0; i < 620; i += 1) { const x = 512 * az(i * 1.3 + 5), y = 512 * az(i * 2.1 + 9), r = 1.5 + 7.5 * az(i * 3.7) ** 3; g.save(); g.translate(x, y); g.rotate(6.28 * az(i + 0.4)); g.scale(1, 0.55 + 0.4 * az(i + 3)); g.fillStyle = `rgba(150,98,48,${0.18 + 0.30 * az(i + 7)})`; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,240,208,.55)'; g.lineWidth = 1.3; g.beginPath(); g.arc(0.8, 1, r + 0.8, 0.3, 2.6); g.stroke(); g.restore(); }
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/** Canto de la rebanada: miga clara con la corteza dorada solo en las dos orillas. */
function orillaPan() {
  const t = miga(false), g = t.image.getContext('2d'); for (const [y0, y1] of [[82, 116], [132, 166]]) { const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, 'rgba(150,78,24,.0)'); d.addColorStop(0.5, 'rgba(150,78,24,.95)'); d.addColorStop(1, 'rgba(150,78,24,.0)'); g.fillStyle = d; g.fillRect(0, y0, 512, y1 - y0); } t.needsUpdate = true; return t;
}
let M = null; const mats = () => (M ||= (() => { const a = miga(true), b = miga(false), o = orillaPan(); return {
  cara: new THREE.MeshStandardMaterial({ map: a, bumpMap: a, bumpScale: 0.6, color: '#f4cd92', roughness: 0.92 }), corte: new THREE.MeshStandardMaterial({ map: b, bumpMap: b, bumpScale: 0.6, roughness: 0.95 }), canto: new THREE.MeshStandardMaterial({ map: o, bumpMap: b, bumpScale: 2.4, color: '#dca566', roughness: 0.92 }),
  queso: new THREE.MeshPhysicalMaterial({ color: '#ff9a08', roughness: 0.38, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.2 }), madera: new THREE.MeshStandardMaterial({ color: '#8f5a30', roughness: 0.65 }), barro: new THREE.MeshPhysicalMaterial({ color: '#d8cdb4', roughness: 0.42, clearcoat: 0.25, side: THREE.DoubleSide }), aro: new THREE.MeshStandardMaterial({ color: '#2f6f93', roughness: 0.5 }) }; })());
/** Perfil de una rebanada de pan de caja con copete, de 10,6 × 10 cm; mitad: solo x ≥ 0. */
function perfil(mitad) { const s = new THREE.Shape(), d = [[0.044, -0.050], [0.050, -0.045], [0.049, -0.010], [0.0485, 0.010], [0.054, 0.020], [0.053, 0.036], [0.040, 0.047], [0.018, 0.051], [0, 0.0515]]; if (mitad) s.moveTo(0, -0.050); else { s.moveTo(-0.044, -0.050); } s.lineTo(...d[0]); s.quadraticCurveTo(0.050, -0.050, ...d[1]); s.lineTo(...d[2]); s.lineTo(...d[3]); s.bezierCurveTo(0.054, 0.012, 0.0555, 0.026, ...d[5]); s.bezierCurveTo(0.050, 0.044, 0.030, 0.0505, ...d[8]);
  if (!mitad) { s.bezierCurveTo(-0.030, 0.0505, -0.050, 0.044, -0.053, 0.036); s.bezierCurveTo(-0.0555, 0.026, -0.054, 0.012, -0.0485, 0.010); s.lineTo(-0.049, -0.010); s.lineTo(-0.050, -0.045); s.quadraticCurveTo(-0.050, -0.050, -0.044, -0.050); } else s.lineTo(0, -0.050); return s; }
/** Rebanada de grueso `h`, acostada (y = 0 abajo): caras de miga, orilla de corteza y, si es mitad, el corte en x = 0 de miga. */
function rebanada(h, mitad) {
  const g = new THREE.Group(), b = 0.0022, e = new THREE.ExtrudeGeometry(perfil(mitad), { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 14 }); e.translate(0, 0, b); e.rotateX(-Math.PI / 2);
  const p = e.attributes.position, uv = e.attributes.uv, n = e.attributes.normal, grupos = { cara: [], canto: [], corte: [] }; for (let i = 0; i < p.count; i += 3) { let alto = 0, tajo = 0; for (let j = 0; j < 3; j += 1) { alto += Math.abs(n.getY(i + j)); if (mitad && p.getX(i + j) < 0.0024 && n.getX(i + j) < -0.3) tajo += 1; } grupos[alto > 2.9 ? 'cara' : tajo === 3 ? 'corte' : 'canto'].push(i); }
  for (let i = 0; i < p.count; i += 1) { const lado = Math.abs(n.getY(i)) < 0.5; uv.setXY(i, 0.5 + (lado ? p.getZ(i) : p.getX(i)) * 8.4, 0.5 + (lado ? p.getY(i) * 8.4 + 0.2 : p.getZ(i) * 8.4)); }
  for (const [k, l] of Object.entries(grupos)) { if (!l.length) continue; const q = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) { const o = e.attributes[a], w = o.itemSize, f = new Float32Array(l.length * 3 * w); l.forEach((i, m) => f.set(o.array.subarray(i * w, (i + 3) * w), m * 3 * w)); q.setAttribute(a, new THREE.BufferAttribute(f, w)); } g.add(new THREE.Mesh(q, mats()[k])); }
  return g;
}
/** Lonja de queso que sobresale del pan y se vence por la orilla. */
function lonja(h, w, d, x0, s) {
  const q = new THREE.BoxGeometry(w, h, d, 26, 3, 40), p = q.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i) + w / 2 + x0, z = p.getZ(i), fx = Math.max(0, x - 0.049), fz = Math.max(0, Math.abs(z) - 0.046), f = Math.hypot(fx, fz); p.setX(i, x - 0.10 * fx * (0.5 + 0.5 * Math.sin(z * 90 + s))); p.setZ(i, z * (1 + 0.03 * Math.sin(x * 70 + s))); p.setY(i, p.getY(i) - 24 * f * f - 0.35 * f + 0.0006 * Math.sin(x * 60 + z * 47 + s)); } q.computeVertexNormals(); return new THREE.Mesh(q, mats().queso);
}
export const GRUESO = 0.036;
/** Mitad de emparedado: corte en x = 0, crece hacia +X; base en y = 0. Una sola capa de queso fundido que escurre por la orilla en gotas desiguales. */
function media() {
  const g = new THREE.Group(), a = rebanada(0.0145, true), b = rebanada(0.0145, true), q = lonja(0.0062, 0.053, 0.101, 0, 0.7); q.position.y = 0.0176; b.position.y = 0.0208; g.add(a, q, b);
  for (const [x, z, largo, r] of [[0.022, 0.0490, 0.016, 0.0046], [0.040, 0.0488, 0.009, 0.0038], [0.012, -0.0492, 0.012, 0.0042], [0.0505, 0.012, 0.014, 0.0044], [0.0515, -0.022, 0.008, 0.0036]]) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, largo, 6, 16), mats().queso); o.position.set(x, 0.0172 - largo / 2, z); o.scale.set(1, 1, 0.7); g.add(o); }
  return g;
}
/** Emparedado: mitades[0] crece hacia -X y mitades[1] hacia +X; cada una se coloca sola con `poner(i, en, [rx, ry, rz])` por el centro de su corte. */
export function crearEmparedado() { const grupo = new THREE.Group(), mitades = [media(), media()]; mitades[0].scale.x = -1; grupo.add(...mitades); con(grupo); return { grupo, mitades, poner(i, en, r = [0, 0, 0]) { mitades[i].visible = true; mitades[i].position.set(...en); mitades[i].rotation.set(r[0], r[1], r[2], 'YXZ'); mitades[i].updateMatrixWorld(true); } }; }
export function crearPlatoBarro(r = 0.105) { const g = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, 0.0022, 12, 96).rotateX(Math.PI / 2), mats().aro); aro.position.y = 0.0264; const filete = new THREE.Mesh(new THREE.TorusGeometry(r * 0.56, 0.0014, 8, 96).rotateX(Math.PI / 2), mats().aro); filete.position.y = 0.0092; g.add(filete); g.add(new THREE.Mesh(new THREE.LatheGeometry(V2([[0, 0], [r * 0.55, 0], [r * 0.6, 0.004], [r * 0.98, 0.0225], [r, 0.0262], [r * 0.95, 0.027], [r * 0.64, 0.0095], [0, 0.0075]]), 96), mats().barro), aro); con(g); return { grupo: g }; }
/** Tabla con el pan de caja empezado, dos rebanadas caídas y el trozo de queso. */
export function crearTablaPan() {
  const g = new THREE.Group(), s = new THREE.Shape(), w = 0.15, d = 0.085, r = 0.02; s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d); g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3 }).rotateX(-Math.PI / 2).translate(0, 0.002, 0), mats().madera));
  const Y = 0.016, hogaza = rebanada(0.125, false); hogaza.rotation.set(0, 0, Math.PI / 2); const pie = new THREE.Group(); pie.add(hogaza); hogaza.rotation.set(Math.PI / 2, 0, 0); pie.rotation.y = Math.PI / 2; pie.position.set(-0.130, Y + 0.050, 0); g.add(pie);
  for (const [x, a] of [[0.012, 0.34], [0.034, 0.62]]) { const q = rebanada(0.0135, false), o = new THREE.Group(); q.rotation.set(Math.PI / 2, 0, 0); q.position.y = 0.050; o.add(q); const e = new THREE.Group(); e.add(o); e.rotation.set(0, Math.PI / 2, 0); o.rotation.x = -a; e.position.set(x, Y, 0); g.add(e); }
  const k = new THREE.BoxGeometry(0.052, 0.040, 0.085, 4, 4, 4), c = new THREE.Mesh(k, mats().queso); c.position.set(0.112, Y + 0.020, 0.004); c.rotation.y = 0.12; g.add(c); return { grupo: con(g) };
}
