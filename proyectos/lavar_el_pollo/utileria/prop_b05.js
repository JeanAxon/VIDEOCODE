// Parte 05 (y lo que comparten 05 a 08): bote en la mano, bacterias dormilonas, rastro, apagón que se deshace solo y frente del mueble.
import * as THREE from 'three';
import { crearBacteria } from './bacteria.js';
import { M } from './cocina_casa.js';
import { asentar, superficie } from './contacto.js';
import { crearDiamantina } from './diamantina.js';
import { manoSobre } from './manos.js';
import { crearAdulta } from './persona.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lim = (x) => Math.min(1, Math.max(0, x));
/** La científica de la melena castaña: la misma en la 05 y la 08. */
export const cientifica = (C) => { const p = C.tener('cientifica05', () => crearAdulta('cientifica')); if (!C.personas.some(([n]) => n === 'cientifica')) C.personas.push(['cientifica', p]); return p; };
/** Baja las luces de la casa. No usa `crearApagon`: ese deja una luz encendida en las demás partes; aquí `limpio` lo deshace todo. */
export function apagar(C, k, { resto = 0.03, luna = 0.9, frente = 0.5 } = {}) {
  const noche = C.tener('noche05', () => { const g = new THREE.Group(); const h = new THREE.HemisphereLight('#a9baf5', '#4c5a92', 1); const d = new THREE.DirectionalLight('#c3cffa', 1); d.position.set(-2.5, 3.6, 5); const v = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.7), new THREE.MeshBasicMaterial({ color: '#0d1530', transparent: true })); v.position.set(0.04, 2.95, -3.2); g.add(h, v, d, d.target); return { grupo: g, h, v, d }; });
  noche.grupo.visible = k > 0.001; const f = 1 - k * (1 - resto); C.luz.forEach(({ o }) => { o.intensity *= f; }); C.escena.environmentIntensity *= f; noche.h.intensity = luna * k; noche.d.intensity = frente * k; noche.v.material.opacity = 0.96 * k; C.cielo.material.color.multiplyScalar(1 - 0.93 * k);
}
/** Frente del mueble del lado de la cámara: sin él, desde lejos se ve el hueco bajo la cubierta. */
export function crearFrente() {
  const g = new THREE.Group(); const mad = M('#c98d4e', 0.6); const osc = M('#a8692f', 0.6); const bronce = M('#e6c078', 0.3, { metalness: 0.7 }); const panel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.30, 0.04), mad); panel.position.set(0, 0.655, 1.84); panel.receiveShadow = true; g.add(panel);
  for (let i = -2; i <= 2; i += 1) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.04, 0.03), osc); p.position.set(i * 0.84, 0.66, 1.870); const q = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 0.014), mad); q.position.set(i * 0.84, 0.66, 1.888); const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 18, 14), bronce); b.position.set(i * 0.84 + 0.32, 0.98, 1.905); p.castShadow = p.receiveShadow = q.receiveShadow = true; g.add(p, q, b); } return g;
}
export const BOTE = { H: 0.24, R: 0.27 * 0.24 };
export const crearBote = () => crearDiamantina({ H: BOTE.H });
const POSE_BOTE = { d: [[0.34, 0.52, 0.36, 0.08], [0.36, 0.54, 0.38, 0.01], [0.38, 0.56, 0.40, -0.06], [0.42, 0.58, 0.42, -0.14]], p: [[0.80, -0.46, 0.38], [0.42, -0.72, 0.55]] };
/** Mano que rodea el bote por el costado: gira con él cuando se voltea. `s`: −1 derecha, +1 izquierda. */
export function agarrarBote(p, s, bote, { alto = 0.40, codo = [s * 0.9, -0.5, -0.2] } = {}) {
  bote.updateMatrixWorld(true); const q = bote.getWorldQuaternion(new THREE.Quaternion()); const N = V(s, 0, -0.25).normalize(); const P = N.clone().multiplyScalar(BOTE.R).setY(BOTE.H * alto); const d = V(0.25 * s, 0, 1);
  return asentar(p, s, manoSobre(p, s, bote.localToWorld(P), N.applyQuaternion(q), { hacia: d.applyQuaternion(q), codo, pose: POSE_BOTE }), superficie([bote]));
}
let parpado = null;
/** Bacteria con sueño: párpados y una boca que bosteza. `poner(t, sueño, bostezo)`. */
export function crearDormilona(largo, semilla) {
  parpado ??= { g: new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), m: new THREE.MeshPhysicalMaterial({ color: '#5a0fd0', roughness: 0.3, clearcoat: 1, emissive: '#5a14d8', emissiveIntensity: 0.7 }), b: new THREE.SphereGeometry(1, 22, 16), n: new THREE.MeshPhysicalMaterial({ color: '#2a0640', roughness: 0.4 }), l: new THREE.MeshPhysicalMaterial({ color: '#ff7f9c', roughness: 0.35 }) };
  const b = crearBacteria({ largo, semilla, brillo: 0.7 }); const d = b.grupo.children[0]; const tapas = [-1, 1].map((s) => { const o = new THREE.Mesh(parpado.g, parpado.m); o.scale.set(0.262, 0.298, 0.232); o.position.set(s * 0.235, 0.86, 0.71); d.add(o); return o; }); const boca = new THREE.Mesh(parpado.b, parpado.n); boca.position.set(0, 0.42, 1.035); const lengua = new THREE.Mesh(parpado.b, parpado.l); lengua.position.set(0, 0.30, 1.085); d.add(boca, lengua);
  return { ...b, base: b.grupo.scale.x, poner(t, sueño = 0.6, bosteza = 0) { b.mover(t * 0.5); const s = sueño + (1 - sueño) * bosteza; tapas.forEach((o) => { o.rotation.x = -0.75 + 1.35 * s; }); boca.scale.set(0.10 + 0.08 * bosteza, 0.025 + 0.20 * bosteza, 0.07); lengua.scale.set(0.09 * bosteza + 0.001, 0.07 * bosteza + 0.001, 0.045); lengua.position.y = 0.42 - 0.12 * bosteza; } };
}
/** Punto y normal de una superficie mirando desde arriba. */
export function pisar(sup, x, z, y0) { const h = (a, b) => y0 + sup(V(a, y0, b), V(0, 1, 0), 0.4); const e = 0.012; const y = h(x, z); return { p: V(x, y, z), n: V(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize() }; }
/** Puntito de diamantina que se queda pegado. */
export function crearPunto() { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: '#8a2bff', metalness: 0.4, roughness: 0.22, side: THREE.DoubleSide, emissive: '#7a14ff', emissiveIntensity: 0.9 }); for (let i = 0; i < 26; i += 1) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.0062 - 0.00008 * i, 6), m); const a = i * 2.4; const r = 0.0042 * Math.sqrt(i); h.position.set(Math.cos(a) * r, Math.sin(a) * r * 1.2, 0.0012 + 0.0006 * (i % 4)); h.rotation.set(Math.sin(i * 3) * 0.5, Math.cos(i * 5) * 0.5, i); g.add(h); } return g; }
/** Rastro que solo se ve a oscuras: manchas que brillan, una tras otra. `lugares`: [x, y, z, talla]. */
export function crearRastro(lugares) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const f = x.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(190,120,255,1)'); f.addColorStop(0.28, 'rgba(130,40,255,.85)'); f.addColorStop(1, 'rgba(110,20,255,0)'); x.fillStyle = f; x.fillRect(0, 0, 128, 128); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const grupo = new THREE.Group(); const l = lugares.map(([a, y, z, e], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.set(-Math.PI / 2, 0, i); m.position.set(a, y, z); m.scale.set(e * 4.2, e * 3.4, 1); m.renderOrder = 4; const b = crearBacteria({ largo: e * 1.25, semilla: i, brillo: 1.3 }); b.apoyar(V(a, y, z), V(0, 1, 0), V(Math.sin(i * 2.1), 0, 1)); grupo.add(m, b.grupo); return { m, b, e: b.grupo.scale.x }; });
  const luz = new THREE.PointLight('#8a35ff', 0, 1.1, 1.6); grupo.add(luz);
  return { grupo, poner(t, k, brillo) { const n = l.length; l.forEach(({ m, b, e }, i) => { const s = lim(k * (n + 1.5) - i) * brillo; m.material.opacity = s; m.visible = b.grupo.visible = s > 0.02; b.grupo.scale.setScalar(e * Math.max(0.01, s)); b.mover(t); }); const j = Math.min(n - 1, Math.max(0, Math.floor(k * n))); luz.position.set(lugares[j][0], lugares[j][1] + 0.2, lugares[j][2]); luz.intensity = 0.35 * brillo * lim(k * 6); } };
}
