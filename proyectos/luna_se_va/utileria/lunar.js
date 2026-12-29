// Suelo de la Luna, astronauta visto de lejos (sin insignias) y panel de espejos.
import * as THREE from 'three';
import { solido, caja, mat, en, manchas, sombra, resplandor, azar } from './malla.js';

export function crearSueloLunar() {
  const g = new THREE.Group(), roca = mat(0xb9b3c9, { map: manchas('#ffffff', ['#a7a1ba', '#ded8ea', '#8e88a4'], 21, 240, 34), roughness: 0.95 });
  g.add(en(solido(new THREE.SphereGeometry(14, 128, 96), roca, 0.09), 0, -14, 0)); const z = azar(8), hondo = mat(0x77718f, { roughness: 1 });
  for (const [x, zz, r] of [[-2.3, 1.6, 0.6], [2.4, 0.4, 0.75], [0.7, 2.7, 0.42], [-1.0, -2.2, 0.8], [3.1, -2.6, 0.9], [-3.4, -1.0, 0.7], [-0.6, 3.8, 0.5]]) {
    const y = Math.sqrt(196 - x * x - zz * zz) - 14, c = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.16, 12, 40), roca), f = new THREE.Mesh(new THREE.CircleGeometry(r, 36), hondo); c.add(aro, en(f, 0, 0, 0.01)); c.position.set(x, y, zz); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y + 14, zz).normalize()); aro.scale.z = 0.7; g.add(c);
  }
  for (let i = 0; i < 16; i += 1) { const x = z() * 7 - 3.5, zz = z() * 6 - 2.5, k = 0.05 + z() * 0.09; g.add(en(solido(new THREE.IcosahedronGeometry(k, 1), roca, 0.02), x, Math.sqrt(196 - x * x - zz * zz) - 14 + k * 0.4, zz)); }
  return g;
}
/** Mide unas 1,75 unidades. `posar({ brazos, paso })`: brazos 0 abajo, 1 al frente; paso en radianes. */
export function crearAstronauta() {
  const g = new THREE.Group(), blanco = mat(0xf3f1fa), gris = mat(0xb7b9cc), naranja = mat(0xf08a3c), B = 0.035;
  const torso = en(solido(new THREE.CapsuleGeometry(0.27, 0.3, 8, 24), blanco, B), 0, 0.98, 0), mochila = en(caja(0.5, 0.62, 0.24, gris, B), 0, 1.06, -0.32);
  const casco = en(solido(new THREE.SphereGeometry(0.29, 32, 24), blanco, B), 0, 1.5, 0.02), visor = en(solido(new THREE.SphereGeometry(0.215, 32, 24), mat(0xffb52e, { roughness: 0.15, metalness: 0.35, emissive: 0x7a3a00, emissiveIntensity: 0.6 }), 0.025), 0, 1.5, 0.14); visor.scale.set(1.08, 0.86, 0.85);
  const brillo = en(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), -0.09, 1.57, 0.31), pecho = en(caja(0.26, 0.17, 0.08, gris, 0.025), 0, 1.02, 0.27), luz = en(caja(0.06, 0.05, 0.03, naranja, 0), 0.06, 1.03, 0.32);
  g.add(torso, mochila, casco, visor, brillo, pecho, luz);
  const miembro = (x, y, l, r, punta) => { const p = new THREE.Group(); p.add(en(solido(new THREE.CapsuleGeometry(r, l, 6, 18), blanco, B), 0, -l / 2, 0), punta); p.position.set(x, y, 0); g.add(p); return p; };
  const guante = () => en(solido(new THREE.SphereGeometry(0.105, 18, 14), naranja, B), 0, -0.5, 0), bota = () => en(solido(new THREE.CapsuleGeometry(0.115, 0.13, 6, 16), gris, B), 0, -0.55, 0.05, Math.PI / 2, 0, 0);
  const bi = miembro(0.34, 1.2, 0.36, 0.095, guante()), bd = miembro(-0.34, 1.2, 0.36, 0.095, guante()), pi = miembro(0.15, 0.68, 0.4, 0.125, bota()), pd = miembro(-0.15, 0.68, 0.4, 0.125, bota()); g.add(en(sombra(1.1), 0, 0.03, 0));
  g.posar = ({ brazos = 0, paso = 0 }) => { bi.rotation.set(-1.35 * brazos + paso * 0.4 * (1 - brazos), 0, 0.22 * (1 - brazos) - 0.1 * brazos); bd.rotation.set(-1.35 * brazos - paso * 0.4 * (1 - brazos), 0, -0.22 * (1 - brazos) + 0.1 * brazos); pi.rotation.x = -paso * 0.5; pd.rotation.x = paso * 0.5; };
  g.posar({}); return g;
}
/** Panel con rejilla de prismas redondos, inclinado hacia el cielo. `destello(k)`. */
export function crearEspejo() {
  const g = new THREE.Group(), t = new THREE.Group(); t.add(caja(1.0, 1.0, 0.12, mat(0xd6d8e6, { roughness: 0.4, metalness: 0.2 }), 0.04)); const aro = new THREE.CylinderGeometry(0.075, 0.075, 0.04, 20), hoyo = mat(0x4a5272), vid = [];
  for (let i = 0; i < 5; i += 1) for (let j = 0; j < 5; j += 1) { const x = (i - 2) * 0.185, y = (j - 2) * 0.185, m = new THREE.MeshBasicMaterial({ color: 0xbfe8ff }); vid.push([m, i, j]); t.add(en(new THREE.Mesh(aro, hoyo), x, y, 0.065, Math.PI / 2), en(new THREE.Mesh(new THREE.CircleGeometry(0.057, 20), m), x, y, 0.088), en(new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })), x - 0.02, y + 0.02, 0.09)); }
  en(t, 0, 0.42, 0, -0.62); const pata = mat(0x8d90a8), h = en(resplandor(0xbdf0ff, 1, 0), 0, 0.5, 0.35);
  g.add(t, en(caja(0.9, 0.09, 0.09, pata, 0.03), 0, 0.05, 0.36), en(caja(0.09, 0.62, 0.09, pata, 0.03), 0.38, 0.3, -0.3), en(caja(0.09, 0.62, 0.09, pata, 0.03), -0.38, 0.3, -0.3), en(sombra(1.6, 1.3), 0, 0.02, 0), h);
  const a = new THREE.Color(0x7fb6da), b = new THREE.Color(0xffffff); g.destello = (k, t0 = 0) => { for (const [m, i, j] of vid) m.color.copy(a).lerp(b, Math.min(1, 0.25 + 0.75 * Math.max(0, 1 - Math.abs((i + j) - t0 * 8)))); h.scale.setScalar(0.5 + 1.3 * k); h.material.opacity = 0.5 * k; }; g.destello(0); return g;
}
