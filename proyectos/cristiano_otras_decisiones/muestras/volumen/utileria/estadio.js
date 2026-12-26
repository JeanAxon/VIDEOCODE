// Estadio de noche, línea blanca, cifra 1000 con volumen, copa genérica y balón. Sin escudos ni marcas.
import * as THREE from 'three';
import { mate, malla, caja, cilindro, lienzo, tubo, V3 } from './malla.js';
const azar = (i) => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
export const oro = () => new THREE.MeshPhysicalMaterial({ color: '#f0ac2c', metalness: 0.75, roughness: 0.26, clearcoat: 0.5, emissive: '#7a4300', emissiveIntensity: 0.35 });

export function crearEstadio() {
  const g = new THREE.Group();
  const pasto = lienzo(1024, 1024, (c) => {
    for (let i = 0; i < 8; i += 1) { c.fillStyle = i % 2 ? '#1f7a38' : '#17652c'; c.fillRect(0, i * 128, 1024, 128); }
    for (let i = 0; i < 26000; i += 1) { c.fillStyle = i % 2 ? 'rgba(190,240,150,.13)' : 'rgba(5,40,15,.17)'; c.fillRect(azar(i) * 1024, azar(i + 0.37) * 1024, 1.6, 6); }
  }); pasto.wrapS = pasto.wrapT = THREE.RepeatWrapping; pasto.repeat.set(6, 5);
  const suelo = malla(new THREE.PlaneGeometry(90, 75), mate('#ffffff', { map: pasto, roughness: 0.95 })); suelo.rotation.x = -Math.PI / 2; suelo.castShadow = false; g.add(suelo);
  const linea = malla(new THREE.PlaneGeometry(60, 0.34), mate('#f7f5ee', { roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.12 }), 0, 0.006, 0); linea.rotation.x = -Math.PI / 2; linea.castShadow = false; g.add(linea);
  // gradas: tres anillos inclinados con el público pintado
  const publico = lienzo(4096, 256, (c) => {
    c.fillStyle = '#141a3c'; c.fillRect(0, 0, 4096, 256); const tonos = ['#5567b5', '#8b99dd', '#b81f31', '#f2b632', '#f3efe6', '#3a4790', '#2b3570'];
    for (let f = 0; f < 9; f += 1) for (let i = 0; i < 230; i += 1) { const n = f * 400 + i; c.globalAlpha = 0.5 + 0.5 * azar(n + 9); const x = i * 17.8 + (f % 2) * 9; const y = 20 + f * 27; c.fillStyle = tonos[Math.floor(azar(n) * 7)]; c.beginPath(); c.roundRect(x - 6, y + 4, 12, 17, 5); c.fill(); c.fillStyle = ['#c98458', '#8a5636', '#e2ab84'][Math.floor(azar(n + 3) * 3)]; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } c.globalAlpha = 1;
  }); publico.wrapS = THREE.RepeatWrapping; publico.repeat.set(2, 1);
  const mp = new THREE.MeshStandardMaterial({ map: publico, roughness: 1, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: publico, emissiveIntensity: 0.4 }); const muro = mate('#1d2550', { side: THREE.DoubleSide });
  for (let k = 0; k < 3; k += 1) {
    const r = 27 + k * 5; const y = 1.6 + k * 4.4; const a = malla(new THREE.CylinderGeometry(r + 4.4, r, 3.6, 96, 1, true), mp, 0, y + 1.8, 2); a.castShadow = false; const b = malla(new THREE.CylinderGeometry(r, r, 1.6, 96, 1, true), muro, 0, y - 0.8, 2); b.castShadow = false; g.add(a, b);
  }
  // focos
  const halo = lienzo(256, 256, (c) => { const f = c.createRadialGradient(128, 128, 4, 128, 128, 128); f.addColorStop(0, 'rgba(255,250,228,1)'); f.addColorStop(0.18, 'rgba(255,240,195,.5)'); f.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = f; c.fillRect(0, 0, 256, 256); });
  const luzM = new THREE.MeshBasicMaterial({ color: '#fff7dc' }); const poste = mate('#4a5480', { metalness: 0.4 });
  for (const s of [-1, 1]) {
    const x = s * 10; const z = -27; g.add(cilindro(0.22, 0.3, 21, poste, x, 10.5, z), caja(5.4, 2.7, 0.4, poste, x, 21.4, z));
    for (let i = 0; i < 8; i += 1) g.add(malla(new THREE.SphereGeometry(0.46, 16, 12), luzM, x - 1.95 + (i % 4) * 1.3, 20.8 + Math.floor(i / 4) * 1.25, z + 0.3));
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.setScalar(16); h.position.set(x, 21.4, z + 1); g.add(h);
  }
  return g;
}
/** «1000» de oro, de pie en el césped. Alto `h`; centrado en x = 0. */
export function crearMil(h = 3.2) {
  const g = new THREE.Group(); const m = oro(); const an = h * 0.62; const sep = an * 1.12;
  const op = { depth: 0.55, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 40 };
  const uno = new THREE.Shape(); [[-0.12, 0], [0.14, 0], [0.14, 1], [-0.06, 1], [-0.32, 0.82], [-0.32, 0.62], [-0.12, 0.74]].forEach(([x, y], i) => (i ? uno.lineTo(x * h, y * h) : uno.moveTo(x * h, y * h)));
  const ovalo = (F, a, b, inv) => { const s = new F(); s.absellipse(0, h / 2, a, b, 0, Math.PI * 2, inv); return s; };
  const cero = ovalo(THREE.Shape, an / 2, h / 2, false); cero.holes.push(ovalo(THREE.Path, an * 0.22, h * 0.27, true));
  [uno, cero, cero, cero].forEach((s, i) => g.add(malla(new THREE.ExtrudeGeometry(s, op), m, (i - 1.5) * sep + (i === 0 ? 0.25 : 0), 0.05, 0))); const base = caja(sep * 4 + 0.6, 1.95, 1.7, mate('#1a2148', { roughness: 0.4, clearcoat: 0.4 }), 0, -0.975, 0.27, 0.08); g.add(base, caja(sep * 4 + 0.7, 0.1, 1.8, m, 0, -0.05, 0.27, 0.03)); return g;
}
/** Copa genérica de alto 1 (se escala), torneada, con dos asas. */
export function crearCopa() {
  const g = new THREE.Group(); const m = oro(); const p = [[0, 0.16], [0.13, 0.16], [0.12, 0.2], [0.045, 0.25], [0.04, 0.36], [0.07, 0.41], [0.17, 0.5], [0.235, 0.66], [0.26, 0.86], [0.285, 0.99], [0.265, 1.0], [0.24, 0.87], [0.2, 0.66], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(malla(new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(90), 72), m), cilindro(0.2, 0.22, 0.15, mate('#22294f', { roughness: 0.3, clearcoat: 0.6 }), 0, 0.075, 0));
  for (const s of [-1, 1]) g.add(tubo([V3(s * 0.25, 0.9, 0), V3(s * 0.39, 0.93, 0), V3(s * 0.4, 0.74, 0), V3(s * 0.28, 0.58, 0), V3(s * 0.17, 0.52, 0)], [0.024, 0.03, 0.026, 0.022], m, 40, 16)); return g;
}
/** Balón: doce manchas sobre una esfera, pintadas por ángulo con los vértices de un icosaedro. */
export function crearBalon(r = 0.24) {
  const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position; const vs = []; for (let i = 0; i < ico.count; i += 1) { const v = new THREE.Vector3().fromBufferAttribute(ico, i).normalize(); if (!vs.some((w) => w.distanceTo(v) < 0.01)) vs.push(v); }
  const tx = lienzo(1024, 512, (c) => { const im = c.createImageData(1024, 512); const v = new THREE.Vector3(); for (let y = 0; y < 512; y += 1) for (let x = 0; x < 1024; x += 1) { const ph = (x / 1024) * Math.PI * 2; const th = (y / 512) * Math.PI; v.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); const ds = vs.map((w) => v.angleTo(w)).sort((a, b) => a - b); const k = ds[0] < 0.36 || (ds[1] - ds[0] < 0.035) ? 24 : 244; const o = (y * 1024 + x) * 4; im.data.set([k, k, k + 4, 255], o); } c.putImageData(im, 0, 0); });
  return malla(new THREE.SphereGeometry(r, 48, 32), mate('#ffffff', { map: tx, roughness: 0.4, clearcoat: 0.4 }));
}
