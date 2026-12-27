// Escena 17: los lentes en la mano, el pan partido y el patio de la escuela con las sombras de los dedos.
import * as THREE from 'three';
import { V3, aV3, caja, malla, mate, lienzo, grano, lim, suave } from './malla.js';
import { pan } from './comida.js';

/** Marco de una persona sentada o de pie: `P(f, l, y)` = tantos metros delante, a su izquierda y a esa altura; `D` = dirección. */
export function marcoDe(sitio, giro) { const F = V3(Math.sin(giro), 0, Math.cos(giro)); const L = V3(Math.cos(giro), 0, -Math.sin(giro)); return { F, L, P: (f, l, y) => [sitio[0] + F.x * f + L.x * l, y, sitio[2] + F.z * f + L.z * l], D: (f, l, u) => [F.x * f + L.x * l, u, F.z * f + L.z * l] }; }

/** Pone los lentes fuera de la cara, con el puente en `punto`, mirando hacia `frente`. Devuelve la bisagra de cada lado. */
export function lentesEn(p, punto, frente, { ladeo = 0, cae = 0 } = {}) {
  const o = p.lentes; if (!o.userData.centro) { o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(); const b = new THREE.Box3(); o.traverse((q) => { if (q.isMesh) { q.geometry.computeBoundingBox(); b.union(q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld.clone().premultiply(inv))); } }); o.userData.caja = b; o.userData.centro = V3(0, (b.min.y + b.max.y) / 2, b.max.z - 0.02); }
  const Z = aV3(frente).normalize(); const Q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), Z.clone().setY(0).normalize()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(cae, 0, ladeo))); const c = o.userData.centro; const b = o.userData.caja;
  p.cabeza.updateWorldMatrix(true, false); const esc = V3().setFromMatrixScale(p.cabeza.matrixWorld); const W = new THREE.Matrix4().compose(aV3(punto), Q, esc).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z)); const M = p.cabeza.matrixWorld.clone().invert().multiply(W); M.decompose(o.position, o.quaternion, V3()); o.updateMatrixWorld(true);
  const w = (x, y, z) => o.localToWorld(V3(x, y, z)); const m = b.max.x * 0.97; return { izq: w(m, c.y + 0.02, c.z - 0.03), der: w(-m, c.y + 0.02, c.z - 0.03), bajo: w(0, b.min.y, c.z) };
}

/** Lentes a medio camino entre la cara (k = 0) y `lentesEn(punto, frente, o)` (k = 1). `sale`: cuánto se adelantan al despegar. Devuelve su punto local en el mundo. */
export function lentesEntre(p, punto, frente, o, k, sale = 0.10) {
  lentesEn(p, punto, frente, o); const g = p.lentes; const c = g.userData.centro; const Q = g.quaternion.clone(); const C1 = c.clone().applyQuaternion(Q).add(g.position); const q = new THREE.Quaternion().slerp(Q, k); const C = c.clone().lerp(C1, k); C.z += sale * Math.sin(Math.PI * Math.min(1, k)) ** 0.8 * (1 - 0.4 * k);
  g.quaternion.copy(q); g.position.copy(C.sub(c.clone().applyQuaternion(q))); g.updateMatrixWorld(true); return (v) => g.localToWorld(v.clone());
}

/** Medio pan: la misma hogaza con un lado arrancado, donde se ve la miga. `lado` +1: la mitad de la derecha. */
export function medioPan(lado = 1, k = 0.92) {
  const o = pan(); const geo = o.geometry.clone(); const p = geo.attributes.position; const c = geo.attributes.color; const miga = new THREE.Color('#f3d6a2'); const n = (a, b) => Math.sin(a * 190 + 2 * Math.sin(b * 140)) * 0.5 + Math.sin(b * 230 + a * 90) * 0.5;
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); if (x < 0) { const y = p.getY(i); const z = p.getZ(i); const u = lim(-x / 0.115); const r = Math.sqrt(Math.max(0, 1 - u ** 1.5)); /* la mitad que falta se pliega y hace de miga */ const R = 0.050; const d = Math.hypot(y, z) || 1e-5; const Y = (y / d) * R * r; const Zz = (z / d) * R * r; const lleno = suave(u / 0.12); p.setXYZ(i, -0.004 * lleno + 0.0045 * lleno * n(Y, Zz), y * (1 - lleno) + Y * lleno * (y < 0 ? 0.62 : 1), z * (1 - lleno) + Zz * lleno); if (u > 0.02) c.setXYZ(i, miga.r, miga.g, miga.b); } }
  geo.computeVertexNormals(); const m = malla(geo, o.material); m.scale.set(lado * k, k, k); return m;
}

/** Silueta de una mano que señala hacia +X, con la punta del índice en el origen. Sombra suave, sin cara de nadie. */
let sombraTex = null; const texSombra = () => (sombraTex ||= lienzo(1024, 512, (g) => {
  g.filter = 'blur(5px)'; g.fillStyle = g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round'; const l = (w, ...ps) => { g.lineWidth = w; g.beginPath(); ps.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  l(62, [690, 205], [960, 200]); /* índice */ l(120, [-80, 330], [330, 285]); /* antebrazo */ g.beginPath(); g.moveTo(330, 210); g.bezierCurveTo(400, 150, 560, 160, 700, 172); g.lineTo(700, 250); g.bezierCurveTo(740, 280, 735, 330, 700, 345); g.bezierCurveTo(700, 385, 660, 400, 630, 392); g.bezierCurveTo(600, 425, 550, 420, 530, 400); g.bezierCurveTo(460, 415, 380, 390, 330, 350); g.closePath(); g.fill(); l(58, [500, 175], [600, 120], [660, 128]); /* pulgar */
}));
export function sombraDedo({ largo = 2.2, fuerza = 0.58 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5).translate(-0.5 + 32 / 1024, 0.5 - 0.5 + (200 - 256) / 1024, 0), new THREE.MeshBasicMaterial({ map: texSombra(), color: '#2a1c3a', transparent: true, opacity: fuerza, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 2; /* punta en (x, y) de la pared; ángulo hacia dónde señala */ m.señala = (x, y, z, ang, k = 1) => { m.position.set(x, y, z); m.rotation.z = ang; m.scale.set(largo * k, largo * k * (Math.cos(ang) < 0 ? -1 : 1), 1); m.visible = k > 0.01; return m; }; return m; }

/** Patio de escuela a pleno sol: barda pintada, puerta de salón, ventanas, piso de cemento con un avión de gis. */
export function crearPatio() {
  const g = new THREE.Group(); const Z = -1.7; const pared = mate('#f0c878', { roughness: 0.95, bumpMap: grano('pared', 14, 8), bumpScale: 0.6 }); const zoclo = mate('#b5553c', { roughness: 0.9 }); const blanco = mate('#f6efdf', { roughness: 0.8 });
  g.add(caja(18, 4.7, 0.3, pared, 0, 2.35, Z - 0.15, 0.02), caja(18, 0.95, 0.06, zoclo, 0, 0.475, Z + 0.02, 0.02), caja(18.2, 0.22, 0.5, mate('#a84a32', { roughness: 0.85 }), 0, 4.78, Z - 0.1, 0.04));
  const piso = malla(new THREE.PlaneGeometry(24, 18), mate('#ffffff', { roughness: 1, map: lienzo(1024, 768, (c, W, H) => { c.fillStyle = '#c9bca6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i += 1) { const a = Math.sin(i * 41.3) * 9871; const b = Math.sin(i * 17.9) * 7411; c.fillStyle = i % 2 ? 'rgba(255,246,226,.10)' : 'rgba(110,92,70,.07)'; c.beginPath(); c.ellipse(W * (a - Math.floor(a)), H * (b - Math.floor(b)), 60, 34, i, 0, 7); c.fill(); } c.strokeStyle = 'rgba(96,80,60,.35)'; c.lineWidth = 3; for (let x = 0; x <= W; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }) })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 4); g.add(piso);
  // avión de gis en el piso, vacío: nadie juega con ella
  const gis = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.3), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.85, map: lienzo(512, 1126, (c) => { c.strokeStyle = c.fillStyle = '#fffaf0'; c.lineWidth = 11; c.lineJoin = 'round'; c.font = '800 96px SoraVideo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const q = (x, y, n) => { c.strokeRect(x, y, 170, 170); c.fillText(n, x + 85, y + 90); }; q(171, 940, '1'); q(171, 770, '2'); q(86, 600, '3'); q(256, 600, '4'); q(171, 430, '5'); q(86, 260, '6'); q(256, 260, '7'); c.beginPath(); c.arc(256, 255, 170, Math.PI, 0); c.stroke(); }) })); gis.rotation.x = -Math.PI / 2; gis.rotation.z = -0.25; gis.position.set(1.05, 0.006, 1.35); g.add(gis);
  // puerta y ventana del salón
  g.add(caja(1.5, 3.0, 0.12, blanco, -2.55, 1.5, Z + 0.05, 0.03), caja(1.24, 2.8, 0.10, mate('#3d7f8c', { roughness: 0.6 }), -2.55, 1.42, Z + 0.10, 0.02), caja(0.75, 0.75, 0.05, mate('#27414a', { roughness: 0.2, clearcoat: 0.8 }), -2.55, 2.15, Z + 0.16, 0.02));
  g.add(caja(2.0, 1.4, 0.10, blanco, 2.75, 2.75, Z + 0.04, 0.03), caja(1.8, 1.2, 0.06, mate('#3c5f6b', { roughness: 0.2, clearcoat: 0.8 }), 2.75, 2.75, Z + 0.08, 0.02)); for (const x of [-0.45, 0, 0.45]) g.add(caja(0.05, 1.2, 0.05, blanco, 2.75 + x, 2.75, Z + 0.13, 0.01));
  const cielo = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshBasicMaterial({ map: lienzo(1024, 384, (c, W, H) => { const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#6fb6d8'); f.addColorStop(1, '#d6ecec'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.filter = 'blur(6px)'; c.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, r] of [[430, 215, 24], [462, 205, 32], [500, 215, 25], [590, 170, 18], [614, 162, 24], [642, 170, 18]]) { c.beginPath(); c.ellipse(x, y, r * 1.5, r * 0.8, 0, 0, 7); c.fill(); } }) })); cielo.position.set(0, 7, -9); g.add(cielo);
  g.z = Z + 0.004; g.visible = false; return g;
}
