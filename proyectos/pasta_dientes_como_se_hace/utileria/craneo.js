// Cabeza transparente con el nervio (beat 1) y rayitas de golpe. Sale de la muestra elegida.
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, mez, bola, caja, tubo, malla, crearTubo } from '@libreria/piezas3d/index.js';
import { plano, sinTinta } from './tinta.js';

/** Calavera de dibujo dentro de la cabeza (unidades de cabeza.js) con el diente que duele. */
export function calavera() {
  const g = new THREE.Group(); const h = toon('#a9c3ee'); const d = toon('#eef4ff'); const n = plano('#2a3d78');
  const cr = malla(new THREE.SphereGeometry(1, 48, 36), h, 0, 0.115, -0.05); cr.scale.set(0.262, 0.275, 0.315); g.add(cr, bola(0.17, h, 0, -0.06, 0.10, 1.02, 0.82, 0.92));
  for (const s of [-1, 1]) { g.add(bola(0.066, n, s * 0.098, 0.015, 0.232, 1.05, 1, 0.55), tubo([[s * 0.10, -0.075, 0.232], [s * 0.185, -0.070, 0.12], [s * 0.225, -0.035, -0.02]], [0.026, 0.024, 0.018], h, 18, 14)); }
  g.add(bola(0.030, n, 0, -0.085, 0.252, 0.85, 1.25, 0.5));
  const mand = new THREE.Group(); g.add(mand); for (const s of [-1, 1]) mand.add(tubo([[s * 0.205, -0.045, -0.055], [s * 0.198, -0.20, -0.045], [s * 0.178, -0.300, 0.005], [s * 0.120, -0.352, 0.130], [0, -0.372, 0.215]], [0.030, 0.036, 0.044, 0.042, 0.046], h, 40, 18));
  let malo = null; const N = 13; for (let i = 0; i < N; i += 1) { const f = mez(-1.42, 1.42, i / (N - 1)); const x = 0.142 * Math.sin(f); const z = 0.085 + 0.142 * Math.cos(f); const a = Math.abs(f); const w = a > 0.75 ? 0.040 : 0.033;
    const up = caja(w, 0.060, 0.034, d, x, -0.178, z, 0.011); up.rotation.y = f; g.add(up); const lo = caja(w, 0.062, 0.036, d, x * 0.98, -0.292, z * 0.98, 0.011); lo.rotation.y = f; mand.add(lo); if (i === N - 3) malo = lo; }
  malo.material = plano('#ff2a1c', { depthTest: false, transparent: true }); malo.renderOrder = 7; malo.scale.set(1.35, 1.35, 1.35); const o = malo.position; const nervio = crearTubo(plano('#ff3b2f', { depthTest: false, transparent: true }), { seg: 80, lados: 12 }).poner([[o.x, o.y - 0.02, o.z], [o.x + 0.030, o.y - 0.055, o.z - 0.06], [0.198, -0.25, -0.02], [0.215, -0.10, -0.045], [0.215, 0.06, 0.0], [0.190, 0.20, 0.0], [0.10, 0.31, 0.0], [0.0, 0.33, 0.0]], [0.013, 0.012, 0.012, 0.012, 0.013, 0.014, 0.016, 0.018]); nervio.renderOrder = 8; sinTinta(nervio); g.add(nervio);
  const total = nervio.geometry.index.count; const onda = [0, 1, 2].map(() => { const m = sinTinta(bola(0.030, plano('#ffd23f', { depthTest: false, transparent: true }))); m.renderOrder = 9; g.add(m); return m; }); const curva = new THREE.CatmullRomCurve3([[o.x, o.y, o.z], [o.x + 0.030, o.y - 0.055, o.z - 0.06], [0.198, -0.25, -0.02], [0.215, -0.10, -0.045], [0.215, 0.06, 0], [0.190, 0.20, 0], [0.10, 0.31, 0], [0, 0.33, 0]].map((q) => V3(...q)), false, 'centripetal');
  g.poner = (k, t) => { nervio.geometry.setDrawRange(0, Math.floor((total * k) / 6) * 6); const l = 1.55 + 0.25 * Math.max(0, Math.sin(t * 13)); malo.scale.setScalar(l); onda.forEach((m, i) => { const u = (t * 1.25 + i / 3) % 1; m.visible = u < k; m.position.copy(curva.getPoint(Math.min(0.999, u))); m.scale.setScalar(0.8 + 0.5 * Math.sin(u * Math.PI)); }); mand.position.y = -0.012 - 0.006 * Math.sin(t * 40); }; return g;
}
export const vidrio = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: {}, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.7); gl_FragColor = vec4(mix(vec3(0.07,0.14,0.42),vec3(0.62,0.84,1.0),f), mix(0.42,0.95,f)); }' });

/** Rayitas de dolor alrededor de un punto, siempre hacia la cámara. */
export function rayitas(n, r0, r1, color) { const g = new THREE.Group(); for (let i = 0; i < n; i += 1) { const a = mez(-0.95, 0.95, i / (n - 1)); const m = sinTinta(tubo([[Math.sin(a) * r0, Math.cos(a) * r0, 0], [Math.sin(a) * r1, Math.cos(a) * r1, 0]], [0.011, 0.005], plano(color), 4, 8)); g.add(m); } return g; }

