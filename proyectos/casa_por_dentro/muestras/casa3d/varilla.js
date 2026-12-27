// Macro: cañada de concreto roto que lleva a la varilla corrugada, comida por el óxido, y el concreto que la tapaba.
import * as THREE from 'three';
import { V3, lim, mez, suave, gauss, mate, malla, grano } from './malla.js';
import { azar, ruido, fbm, concreto, geoTrozo, geoCanto, crearPolvo } from './obra.js';

const C = (h) => new THREE.Color(h);
/** Varilla vertical. comida(y) de 0 a 1: cuánto se la comió el óxido a esa altura. */
export function crearVarilla({ r = 0.23, largo = 6, comida = (y) => gauss(y, 0.66), nU = 620, nV = 120 } = {}) {
  const geo = new THREE.CylinderGeometry(1, 1, largo, nV, nU, true).rotateY(Math.PI); const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const acero = C('#6d6f70'); const tonos = ['#1c0e09', '#45200f', '#713517', '#965329', '#b98454'].map(C); const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const a = Math.atan2(x, z); const R = r / 0.23;
    // costillas en media luna, inclinadas y alternas a cada lado, más las dos venas a lo largo
    const lado = Math.cos(a) >= 0 ? 0 : 0.5; const media = Math.abs(Math.cos(a)) ** 0.7; const f = ((y / (0.235 * R) + Math.sin(a) * 0.42 + lado) % 1 + 1) % 1; const costilla = suave((0.21 - Math.abs(f - 0.5)) / 0.10) * media; const vena = gauss(Math.cos(a), 0.13);
    const d = lim(comida(y)); const q = V3(x * 0.23, y / R, z * 0.23); const n1 = fbm(q.x * 7, q.y * 4.2, q.z * 7, 4); const n2 = fbm(q.x * 26 + 4, q.y * 22, q.z * 26, 3); const capa = suave((fbm(q.x * 11 + 9, q.y * 7, q.z * 11, 3) - 0.50) / 0.035);
    const o = lim(d * 1.5 + (n1 - 0.62) * 1.3); // óxido visible
    const hoyo = d * suave((n1 - 0.44) / 0.24); let k = 1 + 0.17 * Math.max(costilla, vena) * (1 - 0.80 * lim(d * 1.1)); k -= 0.30 * d * d + 0.26 * hoyo; const n3 = fbm(q.x * 62, q.y * 58, q.z * 62, 2); const capa2 = suave((fbm(q.x * 19 + 3, q.y * 13, q.z * 19, 3) - 0.53) / 0.03); k += o * (0.075 * capa + 0.055 * capa2 + 0.06 * (n2 - 0.5) + 0.05 * (n3 - 0.5)); p.setXYZ(i, x * r * k, y, z * r * k);
    const m = lim(0.10 + 0.40 * n2 + 0.62 * (n3 - 0.25) + 0.20 * capa + 0.18 * capa2 - 0.50 * hoyo + 0.12 * costilla) * 3.999; const j = Math.floor(m); c.copy(tonos[j]).lerp(tonos[Math.min(4, j + 1)], m - j); const s = acero.clone().multiplyScalar(0.7 + 0.5 * costilla + 0.25 * (n2 - 0.5)); s.lerp(c, Math.max(0.22 * suave((n2 - 0.4) / 0.2), suave(o * 1.6))); col[i * 3] = s.r; col[i * 3 + 1] = s.g; col[i * 3 + 2] = s.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const g = new THREE.Group(); g.add(malla(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0.08, bumpMap: grano('pared', 9, 34), bumpScale: 1.6 })));
  return g;
}

const orilla = (y, s) => 0.50 + 0.26 * (fbm(y * 1.1 + s * 7, s * 3, 1, 3) - 0.5) * 2 + 0.10 * (ruido(y * 5, s) - 0.5);
export function crearMacro() {
  const g = new THREE.Group();
  /* bloque con la zanja reventada */
  const geo = new THREE.PlaneGeometry(7, 8, 420, 480); const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const uv = geo.attributes.uv; const base = C('#c2bcb0'); const roto = C('#857c70'); const mancha = C('#8a3d14'); const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const y = p.getY(i); const s = x < 0 ? -1 : 1; const w = orilla(y, s); const dentro = suave((w - Math.abs(x)) / 0.13); const n = fbm(x * 3, y * 3, 4, 5); const fino = fbm(x * 14, y * 14, 1, 3);
    // grietas que salen de la zanja hacia los lados
    const rama = Math.abs(fbm(x * 0.9 + 3, y * 1.25, 7, 3) - 0.5) / 0.010; const gr = Math.exp(-rama * rama) * (1 - dentro) * suave((2.1 - Math.abs(x)) / 1.1);
    const z = -dentro * (0.62 + 0.34 * (n - 0.5)) + 0.05 * (fino - 0.5) * (0.35 + dentro) - 0.10 * gr; p.setXYZ(i, x + (dentro > 0 && dentro < 1 ? 0.06 * (fino - 0.5) : 0), y, z);
    c.copy(base).lerp(roto, dentro * 0.9).multiplyScalar(0.80 + 0.42 * n); c.lerp(mancha, lim(gauss(Math.abs(x), 0.46) * 0.72 * (0.45 + n) * gauss(y, 1.7) + 0.25 * gauss(Math.abs(x) - 0.62, 0.16) * suave((fbm(x * 9, y * 0.8, 3, 3) - 0.48) / 0.12))); c.multiplyScalar(1 - 0.88 * gr); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; uv.setXY(i, x * 0.5, y * 0.5);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); g.add(malla(geo, concreto('#ffffff', { vertexColors: true, bumpScale: 1.6 })));
  /* grava asomando en la zanja: canto rodado hundido a medias */
  const n = 420; const gra = new THREE.InstancedMesh(geoCanto(8), mate('#ffffff', { roughness: 0.8 }), n); gra.castShadow = gra.receiveShadow = true; const o = new THREE.Object3D(); const tg = ['#8b8174', '#6b655d', '#9c8f7b', '#756555', '#7f7a73'];
  for (let i = 0; i < n; i += 1) { const y = (azar(i) - 0.5) * 6.6; const s = i % 2 ? 1 : -1; const w = orilla(y, s); const u = azar(i + 40); const x = s * mez(0.33, Math.max(0.36, w - 0.02), u); const r = mez(0.022, 0.085, azar(i + 80) ** 1.8); o.position.set(x, y, -(0.60 + 0.3 * (fbm(x * 3, y * 3, 4, 5) - 0.5)) * suave((w - Math.abs(x)) / 0.13) - r * 0.30); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(r); o.updateMatrix(); gra.setMatrixAt(i, o.matrix); gra.setColorAt(i, C(tg[i % 5]).lerp(mancha, 0.45 * gauss(x, 0.35) * azar(i + 9))); }
  g.add(gra);
  /* la varilla principal y el estribo que la abraza por detrás */
  const v = crearVarilla(); v.position.z = -0.14; g.add(v); g.varilla = v;
  for (const y of [1.32, -1.5]) { const e = crearVarilla({ r: 0.085, largo: 2.6, nU: 300, nV: 48, comida: (q) => 0.55 * gauss(q, 0.5) }); e.rotation.z = Math.PI / 2 + 0.03; e.position.set(0, y, -0.44); g.add(e); }
  /* tapas: el recubrimiento que revienta. k = 0 en su sitio, 1 ya volaron */
  const filas = 5; const vert = (i, j) => [i === 0 ? -0.86 : i === 2 ? 0.86 : 0.12 * (azar(j * 3) - 0.5) * 2, mez(-2.6, 2.6, j / filas) + (j % filas ? 0.5 * (azar(i + j * 5) - 0.5) : 0)]; const mt = concreto('#c9c3b7', { rep: [0.5, 0.5] }); g.tapas = [];
  for (let j = 0; j < filas; j += 1) for (let i = 0; i < 2; i += 1) {
    const q = [vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1)]; const cx = q.reduce((a, b) => a + b[0], 0) / 4; const cy = q.reduce((a, b) => a + b[1], 0) / 4; const pts = []; q.forEach((a, k) => { const b = q[(k + 1) % 4]; const inv = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]); for (let m = 0; m < 7; m += 1) { const u = m / 7; const uu = inv ? 1 - u : u; const am = Math.sin(Math.PI * u) ** 0.5 * 0.07 * (ruido(uu * 6 + Math.min(a[0], b[0]) * 3, Math.min(a[1], b[1]) * 5) - 0.5) * 2; pts.push(new THREE.Vector2(mez(a[0], b[0], u) - cx + am, mez(a[1], b[1], u) - cy + am)); } });
    const gg = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.2, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 1 }); const m = malla(gg, mt); const s = i ? 1 : -1; g.add(m); g.tapas.push((k, tiembla = 0) => { const a = azar(j * 2 + i + 60); m.visible = k < 1; m.position.set(cx + s * k * (2.2 + 2 * a) + s * 0.075 * tiembla * (0.6 + a) + tiembla * 0.012 * Math.sin(tiembla * 90 + j), cy + (cy * 0.6 + a - 0.5) * k * 1.6, 0.02 + k * (2.6 + 2.4 * a) + 0.10 * tiembla * a); m.rotation.set(k * (a - 0.5) * 5, s * k * 2.4 + s * tiembla * 0.10, k * (a - 0.4) * 4); });
  }
  /* cañada: dos paredes rotas por las que entra la cámara */
  g.canada = new THREE.Group(); g.add(g.canada);
  for (const s of [-1, 1]) { const w = new THREE.PlaneGeometry(9, 7, 300, 230); const q = w.attributes.position; const cc = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i += 1) { const z = q.getX(i) + 5.9; const y = q.getY(i); const m = fbm(z * 0.9 + s * 11, y * 0.9, s, 5); const esc = fbm(z * 3.3, y * 3.3 + s * 4, 2, 3); const abre = 1.15 * suave((3.3 - z) / 1.9); const curva = 0.16 * Math.sin(z * 0.75 + 0.6) * suave((z - 3) / 2); q.setXYZ(i, curva + s * (0.50 + abre + 0.55 * (m - 0.45) + 0.26 * (esc - 0.5) + 0.05 * (fbm(z * 11, y * 11, s, 2) - 0.5)), y, z); const lum = (0.55 + 0.75 * m) * (0.8 + 0.4 * esc); c.copy(C('#a59a8b')).multiplyScalar(lum).lerp(mancha, 0.30 * suave((4 - z) / 3)); cc[i * 3] = c.r; cc[i * 3 + 1] = c.g; cc[i * 3 + 2] = c.b; w.attributes.uv.setXY(i, z * 0.5, y * 0.5); } w.setAttribute('color', new THREE.BufferAttribute(cc, 3)); w.computeVertexNormals(); const m = malla(w, concreto('#ffffff', { vertexColors: true, side: THREE.DoubleSide })); m.castShadow = false; g.canada.add(m); }
  const piedras = new THREE.InstancedMesh(geoCanto(6), mate('#ffffff', { roughness: 0.85 }), 90); for (let i = 0; i < 90; i += 1) { const s = i % 2 ? 1 : -1; const z = mez(3.0, 9.5, azar(i)); const y = (azar(i + 30) - 0.5) * 3.2; const m = fbm(z * 0.9 + s * 11, y * 0.9, s, 5); const esc = fbm(z * 3.3, y * 3.3 + s * 4, 2, 3); const r = mez(0.03, 0.09, azar(i + 60) ** 2); o.position.set(0.16 * Math.sin(z * 0.75 + 0.6) * suave((z - 3) / 2) + s * (0.50 + 1.15 * suave((3.3 - z) / 1.9) + 0.55 * (m - 0.45) + 0.26 * (esc - 0.5) - r * 0.1), y, z); o.rotation.set(i, i, 0); o.scale.setScalar(r); o.updateMatrix(); piedras.setMatrixAt(i, o.matrix); piedras.setColorAt(i, C(tg[i % 5])); } piedras.receiveShadow = true; g.canada.add(piedras);
  /* luces */
  const L = new THREE.SpotLight('#ffe6cc', 60, 14, 0.8, 0.7); L.position.set(-2.2, 2.1, 3.0); L.target.position.set(0, -0.1, -0.2); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -0.0008; L.shadow.normalBias = 0.01; L.shadow.radius = 4; const F = new THREE.PointLight('#a9c6ee', 5, 8); F.position.set(1.9, -0.6, 1.8); const T = new THREE.PointLight('#ffe0bd', 1.1, 7); g.add(L, L.target, F, T); g.luces = { L, F, T };
  g.polvo = crearPolvo(26, '#d9c3a4', (i) => ({ t0: 0, p: [(azar(i) - 0.5) * 1.6, (azar(i + 9) - 0.5) * 2.4, 0.7 + azar(i + 3)], v: [(azar(i + 5) - 0.5) * 2.4, (azar(i + 6) - 0.3) * 1.6, 1.2 * azar(i + 8)], r: 0.5 + azar(i + 2) * 0.7, dura: 0.7 + azar(i + 1) * 0.5, op: 0.24 })); g.add(g.polvo);
  g.poner = ({ intensidad = 1, tapas = 1, tiembla = 0, infla = 0, conCanada = true, polvo = -1, camara = null }) => { g.tapas.forEach((f) => f(tapas, tiembla)); v.scale.set(1 + 0.22 * infla, 1, 1 + 0.22 * infla); g.canada.visible = conCanada; L.intensity = 60 * intensidad; F.intensity = 5 * intensidad; T.intensity = 1.1 * intensidad; if (camara) T.position.copy(camara.position).add(V3(0.05, 0.3, 0.35)); g.polvo.poner(polvo); };
  return g;
}
