// Verificador geométrico de no-interpenetración (colisiones AABB en espacio del ensamblaje)
// para @libreria/pixel3d. Evita falsos positivos por inclinación global del modelo.
import * as THREE from 'three';

const _invRef = new THREE.Matrix4();
const _matRel = new THREE.Matrix4();
const _boxA = new THREE.Box3();
const _boxB = new THREE.Box3();
const _inter = new THREE.Box3();
const _size = new THREE.Vector3();
const _v = new THREE.Vector3();

function esVisibleEnJerarquia(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

/** Calcula Box3 exacto de un objeto 3D expresado en el espacio local de `espacioRef`. */
function calcularBoxEnEspacio(obj, invRef, destino) {
  destino.makeEmpty();
  obj.updateWorldMatrix(true, true);
  obj.traverse((hijo) => {
    if (!hijo.isMesh || !hijo.visible || !hijo.geometry) return;
    if (!hijo.geometry.boundingBox) hijo.geometry.computeBoundingBox();
    const bb = hijo.geometry.boundingBox;
    if (!bb || bb.isEmpty()) return;

    _matRel.multiplyMatrices(invRef, hijo.matrixWorld);
    const xs = [bb.min.x, bb.max.x];
    const ys = [bb.min.y, bb.max.y];
    const zs = [bb.min.z, bb.max.z];
    for (let ix = 0; ix < 2; ix++) {
      for (let iy = 0; iy < 2; iy++) {
        for (let iz = 0; iz < 2; iz++) {
          _v.set(xs[ix], ys[iy], zs[iz]).applyMatrix4(_matRel);
          destino.expandByPoint(_v);
        }
      }
    }
  });
}

/**
 * Comprueba pares de objetos 3D visibles en el espacio local de `espacioRef` (ej. `glock.raiz`).
 * Devuelve solo las interpenetraciones reales cuya profundidad en los 3 ejes supere `tolerancia`.
 */
export function auditarColisionesPares(pares, toleranciaDefecto = 0.03, espacioRef = null) {
  const choques = [];
  if (espacioRef) {
    espacioRef.updateWorldMatrix(true, false);
    _invRef.copy(espacioRef.matrixWorld).invert();
  } else {
    _invRef.identity();
  }

  for (const par of pares) {
    if (!par.a || !par.b) continue;
    if (!esVisibleEnJerarquia(par.a) || !esVisibleEnJerarquia(par.b)) continue;

    calcularBoxEnEspacio(par.a, _invRef, _boxA);
    calcularBoxEnEspacio(par.b, _invRef, _boxB);
    if (_boxA.isEmpty() || _boxB.isEmpty()) continue;

    const tol = par.tolerancia ?? toleranciaDefecto;
    if (_boxA.intersectsBox(_boxB)) {
      _inter.copy(_boxA).intersect(_boxB);
      _inter.getSize(_size);
      const minPenetracion = Math.min(_size.x, _size.y, _size.z);
      if (minPenetracion > tol) {
        choques.push({
          nombre: par.nombre,
          penetracion: Number(minPenetracion.toFixed(4)),
          solape: {
            x: Number(_size.x.toFixed(3)),
            y: Number(_size.y.toFixed(3)),
            z: Number(_size.z.toFixed(3)),
          },
        });
      }
    }
  }
  return choques;
}
