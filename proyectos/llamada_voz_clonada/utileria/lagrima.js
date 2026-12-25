// Una lágrima que resbala por la mejilla. Va dentro de la cabeza, así que la sigue; cada `lado` la apaga.
import * as THREE from 'three';
import { mate, malla, mez, suave } from './malla.js';

/** .caer(k): 0 asoma en el ojo, 1 llega a la mandíbula. s: 1 ojo izquierdo de ella, −1 derecho. */
export function lagrima(e, persona, s = 1) {
  const clave = `lagrima_${persona.tipo}_${s}`; if (e[clave]) return e[clave]; const geo = new THREE.SphereGeometry(1, 30, 24); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const y = p.getY(i); const k = y > 0 ? 1 - 0.62 * y : 1; p.setXYZ(i, p.getX(i) * k, y * (y > 0 ? 1.5 : 0.95), p.getZ(i) * k); } geo.computeVertexNormals();
  const m = malla(geo, mate('#d9efff', { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82, emissive: '#5f8fb0', emissiveIntensity: 0.25 })); m.castShadow = false; const g = e.extra(new THREE.Group(), persona.cabeza); g.add(m); const { x: X, r: R } = persona.ficha.ojo;
  g.caer = (k) => { g.visible = k > 0; const q = suave(k); const x = s * (X + 0.030 + 0.020 * Math.sin(q * 2.4)); const y = mez(-R * 0.86, -0.285, q); const z = persona.zCara(x, y); const t = 0.0165 * Math.min(1, k * 6); m.scale.set(t, t * mez(1, 1.25, q), t * 0.75); g.position.set(x, y, z + 0.007); }; e[clave] = g; return g;
}
