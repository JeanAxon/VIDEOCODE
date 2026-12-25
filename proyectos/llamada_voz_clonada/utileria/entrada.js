// La entrada de la casa por la mañana: puerta amarilla que se abre de verdad, calle con sol, mosaico, perchero y consola.
import * as THREE from 'three';
import { V3, malla, caja, bola, cilindro, tubo, mate, madera, metal, grano, lienzo, paño } from './malla.js';

export const PUERTA = { x: 0.95, z: -4.6, ancho: 1.75, alto: 3.75 };
const pintura = (c, o = {}) => mate(c, { roughness: 0.94, bumpMap: grano('pared', 9, 6), bumpScale: 0.35, ...o });

/** Calle soleada vista por la puerta: cielo, casas de enfrente, banqueta y un árbol. */
const calle = () => lienzo(1536, 2048, (c, W, H) => {
  c.scale(2, 2); W /= 2; H /= 2; const caj = (k, x, y, w, h, r = 0) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const f = c.createLinearGradient(0, 0, 0, 520); f.addColorStop(0, '#6fc0ee'); f.addColorStop(1, '#e9f6fb'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; for (const [x, y, r] of [[330, 330, 26], [362, 318, 34], [398, 332, 25], [560, 270, 26], [590, 262, 32]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  for (const [k, z, x, w, y, pu] of [['#ef9a6b', '#c96f45', 0, 262, 440, '#7a3f2a'], ['#f7d27c', '#d9a640', 262, 150, 410, '#2f6d66'], ['#7fc4b2', '#4f9a88', 412, 190, 452, '#8f3b32'], ['#e58f94', '#b9606a', 602, 170, 425, '#3f5f8f']]) {
    caj(k, x, y, w, 330); caj(z, x - 3, y - 14, w + 6, 18, 3); caj(z, x, 706, w, 30); // casa, cornisa y zócalo
    for (const q of [0.12, 0.62]) { const vx = x + w * q; const vw = w * 0.26; caj('#ffffff', vx - 5, y + 46, vw + 10, 92, 4); caj('#4d7f9c', vx, y + 51, vw, 82); caj('#9fd0e4', vx, y + 51, vw * 0.45, 82); caj('#ffffff', vx + vw / 2 - 2, y + 51, 4, 82); caj(z, vx - 8, y + 138, vw + 16, 9, 3); }
    caj('#ffffff', x + w * 0.40 - 5, y + 158, w * 0.24 + 10, 140, 5); caj(pu, x + w * 0.40, y + 163, w * 0.24, 135, 3);
  }
  caj('#dcd5c6', 0, 735, W, 40); caj('#8f8f94', 0, 775, W, 100); for (let i = 0; i < 8; i += 1) caj('#f3ead0', i * 110, 822, 60, 7); caj('#e6dfd0', 0, 875, W, 160);
  caj('#7d5233', 303, 560, 18, 190, 6); for (const [x, y, r, k] of [[312, 520, 66, '#3f8a49'], [272, 548, 46, '#4f9a55'], [352, 546, 48, '#4f9a55'], [300, 478, 46, '#63b062'], [334, 500, 36, '#7cc173']]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
});
/** Mosaico hidráulico: estrella azul sobre crema. */
export const mosaico = () => { const t = lienzo(256, 256, (c) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 256, 256); for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { c.fillStyle = '#3f78a8'; c.beginPath(); c.arc(x, y, 74, 0, 7); c.fill(); c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(x, y, 44, 0, 7); c.fill(); c.fillStyle = '#d98a3c'; c.beginPath(); c.arc(x, y, 24, 0, 7); c.fill(); } c.fillStyle = '#3f78a8'; c.beginPath(); for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2; const r = i % 2 ? 26 : 66; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); c.fillStyle = '#d98a3c'; c.beginPath(); c.arc(128, 128, 15, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,75,55,.55)'; c.lineWidth = 3; c.strokeRect(0, 0, 256, 256); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(11, 13); return t; };

function planta() {
  const g = new THREE.Group(); g.add(malla(new THREE.LatheGeometry([[0, 0], [0.19, 0], [0.26, 0.42], [0.28, 0.45], [0.24, 0.45], [0.22, 0.38], [0, 0.38]].map(([x, y]) => new THREE.Vector2(x, y)), 48), mate('#cf6a43', { roughness: 0.75 })));
  for (let i = 0; i < 15; i += 1) { const a = i * 2.4; const l = 0.75 + 0.4 * ((i * 7) % 5) / 5; const ab = 0.18 + 0.30 * ((i * 3) % 4) / 4; const b = V3(Math.cos(a) * 0.06, 0.38, Math.sin(a) * 0.06); const p = V3(Math.cos(a) * ab, 0.38 + l * 0.7, Math.sin(a) * ab); const q = V3(Math.cos(a) * ab * 2.1, 0.38 + l, Math.sin(a) * ab * 2.1); const h = tubo([b, p, q], [0.018, 0.055, 0.006], mate(i % 2 ? '#3f8f5c' : '#5aa86a', { roughness: 0.5 }), 24, 14); g.add(h); }
  return g;
}

/** Devuelve el grupo con `.abrir(k)`: 0 cerrada, 1 abierta hacia adentro. */
export function entrada() {
  const g = new THREE.Group(); const muro = pintura('#b9d3dc'); const bajo = pintura('#e9e2d2'); const blanco = mate('#f7f2e6', { roughness: 0.55 }); const { x: X, z: Z, ancho: W, alto: H } = PUERTA; const T = 0.22;
  const izq = -3.1; const der = 3.1; const alto = 5.6; const tramo = (a, b) => { const w = b - a; const c = (a + b) / 2; g.add(caja(w, alto, T, muro, c, alto / 2, Z, 0.01), caja(w, 1.25, 0.05, bajo, c, 0.625, Z + T / 2 + 0.02, 0.01), caja(w, 0.07, 0.10, blanco, c, 1.27, Z + T / 2 + 0.04, 0.02), caja(w, 0.20, 0.07, blanco, c, 0.10, Z + T / 2 + 0.05, 0.02)); };
  tramo(izq, X - W / 2 - 0.10); tramo(X + W / 2 + 0.10, der); g.add(caja(W + 0.2, alto - H - 0.10, T, muro, X, H + 0.10 + (alto - H - 0.10) / 2, Z, 0.01));
  for (const s of [-1, 1]) g.add(caja(0.17, H + 0.17, T + 0.12, blanco, X + s * (W / 2 + 0.085), (H + 0.17) / 2, Z, 0.02)); g.add(caja(W + 0.34, 0.17, T + 0.12, blanco, X, H + 0.085, Z, 0.02));
  const piso = malla(new THREE.PlaneGeometry(8, 14), mate('#ffffff', { map: mosaico(), roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }), 0, 0, 1.6); piso.rotation.x = -Math.PI / 2; g.add(piso);
  // muros de los lados
  for (const s of [-1, 1]) { const x = s * 3.1; g.add(caja(0.2, alto, 13, muro, x, alto / 2, 1.8, 0.01), caja(0.05, 1.25, 13, bajo, x - s * 0.12, 0.625, 1.8, 0.01), caja(0.10, 0.07, 13, blanco, x - s * 0.13, 1.27, 1.8, 0.02)); }
  // calle
  const c = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 8.8), new THREE.MeshBasicMaterial({ map: calle(), toneMapped: false })); c.position.set(X + 0.2, 2.1, Z - 3.4); g.add(c); const ban = malla(new THREE.PlaneGeometry(7, 3.4), mate('#efe6d6', { roughness: 0.9 }), X, -0.01, Z - 1.8); ban.rotation.x = -Math.PI / 2; g.add(ban); g.calle = c;
  // hoja de la puerta: gira en el marco derecho
  const hoja = new THREE.Group(); hoja.position.set(X + W / 2, 0, Z + 0.05); const am = mate('#e3a32c', { roughness: 0.5, bumpMap: grano('pared', 3, 6), bumpScale: 0.15 }); const am2 = mate('#cd8c1e', { roughness: 0.5 });
  hoja.add(caja(W - 0.02, H - 0.02, 0.09, am, -W / 2, H / 2, 0, 0.015)); for (const [y, h] of [[0.95, 1.25], [2.60, 1.55]]) for (const s of [-1, 1]) hoja.add(caja(0.60, h, 0.11, am2, -W / 2 + s * 0.39, y, 0, 0.03), caja(0.46, h - 0.14, 0.125, am, -W / 2 + s * 0.39, y, 0, 0.03));
  const oro = new THREE.MeshStandardMaterial({ color: '#d9b25a', metalness: 0.9, roughness: 0.28 }); const palancas = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(-W + 0.14, 1.72, s * 0.06); const roseta = cilindro(0.062, 0.062, 0.022, oro); roseta.rotation.x = Math.PI / 2; p.add(roseta, tubo([V3(0, 0, 0), V3(0, 0, s * 0.055), V3(0.030, 0, s * 0.082), V3(0.13, 0.004, s * 0.084), V3(0.235, -0.006, s * 0.080)], [0.022, 0.022, 0.024, 0.024, 0.019], oro, 40, 16)); hoja.add(p); return p; }); g.manija = (k) => palancas.forEach((p) => { p.rotation.z = -0.75 * k; }); g.add(hoja); g.hoja = hoja; g.abrir = (k) => { hoja.rotation.y = 1.75 * k; }; // hacia adentro
  // consola con platito de llaves y retrato, a la izquierda del fondo
  const m = madera('#8a5a34', 1, 1); const con = new THREE.Group(); con.add(caja(1.5, 0.07, 0.48, m, 0, 1.32, 0, 0.02), caja(1.36, 0.22, 0.42, m, 0, 1.18, 0, 0.02)); for (const x of [-0.66, 0.66]) for (const z of [-0.17, 0.17]) con.add(caja(0.07, 1.1, 0.07, m, x, 0.55, z, 0.02)); con.add(bola(0.026, oro, 0, 1.18, 0.225), malla(new THREE.LatheGeometry([[0, 0.01], [0.10, 0.012], [0.17, 0.07], [0.18, 0.07], [0.11, 0], [0, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 48), mate('#2f7f93', { roughness: 0.3, clearcoat: 0.6 }), 0.42, 1.356, 0.02)); con.position.set(-1.35, 0, Z + 0.42); g.add(con);
  const pl = planta(); pl.position.set(-1.72, 1.356, Z + 0.42); pl.scale.setScalar(0.62); g.add(pl); const pg = planta(); pg.position.set(2.72, 0, Z + 0.62); pg.scale.setScalar(1.15); g.add(pg);
  // tapete
  g.add(caja(1.6, 0.035, 0.9, paño('#b9563a', { rx: 20, ry: 12 }), X - 0.05, 0.018, Z + 0.95, 0.015), caja(1.36, 0.038, 0.66, paño('#e9c98d', { rx: 20, ry: 12 }), X - 0.05, 0.02, Z + 0.95, 0.015));
  return g;
}

/** Luz de mañana: el sol entra por la puerta, y una ventana fuera de cuadro ilumina las caras. */
export function luces(g) {
  const l = (color, i, desde, hacia, sombra, area = 3.6) => { const q = new THREE.DirectionalLight(color, i); q.position.set(...desde); q.target.position.set(...hacia); if (sombra) { q.castShadow = true; q.shadow.mapSize.set(2048, 2048); Object.assign(q.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.3, far: 22 }); q.shadow.bias = -0.0006; q.shadow.normalBias = 0.018; q.shadow.radius = 5; } g.add(q, q.target); return q; };
  const r = { cara: l('#fff4e2', 2.1, [-3.0, 5.0, 5.4], [0.2, 1.4, -1.2], true, 4.2), contra: l('#ffd38a', 0, [2.4, 5.2, -9.5], [0.2, 1.0, -1.0], true, 4.2), azul: l('#a9d4f0', 0.7, [4.4, 3.0, 2.8], [0, 1.8, 0]) }; g.add(new THREE.HemisphereLight('#f4f8ff', '#b99a78', 0.85)); return r;
}

/** Celular: pantalla con la foto del contacto. Origen en su centro, pantalla hacia +Z, arriba = +Y. */
export function crearCelular(pantalla) {
  const g = new THREE.Group(); const w = 0.145; const h = 0.295; g.add(caja(w, h, 0.021, mate('#20242c', { roughness: 0.3, clearcoat: 0.8 }), 0, 0, 0, 0.010)); const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.012, h - 0.012), new THREE.MeshBasicMaterial({ map: pantalla, toneMapped: false })); p.position.z = 0.0112; g.add(p);
  g.add(caja(0.052, 0.052, 0.008, mate('#2c313b', { roughness: 0.3 }), -0.036, 0.108, -0.0125, 0.003)); for (const [x, y] of [[-0.047, 0.119], [-0.026, 0.097]]) { const c = cilindro(0.009, 0.009, 0.006, mate('#0c0e12', { roughness: 0.1, clearcoat: 1 }), x, y, -0.018); c.rotation.x = Math.PI / 2; g.add(c); } return g;
}
void metal;
