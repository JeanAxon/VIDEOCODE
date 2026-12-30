// Lugares del video huevos_calcio: la cocina con ventana al gallinero y el patio de la gallina. En metros, suelo en y = 0.
import * as T from 'three';
import { mat, mesh, rr, cvt } from '../motor/web/formas.js';

const azar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const lienzo = (w, h, f) => cvt(w, h, (x) => f(x, w, h));
const plano = (w, h, map, [x, y, z], padre, brilla = false) => mesh(new T.PlaneGeometry(w, h), brilla ? new T.MeshBasicMaterial({ map, toneMapped: false }) : mat({ map, roughness: 0.75 }), [x, y, z], padre, false);

const vista = () => lienzo(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ec3f0'); g.addColorStop(0.6, '#d8f0ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff'; for (const [a, b, r] of [[110, 90, 34], [150, 100, 44], [195, 92, 30], [380, 150, 26], [410, 156, 34]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  x.fillStyle = '#7cba4a'; x.fillRect(0, h * 0.66, w, h * 0.34);
  x.fillStyle = '#b5452f'; x.fillRect(270, 210, 190, 160); x.fillStyle = '#7d2a1c'; x.beginPath(); x.moveTo(250, 214); x.lineTo(365, 120); x.lineTo(480, 214); x.fill();
  x.fillStyle = '#33200f'; x.fillRect(340, 290, 55, 80);
  x.fillStyle = '#c99455'; for (let i = 0; i < 14; i++) x.fillRect(i * 40 + 6, h * 0.62, 18, 110); x.fillRect(0, h * 0.66, w, 16); x.fillRect(0, h * 0.78, w, 16);
});

/** Cocina de pueblo con azulejo, ventana al gallinero, cubierta de madera a 0.9 m y estufa. familia: cocina */
export function crearCocina() {
  const g = new T.Group(), r = azar(31);
  const azulejo = lienzo(1024, 768, (x, w, h) => {
    x.fillStyle = '#e8dcc4'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 16; i++) { x.fillStyle = ['#f3e8cf', '#efe1c2', '#f6eed8'][Math.floor(r() * 3)]; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); if ((i + j) % 7 === 0) { x.fillStyle = '#4f86a8'; x.beginPath(); x.moveTo(i * 64 + 32, j * 64 + 12); x.lineTo(i * 64 + 52, j * 64 + 32); x.lineTo(i * 64 + 32, j * 64 + 52); x.lineTo(i * 64 + 12, j * 64 + 32); x.fill(); } }
  });
  plano(4.2, 3.2, azulejo, [0, 1.6, -1.08], g);
  const piso = lienzo(512, 512, (x, w, h) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#b9603a' : '#a8532f'; x.fillRect(i * 64, j * 64, 64, 64); x.strokeStyle = '#7b3a22'; x.lineWidth = 3; x.strokeRect(i * 64, j * 64, 64, 64); } });
  plano(4.2, 4, piso, [0, 0.002, 0.9], g).rotation.x = -Math.PI / 2;
  // ventana al gallinero
  const marco = mat({ color: 0x2f7a68, roughness: 0.5 });
  plano(1.05, 0.9, vista(), [0.45, 1.72, -1.065], g, true);
  for (const [w, h, x, y] of [[1.19, 0.07, 0.45, 2.2], [1.19, 0.07, 0.45, 1.24], [0.07, 1.0, -0.11, 1.72], [0.07, 1.0, 1.01, 1.72], [0.035, 0.9, 0.45, 1.72], [1.05, 0.035, 0.45, 1.72]]) mesh(rr(w, h, 0.04, 0.012), marco, [x, y, -1.04], g);
  // muebles bajos y cubierta
  const puerta = mat({ color: 0x3f8f7a, roughness: 0.55 }), pomo = mat({ color: 0xd8a640, metalness: 0.8, roughness: 0.3 });
  mesh(new T.BoxGeometry(2.9, 0.84, 0.5), mat({ color: 0x2f6f60, roughness: 0.7 }), [0, 0.42, -0.82], g);
  for (let i = 0; i < 5; i++) { const x = -1.16 + i * 0.58; mesh(rr(0.52, 0.68, 0.03, 0.03), puerta, [x, 0.43, -0.555], g); mesh(new T.SphereGeometry(0.022, 14, 10), pomo, [x + (i % 2 ? -0.18 : 0.18), 0.55, -0.525], g); }
  const veta = lienzo(1024, 256, (x, w, h) => { x.fillStyle = '#a9713f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? '80,44,20' : '230,190,140'},.25)`; x.lineWidth = 1 + r() * 4; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 16 * (r() - 0.5), w * 0.7, y + 20 * (r() - 0.5), w, y + 10 * (r() - 0.5)); x.stroke(); } });
  mesh(new T.BoxGeometry(3, 0.06, 0.62), mat({ map: veta, roughness: 0.5 }), [0, 0.87, -0.77], g);
  // repisa con frascos y macetas
  mesh(new T.BoxGeometry(0.9, 0.04, 0.2), mat({ color: 0x8a5a32 }), [-0.82, 1.62, -0.98], g);
  [['#e8c14a', 0.2], ['#c7533b', 0.16], ['#7a9e4c', 0.24]].forEach(([c, h], i) => { const x = -1.08 + i * 0.26; mesh(new T.CylinderGeometry(0.075, 0.075, h, 24), mat({ color: c, roughness: 0.25 }), [x, 1.64 + h / 2, -0.98], g); mesh(new T.CylinderGeometry(0.08, 0.08, 0.03, 24), mat({ color: 0x8a5a32 }), [x, 1.655 + h, -0.98], g); });
  const maceta = (x) => { mesh(new T.CylinderGeometry(0.085, 0.065, 0.14, 24), mat({ color: 0xc0603a, roughness: 0.8 }), [x, 0.97, -0.92], g); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 0.09; const h = mesh(new T.SphereGeometry(0.038, 10, 8), mat({ color: i % 3 ? 0x4f8f3a : 0x6cae48 }), [x + d * Math.cos(a), 1.07 + r() * 0.12, -0.92 + d * Math.sin(a)], g); h.scale.set(1, 0.45, 1); h.rotation.set(r(), r() * 3, r()); } };
  maceta(1.3); maceta(-1.32);
  return g;
}

/** Patio del gallinero: cerca de madera, pacas de paja y piedras. familia: patio */
export function crearPatio() {
  const g = new T.Group(), r = azar(57), palo = mat({ color: 0xc08a50, roughness: 0.85 }), paja = mat({ color: 0xe2bd55, roughness: 1 });
  for (let i = -9; i <= 9; i++) { const h = 0.85 + r() * 0.12; mesh(rr(0.16, h, 0.04, 0.05), palo, [i * 0.34, h / 2, -2.2], g).rotation.z = (r() - 0.5) * 0.05; }
  for (const y of [0.32, 0.66]) mesh(new T.BoxGeometry(6.4, 0.07, 0.03), palo, [0, y, -2.16], g);
  for (const [x, z, k] of [[-1.9, -1.3, 1], [2.1, -1.5, 0.85]]) {
    mesh(rr(0.7 * k, 0.42 * k, 0.42 * k, 0.08), paja, [x, 0.21 * k, z], g).rotation.y = x * 0.2;
    for (let i = 0; i < 70; i++) mesh(new T.CylinderGeometry(0.004, 0.004, 0.14, 5), paja, [x + (r() - 0.5) * 0.9 * k, 0.015 + r() * 0.03, z + 0.25 + (r() - 0.5) * 0.4], g, false).rotation.set(Math.PI / 2, 0, r() * 6.28, 'ZXY');
  }
  for (let i = 0; i < 26; i++) { const p = mesh(new T.DodecahedronGeometry(0.02 + r() * 0.035), mat({ color: 0x9a9288, roughness: 1 }), [(r() - 0.5) * 5, 0.012, -1.6 + r() * 2.8], g); p.scale.y = 0.5; }
  return g;
}
