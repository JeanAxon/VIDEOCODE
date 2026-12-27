// Formas comunes de los aparatos de la sala: placa con huecos reales, luz piloto con halo y anclas giradas.
import * as THREE from 'three';
import { pieza, grupo, lienzo } from './materiales.js';

const contorno = (p, x, y, w, h, r) => { const a = w / 2; const c = h / 2; const q = Math.min(r, a - 1e-5, c - 1e-5); p.moveTo(x - a + q, y - c); p.lineTo(x + a - q, y - c); p.absarc(x + a - q, y - c + q, q, -Math.PI / 2, 0); p.lineTo(x + a, y + c - q); p.absarc(x + a - q, y + c - q, q, 0, Math.PI / 2); p.lineTo(x - a + q, y + c); p.absarc(x - a + q, y + c - q, q, Math.PI / 2, Math.PI); p.lineTo(x - a, y - c + q); p.absarc(x - a + q, y - c + q, q, Math.PI, Math.PI * 1.5); return p; };
/** Placa en el plano XY, de z = 0 a z = d, con huecos [[x, y, ancho, alto, radio], ...] que la atraviesan. */
export function placaHueca(w, h, d, r, huecos, mat, { b = Math.min(d * 0.25, 0.002), curvas = 8 } = {}) {
  const s = contorno(new THREE.Shape(), 0, 0, w - 2 * b, h - 2 * b, Math.max(1e-4, r - b)); for (const [x, y, a, c, q] of huecos) s.holes.push(contorno(new THREE.Path(), x, y, a + 2 * b, c + 2 * b, q + b));
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: curvas }); g.translate(0, 0, b); return pieza(g, mat);
}
let halo = null;
/** Luz piloto que mira a +Z. poner(k, color): 0 apagada, 1 encendida. */
export function crearPiloto(r = 0.0022, { aro = 5 } = {}) {
  halo ||= lienzo(128, 128, (c) => { const d = c.createRadialGradient(64, 64, 3, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,.85)'); d.addColorStop(0.3, 'rgba(255,255,255,.28)'); d.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); });
  const luz = pieza(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ toneMapped: false }), 0, 0, 0.0004); const h = pieza(new THREE.PlaneGeometry(r * 2 * aro, r * 2 * aro), new THREE.MeshBasicMaterial({ map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 0, 0, 0.0009);
  for (const x of [luz, h]) { x.castShadow = false; x.receiveShadow = false; } const g = grupo(luz, h);
  g.poner = (k = 1, color = '#FFFFFF') => { luz.material.color.set('#3B3F49').lerp(new THREE.Color(color), k); h.visible = k > 0.01; h.material.color.set(color); h.material.opacity = 0.75 * k; return g; }; return g.poner(1);
}
/** Ancla con giro: su +Z apunta hacia donde sale el cable. */
export const girada = (o, rx, ry) => { o.rotation.set(rx, ry, 0); return o; };
