// Piedras con caras partidas, cantos de río redondos y terrones. Muchas iguales van en un solo dibujo.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crearAzar } from '../piezas3d/naturaleza/comun.js';
import { nubeRuido } from './plano.js';

const TONOS = ['#8b857b', '#9c9282', '#746f69', '#a5957d', '#857a6c'];
/** tipo: 'roca' (caras partidas) · 'canto' (redonda de río) · 'terron'. Radio 1, centrada. */
export function formaPiedra(tipo = 'roca', semilla = 1, detalle = 9) {
  const r = crearAzar(semilla * 53 + 7); let g = new THREE.IcosahedronGeometry(1, detalle); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const planos = Array.from({ length: tipo === 'canto' ? 0 : tipo === 'terron' ? 9 : 13 }, () => ({ n: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), d: r.entre(0.6, 0.92) })), a = g.attributes.position, v = new THREE.Vector3(), forma = tipo === 'canto' ? [r.entre(0.9, 1.25), r.entre(0.48, 0.7), r.entre(0.75, 1)] : [r.entre(0.95, 1.3), r.entre(0.65, 0.95), r.entre(0.8, 1.1)], C = [], c = new THREE.Color(TONOS[semilla % TONOS.length]);
  for (let i = 0; i < a.count; i += 1) {
    v.fromBufferAttribute(a, i).normalize(); let s = 1, acum = 0; for (const { n, d } of planos) { const k = v.dot(n); if (k > 0.05) acum += (d / k) ** -14; } if (planos.length) s = Math.min(1.12, (acum + 1) ** (-1 / 14));
    const q = nubeRuido(v.x * 1.7 + semilla * 9 + v.z, v.y * 1.7 + v.z * 1.3 + 40, 4) - 0.5; s *= 1 + q * (tipo === 'canto' ? 0.16 : tipo === 'terron' ? 0.62 : 0.24); v.multiplyScalar(s); a.setXYZ(i, v.x * forma[0], v.y * forma[1], v.z * forma[2]); const k = 0.9 + q * 0.5; C.push(c.r * k, c.g * k, c.b * k);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
/** sitios: [{ x, y, z, r }] con y en el suelo. Se entierran un poco para que ninguna quede posada como pelota. */
export function repartirPiedras(sitios, material, { tipo = 'roca', formas = 5, detalle = 5, semilla = 1, hunde = 0.3 } = {}) {
  const grupo = new THREE.Group(), r = crearAzar(semilla * 311), q = new THREE.Quaternion(), e = new THREE.Euler(), M = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (let f = 0; f < formas; f += 1) { const l = sitios.filter((_, i) => i % formas === f); if (!l.length) continue; const m = new THREE.InstancedMesh(formaPiedra(tipo, semilla * 10 + f, detalle), material, l.length);
    l.forEach((o, i) => { e.set((r() - 0.5) * 0.5, r() * 6.283, (r() - 0.5) * 0.5); m.setMatrixAt(i, M.compose(p.set(o.x, o.y + o.r * (0.6 - hunde * 1.2), o.z), q.setFromEuler(e), s.setScalar(o.r))); }); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; grupo.add(m); }
  return grupo;
}
/** Una piedra suelta para primer plano, apoyada en y = 0. radio en metros. */
export function crearPiedra({ tipo = 'roca', radio = 0.4, semilla = 1, musgo = 0.6, material } = {}, hacer) {
  const g = formaPiedra(tipo, semilla, 28); g.scale(radio, radio, radio); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y - radio * 0.08, 0); const m = new THREE.Mesh(g, material || hacer({ musgo })); m.castShadow = m.receiveShadow = true; return m;
}
