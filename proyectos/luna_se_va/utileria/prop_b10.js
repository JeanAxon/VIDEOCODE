// El Sol con cara, la corona del eclipse y una colina sin casas. Beat 10. `crearSol` tiene los mismos métodos que `crearPlaneta`.
import * as THREE from 'three';
import { rasgos, TINTA } from './rasgos.js';
import { V } from './tiempo.js';
import { lienzo, textura, manchas, halo, resplandor, solido, mat, en, plano, azar } from './malla.js';

const AB = 0.95, K = 1024 / (2 * AB);
export function crearSol(radio, { color = '#ffc21f', tonos = ['#ff9a1a', '#ffe06a', '#ffae1f', '#fff0a0'], brillo = 0xffb040, borde = 0.05 } = {}) {
  const grupo = new THREE.Group(), cabeza = new THREE.Group(), bola = new THREE.Mesh(new THREE.SphereGeometry(radio, 96, 64), new THREE.MeshBasicMaterial({ map: manchas(color, tonos, 61, 150, 80), toneMapped: false })), contorno = new THREE.Mesh(new THREE.SphereGeometry(radio * (1 + borde), 64, 48), new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide }));
  const c = lienzo(1024, 1024), x = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const cara = new THREE.Mesh(new THREE.SphereGeometry(radio * 1.006, 64, 64, Math.PI / 2 - AB, 2 * AB, Math.PI / 2 - AB, 2 * AB), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })), aura = halo(brillo, radio, 0.95), luz = resplandor(brillo, radio * 7, 0.55); luz.position.z = -radio * 1.2; aura.position.z = -radio * 0.6;
  cabeza.add(bola, cara); grupo.add(cabeza, contorno, aura, luz); let pintada = '';
  return { grupo, tipo: 'sol', radio, cabeza, contorno,
    punto: (px = 0, py = 0, k = 1) => cabeza.localToWorld(V(Math.sin(px) * Math.cos(py), -Math.sin(py), Math.cos(px) * Math.cos(py)).multiplyScalar(radio * k)), boca() { return this.punto(0, 0.3); },
    brillar(k) { aura.material.opacity = 0.95 * k; luz.material.opacity = 0.55 * k; },
    actualizar({ gesto = {}, mira = [0, 0], ladeo = 0, gira = 0 }) {
      cabeza.rotation.set(mira[1], mira[0], ladeo, 'YXZ'); bola.rotation.y = gira; const clave = JSON.stringify(gesto, (_, v) => (typeof v === 'number' ? Math.round(v * 500) / 500 : v)); if (clave === pintada) return; pintada = clave;
      x.globalAlpha = 1; x.clearRect(0, 0, 1024, 1024); x.lineJoin = x.lineCap = 'round';
      for (const e of rasgos(gesto)) { x.globalAlpha = e.op || 1; x.beginPath(); e.pts.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo']((u + AB) * K, (v + AB) * K)); if (e.cierra) x.closePath(); if (e.relleno) { x.fillStyle = e.relleno; x.fill(); } if (e.trazo) { x.strokeStyle = e.trazo; x.lineWidth = e.ancho * K; x.stroke(); } } tex.needsUpdate = true;
    } };
}
/** Corona: hebras blancas alrededor de un disco de radio 1. `brillar(k, giro)`. */
export function crearCorona(radio) {
  const map = textura(1024, 1024, (x) => { const z = azar(71); x.translate(512, 512); const R = 200; const g = x.createRadialGradient(0, 0, R * 0.97, 0, 0, R * 1.75); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.16, 'rgba(255,250,235,.72)'); g.addColorStop(0.5, 'rgba(190,205,255,.24)'); g.addColorStop(1, 'rgba(150,170,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.75, 0, 6.28318); x.arc(0, 0, R * 0.96, 0, 6.28318, true); x.fill();
    for (let i = 0; i < 170; i += 1) { const a = z() * 6.2832, l = R * (1.25 + z() ** 2.2 * 1.25 * (0.55 + 0.45 * Math.abs(Math.cos(a)))), q = 0.018 + z() * 0.05, d = (z() - 0.5) * 0.12, h = x.createRadialGradient(0, 0, R * 0.96, 0, 0, l); h.addColorStop(0, 'rgba(255,252,240,.42)'); h.addColorStop(1, 'rgba(200,215,255,0)'); x.fillStyle = h; x.beginPath(); x.moveTo(Math.cos(a - q) * R * 0.96, Math.sin(a - q) * R * 0.96); x.quadraticCurveTo(Math.cos(a) * l * 0.7, Math.sin(a) * l * 0.7, Math.cos(a + d) * l, Math.sin(a + d) * l); x.quadraticCurveTo(Math.cos(a + q * 0.6) * l * 0.65, Math.sin(a + q * 0.6) * l * 0.65, Math.cos(a + q) * R * 0.96, Math.sin(a + q) * R * 0.96); x.fill(); } });
  const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m), g = new THREE.Group(); g.add(o); const T = radio * 1024 / 200;
  g.brillar = (k, giro = 0) => { m.opacity = k; o.visible = k > 0.005; o.scale.setScalar(T * (0.9 + 0.1 * k)); o.rotation.z = giro; }; g.brillar(0); return g;
}
/** Colina sin casas, con matas y flores. */
export function crearColina() {
  const g = new THREE.Group(), z = azar(81), hierba = mat(0x3f8f5a); g.add(en(solido(new THREE.SphereGeometry(9, 96, 64), mat(0x3a8a55, { map: manchas('#ffffff', ['#a8d89a', '#d8ffc4', '#7fae86'], 82, 260, 26) }), 0.09), 0.6, -9, 0), en(solido(new THREE.SphereGeometry(10, 96, 64), mat(0x2b6a5a, { map: manchas('#ffffff', ['#a8c89a', '#d8f0c4'], 83, 200, 26) }), 0.09), -5, -11.0, -4));
  for (let i = 0; i < 26; i += 1) { const x = z() * 5.6 - 2.2, zz = z() * 3.2 - 0.2, y = Math.sqrt(81 - (x - 0.6) ** 2 - zz * zz) - 9, m = new THREE.Group(); for (const a of [-0.45, 0, 0.45]) m.add(en(solido(new THREE.ConeGeometry(0.045, 0.34, 8), hierba, 0.022), a * 0.16, 0.13, 0, 0, 0, -a)); if (i % 4 === 0) m.add(en(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6), plano(TINTA)), 0.12, 0.2, 0), en(solido(new THREE.SphereGeometry(0.085, 14, 10), mat(i % 8 ? 0xffd23f : 0xff8fae), 0.025), 0.12, 0.42, 0)); g.add(en(m, x, y, zz)); }
  return g;
}
