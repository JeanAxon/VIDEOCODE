// Escena 19: la franja donde se mueve la estatura del hijo.
import * as THREE from 'three';
import { mate, lienzo, malla } from './malla.js';
import { CM } from './papel.js';
/** Tarjeta de papel con la franja de 158 a 178 cm pintada a la altura exacta. Pies en y = 0. */
export function crearFranja({ de = 158, a = 178, ancho = 0.30 } = {}) {
  const alto = 190; const E = 6; const W = Math.round((ancho / CM) * E); const H = alto * E; const Y = (cm) => H - cm * E; const t = lienzo(W, H, (g) => { g.fillStyle = '#f3ead6'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2a93b'; g.fillRect(0, Y(a), W, (a - de) * E); g.strokeStyle = '#b86a12'; g.lineWidth = 7; g.setLineDash([26, 16]); for (const v of [de, a]) { g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(W, Y(v)); g.stroke(); } g.setLineDash([]); g.strokeStyle = 'rgba(120,96,60,.5)'; g.lineWidth = 5; g.strokeRect(3, 3, W - 6, H - 6); });
  const g = new THREE.Group(); const m = malla(new THREE.BoxGeometry(ancho, alto * CM, 0.004), [0, 1, 2, 3].map(() => mate('#efe6d2', { roughness: 1 })).concat([mate('#ffffff', { map: t, roughness: 1, specularIntensity: 0.1 }), mate('#efe6d2', { roughness: 1 })]), 0, (alto * CM) / 2, 0); g.add(m); g.colocar = (x, y, z, giro = 0) => { g.position.set(x, y, z); g.rotation.y = giro; return g; }; return g;
}
/** La mesa vista desde abajo: el tablero de madera y solo la orilla del mantel del lado de la pareja. Para el plano de las manos. */
export function crearBajoMesa() {
  const g = new THREE.Group(); const veta = lienzo(1024, 512, (c, W, H) => { c.fillStyle = '#b57a4a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 70; i += 1) { const y = (i / 70) * H; c.strokeStyle = i % 3 ? 'rgba(60,32,16,.22)' : 'rgba(190,130,84,.20)'; c.lineWidth = 2 + (i % 4); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + 9 * Math.sin(i * 2.1), W * 0.6, y - 9 * Math.sin(i * 1.3), W, y + 5 * Math.sin(i)); c.stroke(); } });
  g.add(malla(new THREE.BoxGeometry(2.33, 0.06, 1.47), mate('#ffffff', { map: veta, roughness: 0.85, emissive: new THREE.Color('#c98e5c'), emissiveMap: veta, emissiveIntensity: 0.55 }), 0.17, 1.095, 0));
  const cuadros = lienzo(1536, 64, (c, W, H) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(228,92,66,.55)'; for (let x = 0; x < W; x += 128) c.fillRect(x, 0, 64, H); c.fillRect(0, 0, W, 34); });
  const orilla = new THREE.PlaneGeometry(2.42, 0.10, 240, 4); const p = orilla.attributes.position; for (let i = 0; i < p.count; i += 1) { const k = 0.5 - p.getY(i) / 0.10; p.setZ(i, 0.016 * k * Math.sin(p.getX(i) * 21)); p.setY(i, p.getY(i) - 0.006 * k * Math.cos(p.getX(i) * 21)); } orilla.computeVertexNormals();
  g.add(malla(orilla, mate('#ffffff', { map: cuadros, roughness: 1, side: THREE.DoubleSide }), 0.17, 1.082, -0.765)); g.visible = false; return g;
}
