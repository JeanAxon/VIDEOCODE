// npm run probar:rayos — los rayos acelerados (motor/rayosRapidos.js) dan EXACTAMENTE lo mismo que three.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { instalarRayosRapidos } from '../motor/rayosRapidos.js';

const original = THREE.Mesh.prototype._computeIntersections;
instalarRayosRapidos();
const rapido = THREE.Mesh.prototype._computeIntersections;

let semilla = 7;
const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
const r = (k = 1) => (azar() - 0.5) * 2 * k;

const lanzar = (malla, rayo, metodo) => {
  THREE.Mesh.prototype._computeIntersections = metodo;
  return rayo.intersectObject(malla, false).map((h) => [h.distance, ...h.point.toArray(), h.faceIndex, h.face.a, h.face.b, h.face.c, ...h.face.normal.toArray(), h.uv?.x, h.uv?.y]);
};
const comparar = (malla, n) => {
  let aciertos = 0;
  for (let i = 0; i < n; i += 1) {
    // Un tercio va por un eje exacto o hacia un vértice: son los casos en los que falla un descarte mal hecho.
    const origen = new THREE.Vector3(r(2), r(2), r(2)); const p = malla.geometry.attributes.position; const v = new THREE.Vector3().fromBufferAttribute(p, Math.floor(azar() * p.count)).applyMatrix4(malla.matrixWorld);
    const dir = i % 3 === 0 ? new THREE.Vector3(...[[1, 0, 0], [0, -1, 0], [0, 0, 1]][i % 9 / 3]) : i % 3 === 1 ? v.sub(origen).normalize() : new THREE.Vector3(r(), r(), r()).normalize();
    if (i % 3 === 0) origen.multiplyScalar(0.4);
    const rayo = new THREE.Raycaster(origen, dir, 0, i % 5 ? Infinity : 1.2);
    const a = lanzar(malla, rayo, original); assert.deepStrictEqual(lanzar(malla, rayo, rapido), a); aciertos += a.length;
  }
  assert.ok(aciertos > n / 4, 'la prueba debe tocar la malla');
};
const mover = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) p.setXYZ(i, p.getX(i) * (1 + 0.1 * Math.sin(i)), p.getY(i), p.getZ(i) + 0.02 * Math.cos(i * 3)); };

for (const [nombre, geo, lado] of [
  ['esfera con índice', new THREE.SphereGeometry(1, 60, 40), THREE.FrontSide],
  ['nudo de dos caras', new THREE.TorusKnotGeometry(0.7, 0.2, 120, 16), THREE.DoubleSide],
  ['sin índice y por detrás', new THREE.SphereGeometry(1, 50, 40).toNonIndexed(), THREE.BackSide],
]) {
  test(`${nombre}: resultado idéntico, también tras deformarla sin avisar`, () => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: lado })); m.position.set(0.1, -0.2, 0.05); m.rotation.set(0.3, 0.7, 0.2); m.scale.set(1, 1.1, 0.9); m.updateMatrixWorld(true);
    comparar(m, 240); mover(geo); geo.computeBoundingSphere(); comparar(m, 240);
    assert.deepEqual([geo.drawRange.start, geo.drawRange.count], [0, Infinity]);
  });
}

test('una cabeza de 80.000 triángulos: al menos 10 veces más rápido', () => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 220, 190), new THREE.MeshBasicMaterial()); m.updateMatrixWorld(true);
  const medir = (metodo) => { const t = performance.now(); for (let i = 0; i < 40; i += 1) lanzar(m, new THREE.Raycaster(new THREE.Vector3(0, i / 50 - 0.4, 3), new THREE.Vector3(0, 0, -1)), metodo); return performance.now() - t; };
  medir(rapido); const lento = medir(original); const veloz = medir(rapido);
  assert.ok(veloz * 10 < lento, `${lento.toFixed(0)} ms → ${veloz.toFixed(0)} ms`);
});
