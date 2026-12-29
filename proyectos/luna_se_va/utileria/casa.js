// La curva de la Tierra de noche con una casa encendida y árboles (muestra elegida). Sirve para los beats 01 y 14.
import * as THREE from 'three';
import { solido, caja, mat, en, manchas, sombra, resplandor } from './malla.js';

export function crearCasa({ pared = 0xe8a07a, techo = 0xb03a4a } = {}) {
  const g = new THREE.Group(), luz = mat(0xffd76a, { emissive: 0xffd76a, emissiveIntensity: 1.6 });
  g.add(caja(1.5, 1.15, 1.1, mat(pared, { map: manchas('#ffffff', ['#e8cfc0', '#ffe9d8', '#d9b9a8'], 4, 60, 90) })), en(solido(new THREE.CylinderGeometry(0.02, 1.15, 0.75, 4, 1), mat(techo), 0.05), 0, 0.94, 0, 0, Math.PI / 4), en(caja(0.2, 0.5, 0.2, mat(0x8d4a3c), 0.035), 0.42, 1.12, -0.1));
  g.add(en(caja(0.38, 0.38, 0.06, luz, 0.035), -0.35, 0.12, 0.58), en(caja(0.03, 0.38, 0.03, mat(0x2b1b22), 0), -0.35, 0.12, 0.63), en(caja(0.38, 0.03, 0.03, mat(0x2b1b22), 0), -0.35, 0.12, 0.63), en(caja(0.34, 0.68, 0.06, mat(0x6b3b2a), 0.035), 0.36, -0.2, 0.58), en(solido(new THREE.SphereGeometry(0.03, 12, 8), mat(0xffd23f), 0.012), 0.46, -0.2, 0.64), en(resplandor(0xffb640, 1.5, 0.28), -0.35, 0.1, 0.75));
  return g;
}
export function crearArbol(k = 1) {
  const g = new THREE.Group(), hoja = mat(0x3fa65a, { map: manchas('#ffffff', ['#b9d9a8', '#e4ffd0', '#8fc08a'], 7, 60, 90) });
  g.add(en(solido(new THREE.CylinderGeometry(0.08 * k, 0.11 * k, 0.8 * k, 10), mat(0x6b3b2a), 0.04), 0, 0.25 * k, 0), en(solido(new THREE.IcosahedronGeometry(0.5 * k, 4), hoja), 0, 0.95 * k, 0), en(solido(new THREE.IcosahedronGeometry(0.32 * k, 4), hoja), 0.36 * k, 0.78 * k, 0.1)); return g;
}
export function crearBarrio() {
  const g = new THREE.Group(); g.add(en(solido(new THREE.SphereGeometry(9, 96, 64), mat(0x2f7d4a, { map: manchas('#ffffff', ['#a8d89a', '#d8ffc4', '#7fae86'], 9, 260, 26) }), 0.09), 0, -9, 0));
  g.add(en(crearCasa(), -0.75, 0.46, 0));
  for (const [x, z, k] of [[1.0, -0.2, 1], [1.85, 0.3, 0.72], [-2.3, -0.3, 0.85]]) { const y = Math.sqrt(81 - x * x - z * z) - 9; g.add(en(crearArbol(k), x, y, z), en(sombra(1.3 * k), x, y + 0.03, z + 0.1)); }
  const lampara = new THREE.PointLight(0xffc860, 2.6, 5); g.add(en(lampara, -1.0, 0.6, 1.3)); return g;
}
