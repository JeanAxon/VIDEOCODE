// Beats 12 y 13: el sitio donde quedan frente a frente, las telarañas y el Sol hinchado y rojo.
import * as THREE from 'three';
import { SUPERFICIE, BASE, TINTA } from './rasgos.js';
import { crearPlaneta } from './planeta.js';
import { textura, plano, en, resplandor, azar } from './malla.js';
import { V } from './tiempo.js';

export const SITIO_TIERRA = V(-1.12, 0.6, 0), SITIO_LUNA = V(1.72, 0.75, 0);

const ovalo = (lon, lat, rx, ry, z = null, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = z ? 0.75 + z() * 0.5 : 1; return [lon + Math.cos(a) * rx * k, lat + Math.sin(a) * ry * k]; });
function registrarSol() { // se registra aquí y no en rasgos.js: es la única escena que lo usa
  if (SUPERFICIE.sol_rojo) return; const z = azar(21), s = [];
  for (let i = 0; i < 26; i += 1) s.push({ pts: ovalo(z() * 360 - 180, z() * 130 - 65, 10 + z() * 20, 5 + z() * 9, z), color: ['#ff7a2a', '#c8201a', '#ff9a3c', '#d93a14'][i % 4], op: 0.5 });
  for (let i = 0; i < 40; i += 1) s.push({ pts: ovalo(z() * 360 - 180, z() * 140 - 70, 2 + z() * 4, 1.5 + z() * 3, z), color: i % 3 ? '#a3161a' : '#ffc06a', op: 0.45 });
  for (const l of [-1, 1]) s.push({ pts: ovalo(l * 19, -6.5, 11.5, 5.2), color: '#7d1020', op: 0.85 }, { pts: ovalo(l * 19, -4.6, 10.5, 4.6), color: '#c9331f', op: 0.9 });
  SUPERFICIE.sol_rojo = s; BASE.sol_rojo = '#ee4a1c';
}
/** Sol con cara y ojeras. `llamas(t, hincha)` mueve la corona de lenguas. */
export function crearSolRojo(radio = 4.4) {
  registrarSol(); const p = crearPlaneta('sol_rojo', radio, { halo: 0, borde: 0.028 }), m = p.cabeza.children[0].material;
  m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.62; m.roughness = 1;
  const lenguas = (R, A) => { const s = new THREE.Shape(), n = 22, N = n * 14; for (let i = 0; i <= N; i += 1) { const q = i / N * 6.2832, f = (i % 14) / 14, pico = f < 0.62 ? (f / 0.62) ** 1.7 : ((1 - f) / 0.38) ** 1.4, r = R + A * pico * (0.7 + 0.3 * Math.sin(Math.floor(i / 14) * 2.4)); s[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } return new THREE.ShapeGeometry(s); };
  const corona = new THREE.Group(); corona.add(en(new THREE.Mesh(lenguas(radio * 1.045, radio * 0.12), plano(0xff8a2b)), 0, 0, -0.1), en(new THREE.Mesh(lenguas(radio * 1.07, radio * 0.135), plano(new THREE.Color(TINTA))), 0, 0, -0.2));
  const luz = en(resplandor(0xff3a18, radio * 5.2, 0.85), 0, 0, -0.6); p.grupo.add(corona, luz);
  p.llamas = (t) => { corona.rotation.z = t * 0.16; corona.scale.setScalar(1 + 0.012 * Math.sin(t * 5)); luz.material.opacity = 0.8 + 0.08 * Math.sin(t * 4); };
  return p;
}

const trazo = (x, pts, a) => { x.beginPath(); pts.forEach(([u, v], i) => (i ? x.quadraticCurveTo(...a(u, v, pts[i - 1]), u, v) : x.moveTo(u, v))); x.stroke(); };
/** Telaraña colgada entre las dos (plano z = 0: cada planeta tapa lo suyo) y otra pegada a la cabeza de la Tierra. */
export function crearTelas(radioTierra) {
  const grupo = new THREE.Group(), S = 1024, L = 3.0, C = V(0.72, 0.95, 0), px = (x, y) => [(x - C.x + L / 2) / L * S, (C.y + L / 2 - y) / L * S];
  const [cx, cy] = px(0.68, 0.98), rayos = Array.from({ length: 13 }, (_, i) => i / 13 * 6.2832 + 0.12 * Math.sin(i * 5));
  const zona = (x) => { x.beginPath(); x.moveTo(...px(-0.45, 1.98)); x.quadraticCurveTo(...px(0.75, 1.42), ...px(1.6, 1.62)); x.lineTo(...px(2.0, 0)); x.quadraticCurveTo(...px(0.8, 0.42), ...px(-0.2, -0.62)); x.closePath(); };
  const lamina = (pinta) => en(new THREE.Mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshBasicMaterial({ map: textura(S, S, (x) => { x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.save(); zona(x); x.clip(); pinta(x); x.restore(); }), transparent: true, depthWrite: false, toneMapped: false })), C.x, C.y, 0);
  const radios = lamina((x) => { x.lineWidth = 8; for (const q of rayos) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(q) * 900, cy + Math.sin(q) * 900); x.stroke(); } x.lineWidth = 14; zona(x); x.stroke(); });
  const vueltas = lamina((x) => { x.lineWidth = 6; for (const r of [55, 110, 170, 240, 320, 410]) trazo(x, [...rayos, rayos[0] + 6.2832].map((q) => [cx + Math.cos(q) * r, cy + Math.sin(q) * r]), (u, v, p) => [cx + ((u + p[0]) / 2 - cx) * 0.8, cy + ((v + p[1]) / 2 - cy) * 0.8]); });
  // Telaraña redonda pegada a la frente: parche curvo como el de la cara, girado hacia arriba y a la izquierda.
  const A = 0.5, gorro = new THREE.Mesh(new THREE.SphereGeometry(radioTierra * 1.02, 32, 32, Math.PI / 2 - A, 2 * A, Math.PI / 2 - A, 2 * A), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: textura(S, S, (x) => {
    x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.lineWidth = 15; const qs = Array.from({ length: 9 }, (_, i) => i / 9 * 6.2832 + 0.15 * Math.sin(i * 4)), P = (q, r) => [512 + Math.cos(q) * r, 512 + Math.sin(q) * r];
    qs.forEach((q, i) => { x.beginPath(); x.moveTo(512, 512); x.lineTo(...P(q, 420 + 70 * Math.sin(i * 2.7))); x.stroke(); }); x.lineWidth = 11;
    for (const r of [90, 180, 275, 370]) trazo(x, [...qs, qs[0] + 6.2832].map((q) => P(q, r)), (u, v, p) => [512 + ((u + p[0]) / 2 - 512) * 0.82, 512 + ((v + p[1]) / 2 - 512) * 0.82]);
  }) })); gorro.rotation.set(-0.62, -0.85, 0, 'YXZ'); gorro.renderOrder = 2;
  grupo.add(radios, vueltas);
  return { grupo, gorro, poner(k1, k2, suelta = 0) { for (const [m, k] of [[radios, k1], [vueltas, k2]]) { m.visible = k > 0.01 && suelta < 0.99; m.material.opacity = 0.92 * k * (1 - suelta); m.scale.setScalar(0.75 + 0.25 * k); m.position.y = C.y - 1.3 * suelta; m.rotation.z = -0.5 * suelta; } gorro.material.opacity = 0.92 * k1; gorro.visible = k1 > 0.01; } };
}
